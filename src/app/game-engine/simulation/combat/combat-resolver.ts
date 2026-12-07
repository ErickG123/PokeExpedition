import { RandomStream, SeedValue, createDerivedRandomStream, vec3 } from '../../domain';
import {
  ActiveProjectile,
  ActiveStatusEffect,
  ActiveTelegraph,
  CombatActorState,
  CombatArenaState,
  CombatCommand,
  CombatDamageResult,
  CombatEvent,
  CuratedMoveSpec,
  StatusEffectKind,
} from './combat.model';
import { getCuratedMove, getTypeEffectiveness } from './type-effectiveness';

const BASE_CRIT_RATE = 0.0625;
const CRIT_MULTIPLIER = 1.5;

/**
 * Documented PokéExpedition combat damage formula with accuracy/evasion and critical hits:
 * hitChance = clamp(0.55..1.0, accuracy - max(0, (def.speed - atk.speed) * 0.002))
 * raw = ((2 * level / 5 + 2) * power * (atkStat / max(1, defStat)) / 14 + 2)
 * final = max(1, round(raw * stab * effectiveness * critMultiplier * variance[0.90..1.05]))
 */
export function computeCombatDamage(
  attacker: CombatActorState,
  defender: CombatActorState,
  move: CuratedMoveSpec,
  rng: RandomStream,
): CombatDamageResult {
  if (move.damageClass === 'status' || move.power <= 0) {
    return { damage: 0, effectiveness: 1, isCrit: false, evaded: false };
  }

  const baseAccuracy = move.accuracy ?? 0.96;
  const speedEvasion = Math.min(0.12, Math.max(0, (defender.speed - attacker.speed) * 0.002));
  const hitChance = Math.max(0.55, Math.min(1, baseAccuracy - speedEvasion));
  if (rng.nextFloat() > hitChance) {
    return { damage: 0, effectiveness: 1, isCrit: false, evaded: true };
  }

  const rawAtk = move.damageClass === 'physical' ? attacker.attack : attacker.specialAttack;
  const hasBurn =
    move.damageClass === 'physical' && (attacker.statuses ?? []).some((s) => s.kind === 'burn');
  const atkStat = hasBurn ? Math.max(1, Math.round(rawAtk * 0.8)) : rawAtk;
  const defStat = move.damageClass === 'physical' ? defender.defense : defender.specialDefense;
  const stab = attacker.types.includes(move.type) ? 1.25 : 1;
  const effectiveness = getTypeEffectiveness(move.type, defender.types);
  const critChance = move.critRate ?? BASE_CRIT_RATE;
  const isCrit = rng.nextFloat() < critChance;
  const critMultiplier = isCrit ? CRIT_MULTIPLIER : 1;
  const variance = 0.9 + rng.nextFloat() * 0.15;

  const base = ((2 * attacker.level) / 5 + 2) * move.power * (atkStat / Math.max(1, defStat));
  const raw = (base / 14 + 2) * stab * effectiveness * critMultiplier * variance;

  return {
    damage: Math.max(1, Math.round(raw)),
    effectiveness,
    isCrit,
    evaded: false,
  };
}

function applyDamageToActor(
  actor: CombatActorState,
  damage: number,
  devInvulnerable: boolean,
): CombatActorState {
  if (actor.dead || (actor.team === 'player' && devInvulnerable) || actor.invulnTicks > 0) {
    return actor;
  }
  const currentShield = actor.shieldHp ?? 0;
  const absorbed = Math.min(currentShield, damage);
  const remainingDamage = Math.max(0, damage - absorbed);
  const nextHp = Math.max(0, actor.hp - remainingDamage);
  return {
    ...actor,
    shieldHp: currentShield - absorbed,
    hp: nextHp,
    invulnTicks: 4,
    dead: nextHp <= 0,
  };
}

function hasStatus(actor: CombatActorState, kind: StatusEffectKind): boolean {
  return (actor.statuses ?? []).some((s) => s.kind === kind && s.remainingTicks > 0);
}

function attachStatusEffect(
  actor: CombatActorState,
  kind: StatusEffectKind,
  durationTicks: number,
): CombatActorState {
  const existing = (actor.statuses ?? []).filter((s) => s.kind !== kind);
  return {
    ...actor,
    statuses: [...existing, { kind, remainingTicks: durationTicks }],
  };
}

