import { createSeedValue } from '../../domain';
import {
  VEGETATION_ROCKS_PRESETS,
  createExtendedProceduralRegistry,
  generateAssetInstanceBatch,
} from '../index';

describe('Vegetation, Rocks & Resources Procedural Generators', () => {
  it('generates valid deterministic AssetDefinitions with foot pivot y=0 for all 11 presets', () => {
    expect(VEGETATION_ROCKS_PRESETS.length).toBe(11);
    const registry = createExtendedProceduralRegistry();
    const seedA = createSeedValue(101);
    const seedB = createSeedValue(102);

    for (const preset of VEGETATION_ROCKS_PRESETS) {
      const resA1 = registry.generateAsset(preset.recipe, seedA);
      const resA2 = registry.generateAsset(preset.recipe, seedA);
      const resB = registry.generateAsset(preset.recipe, seedB);

      expect(resA1.ok).toBe(true);
      expect(resA1.definition?.bounds.min.y).toBe(0);
      expect(resA1.definition?.bounds.max.y).toBeGreaterThan(0);
      expect(resA1.definition?.descriptorHash).toBe(resA2.definition?.descriptorHash);
      expect(resB.ok).toBe(true);
    }
  });

  it('generates deterministic 520+ instance batch for stress testing', () => {
    const pine = VEGETATION_ROCKS_PRESETS[0].recipe;
    const batchA = generateAssetInstanceBatch(pine, createSeedValue(42), 520, {
      minX: -20,
      minY: -20,
      maxX: 20,
      maxY: 20,
    });
    const batchB = generateAssetInstanceBatch(pine, createSeedValue(42), 520, {
      minX: -20,
      minY: -20,
      maxX: 20,
      maxY: 20,
    });

    expect(batchA.length).toBe(520);
    expect(batchA).toEqual(batchB);
  });
});
