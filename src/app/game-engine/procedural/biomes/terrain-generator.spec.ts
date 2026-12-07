import { createSeedValue } from '../../domain';
import {
  BIOME_TERRAIN_PRESETS,
  buildTerrainChunkMeshes,
  exportBiomeConfigJson,
  generateWorldGrid,
  importBiomeConfigJson,
} from '../index';

describe('Biome Terrain Generator (30 seeds x 3 biomes)', () => {
  it('generates valid, finite, deterministic 64x64 WorldGrids across 30 seeds per biome', () => {
    expect(BIOME_TERRAIN_PRESETS.length).toBe(3);

    for (const preset of BIOME_TERRAIN_PRESETS) {
      for (let s = 1; s <= 30; s++) {
        const seed = createSeedValue(s * 137);
        const gridA = generateWorldGrid(preset, seed);
        const gridB = generateWorldGrid(preset, seed);

        expect(gridA.width).toBe(64);
        expect(gridA.height).toBe(64);
        expect(gridA.tiles.length).toBe(64 * 64);
        expect(gridA.gridHash).toBe(gridB.gridHash);
        expect(gridA.walkableCount).toBeGreaterThanOrEqual(Math.floor(64 * 64 * 0.35));

        for (const tile of gridA.tiles) {
          expect(Number.isFinite(tile.height)).toBe(true);
          expect(Number.isFinite(tile.moisture)).toBe(true);
        }
      }
    }
  }, 15000);

  it('produces distinct hashes between biomes and coherent chunked mesh buffers', () => {
    const seed = createSeedValue(2026);
    const grids = BIOME_TERRAIN_PRESETS.map((p) => generateWorldGrid(p, seed));
    const hashes = new Set(grids.map((g) => g.gridHash));
    expect(hashes.size).toBe(3);

    const chunks = buildTerrainChunkMeshes(grids[0]);
    expect(chunks.length).toBe(16); // 64/16 = 4x4 chunks
    expect(chunks[0].positions.length).toBe(17 * 17 * 3);
    expect(chunks[0].indices.length).toBe(16 * 16 * 6);
  }, 15000);

  it('exports and imports versioned BiomeTerrainConfig JSON with validation', () => {
    const json = exportBiomeConfigJson(BIOME_TERRAIN_PRESETS[0]);
    const ok = importBiomeConfigJson(json);
    expect(ok.valid).toBe(true);
    expect(ok.value?.id).toBe('forest');

    const bad = importBiomeConfigJson(
      JSON.stringify({ ...BIOME_TERRAIN_PRESETS[0], waterLevel: 5 }),
    );
    expect(bad.valid).toBe(false);
  }, 15000);
});
