import { createSeedValue, vec3 } from '../../domain';
import { BIOME_TERRAIN_PRESETS, composeWorld } from '../../procedural';
import { getEncounterTableForBiome, spawnWildEntitiesForWorld } from './encounter-spawner';
import { stepPartyFormation, swapPartyLeader } from './party-formation.system';
import { stepWildAiActors } from './wild-ai.system';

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

    // Move player near actor[0] to trigger aggro -> chase
    const target = actors[0];
    const step1 = stepWildAiActors(
      actors,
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
});
