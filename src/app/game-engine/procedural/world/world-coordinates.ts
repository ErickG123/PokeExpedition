import { Vec3, vec3 } from '../../domain';
import { WorldGrid } from '../biomes/biome-terrain.model';
import { GridPoint } from './world-generator.model';

/**
 * Pure grid <-> world coordinate conversion and border-safe height sampling.
 * Grid tile (tx, tz) maps to centered world XZ = ((tx - width/2) * tileSize, (tz - height/2) * tileSize).
 */
export function sampleGridHeightAtTile(tileX: number, tileZ: number, grid: WorldGrid): number {
  const clampedX = Math.max(0, Math.min(grid.width - 1, Math.round(tileX)));
  const clampedZ = Math.max(0, Math.min(grid.height - 1, Math.round(tileZ)));
  return grid.tiles[clampedZ * grid.width + clampedX]?.height ?? 0;
}

export function gridTileToWorld(tileX: number, tileZ: number, grid: WorldGrid, tileSize = 1): Vec3 {
  const safeSize = tileSize > 0 ? tileSize : 1;
  const x = (tileX - grid.width / 2) * safeSize;
  const z = (tileZ - grid.height / 2) * safeSize;
  const y = sampleGridHeightAtTile(tileX, tileZ, grid);
  return vec3(x, y, z);
}

export function worldPositionToGrid(
  worldX: number,
  worldZ: number,
  grid: WorldGrid,
  tileSize = 1,
): GridPoint {
  const safeSize = tileSize > 0 ? tileSize : 1;
  const tileX = Math.max(
    0,
    Math.min(grid.width - 1, Math.round(worldX / safeSize + grid.width / 2)),
  );
  const tileZ = Math.max(
    0,
    Math.min(grid.height - 1, Math.round(worldZ / safeSize + grid.height / 2)),
  );
  return { tileX, tileZ };
}

export function sampleGridHeight(
  worldX: number,
  worldZ: number,
  grid: WorldGrid,
  tileSize = 1,
): number {
  const { tileX, tileZ } = worldPositionToGrid(worldX, worldZ, grid, tileSize);
  return sampleGridHeightAtTile(tileX, tileZ, grid);
}
