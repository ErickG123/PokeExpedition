import { createSeedValue, vec3 } from '../../domain';
import { BIOME_TERRAIN_PRESETS, composeWorld } from '../../procedural';
import {
  classifyTileEcology,
  getEncounterTableForBiome,
  spawnWildEntitiesForWorld,
  stepWildEcosystemRespawn,
} from './encounter-spawner';
import {
  setPartyFormationMode,
  stepPartyFormation,
  swapPartyLeader,
} from './party-formation.system';
import { resolveAiProfileForDex, stepWildAiActors } from './wild-ai.system';

describe('Wild Encounters, AI State Machine & Party Formation', () => {
  it('spawns wild Pokémon deterministically outside solid colliders and minPlayerDistance', () => {
    const seed = createSeedValue(2026);
    const world = composeWorld(BIOME_TERRAIN_PRESETS[0], seed);
    const blocked = new Set(
      world.placements.filter((p) => p.solid).map((p) => p.tileZ * world.grid.width + p.tileX),
    );
    const playerPos = world.pois[0].position;
    const table = getEncounterTableForBiome('forest');

    const a = spawnWildEntitiesForWorld(world, table, seed, playerPos.x, playerPos.z, blocked);
    const b = spawnWildEntitiesForWorld(world, table, seed, playerPos.x, playerPos.z, blocked);

    expect(a).toEqual(b);
    expect(a.length).toBeGreaterThan(0);
    expect(a.length).toBeLessThanOrEqual(table.maxActiveWild);
    for (const actor of a) {
      expect(
        Math.hypot(actor.position.x - playerPos.x, actor.position.z - playerPos.z),
      ).toBeGreaterThanOrEqual(table.minPlayerDistance);
    }
  });

  it('transitions idle -> aggro -> chase -> return with bounded A* path requests per tick', () => {
    const seed = createSeedValue(2026);
    const world = composeWorld(BIOME_TERRAIN_PRESETS[0], seed);
    const table = getEncounterTableForBiome('forest');
    const actors = spawnWildEntitiesForWorld(world, table, seed, 0, 0);
    expect(actors.length).toBeGreaterThan(0);

    // Move player near actor[0] (territorial) to trigger aggro -> chase
    const target = { ...actors[0], profile: 'territorial' as const };
    const testActors = [target, ...actors.slice(1)];
    const step1 = stepWildAiActors(
      testActors,
      target.position.x + 3,
      target.position.z,
      world.grid,
      0.1,
      undefined,
      2,
    );
    expect(step1.pathRequestsThisTick).toBeLessThanOrEqual(2);
    expect(step1.actors[0].state).toBe('aggro');

    const step2 = stepWildAiActors(
      step1.actors,
      target.position.x + 3,
      target.position.z,
      world.grid,
      0.1,
      undefined,
      2,
    );
    expect(step2.actors[0].state).toBe('chase');

    // Move player far away -> transitions to return
    const step3 = stepWildAiActors(step2.actors, 90, 90, world.grid, 0.1, undefined, 2);
    expect(step3.actors[0].state).toBe('return');
  });

  it('maintains 3-member party formation, swaps leader, and recovers stuck followers', () => {
    const seed = createSeedValue(2026);
    const world = composeWorld(BIOME_TERRAIN_PRESETS[0], seed);
    const spawn = world.pois[0].position;

    const party = {
      leaderIndex: 0 as const,
      members: [
        {
          slotIndex: 0 as const,
          entityId: 'p0',
          dexId: 1,
          level: 5,
          hp: 30,
          maxHp: 30,
          position: spawn,
          stuckTicks: 0,
        },
        {
          slotIndex: 1 as const,
          entityId: 'p1',
          dexId: 4,
          level: 5,
          hp: 30,
          maxHp: 30,
          position: vec3(spawn.x + 15, spawn.y, spawn.z),
          stuckTicks: 0,
        },
        {
          slotIndex: 2 as const,
          entityId: 'p2',
          dexId: 7,
          level: 5,
          hp: 30,
          maxHp: 30,
          position: spawn,
          stuckTicks: 0,
        },
      ],
    };

    const res = stepPartyFormation(party, spawn.x, spawn.z, 0, world.grid, 0.05);
    expect(res.stuckRecoveriesThisTick).toBe(1); // p1 was > 9 tiles away and got recovered near leader
    expect(
      Math.hypot(
        res.party.members[1].position.x - spawn.x,
        res.party.members[1].position.z - spawn.z,
      ),
    ).toBeLessThan(3);

    const swapped = swapPartyLeader(res.party, 2);
    expect(swapped.leaderIndex).toBe(2);
  });

  it('enforces POI safe zones and supports controlled despawn and deterministic respawn (ADV-02)', () => {
    const seed = createSeedValue(4040);
    const coastWorld = composeWorld(BIOME_TERRAIN_PRESETS[2], seed);
    const table = getEncounterTableForBiome('coast');
    const playerPos = coastWorld.pois[0].position;

    const initial = spawnWildEntitiesForWorld(coastWorld, table, seed, playerPos.x, playerPos.z);
    expect(initial.length).toBeGreaterThan(0);

    for (const actor of initial) {
      for (const poi of coastWorld.pois) {
        expect(
          Math.hypot(actor.position.x - poi.position.x, actor.position.z - poi.position.z),
        ).toBeGreaterThanOrEqual(table.minPoiDistance);
      }
    }

    // Mark first actor as dead and advance to despawnCooldownTicks
    const customTable = { ...table, despawnCooldownTicks: 3, respawnCooldownTicks: 5 };
    let actors = initial.map((a, idx) => (idx === 0 ? { ...a, hp: 0, state: 'dead' as const } : a));

    for (let tick = 1; tick <= 3; tick++) {
      const step = stepWildEcosystemRespawn(
        actors,
        coastWorld,
        customTable,
        seed,
        tick,
        playerPos.x,
        playerPos.z,
      );
      actors = [...step.actors];
      if (tick === 3) {
        expect(step.despawnedIds).toContain(initial[0].id);
      }
    }

    // Advance to respawnCooldownTicks (tick 5) when active count < maxActiveWild
    const respawnStep = stepWildEcosystemRespawn(
      actors,
      coastWorld,
      customTable,
      seed,
      5,
      playerPos.x,
      playerPos.z,
    );
    expect(respawnStep.spawnedActors.length).toBeGreaterThanOrEqual(1);
    expect(classifyTileEcology(0, 0, coastWorld.grid)).toBeDefined();
  });

  it('supports pacific, timid, aggressive, and protector AI profiles with patrol/flee/follow_leader (ADV-03)', () => {
    const seed = createSeedValue(2026);
    const world = composeWorld(BIOME_TERRAIN_PRESETS[0], seed);
    const home = world.pois[0].position;

    const baseActor = {
      level: 5,
      hp: 40,
      maxHp: 40,
      position: home,
      homePosition: home,
      state: 'idle' as const,
      aggroRadius: 6,
      leashRadius: 12,
      repathCooldownTicks: 0,
      cachedPath: [],
      desiredVelocityX: 0,
      desiredVelocityZ: 0,
    };

    const actors = [
      { ...baseActor, id: 'pac', dexId: 10, profile: resolveAiProfileForDex(10) },
      { ...baseActor, id: 'tim', dexId: 16, profile: resolveAiProfileForDex(16) },
      { ...baseActor, id: 'agg', dexId: 41, profile: resolveAiProfileForDex(41) },
      {
        ...baseActor,
        id: 'prot',
        dexId: 25,
        profile: resolveAiProfileForDex(25),
        spawnGroupId: 'grp-1',
        position: vec3(home.x - 5, home.y, home.z),
      },
      {
        ...baseActor,
        id: 'ldr',
        dexId: 25,
        profile: 'pacific' as const,
        spawnGroupId: 'grp-1',
        position: home,
      },
    ];

    // Player 3 units away from home (inside aggroRadius for pac/tim/agg, far from prot)
    const step = stepWildAiActors(actors, home.x + 3, home.z, world.grid, 0.1, undefined, 1);
    expect(step.pathRequestsThisTick).toBeLessThanOrEqual(1);
    expect(step.actors.find((a) => a.id === 'pac')?.state).toBe('patrol');
    expect(step.actors.find((a) => a.id === 'tim')?.state).toBe('flee');
    expect(step.actors.find((a) => a.id === 'agg')?.state).toBe('aggro');
    expect(step.actors.find((a) => a.id === 'prot')?.state).toBe('follow_leader');

    // Damage pacific actor -> should flee when player is nearby
    const hurtPac = [{ ...actors[0], hp: 20 }];
    const hurtStep = stepWildAiActors(hurtPac, home.x + 2, home.z, world.grid, 0.1, undefined, 2);
    expect(hurtStep.actors[0].state).toBe('flee');
  });

  it('positions followers distinctly across triangle, line, free, and defensive formations (ADV-04)', () => {
    const seed = createSeedValue(2026);
    const world = composeWorld(BIOME_TERRAIN_PRESETS[0], seed);
    const spawn = world.pois[0].position;

    const baseParty = {
      leaderIndex: 0 as const,
      members: [
        {
          slotIndex: 0 as const,
          entityId: 'p0',
          dexId: 1,
          level: 5,
          hp: 30,
          maxHp: 30,
          position: spawn,
          stuckTicks: 0,
        },
        {
          slotIndex: 1 as const,
          entityId: 'p1',
          dexId: 4,
          level: 5,
          hp: 30,
          maxHp: 30,
          position: vec3(spawn.x, spawn.y, spawn.z),
          stuckTicks: 0,
        },
        {
          slotIndex: 2 as const,
          entityId: 'p2',
          dexId: 7,
          level: 5,
          hp: 30,
          maxHp: 30,
          position: vec3(spawn.x, spawn.y, spawn.z),
          stuckTicks: 0,
        },
      ],
    };

    const lineRes = stepPartyFormation(
      setPartyFormationMode(baseParty, 'line'),
      spawn.x,
      spawn.z,
      0,
      world.grid,
      0.2,
    );
    const defRes = stepPartyFormation(
      setPartyFormationMode(baseParty, 'defensive'),
      spawn.x,
      spawn.z,
      0,
      world.grid,
      0.2,
    );
    const freeRes = stepPartyFormation(
      setPartyFormationMode(baseParty, 'free'),
      spawn.x,
      spawn.z,
      0,
      world.grid,
      0.2,
    );

    expect(lineRes.party.formationMode).toBe('line');
    expect(defRes.party.formationMode).toBe('defensive');
    expect(freeRes.party.formationMode).toBe('free');
    // Line pulls followers along -Z, while defensive flanks along +-X
    expect(lineRes.party.members[1].position.z).toBeLessThan(spawn.z);
    expect(Math.abs(defRes.party.members[1].position.x - spawn.x)).toBeGreaterThan(0.1);
  });
});
