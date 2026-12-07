import { vec3 } from '../domain';
import {
  clampCameraTarget,
  clientToNdc,
  computeOrthoFrustum,
  dampFollow,
  gridToWorld,
  worldToGrid,
} from './camera-math';

describe('Camera Math & Coordinate Conversions', () => {
  it('computes aspect-preserving orthographic frustum', () => {
    const frustum = computeOrthoFrustum(1600, 800, 12, 2);
    expect(frustum.top).toBe(3);
    expect(frustum.bottom).toBe(-3);
    expect(frustum.right).toBe(6);
    expect(frustum.left).toBe(-6);
    expect((frustum.right - frustum.left) / (frustum.top - frustum.bottom)).toBeCloseTo(2, 5);
  });

  it('converts between world XZ (Y-up, 1 tile = 1 unit) and grid coordinates', () => {
    const grid = worldToGrid(vec3(3.4, 0, -2.2));
    expect(grid).toEqual({ tileX: 3, tileZ: -2 });
    expect(gridToWorld(grid.tileX, grid.tileZ)).toEqual(vec3(3, 0, -2));
  });

  it('converts client pointer coordinates to NDC and clamps/damps camera target', () => {
    const ndcCenter = clientToNdc(200, 100, 100, 50, 200, 100);
    expect(ndcCenter).toEqual({ x: 0, y: 0 });

    const clamped = clampCameraTarget(vec3(50, 0, -40), {
      minX: -10,
      minY: -10,
      maxX: 10,
      maxY: 10,
    });
    expect(clamped).toEqual(vec3(10, 0, -10));

    const followed = dampFollow(vec3(0, 0, 0), vec3(10, 0, 0), 8, 0.1);
    expect(followed.x).toBeGreaterThan(0);
    expect(followed.x).toBeLessThan(10);
  });
});
