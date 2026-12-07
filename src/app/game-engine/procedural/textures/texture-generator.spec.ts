import { createSeedValue } from '../../domain';
import {
  MAX_TEXTURE_RESOLUTION,
  TEXTURE_PRESETS,
  buildTextureAtlas,
  exportTextureRecipeJson,
  generateTextureBuffer,
  generateTrailMaskBuffer,
  importTextureRecipeJson,
  periodicFbm2D,
  periodicValueNoise2D,
} from '../index';

describe('Procedural Texture Generator (Pure)', () => {
  it('guarantees exact periodic sampling at tile boundaries (seamless tiling)', () => {
    const seed = createSeedValue(555);
    const period = 8;

    expect(periodicValueNoise2D(seed, 1.35, 2.75, period, period)).toBeCloseTo(
      periodicValueNoise2D(seed, 1.35 + period, 2.75 + period, period, period),
      10,
    );

    expect(periodicFbm2D(seed, 0.125, 0.25, 4)).toBeCloseTo(
      periodicFbm2D(seed, 1.125, 1.25, 4),
      10,
    );
  });

  it('generates deterministic RGBA buffers for all 9 presets and varies by seed', () => {
    expect(TEXTURE_PRESETS.length).toBe(9);
    const seedA = createSeedValue(1024);
    const seedB = createSeedValue(1025);

    for (const preset of TEXTURE_PRESETS) {
      const bufA1 = generateTextureBuffer(preset.recipe, seedA);
      const bufA2 = generateTextureBuffer(preset.recipe, seedA);
      const bufB = generateTextureBuffer(preset.recipe, seedB);

      expect(bufA1.bufferHash).toBe(bufA2.bufferHash);
      expect(bufA1.rgba).toEqual(bufA2.rgba);
      expect(bufA1.bufferHash).not.toBe(bufB.bufferHash);
    }
  });

  it('packs padded texture atlas, generates trail masks, and validates JSON export/import', () => {
    const seed = createSeedValue(77);
    const grass = generateTextureBuffer(TEXTURE_PRESETS[0].recipe, seed);
    const dirt = generateTextureBuffer(TEXTURE_PRESETS[1].recipe, seed);

    const atlas = buildTextureAtlas(
      [
        { id: 'grass', buffer: grass },
        { id: 'dirt', buffer: dirt },
      ],
      2,
    );
    expect(atlas.regions.length).toBe(2);
    expect(atlas.width).toBe(2 * (64 + 4));

    const mask = generateTrailMaskBuffer(64, seed);
    expect(mask.width).toBe(64);
    expect(mask.rgba.length).toBe(64 * 64 * 4);

    const json = exportTextureRecipeJson(TEXTURE_PRESETS[0].recipe);
    const imported = importTextureRecipeJson(json);
    expect(imported.valid).toBe(true);
    expect(imported.value).toEqual(TEXTURE_PRESETS[0].recipe);

    const invalid = importTextureRecipeJson(
      JSON.stringify({ ...TEXTURE_PRESETS[0].recipe, resolution: 1024 }),
    );
    expect(invalid.valid).toBe(false);
    expect(MAX_TEXTURE_RESOLUTION).toBe(256);
  });
});
