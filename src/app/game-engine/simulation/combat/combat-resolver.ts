import { RandomStream, SeedValue, createDerivedRandomStream, vec3 } from '../../domain';
import {
  ActiveProjectile,
  ActiveTelegraph,
  CombatActorState,
  CombatArenaState,
  CombatCommand,
  CombatEvent,
  CuratedMoveSpec,
} from './combat.model';
import { getCuratedMove, getTypeEffectiveness } from './type-effectiveness';

/**
 * Documented simplified PokéExpedition combat damage formula:
 * raw = ((2 * level / 5 + 2) * power * (atkStat / max(1, defStat)) / 14 + 2)
 * final = max(1, round(raw * stab * effectiveness * variance[0.90..1.05]))
 */
export function computeCombatDamage(
  attacker: CombatActorState,
  defender: CombatActorState,
  move: CuratedMoveSpec,
  rng: RandomStream,
): { readonly damage: number; readonly effectiveness: number } {
  if (move.damageClass === 'status' || move.power <= 0) {
    return { damage: 0, effectiveness: 1 };
  }

  const atkStat = move.damageClass === 'physical' ? attacker.attack : attacker.specialAttack;
  const defStat = move.damageClass === 'physical' ? defender.defense : defender.specialDefense;
  const stab = attacker.types.includes(move.type) ? 1.25 : 1;
  const effectiveness = getTypeEffectiveness(move.type, defender.types);
  const variance = 0.9 + rng.nextFloat() * 0.15;

  const base = ((2 * attacker.level) / 5 + 2) * move.power * (atkStat / Math.max(1, defStat));
  const raw = (base / 14 + 2) * stab * effectiveness * variance;

  return {
    damage: Math.max(1, Math.round(raw)),
    effectiveness,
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
  const nextHp = Math.max(0, actor.hp - damage);
  return {
    ...actor,
    hp: nextHp,
    invulnTicks: 4,
    dead: nextHp <= 0,
  };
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

  const actors = state.actors.map((a) => ({
    ...a,
    cooldownTicks: Math.max(0, a.cooldownTicks - 1),
    invulnTicks: Math.max(0, a.invulnTicks - 1),
  }));

  const findActorIdx = (id: string) => actors.findIndex((a) => a.id === id);
  const telegraphs: ActiveTelegraph[] = [];
  const projectiles: ActiveProjectile[] = [];

  // 1. Process commands in deterministic order
  for (const cmd of commands) {
    const cIdx = findActorIdx(cmd.casterId);
    if (cIdx < 0) continue;
    const caster = actors[cIdx];
    if (caster.dead || caster.cooldownTicks > 0) continue;

    const move = getCuratedMove(cmd.moveId);
    if (!move) continue;

    actors[cIdx] = { ...caster, cooldownTicks: move.cooldownTicks };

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
        const { damage, effectiveness } = computeCombatDamage(caster, def, move, rng);
        actors[i] = applyDamageToActor(def, damage, state.devInvulnerable);
        events.push({
          tick: nextTick,
          kind: 'hit',
          sourceId: caster.id,
          targetId: def.id,
          moveId: move.id,
          amount: damage,
          effectiveness,
        });
        break;
      }
    }
  }

  // 2. Advance existing telegraphs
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
        const { damage, effectiveness } = computeCombatDamage(caster, def, move, rng);
        actors[i] = applyDamageToActor(def, damage, state.devInvulnerable);
        events.push({
          tick: nextTick,
          kind: 'hit',
          sourceId: caster.id,
          targetId: def.id,
          moveId: move.id,
          amount: damage,
          effectiveness,
        });
      }
    }
  }

  // 3. Advance existing projectiles (consume on first hit so no double hit!)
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
          const { damage, effectiveness } = computeCombatDamage(caster, def, move, rng);
          actors[i] = applyDamageToActor(def, damage, state.devInvulnerable);
          events.push({
            tick: nextTick,
            kind: 'hit',
            sourceId: caster.id,
            targetId: def.id,
            moveId: move.id,
            amount: damage,
            effectiveness,
          });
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
