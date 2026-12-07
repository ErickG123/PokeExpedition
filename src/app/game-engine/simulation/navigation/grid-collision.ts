import { WorldGrid, findPathAStar } from '../../procedural';
import { GridPoint } from '../../procedural/world/world-generator.model';
import { ClickToMoveState, ClickToMoveStepResult, GridMoveResult } from './grid-collision.model';

export function worldToGrid(worldX: number, worldZ: number, grid: WorldGrid): GridPoint {
  const tx = Math.max(0, Math.min(grid.width - 1, Math.round(worldX + grid.width / 2)));
  const tz = Math.max(0, Math.min(grid.height - 1, Math.round(worldZ + grid.height / 2)));
  return { tileX: tx, tileZ: tz };
}

export function gridToWorld(
  tileX: number,
  tileZ: number,
  grid: WorldGrid,
): { x: number; z: number } {
  return {
    x: tileX - grid.width / 2,
    z: tileZ - grid.height / 2,
  };
}

export function sampleTerrainHeight(worldX: number, worldZ: number, grid: WorldGrid): number {
  const { tileX, tileZ } = worldToGrid(worldX, worldZ, grid);
  return grid.tiles[tileZ * grid.width + tileX]?.height ?? 0;
}

export function isCircleWalkable(
  worldX: number,
  worldZ: number,
  radius: number,
  grid: WorldGrid,
  solidBlockedTiles?: ReadonlySet<number>,
): boolean {
  const halfW = grid.width / 2;
  const halfH = grid.height / 2;
  const minTx = Math.floor(worldX - radius + halfW + 0.5);
  const maxTx = Math.floor(worldX + radius + halfW + 0.5);
  const minTz = Math.floor(worldZ - radius + halfH + 0.5);
  const maxTz = Math.floor(worldZ + radius + halfH + 0.5);

  for (let tz = minTz; tz <= maxTz; tz++) {
    for (let tx = minTx; tx <= maxTx; tx++) {
      if (tx < 0 || tz < 0 || tx >= grid.width || tz >= grid.height) {
        return false;
      }
      const idx = tz * grid.width + tx;
      const tile = grid.tiles[idx];
      if (!tile || !tile.walkable || tile.water) {
        return false;
      }
      if (solidBlockedTiles?.has(idx)) {
        return false;
      }
    }
  }
  return true;
}

/**
 * Resolves 2D XZ movement against WorldGrid + solid obstacles with axis-separated sliding
 * and clamped step delta so extreme frame times cannot tunnel through walls.
 */
export function resolveGridMovementWithSliding(
  posX: number,
  posZ: number,
  vx: number,
  vz: number,
  dtSeconds: number,
  radius: number,
  grid: WorldGrid,
  solidBlockedTiles?: ReadonlySet<number>,
): GridMoveResult {
  const clampedDt = Math.max(0, Math.min(0.1, dtSeconds));
  const stepX = vx * clampedDt;
  const stepZ = vz * clampedDt;

  let nextX = posX;
  let nextZ = posZ;
  let blockedX = false;
  let blockedZ = false;

  if (stepX !== 0) {
    if (isCircleWalkable(posX + stepX, nextZ, radius, grid, solidBlockedTiles)) {
      nextX = posX + stepX;
    } else {
      blockedX = true;
    }
  }

  if (stepZ !== 0) {
    if (isCircleWalkable(nextX, posZ + stepZ, radius, grid, solidBlockedTiles)) {
      nextZ = posZ + stepZ;
    } else {
      blockedZ = true;
    }
  }

  return {
    x: nextX,
    z: nextZ,
    y: sampleTerrainHeight(nextX, nextZ, grid),
    blockedX,
    blockedZ,
  };
}

export function createClickToMovePlan(
  fromWorldX: number,
  fromWorldZ: number,
  targetWorldX: number,
  targetWorldZ: number,
  grid: WorldGrid,
  solidBlockedTiles?: ReadonlySet<number>,
): ClickToMoveState | null {
  const start = worldToGrid(fromWorldX, fromWorldZ, grid);
  const goal = worldToGrid(targetWorldX, targetWorldZ, grid);
  const path = findPathAStar(grid, start, goal, solidBlockedTiles);
  if (!path || path.length === 0) {
    return null;
  }
  return {
    targetTile: goal,
    waypoints: path,
    waypointIndex: path.length > 1 ? 1 : 0,
  };
}

export function computeClickToMoveStep(
  posX: number,
  posZ: number,
  state: ClickToMoveState,
  speed: number,
  grid: WorldGrid,
  solidBlockedTiles?: ReadonlySet<number>,
): ClickToMoveStepResult {
  if (state.waypointIndex >= state.waypoints.length) {
    return { vx: 0, vz: 0, nextState: null, replanned: false };
  }

  const wp = state.waypoints[state.waypointIndex];
  const wpIdx = wp.tileZ * grid.width + wp.tileX;
  const wpTile = grid.tiles[wpIdx];

  // Replan if next waypoint became blocked
  if (!wpTile || !wpTile.walkable || wpTile.water || solidBlockedTiles?.has(wpIdx)) {
    const start = worldToGrid(posX, posZ, grid);
    const newPath = findPathAStar(grid, start, state.targetTile, solidBlockedTiles);
    if (!newPath || newPath.length === 0) {
      return { vx: 0, vz: 0, nextState: null, replanned: true };
    }
    const replannedState: ClickToMoveState = {
      targetTile: state.targetTile,
      waypoints: newPath,
      waypointIndex: newPath.length > 1 ? 1 : 0,
    };
    const nextWp = replannedState.waypoints[replannedState.waypointIndex];
    const targetWorld = gridToWorld(nextWp.tileX, nextWp.tileZ, grid);
    const dx = targetWorld.x - posX;
    const dz = targetWorld.z - posZ;
    const dist = Math.hypot(dx, dz) || 1;
    return {
      vx: (dx / dist) * speed,
      vz: (dz / dist) * speed,
      nextState: replannedState,
      replanned: true,
    };
  }

  const targetWorld = gridToWorld(wp.tileX, wp.tileZ, grid);
  const dx = targetWorld.x - posX;
  const dz = targetWorld.z - posZ;
  const dist = Math.hypot(dx, dz);

  if (dist <= 0.25) {
    const nextIndex = state.waypointIndex + 1;
    if (nextIndex >= state.waypoints.length) {
      return { vx: 0, vz: 0, nextState: null, replanned: false };
    }
    return computeClickToMoveStep(
      posX,
      posZ,
      { ...state, waypointIndex: nextIndex },
      speed,
      grid,
      solidBlockedTiles,
    );
  }

  return {
    vx: (dx / dist) * speed,
    vz: (dz / dist) * speed,
    nextState: state,
    replanned: false,
  };
}
