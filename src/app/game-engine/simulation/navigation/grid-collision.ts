import { WorldGrid, findPathAStar } from '../../procedural';
import { GridPoint, WorldDescriptor } from '../../procedural/world/world-generator.model';
import {
  ClickToMoveState,
  ClickToMoveStepResult,
  GridMoveResult,
  WorldCircleCollider,
} from './grid-collision.model';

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

/**
 * Builds physical circle colliders from WorldDescriptor placements.
 * Tree colliders use trunk radius (~0.36) rather than canopy radius so players can walk under canopies.
 */
export function buildWorldCircleColliders(world: WorldDescriptor): readonly WorldCircleCollider[] {
  const colliders: WorldCircleCollider[] = [];
  for (const p of world.placements) {
    if (!p.solid) continue;
    const isTree = p.presetId.startsWith('tree-');
    const physicalRadius = isTree
      ? 0.36
      : p.presetId === 'bush'
        ? 0.32
        : p.presetId === 'chest'
          ? 0.42
          : Math.max(0.28, Math.min(0.6, p.colliderRadius * 0.72));
    colliders.push({
      id: p.id,
      presetId: p.presetId,
      x: p.position.x,
      z: p.position.z,
      radius: physicalRadius,
    });
  }
  return colliders;
}

function isPositionValidWithColliders(
  worldX: number,
  worldZ: number,
  entityRadius: number,
  grid: WorldGrid,
  colliders: readonly WorldCircleCollider[],
): boolean {
  if (!isCircleWalkable(worldX, worldZ, entityRadius, grid)) {
    return false;
  }
  for (let i = 0; i < colliders.length; i++) {
    const c = colliders[i];
    const minDist = entityRadius + c.radius;
    const dx = worldX - c.x;
    const dz = worldZ - c.z;
    if (dx * dx + dz * dz < minDist * minDist) {
      return false;
    }
  }
  return true;
}

/**
 * Sub-stepped circle movement resolution with smooth tangential sliding against
 * terrain water/walls and physical trunk/rock circle colliders (prevents tunneling & jitter).
 */
export function resolveEntityCircleMovement(
  posX: number,
  posZ: number,
  vx: number,
  vz: number,
  dtSeconds: number,
  entityRadius: number,
  grid: WorldGrid,
  colliders: readonly WorldCircleCollider[],
): GridMoveResult {
  const clampedDt = Math.min(0.05, Math.max(0, dtSeconds));
  const totalDx = vx * clampedDt;
  const totalDz = vz * clampedDt;
  const totalDist = Math.hypot(totalDx, totalDz);

  if (totalDist < 1e-6) {
    return {
      x: posX,
      z: posZ,
      y: sampleTerrainHeight(posX, posZ, grid),
      blockedX: false,
      blockedZ: false,
    };
  }

  const steps = Math.max(1, Math.ceil(totalDist / 0.16));
  const stepDx = totalDx / steps;
  const stepDz = totalDz / steps;

  let curX = posX;
  let curZ = posZ;
  let blockedX = false;
  let blockedZ = false;

  for (let s = 0; s < steps; s++) {
    const nextX = curX + stepDx;
    const nextZ = curZ + stepDz;
    if (isPositionValidWithColliders(nextX, nextZ, entityRadius, grid, colliders)) {
      curX = nextX;
      curZ = nextZ;
      continue;
    }

    // Axis-separated sliding
    if (
      Math.abs(stepDx) > 1e-6 &&
      isPositionValidWithColliders(nextX, curZ, entityRadius, grid, colliders)
    ) {
      curX = nextX;
      blockedZ = true;
    } else if (
      Math.abs(stepDz) > 1e-6 &&
      isPositionValidWithColliders(curX, nextZ, entityRadius, grid, colliders)
    ) {
      curZ = nextZ;
      blockedX = true;
    } else {
      // Tangential push-out along nearest collider normal for smooth circular sliding around trunks/rocks
      let slid = false;
      for (let i = 0; i < colliders.length; i++) {
        const c = colliders[i];
        const nx = nextX - c.x;
        const nz = nextZ - c.z;
        const dist = Math.hypot(nx, nz);
        const minDist = entityRadius + c.radius;
        if (dist > 1e-4 && dist < minDist) {
          const ux = nx / dist;
          const uz = nz / dist;
          const pushX = c.x + ux * (minDist + 0.005);
          const pushZ = c.z + uz * (minDist + 0.005);
          if (isPositionValidWithColliders(pushX, pushZ, entityRadius, grid, colliders)) {
            curX = pushX;
            curZ = pushZ;
            slid = true;
            break;
          }
        }
      }
      if (!slid) {
        blockedX = true;
        blockedZ = true;
      }
    }
  }

  return {
    x: curX,
    z: curZ,
    y: sampleTerrainHeight(curX, curZ, grid),
    blockedX,
    blockedZ,
  };
}
