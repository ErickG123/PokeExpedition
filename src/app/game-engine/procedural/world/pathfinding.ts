import { WorldGrid } from '../biomes/biome-terrain.model';
import { GridPoint } from './world-generator.model';

const DIRS_8: readonly { dx: number; dz: number; cost: number }[] = [
  { dx: 1, dz: 0, cost: 1 },
  { dx: -1, dz: 0, cost: 1 },
  { dx: 0, dz: 1, cost: 1 },
  { dx: 0, dz: -1, cost: 1 },
  { dx: 1, dz: 1, cost: Math.SQRT2 },
  { dx: 1, dz: -1, cost: Math.SQRT2 },
  { dx: -1, dz: 1, cost: Math.SQRT2 },
  { dx: -1, dz: -1, cost: Math.SQRT2 },
];

function isWalkableAt(
  grid: WorldGrid,
  x: number,
  z: number,
  blockedSet?: ReadonlySet<number>,
): boolean {
  if (x < 0 || z < 0 || x >= grid.width || z >= grid.height) {
    return false;
  }
  const idx = z * grid.width + x;
  if (blockedSet?.has(idx)) {
    return false;
  }
  return grid.tiles[idx]?.walkable ?? false;
}

/**
 * Deterministic A* pathfinder on WorldGrid.
 * Prevents diagonal corner-cutting across non-walkable orthogonal neighbors.
 */
export function findPathAStar(
  grid: WorldGrid,
  start: GridPoint,
  goal: GridPoint,
  blockedSet?: ReadonlySet<number>,
): readonly GridPoint[] | null {
  if (
    !isWalkableAt(grid, start.tileX, start.tileZ, blockedSet) ||
    !isWalkableAt(grid, goal.tileX, goal.tileZ, blockedSet)
  ) {
    return null;
  }

  const total = grid.width * grid.height;
  const gScore = new Float64Array(total).fill(Number.POSITIVE_INFINITY);
  const fScore = new Float64Array(total).fill(Number.POSITIVE_INFINITY);
  const cameFrom = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);
  const inOpen = new Uint8Array(total);

  const startIdx = start.tileZ * grid.width + start.tileX;
  const goalIdx = goal.tileZ * grid.width + goal.tileX;

  gScore[startIdx] = 0;
  fScore[startIdx] = Math.hypot(goal.tileX - start.tileX, goal.tileZ - start.tileZ);
  const open: number[] = [startIdx];
  inOpen[startIdx] = 1;

  while (open.length > 0) {
    let bestPos = 0;
    let bestF = fScore[open[0]];
    for (let i = 1; i < open.length; i++) {
      const f = fScore[open[i]];
      if (f < bestF) {
        bestF = f;
        bestPos = i;
      }
    }

    const current = open[bestPos];
    open.splice(bestPos, 1);
    inOpen[current] = 0;

    if (current === goalIdx) {
      const path: GridPoint[] = [];
      let cur = current;
      while (cur !== -1) {
        path.push({ tileX: cur % grid.width, tileZ: Math.floor(cur / grid.width) });
        cur = cameFrom[cur];
      }
      path.reverse();
      return path;
    }

    closed[current] = 1;
    const cx = current % grid.width;
    const cz = Math.floor(current / grid.width);

    for (const dir of DIRS_8) {
      const nx = cx + dir.dx;
      const nz = cz + dir.dz;
      if (!isWalkableAt(grid, nx, nz, blockedSet)) {
        continue;
      }
      // Prevent diagonal corner-cutting through solid obstacles
      if (dir.dx !== 0 && dir.dz !== 0) {
        if (
          !isWalkableAt(grid, cx + dir.dx, cz, blockedSet) ||
          !isWalkableAt(grid, cx, cz + dir.dz, blockedSet)
        ) {
          continue;
        }
      }

      const nIdx = nz * grid.width + nx;
      if (closed[nIdx]) {
        continue;
      }

      const slopePenalty = Math.abs(grid.tiles[nIdx].height - grid.tiles[current].height) * 0.6;
      const tentativeG = gScore[current] + dir.cost + slopePenalty;
      if (tentativeG < gScore[nIdx]) {
        cameFrom[nIdx] = current;
        gScore[nIdx] = tentativeG;
        fScore[nIdx] = tentativeG + Math.hypot(goal.tileX - nx, goal.tileZ - nz);
        if (!inOpen[nIdx]) {
          open.push(nIdx);
          inOpen[nIdx] = 1;
        }
      }
    }
  }

  return null;
}

/** Computes all tile indices reachable from start via BFS (respecting no diagonal corner-cutting). */
export function computeReachableSet(
  grid: WorldGrid,
  start: GridPoint,
  blockedSet?: ReadonlySet<number>,
): Set<number> {
  const reachable = new Set<number>();
  if (!isWalkableAt(grid, start.tileX, start.tileZ, blockedSet)) {
    return reachable;
  }

  const startIdx = start.tileZ * grid.width + start.tileX;
  const queue: number[] = [startIdx];
  reachable.add(startIdx);
  let head = 0;

  while (head < queue.length) {
    const cur = queue[head++];
    const cx = cur % grid.width;
    const cz = Math.floor(cur / grid.width);

    for (const dir of DIRS_8) {
      const nx = cx + dir.dx;
      const nz = cz + dir.dz;
      if (!isWalkableAt(grid, nx, nz, blockedSet)) {
        continue;
      }
      if (dir.dx !== 0 && dir.dz !== 0) {
        if (
          !isWalkableAt(grid, cx + dir.dx, cz, blockedSet) ||
          !isWalkableAt(grid, cx, cz + dir.dz, blockedSet)
        ) {
          continue;
        }
      }
      const nIdx = nz * grid.width + nx;
      if (!reachable.has(nIdx)) {
        reachable.add(nIdx);
        queue.push(nIdx);
      }
    }
  }

  return reachable;
}
