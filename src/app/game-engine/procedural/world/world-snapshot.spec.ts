import { describe, expect, it } from 'vitest';
import { createSeedValue } from '../../domain';
import { BIOME_TERRAIN_PRESETS } from '../biomes/biome-presets';
import { gridTileToWorld, sampleGridHeight, worldPositionToGrid } from './world-coordinates';
import { composeWorldSnapshot } from './world-snapshot';

describe('WorldSnapshot & Coordinate API (EXP-01)', () => {
  it('produces deterministic snapshots and logical hashes for seeds 2026, 4040, and 7777', () => {
    const forest = BIOME_TERRAIN_PRESETS[0];
    const seeds = [2026, 4040, 7777];

    for (const rawSeed of seeds) {
      const a = composeWorldSnapshot(forest, createSeedValue(rawSeed));
      const b = composeWorldSnapshot(forest, createSeedValue(rawSeed));
      expect(a.seed).toBe(rawSeed);
      expect(a.logicalHash).toBe(b.logicalHash);
      expect(a.snapshotVersion).toBe('2.0.0');
      expect(a.width).toBe(forest.mapSize);
      expect(a.height).toBe(forest.mapSize);
    }

    const h2026 = composeWorldSnapshot(forest, createSeedValue(2026)).logicalHash;
    const h4040 = composeWorldSnapshot(forest, createSeedValue(4040)).logicalHash;
    const h7777 = composeWorldSnapshot(forest, createSeedValue(7777)).logicalHash;
    expect(new Set([h2026, h4040, h7777]).size).toBe(3);
  });

  it('round-trips gridTileToWorld <-> worldPositionToGrid and samples border heights safely', () => {
    const snapshot = composeWorldSnapshot(BIOME_TERRAIN_PRESETS[0], createSeedValue(2026));
    const grid = snapshot.descriptor.grid;

    const corners = [
      { tileX: 0, tileZ: 0 },
      { tileX: grid.width - 1, tileZ: 0 },
      { tileX: 0, tileZ: grid.height - 1 },
      { tileX: grid.width - 1, tileZ: grid.height - 1 },
      { tileX: 32, tileZ: 32 },
    ];

    for (const c of corners) {
      const world = gridTileToWorld(c.tileX, c.tileZ, grid, snapshot.tileSize);
      const back = worldPositionToGrid(world.x, world.z, grid, snapshot.tileSize);
      expect(back).toEqual(c);

      const sampled = sampleGridHeight(world.x, world.z, grid, snapshot.tileSize);
      expect(Number.isFinite(sampled)).toBe(true);
      expect(sampled).toBeCloseTo(world.y, 5);
    }

    // Out-of-bounds clamping should never produce NaN
    expect(Number.isFinite(sampleGridHeight(-999, 999, grid))).toBe(true);
  });
});