function tickActorStatuses(
  actor: CombatActorState,
  nextTick: number,
  devInvulnerable: boolean,
): CombatActorState {
  const currentStatuses = actor.statuses ?? [];
  if (actor.dead || currentStatuses.length === 0) {
    return {
      ...actor,
      cooldownTicks: Math.max(0, actor.cooldownTicks - 1),
      invulnTicks: Math.max(0, actor.invulnTicks - 1),
    };
  }

  let nextHp = actor.hp;
  if (nextTick % 6 === 0 && !(actor.team === 'player' && devInvulnerable)) {
    const hasDot = currentStatuses.some((s) => s.kind === 'burn' || s.kind === 'poison');
    if (hasDot) {
      const dot = Math.max(1, Math.round(actor.maxHp * 0.06));
      nextHp = Math.max(0, nextHp - dot);
    }
  }

  const nextStatuses: ActiveStatusEffect[] = currentStatuses
    .map((s) => ({ ...s, remainingTicks: s.remainingTicks - 1 }))
    .filter((s) => s.remainingTicks > 0);

  return {
    ...actor,
    hp: nextHp,
    dead: nextHp <= 0,
    statuses: nextStatuses,
    cooldownTicks: Math.max(0, actor.cooldownTicks - 1),
    invulnTicks: Math.max(0, actor.invulnTicks - 1),
  };
}

function resolveAndApplyHit(
  caster: CombatActorState,
  defender: CombatActorState,
  move: CuratedMoveSpec,
  rng: RandomStream,
  nextTick: number,
  devInvulnerable: boolean,
  events: CombatEvent[],
): CombatActorState {
  const { damage, effectiveness, isCrit, evaded } = computeCombatDamage(
    caster,
    defender,
    move,
    rng,
  );
  if (evaded) {
    events.push({
      tick: nextTick,
      kind: 'miss',
      sourceId: caster.id,
      targetId: defender.id,
      moveId: move.id,
      evaded: true,
    });
    return defender;
  }

  let updated = applyDamageToActor(defender, damage, devInvulnerable);
  if (move.type === 'fire' && hasStatus(updated, 'freeze')) {
    updated = {
      ...updated,
      statuses: (updated.statuses ?? []).filter((s) => s.kind !== 'freeze'),
    };
  }
  events.push({
    tick: nextTick,
    kind: 'hit',
    sourceId: caster.id,
    targetId: defender.id,
    moveId: move.id,
    amount: damage,
    effectiveness,
    isCrit,
  });

  if (!updated.dead && move.statusEffect && rng.nextFloat() < (move.statusChance ?? 0.3)) {
    updated = attachStatusEffect(updated, move.statusEffect, move.statusDurationTicks ?? 18);
    events.push({
      tick: nextTick,
      kind: 'status',
      sourceId: caster.id,
      targetId: updated.id,
      moveId: move.id,
      statusKind: move.statusEffect,
    });
  }

  return updated;
}

/**
 * Generates deterministic auto-attack / auto-skills commands for ready player actors
 * when autoCombatMode is enabled.
 */
export function buildAutoCombatCommands(
  state: CombatArenaState,
  preferredMoveIds: readonly string[] = ['tackle', 'vine_whip', 'ember', 'water_gun'],
): readonly CombatCommand[] {
  const mode = state.autoCombatMode ?? 'off';
  if (mode === 'off' || state.outcome !== 'ongoing') {
    return [];
  }

  const enemies = state.actors.filter((a) => a.team === 'enemy' && !a.dead);
  if (enemies.length === 0) return [];

  const commands: CombatCommand[] = [];
  const candidateMoves =
    mode === 'auto_attack'
      ? [getCuratedMove('tackle')].filter((m): m is CuratedMoveSpec => m !== undefined)
      : preferredMoveIds
          .map((id) => getCuratedMove(id))
          .filter((m): m is CuratedMoveSpec => m !== undefined);

  for (const actor of state.actors) {
    if (actor.team !== 'player' || actor.dead || actor.cooldownTicks > 0) continue;

    let nearest = enemies[0];
    let nearestDist = Infinity;
    for (const enemy of enemies) {
      const dist = Math.hypot(
        enemy.position.x - actor.position.x,
        enemy.position.z - actor.position.z,
      );
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest = enemy;
      }
    }

    const chosenMove =
      candidateMoves.find((m) => nearestDist <= m.range) ??
      (mode === 'auto_skills' ? getCuratedMove('tackle') : undefined);
    if (chosenMove && nearestDist <= chosenMove.range) {
      commands.push({
        casterId: actor.id,
        moveId: chosenMove.id,
        targetPos: nearest.position,
        targetId: nearest.id,
      });
    }
  }

  return commands;
}

