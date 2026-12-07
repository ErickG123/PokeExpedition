import {
  containsPoint,
  createBiomeId,
  createEntityId,
  createInitialClockState,
  createSeedValue,
  createSpeciesId,
  vec2,
  vec3,
} from './index';

describe('Domain contracts', () => {
  it('normalizes seed values into unsigned 32-bit integers', () => {
    expect(createSeedValue(42.9)).toBe(42);
    expect(createSeedValue(-1)).toBe(4294967295);
    expect(createSeedValue(Number.NaN)).toBe(0);
  });

  it('creates branded identifiers and vectors', () => {
    expect(createEntityId('ent-1')).toBe('ent-1');
    expect(createSpeciesId('sp-001')).toBe('sp-001');
    expect(createBiomeId('forest')).toBe('forest');
    expect(vec2(3, 4)).toEqual({ x: 3, y: 4 });
    expect(vec3(1, 2, 3)).toEqual({ x: 1, y: 2, z: 3 });
  });

  it('checks 2D bounds containment accurately', () => {
    const bounds = { minX: 0, minY: 0, maxX: 10, maxY: 10 };
    expect(containsPoint(bounds, vec2(5, 5))).toBe(true);
    expect(containsPoint(bounds, vec2(0, 10))).toBe(true);
    expect(containsPoint(bounds, vec2(-1, 5))).toBe(false);
  });

  it('creates initial simulation clock state at tick 0', () => {
    const clock = createInitialClockState();
    expect(clock.tick).toBe(0);
    expect(clock.elapsedSeconds).toBe(0);
    expect(clock.fixedDeltaSeconds).toBeCloseTo(1 / 60, 6);
  });
});
