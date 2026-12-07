import { createSeedValue } from '../../domain';
import { BIOME_TERRAIN_PRESETS, generateWorldGrid } from '../../procedural';
import {
  computeClickToMoveStep,
  createClickToMovePlan,
  gridToWorld,
  resolveGridMovementWithSliding,
} from './grid-collision';

describe('Grid Collision & Click-to-Move Navigation', () => {
  function makeFlatWalkableGrid() {
    const base = generateWorldGrid(BIOME_TERRAIN_PRESETS[0], createSeedValue(1));
    const tiles = base.tiles.map((t) => ({ ...t, walkable: true, water: false, height: 0.4 }));
    return { ...base, tiles };
  }

  it('supports 8-direction movement, wall/water blocking, axis sliding, and extreme delta clamping', () => {
    const grid = makeFlatWalkableGrid();
    const wallTile = { tileX: 33, tileZ: 32 };
    const waterTile = { tileX: 32, tileZ: 33 };
    const tiles = [...grid.tiles];
    tiles[wallTile.tileZ * grid.width + wallTile.tileX] = {
      ...tiles[wallTile.tileZ * grid.width + wallTile.tileX],
      walkable: false,
    };
    tiles[waterTile.tileZ * grid.width + waterTile.tileX] = {
      ...tiles[waterTile.tileZ * grid.width + waterTile.tileX],
      water: true,
    };
    const testGrid = { ...grid, tiles };
    const origin = gridToWorld(32, 32, testGrid); // (0, 0)

    // Move diagonally (+X blocked by wall, +Z blocked by water, -X/-Z open)
    const open = resolveGridMovementWithSliding(origin.x, origin.z, -4, -4, 0.05, 0.3, testGrid);
    expect(open.blockedX).toBe(false);
    expect(open.blockedZ).toBe(false);
    expect(open.y).toBeCloseTo(0.4, 3);

    // Moving +X and -Z: X is blocked by wall at (33,32), but Z slides freely!
    const slide = resolveGridMovementWithSliding(origin.x, origin.z, 5, -5, 0.1, 0.3, testGrid);
    expect(slide.blockedX).toBe(true);
    expect(slide.blockedZ).toBe(false);
    expect(slide.z).toBeLessThan(origin.z);

    // Extreme delta (5.0s) is clamped to 0.1s max step so player cannot tunnel
    const extreme = resolveGridMovementWithSliding(origin.x, origin.z, -5, 0, 5.0, 0.3, testGrid);
    expect(Math.abs(extreme.x - origin.x)).toBeLessThanOrEqual(0.51);
  });

  it('plans click-to-move A* routes and replans automatically when a waypoint becomes blocked', () => {
    const grid = makeFlatWalkableGrid();
    const startW = gridToWorld(28, 32, grid);
    const goalW = gridToWorld(34, 32, grid);

    const plan = createClickToMovePlan(startW.x, startW.z, goalW.x, goalW.z, grid);
    expect(plan).not.toBeNull();
    expect(plan!.waypoints.length).toBeGreaterThan(2);

    // Block the next waypoint dynamically -> computeClickToMoveStep must replan around it!
    const blockedWp = plan!.waypoints[plan!.waypointIndex];
    const blockedSet = new Set<number>([blockedWp.tileZ * grid.width + blockedWp.tileX]);
    const step = computeClickToMoveStep(startW.x, startW.z, plan!, 4, grid, blockedSet);

    expect(step.replanned).toBe(true);
    expect(step.nextState).not.toBeNull();
    expect(Math.hypot(step.vx, step.vz)).toBeCloseTo(4, 2);
  });
});