export function stepCombatArena(
  state: CombatArenaState,
  commands: readonly CombatCommand[],
  seed: SeedValue,
): CombatArenaState {
  if (state.outcome !== 'ongoing') {
    return state;
  }

  const nextTick = state.tick + 1;
  const rng = createDerivedRandomStream(seed, 'combat', 'tick', nextTick);
  const events: CombatEvent[] = [...state.events];
  let nextSeq = state.nextEntitySeq;

  const actors = state.actors.map((a) => tickActorStatuses(a, nextTick, state.devInvulnerable));

  const explicitCasters = new Set(commands.map((c) => c.casterId));
  const autoCommands = buildAutoCombatCommands({ ...state, actors }).filter(
    (c) => !explicitCasters.has(c.casterId),
  );
  const allCommands = [...commands, ...autoCommands];

  const findActorIdx = (id: string) => actors.findIndex((a) => a.id === id);
  const telegraphs: ActiveTelegraph[] = [];
  const projectiles: ActiveProjectile[] = [];

  // 1. Process commands in deterministic order
  for (const cmd of allCommands) {
    const cIdx = findActorIdx(cmd.casterId);
    if (cIdx < 0) continue;
    const caster = actors[cIdx];
    if (caster.dead || caster.cooldownTicks > 0) continue;

    const move = getCuratedMove(cmd.moveId);
    if (!move) continue;

    if (hasStatus(caster, 'sleep') || hasStatus(caster, 'freeze')) {
      continue;
    }
    if (hasStatus(caster, 'paralysis') && rng.nextFloat() < 0.25) {
      continue;
    }
    if (hasStatus(caster, 'confusion') && rng.nextFloat() < 0.33) {
      const selfDmg = Math.max(1, Math.round(caster.maxHp * 0.08));
      actors[cIdx] = applyDamageToActor(
        { ...caster, cooldownTicks: move.cooldownTicks },
        selfDmg,
        state.devInvulnerable,
      );
      continue;
    }

    const cooldownMult = hasStatus(caster, 'paralysis')
      ? 1.5
      : hasStatus(caster, 'slow')
        ? 1.35
        : 1;
    actors[cIdx] = { ...caster, cooldownTicks: Math.round(move.cooldownTicks * cooldownMult) };

    if (move.kind === 'support' && move.shieldAmount) {
      const nextShield = (actors[cIdx].shieldHp ?? 0) + move.shieldAmount;
      actors[cIdx] = { ...actors[cIdx], shieldHp: nextShield };
      events.push({
        tick: nextTick,
        kind: 'shield',
        sourceId: caster.id,
        targetId: caster.id,
        moveId: move.id,
        amount: move.shieldAmount,
      });
      continue;
    }

    if (move.kind === 'support' && move.healAmount) {
      const healed = Math.min(caster.maxHp, caster.hp + move.healAmount);
      actors[cIdx] = { ...actors[cIdx], hp: healed };
      events.push({
        tick: nextTick,
        kind: 'heal',
        sourceId: caster.id,
        targetId: caster.id,
        moveId: move.id,
        amount: healed - caster.hp,
      });
      continue;
    }

    if (move.kind === 'area') {
      telegraphs.push({
        id: `tel-${nextSeq++}`,
        casterId: caster.id,
        team: caster.team,
        moveId: move.id,
        targetPos: cmd.targetPos,
        remainingTicks: Math.max(1, move.telegraphTicks),
        radius: move.aoeRadius ?? 2.2,
      });
      events.push({
        tick: nextTick,
        kind: 'telegraph',
        sourceId: caster.id,
        moveId: move.id,
      });
      continue;
    }

    if (move.kind === 'projectile') {
      const dx = cmd.targetPos.x - caster.position.x;
      const dz = cmd.targetPos.z - caster.position.z;
      const len = Math.hypot(dx, dz) || 1;
      const speed = 0.65;
      projectiles.push({
        id: `proj-${nextSeq++}`,
        casterId: caster.id,
        team: caster.team,
        moveId: move.id,
        position: caster.position,
        vx: (dx / len) * speed,
        vz: (dz / len) * speed,
        remainingTicks: 18,
        hitRadius: 0.9,
      });
      continue;
    }

    // Melee instant check against valid opposing target within range
    for (let i = 0; i < actors.length; i++) {
      const def = actors[i];
      if (def.dead || def.team === caster.team) continue;
      if (cmd.targetId && def.id !== cmd.targetId) continue;
      const dist = Math.hypot(
        def.position.x - caster.position.x,
        def.position.z - caster.position.z,
      );
      if (dist <= move.range) {
        actors[i] = resolveAndApplyHit(
          caster,
          def,
          move,
          rng,
          nextTick,
          state.devInvulnerable,
          events,
        );
        break;
      }
    }
  }

  // 2. Advance existing telegraphs (AoE detonation)
  for (const t of state.telegraphs) {
    const rem = t.remainingTicks - 1;
    if (rem > 0) {
      telegraphs.push({ ...t, remainingTicks: rem });
      continue;
    }
    const caster = actors[findActorIdx(t.casterId)];
    const move = getCuratedMove(t.moveId);
    if (!caster || !move) continue;

    for (let i = 0; i < actors.length; i++) {
      const def = actors[i];
      if (def.dead || def.team === t.team) continue;
      if (Math.hypot(def.position.x - t.targetPos.x, def.position.z - t.targetPos.z) <= t.radius) {
        actors[i] = resolveAndApplyHit(
          caster,
          def,
          move,
          rng,
          nextTick,
          state.devInvulnerable,
          events,
        );
      }
    }
  }

  // 3. Advance existing projectiles (consume on first hit)
  for (const p of state.projectiles) {
    const nextPos = vec3(p.position.x + p.vx, p.position.y, p.position.z + p.vz);
    const caster = actors[findActorIdx(p.casterId)];
    const move = getCuratedMove(p.moveId);
    let consumed = false;

    if (caster && move) {
      for (let i = 0; i < actors.length; i++) {
        const def = actors[i];
        if (def.dead || def.team === p.team) continue;
        if (Math.hypot(def.position.x - nextPos.x, def.position.z - nextPos.z) <= p.hitRadius) {
          actors[i] = resolveAndApplyHit(
            caster,
            def,
            move,
            rng,
            nextTick,
            state.devInvulnerable,
            events,
          );
          consumed = true;
          break;
        }
      }
    }

    if (!consumed && p.remainingTicks - 1 > 0) {
      projectiles.push({
        ...p,
        position: nextPos,
        remainingTicks: p.remainingTicks - 1,
      });
    }
  }

  // 4. Emit KO events exactly once in deterministic actor order
  for (let i = 0; i < actors.length; i++) {
    const a = actors[i];
    if (a.dead && !a.deathEventEmitted) {
      actors[i] = { ...a, deathEventEmitted: true };
      events.push({
        tick: nextTick,
        kind: 'ko',
        sourceId: a.id,
        targetId: a.id,
      });
    }
  }

  const playersAlive = actors.some((a) => a.team === 'player' && !a.dead);
  const enemiesAlive = actors.some((a) => a.team === 'enemy' && !a.dead);
  let outcome: CombatArenaState['outcome'] = 'ongoing';
  let exitUnlocked = state.exitUnlocked;

  if (!playersAlive) {
    outcome = 'defeat';
    events.push({ tick: nextTick, kind: 'defeat', sourceId: 'arena' });
  } else if (!enemiesAlive) {
    outcome = 'victory';
    exitUnlocked = true;
    events.push({ tick: nextTick, kind: 'victory', sourceId: 'arena' });
  }

  return {
    ...state,
    tick: nextTick,
    actors,
    telegraphs,
    projectiles,
    events,
    outcome,
    exitUnlocked,
    nextEntitySeq: nextSeq,
  };
}
