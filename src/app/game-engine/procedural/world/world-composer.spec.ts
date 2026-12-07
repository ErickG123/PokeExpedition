import { createSeedValue } from '../../domain';
import { BIOME_TERRAIN_PRESETS, composeWorld, findPathAStar, generateWorldGrid } from '../index';

describe('WorldComposer & Pathfinding (100 seeds x 3 biomes = 300 worlds)', () => {
  it('prevents A* diagonal corner-cutting across solid walls', () => {
    const base = generateWorldGrid(BIOME_TERRAIN_PRESETS[0], createSeedValue(1));
    const tiles = base.tiles.map((t) => ({ ...t, walkable: true, water: false, height: 0 }));
    // Block (10, 9) and (9, 10): diagonal (9,9) -> (10,10) must NOT cut corner!
    tiles[9 * base.width + 10] = { ...tiles[9 * base.width + 10], walkable: false };
    tiles[10 * base.width + 9] = { ...tiles[10 * base.width + 9], walkable: false };

    const grid = { ...base, tiles };
    const path = findPathAStar(grid, { tileX: 9, tileZ: 9 }, { tileX: 10, tileZ: 10 });
    expect(path).not.toBeNull();
    // Cannot jump directly from (9,9) to (10,10) in 2 steps
    expect(path!.length).toBeGreaterThan(2);
  });

  it('produces connected, deterministic worlds with zero blocked corridors across 100 seeds per biome', () => {
    for (const biome of BIOME_TERRAIN_PRESETS) {
      let repairedWorlds = 0;
      let totalMs = 0;

      for (let s = 1; s <= 100; s++) {
        const seed = createSeedValue(s * 97 + 13);
        const world = composeWorld(biome, seed);

        expect(world.validation.connectedSpawnToExit, `${biome.id} seed ${seed}`).toBe(true);
        expect(world.validation.allPoisReachable, `${biome.id} seed ${seed}`).toBe(true);
        expect(world.validation.blockedCorridorViolations, `${biome.id} seed ${seed}`).toBe(0);
        expect(world.validation.teamSpaceValid, `${biome.id} seed ${seed}`).toBe(true);
        expect(world.enemySpawns.length, `${biome.id} seed ${seed}`).toBeGreaterThanOrEqual(2);

        if (world.validation.repairCount > 0) {
          repairedWorlds++;
        }
        totalMs += world.validation.generationTimeMs;
      }

      // Verify determinism on representative seed
      const repA = composeWorld(biome, createSeedValue(2026));
      const repB = composeWorld(biome, createSeedValue(2026));
      expect(repA.worldHash).toBe(repB.worldHash);
      expect(repA.placements).toEqual(repB.placements);
      expect(totalMs).toBeGreaterThanOrEqual(0);
      expect(repairedWorlds).toBeGreaterThanOrEqual(0);
    }
  });
});
