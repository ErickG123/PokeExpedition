import { ProceduralVfxPool, getAtmosphereForBiome } from './vfx-pool';

describe('ProceduralVfxPool & Biome Atmosphere', () => {
  it('bounds active particles to pool capacity, expires particles, and honors reducedMotion', () => {
    const pool = new ProceduralVfxPool(8);
    for (let i = 0; i < 16; i++) {
      expect(pool.spawn('leaf', i, 0, 0, 0, 1, 0, 0.25)).toBe(true);
    }
    expect(pool.getActiveCount()).toBe(8);

    pool.step(0.1);
    pool.step(0.1);
    pool.step(0.1);
    expect(pool.getActiveCount()).toBe(0);

    pool.setReducedMotion(true);
    expect(pool.spawn('spark', 0, 0, 0)).toBe(false);
    expect(pool.getActiveCount()).toBe(0);

    expect(getAtmosphereForBiome('cave').daylightMultiplier).toBeLessThan(1);
  });
});
