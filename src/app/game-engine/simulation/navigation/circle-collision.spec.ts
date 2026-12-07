import { describe, expect, it } from 'vitest';
import { createSeedValue } from '../../domain';
import { BIOME_TERRAIN_PRESETS, composeWorld } from '../../procedural';
import { buildWorldCircleColliders, resolveEntityCircleMovement } from './grid-collision';

describe('Sub-stepped Circle Colliders & Multi-seed Consistency (BUG-003)', () => {
  it('separates tree trunk radius (0.36) from visual canopy and slides smoothly without tunneling', () => {
    const world = composeWorld(BIOME_TERRAIN_PRESETS[0], createSeedValue(2026));
    const colliders = buildWorldCircleColliders(world);
    const tree = colliders.find((c) => c.presetId.startsWith('tree-'));
    expect(tree).toBeDefined();
    expect(tree!.radius).toBeCloseTo(0.36, 2);

    // Walking right next to canopy edge (distance 0.8 from trunk center) should NOT be blocked
    const nearCanopy = resolveEntityCircleMovement(
      tree!.x + 0.85,
      tree!.z,
      0,
      3.4,
      0.016,
      0.34,
      world.grid,
      colliders,
    );
    expect(nearCanopy.z).not.toBe(tree!.z);

    // High velocity toward trunk center must NOT tunnel through trunk
    const ramTrunk = resolveEntityCircleMovement(
      tree!.x - 0.8,
      tree!.z,
      40,
      0,
      0.05,
      0.34,
      world.grid,
      colliders,
    );
    expect(Math.hypot(ramTrunk.x - tree!.x, ramTrunk.z - tree!.z)).toBeGreaterThanOrEqual(
      0.34 + tree!.radius - 0.02,
    );
  });

  it('produces valid colliders across seeds 2026, 4040, 7777, and 9001', () => {
    for (const s of [2026, 4040, 7777, 9001]) {
      const world = composeWorld(BIOME_TERRAIN_PRESETS[0], createSeedValue(s));
      const colliders = buildWorldCircleColliders(world);
      expect(colliders.length).toBeGreaterThan(10);
      for (const c of colliders) {
        expect(Number.isFinite(c.x)).toBe(true);
        expect(Number.isFinite(c.z)).toBe(true);
        expect(c.radius).toBeGreaterThan(0);
      }
    }
  });
});
