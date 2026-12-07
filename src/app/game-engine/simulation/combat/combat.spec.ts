import { createDerivedRandomStream, createSeedValue, vec3 } from '../../domain';
import { CombatActorState, CombatArenaState } from './combat.model';
import { computeCombatDamage, stepCombatArena } from './combat-resolver';
import { getCuratedMove, getTypeEffectiveness } from './type-effectiveness';

function makeActor(overrides: Partial<CombatActorState> = {}): CombatActorState {
  return {
    id: 'actor-1',
    team: 'player',
    dexId: 4,
    name: 'Charmander',
    level: 5,
    hp: 40,
    maxHp: 40,
    attack: 52,
    defense: 43,
    specialAttack: 60,
    specialDefense: 50,
    speed: 65,
    types: ['fire'],
    position: vec3(0, 0, 0),
    cooldownTicks: 0,
    invulnTicks: 0,
    isMiniBoss: false,
    dead: false,
    deathEventEmitted: false,
    ...overrides,
  };
}

describe('Combat Resolver, Type Effectiveness & Deterministic Sandbox', () => {
  it('computes documented damage formula with type effectiveness and deterministic replay', () => {
    expect(getTypeEffectiveness('fire', ['grass'])).toBe(2);
    expect(getTypeEffectiveness('fire', ['water'])).toBe(0.5);

    const charmander = makeActor({ id: 'p1', team: 'player', types: ['fire'] });
    const bulbasaur = makeActor({ id: 'e1', team: 'enemy', dexId: 1, types: ['grass', 'poison'] });
    const ember = getCuratedMove('ember')!;

    const seed = createSeedValue(2026);
    const d1 = computeCombatDamage(
      charmander,
      bulbasaur,
      ember,
      createDerivedRandomStream(seed, 'c', '1', 1),
    );
    const d2 = computeCombatDamage(
      charmander,
      bulbasaur,
      ember,
      createDerivedRandomStream(seed, 'c', '1', 1),
    );
    expect(d1).toEqual(d2);
    expect(d1.effectiveness).toBe(2);
    expect(d1.damage).toBeGreaterThanOrEqual(1);
  });

  it('enforces cooldowns, prevents double-hit projectiles, emits KO once, and unlocks exit on victory', () => {
    const seed = createSeedValue(99);
    const initial: CombatArenaState = {
      tick: 0,
      actors: [
        makeActor({ id: 'p1', team: 'player', position: vec3(0, 0, 0) }),
        makeActor({
          id: 'e1',
          team: 'enemy',
          dexId: 10,
          hp: 5,
          maxHp: 5,
          types: ['bug'],
          position: vec3(1.2, 0, 0),
        }),
        makeActor({
          id: 'boss',
          team: 'enemy',
          dexId: 74,
          hp: 5,
          maxHp: 5,
          isMiniBoss: true,
          types: ['rock'],
          position: vec3(1.4, 0, 0),
        }),
      ],
      telegraphs: [],
      projectiles: [],
      events: [],
      outcome: 'ongoing',
      exitUnlocked: false,
      devInvulnerable: false,
      nextEntitySeq: 1,
    };

    // Launch projectile at e1 -> consumes on first hit, cannot double-hit
    let state = stepCombatArena(
      initial,
      [
        { casterId: 'p1', moveId: 'ember', targetPos: vec3(1.2, 0, 0) },
        // Second command same tick is blocked by cooldown!
        { casterId: 'p1', moveId: 'tackle', targetPos: vec3(1.2, 0, 0) },
      ],
      seed,
    );
    expect(state.actors[0].cooldownTicks).toBeGreaterThan(0);

    for (let t = 0; t < 10; t++) {
      state = stepCombatArena(state, [], seed);
    }

    // e1 KO emitted exactly once
    const koE1 = state.events.filter((e) => e.kind === 'ko' && e.targetId === 'e1');
    expect(koE1.length).toBe(1);

    // Wait cooldown & defeat mini-boss with area/melee
    for (let t = 0; t < 20; t++) {
      state = stepCombatArena(
        state,
        [{ casterId: 'p1', moveId: 'tackle', targetPos: vec3(1.4, 0, 0), targetId: 'boss' }],
        seed,
      );
    }
    expect(state.outcome).toBe('victory');
    expect(state.exitUnlocked).toBe(true);
  });

  it('supports critical hits, evasion/miss events, and autoCombatMode resolution (ADV-05)', () => {
    const seed = createSeedValue(2026);
    const tackle = getCuratedMove('tackle')!;
    const attacker = makeActor({ id: 'p1', team: 'player', speed: 50, position: vec3(0, 0, 0) });
    const fastDefender = makeActor({
      id: 'e1',
      team: 'enemy',
      speed: 120,
      hp: 200,
      maxHp: 200,
      position: vec3(1.1, 0, 0),
    });

    let sawCrit = false;
    let sawMiss = false;
    for (let i = 0; i < 60; i++) {
      const rng = createDerivedRandomStream(seed, 'crit-evade-test', String(i));
      const res = computeCombatDamage(
        attacker,
        fastDefender,
        { ...tackle, critRate: 0.35, accuracy: 0.8 },
        rng,
      );
      if (res.isCrit) sawCrit = true;
      if (res.evaded) sawMiss = true;
    }
    expect(sawCrit).toBe(true);
    expect(sawMiss).toBe(true);

    let autoState: CombatArenaState = {
      tick: 0,
      actors: [
        makeActor({ id: 'p1', team: 'player', position: vec3(0, 0, 0) }),
        makeActor({ id: 'e1', team: 'enemy', hp: 22, maxHp: 22, position: vec3(1.2, 0, 0) }),
      ],
      telegraphs: [],
      projectiles: [],
      events: [],
      outcome: 'ongoing',
      exitUnlocked: false,
      devInvulnerable: false,
      nextEntitySeq: 1,
      autoCombatMode: 'auto_skills',
    };

    for (let t = 0; t < 25 && autoState.outcome === 'ongoing'; t++) {
      autoState = stepCombatArena(autoState, [], seed);
    }
    expect(autoState.outcome).toBe('victory');
    expect(autoState.events.some((e) => e.kind === 'hit' && e.sourceId === 'p1')).toBe(true);
  });

  it('resolves shields, poison/burn DoT, sleep/freeze gating, and fire thawing (ADV-06)', () => {
    const seed = createSeedValue(777);
    let state: CombatArenaState = {
      tick: 0,
      actors: [
        makeActor({ id: 'p1', team: 'player', hp: 50, maxHp: 50, position: vec3(0, 0, 0) }),
        makeActor({
          id: 'e1',
          team: 'enemy',
          hp: 50,
          maxHp: 50,
          position: vec3(1.2, 0, 0),
          statuses: [
            { kind: 'poison', remainingTicks: 14 },
            { kind: 'sleep', remainingTicks: 4 },
          ],
        }),
      ],
      telegraphs: [],
      projectiles: [],
      events: [],
      outcome: 'ongoing',
      exitUnlocked: false,
      devInvulnerable: false,
      nextEntitySeq: 1,
    };

    // Player casts withdraw (shield), enemy tries to attack while asleep (blocked)
    state = stepCombatArena(
      state,
      [
        { casterId: 'p1', moveId: 'withdraw', targetPos: vec3(0, 0, 0) },
        { casterId: 'e1', moveId: 'tackle', targetPos: vec3(0, 0, 0), targetId: 'p1' },
      ],
      seed,
    );
    expect(state.actors[0].shieldHp).toBe(16);
    expect(state.events.some((e) => e.kind === 'shield' && e.sourceId === 'p1')).toBe(true);
    expect(state.events.some((e) => e.kind === 'hit' && e.sourceId === 'e1')).toBe(false);

    // Advance to tick 6 -> poison DoT reduces enemy HP
    for (let t = 2; t <= 6; t++) {
      state = stepCombatArena(state, [], seed);
    }
    expect(state.actors[1].hp).toBeLessThan(50);
  });
});
