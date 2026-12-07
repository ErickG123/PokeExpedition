import { createBiomeId, createRandomStream, createSeedValue } from '../domain';
import {
  AssetRecipe,
  ProceduralDescriptorCache,
  createDefaultProceduralRegistry,
  fbm2D,
  generateJitteredGridPoints,
  pickWeighted,
  sampleDensityCurve,
  validateAssetRecipe,
  validateBiomeProfile,
  valueNoise2D,
} from './index';

const SAMPLE_RECIPE: AssetRecipe = {
  id: 'marker-waystone',
  family: 'markers',
  generatorType: 'geometric-marker',
  generatorVersion: '1.0.0',
  maxTriangles: 100,
  maxInstances: 32,
  params: { height: 1.4 },
};

describe('Procedural Core (Headless)', () => {
  it('generates identical descriptors and manifests for repeated recipe + seed and varies by seed', () => {
    const registryA = createDefaultProceduralRegistry();
    const registryB = createDefaultProceduralRegistry();

    const seed1 = createSeedValue(1001);
    const seed2 = createSeedValue(2002);

    const resA = registryA.generateAsset(SAMPLE_RECIPE, seed1, { variant: 'v1', chunkKey: '0_0' });
    const resB = registryB.generateAsset(SAMPLE_RECIPE, seed1, { variant: 'v1', chunkKey: '0_0' });
    const resDiff = registryB.generateAsset(SAMPLE_RECIPE, seed2, {
      variant: 'v1',
      chunkKey: '0_0',
    });

    expect(resA.ok).toBe(true);
    expect(resB.ok).toBe(true);
    expect(resA.definition?.descriptorHash).toBe(resB.definition?.descriptorHash);
    expect(resA.manifest?.descriptorHash).toBe(resB.manifest?.descriptorHash);
    expect(resA.definition?.primitives).toEqual(resB.definition?.primitives);

    expect(resDiff.ok).toBe(true);
    expect(resDiff.definition?.descriptorHash).not.toBe(resA.definition?.descriptorHash);
  });

  it('uses canonical cache and evicts oldest entries when memory budget is exceeded', () => {
    const cache = new ProceduralDescriptorCache(1500);
    const registry = createDefaultProceduralRegistry(cache);

    const first = registry.generateAsset(SAMPLE_RECIPE, createSeedValue(1));
    const second = registry.generateAsset(SAMPLE_RECIPE, createSeedValue(1));
    expect(first.fromCache).toBe(false);
    expect(second.fromCache).toBe(true);

    // Fill cache beyond 1500 bytes to verify bounded memory eviction
    for (let s = 2; s <= 10; s++) {
      registry.generateAsset(SAMPLE_RECIPE, createSeedValue(s));
    }
    expect(cache.getMemoryUsageBytes()).toBeLessThanOrEqual(1500);
  });

  it('rejects NaN, Infinity, invalid triangle limits, and invalid biome profiles with clear messages', () => {
    const nanResult = validateAssetRecipe({
      ...SAMPLE_RECIPE,
      params: { height: Number.NaN },
    });
    expect(nanResult.valid).toBe(false);
    expect(nanResult.errors[0]).toContain('NaN/Infinity');

    const infResult = validateAssetRecipe({
      ...SAMPLE_RECIPE,
      maxTriangles: Number.POSITIVE_INFINITY,
    });
    expect(infResult.valid).toBe(false);

    const biomeResult = validateBiomeProfile({
      id: createBiomeId('forest'),
      name: '',
      version: 'bad',
      baseColorHex: 'green',
      elevationScale: -1,
      moistureScale: 0,
      densityCurve: [],
      allowedAssetIds: [],
    });
    expect(biomeResult.valid).toBe(false);
    expect(biomeResult.errors.length).toBeGreaterThanOrEqual(4);
  });

  it('produces deterministic 2D noise, fBm, weighted picks, density curves, and spatial points', () => {
    const seed = createSeedValue(777);
    expect(valueNoise2D(seed, 3.25, -1.5)).toBe(valueNoise2D(seed, 3.25, -1.5));
    const fbm = fbm2D(seed, 2.4, 5.1, { octaves: 4 });
    expect(fbm).toBeGreaterThanOrEqual(0);
    expect(fbm).toBeLessThanOrEqual(1);

    const rngA = createRandomStream('sample-seed');
    const rngB = createRandomStream('sample-seed');
    const opts = [
      { value: 'oak', weight: 70 },
      { value: 'pine', weight: 30 },
    ] as const;
    expect(pickWeighted(rngA, opts)).toBe(pickWeighted(rngB, opts));

    const curve = [
      { t: 0, density: 0.1 },
      { t: 1, density: 0.9 },
    ];
    expect(sampleDensityCurve(curve, 0.5)).toBeCloseTo(0.5, 5);

    const ptsA = generateJitteredGridPoints(
      createRandomStream(99),
      { minX: 0, minY: 0, maxX: 4, maxY: 4 },
      2,
    );
    const ptsB = generateJitteredGridPoints(
      createRandomStream(99),
      { minX: 0, minY: 0, maxX: 4, maxY: 4 },
      2,
    );
    expect(ptsA).toEqual(ptsB);
    expect(ptsA.length).toBe(4);
  });
});
