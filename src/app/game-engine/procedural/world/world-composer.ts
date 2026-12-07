import {
  SeedValue,
  canonicalStringify,
  createDerivedRandomStream,
  hashString32,
  vec3,
} from '../../domain';
import { BiomeTerrainConfig, WorldGrid, WorldTileCell } from '../biomes/biome-terrain.model';
import { generateWorldGrid } from '../biomes/terrain-generator';
import { WeightedOption } from '../models/procedural-runtime.model';
import { generateJitteredGridPoints, pickWeighted } from '../noise/sampling';
import { fbm2D } from '../noise/value-noise-2d';
import { computeReachableSet, findPathAStar } from './pathfinding';
import { SpatialHash2D } from './spatial-hash';
import {
  GridPoint,
  PathSegment,
  ScatterPaletteItem,
  WorldDescriptor,
  WorldObjectPlacement,
  WorldPoi,
} from './world-generator.model';

function tileToWorld(
  tileX: number,
  tileZ: number,
  grid: WorldGrid,
  heightOffset = 0,
): ReturnType<typeof vec3> {
  const idx = tileZ * grid.width + tileX;
  const h = grid.tiles[idx]?.height ?? 0;
  return vec3(tileX - grid.width / 2, h + heightOffset, tileZ - grid.height / 2);
}

function findNearestWalkable(grid: WorldGrid, targetX: number, targetZ: number): GridPoint {
  let best: GridPoint = { tileX: Math.floor(grid.width / 2), tileZ: Math.floor(grid.height / 2) };
  let bestDist = Number.POSITIVE_INFINITY;

  for (let z = 3; z < grid.height - 3; z++) {
    for (let x = 3; x < grid.width - 3; x++) {
      const tile = grid.tiles[z * grid.width + x];
      if (!tile.walkable || tile.water) {
        continue;
      }
      const d = Math.hypot(x - targetX, z - targetZ);
      if (d < bestDist) {
        bestDist = d;
        best = { tileX: x, tileZ: z };
      }
    }
  }
  return best;
}

function carveCorridorBetween(
  tiles: WorldTileCell[],
  width: number,
  a: GridPoint,
  b: GridPoint,
): number {
  let repairs = 0;
  let x = a.tileX;
  let z = a.tileZ;

  const carveAt = (tx: number, tz: number) => {
    for (let dz = -1; dz <= 1; dz++) {
      for (let dx = -1; dx <= 1; dx++) {
        const cx = tx + dx;
        const cz = tz + dz;
        if (cx <= 1 || cz <= 1 || cx >= width - 2 || cz >= width - 2) continue;
        const i = cz * width + cx;
        if (!tiles[i].walkable || tiles[i].water) {
          tiles[i] = {
            ...tiles[i],
            height: 0,
            water: false,
            walkable: true,
            surfaceKind: 'dirt',
          };
          repairs++;
        }
      }
    }
  };

  carveAt(x, z);
  while (x !== b.tileX) {
    x += x < b.tileX ? 1 : -1;
    carveAt(x, z);
  }
  while (z !== b.tileZ) {
    z += z < b.tileZ ? 1 : -1;
    carveAt(x, z);
  }
  return repairs;
}

/** Composes a complete, connected, validated WorldDescriptor deterministically from BiomeTerrainConfig + Seed. */
export function composeWorld(config: BiomeTerrainConfig, seed: SeedValue): WorldDescriptor {
  const tStart = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const baseGrid = generateWorldGrid(config, seed);
  const mutableTiles = [...baseGrid.tiles];
  let grid: WorldGrid = { ...baseGrid, tiles: mutableTiles };

  const poiRng = createDerivedRandomStream(seed, 'world-pois', config.id, 1);
  const scatterRng = createDerivedRandomStream(seed, 'world-scatter', config.id, 1);
  const spawnRng = createDerivedRandomStream(seed, 'world-spawns', config.id, 1);

  // 1. Place POIs (spawn in SW quadrant, clearing near center, exit/portal in NE quadrant, chest in SE)
  const w = grid.width;
  const h = grid.height;
  const spawnPt = findNearestWalkable(
    grid,
    Math.floor(w * 0.22 + poiRng.nextInt(-3, 4)),
    Math.floor(h * 0.72 + poiRng.nextInt(-3, 4)),
  );
  const clearingPt = findNearestWalkable(
    grid,
    Math.floor(w * 0.5 + poiRng.nextInt(-3, 4)),
    Math.floor(h * 0.5 + poiRng.nextInt(-3, 4)),
  );
  const exitPt = findNearestWalkable(
    grid,
    Math.floor(w * 0.78 + poiRng.nextInt(-3, 4)),
    Math.floor(h * 0.22 + poiRng.nextInt(-3, 4)),
  );
  const chestPt = findNearestWalkable(
    grid,
    Math.floor(w * 0.72 + poiRng.nextInt(-3, 4)),
    Math.floor(h * 0.72 + poiRng.nextInt(-3, 4)),
  );

  // Ensure team space around spawn (5x5 walkable clearing)
  let repairCount = 0;
  for (let dz = -2; dz <= 2; dz++) {
    for (let dx = -2; dx <= 2; dx++) {
      const tx = Math.max(2, Math.min(w - 3, spawnPt.tileX + dx));
      const tz = Math.max(2, Math.min(h - 3, spawnPt.tileZ + dz));
      const idx = tz * w + tx;
      if (!mutableTiles[idx].walkable || mutableTiles[idx].water) {
        mutableTiles[idx] = {
          ...mutableTiles[idx],
          height: 0,
          water: false,
          walkable: true,
          surfaceKind: 'dirt',
        };
        repairCount++;
      }
    }
  }

  const pois: WorldPoi[] = [
    {
      id: 'poi-spawn',
      kind: 'spawn',
      ...spawnPt,
      position: tileToWorld(spawnPt.tileX, spawnPt.tileZ, grid),
      radius: 2.8,
    },
    {
      id: 'poi-clearing',
      kind: 'clearing',
      ...clearingPt,
      position: tileToWorld(clearingPt.tileX, clearingPt.tileZ, grid),
      radius: 2.5,
    },
    {
      id: 'poi-exit',
      kind: 'exit',
      ...exitPt,
      position: tileToWorld(exitPt.tileX, exitPt.tileZ, grid),
      radius: 2.5,
    },
    {
      id: 'poi-chest',
      kind: 'chest',
      ...chestPt,
      position: tileToWorld(chestPt.tileX, chestPt.tileZ, grid),
      radius: 2.0,
    },
  ];

  // 2. Route A* path network with bounded deterministic repair
  const routePairs: readonly [WorldPoi, WorldPoi][] = [
    [pois[0], pois[1]],
    [pois[1], pois[2]],
    [pois[1], pois[3]],
  ];

  const paths: PathSegment[] = [];
  const reservedTiles = new Set<number>();

  for (const [fromPoi, toPoi] of routePairs) {
    let path = findPathAStar(grid, fromPoi, toPoi);
    if (!path) {
      repairCount += carveCorridorBetween(mutableTiles, w, fromPoi, toPoi);
      path = findPathAStar(grid, fromPoi, toPoi);
    }
    const resolvedPath = path ?? [{ tileX: fromPoi.tileX, tileZ: fromPoi.tileZ }];
    paths.push({ fromPoiId: fromPoi.id, toPoiId: toPoi.id, tiles: resolvedPath });

    // Reserve 1-tile padding around path corridors
    for (const pt of resolvedPath) {
      for (let dz = -1; dz <= 1; dz++) {
        for (let dx = -1; dx <= 1; dx++) {
          const rx = pt.tileX + dx;
          const rz = pt.tileZ + dz;
          if (rx >= 0 && rz >= 0 && rx < w && rz < h) {
            reservedTiles.add(rz * w + rx);
          }
        }
      }
    }
  }

  for (const poi of pois) {
    const r = Math.ceil(poi.radius);
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        const rx = poi.tileX + dx;
        const rz = poi.tileZ + dz;
        if (rx >= 0 && rz >= 0 && rx < w && rz < h) {
          reservedTiles.add(rz * w + rx);
        }
      }
    }
  }

  // Reserve POI clearing footprints so solid props never crowd spawn, clearing, chest, or exit
  for (const poi of pois) {
    const rCeil = Math.ceil(poi.radius);
    for (let dz = -rCeil; dz <= rCeil; dz++) {
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        if (dx * dx + dz * dz <= poi.radius * poi.radius) {
          const rx = poi.tileX + dx;
          const rz = poi.tileZ + dz;
          if (rx >= 0 && rz >= 0 && rx < w && rz < h) {
            reservedTiles.add(rz * w + rx);
          }
        }
      }
    }
  }

  // 3. SpatialHash2D scattering of biome flora & minerals with macro density clustering
  const spatialHash = new SpatialHash2D(4);
  const placements: WorldObjectPlacement[] = [];
  const solidBlocked = new Set<number>();

  // Place interactive portal at exit & chest at chest POI (non-corridor-blocking)
  placements.push({
    id: 'place-portal-exit',
    presetId: 'portal',
    category: 'interactive',
    tileX: exitPt.tileX,
    tileZ: exitPt.tileZ,
    position: tileToWorld(exitPt.tileX, exitPt.tileZ, grid),
    rotationYRadians: 0,
    colliderRadius: 0.8,
    solid: false,
  });
  spatialHash.insert({ id: 'place-portal-exit', x: exitPt.tileX, z: exitPt.tileZ, radius: 1.4 });

  placements.push({
    id: 'place-chest-poi',
    presetId: 'chest',
    category: 'interactive',
    tileX: chestPt.tileX,
    tileZ: chestPt.tileZ,
    position: tileToWorld(chestPt.tileX, chestPt.tileZ, grid),
    rotationYRadians: 0,
    colliderRadius: 0.6,
    solid: true,
  });
  spatialHash.insert({ id: 'place-chest-poi', x: chestPt.tileX, z: chestPt.tileZ, radius: 1.0 });

  const paletteOptions: readonly WeightedOption<ScatterPaletteItem>[] =
    config.kind === 'cave'
      ? [
          { value: { id: 'crystal', cat: 'mineral' as const, r: 0.55, solid: true }, weight: 40 },
          { value: { id: 'rock', cat: 'mineral' as const, r: 0.65, solid: true }, weight: 40 },
          { value: { id: 'mushroom', cat: 'flora' as const, r: 0.35, solid: true }, weight: 20 },
        ]
      : config.kind === 'coast'
        ? [
            { value: { id: 'rock', cat: 'mineral' as const, r: 0.65, solid: true }, weight: 28 },
            { value: { id: 'bush', cat: 'flora' as const, r: 0.6, solid: true }, weight: 28 },
            { value: { id: 'tree-round', cat: 'flora' as const, r: 0.9, solid: true }, weight: 14 },
            {
              value: { id: 'grass-tuft', cat: 'flora' as const, r: 0.3, solid: false },
              weight: 20,
            },
            { value: { id: 'flower', cat: 'flora' as const, r: 0.25, solid: false }, weight: 10 },
          ]
        : [
            { value: { id: 'tree-pine', cat: 'flora' as const, r: 0.85, solid: true }, weight: 28 },
            { value: { id: 'tree-round', cat: 'flora' as const, r: 0.9, solid: true }, weight: 22 },
            { value: { id: 'bush', cat: 'flora' as const, r: 0.55, solid: true }, weight: 18 },
            { value: { id: 'rock', cat: 'mineral' as const, r: 0.65, solid: true }, weight: 10 },
            {
              value: { id: 'grass-tuft', cat: 'flora' as const, r: 0.3, solid: false },
              weight: 10,
            },
            { value: { id: 'fern', cat: 'flora' as const, r: 0.35, solid: false }, weight: 6 },
            { value: { id: 'flower', cat: 'flora' as const, r: 0.25, solid: false }, weight: 6 },
          ];

  const cellSpacing = Math.max(2.2, 4.8 - config.vegetationDensity * 2.5);
  const candidates = generateJitteredGridPoints(
    scatterRng,
    { minX: 3, minY: 3, maxX: w - 4, maxY: h - 4 },
    cellSpacing,
    0.75,
  );

  let pCounter = 0;
  for (const pt of candidates) {
    const tx = Math.round(pt.x);
    const tz = Math.round(pt.y);
    const idx = tz * w + tx;
    const tile = mutableTiles[idx];

    if (!tile || !tile.walkable || tile.water || reservedTiles.has(idx)) {
      continue;
    }

    // Macro density clustering: creates natural groves & open clearings instead of uniform scattering
    const groveMask = fbm2D(seed, tx * 0.09, tz * 0.09, { octaves: 2 });
    if (groveMask < 0.34 && scatterRng.nextFloat() < 0.72) {
      continue;
    }

    const picked = pickWeighted(scatterRng, paletteOptions);
    if (!picked) {
      continue;
    }
    if (spatialHash.hasOverlap(tx, tz, picked.r, 0.35)) {
      continue;
    }

    const pId = `prop-${pCounter++}`;
    spatialHash.insert({ id: pId, x: tx, z: tz, radius: picked.r });
    if (picked.solid) {
      solidBlocked.add(idx);
    }

    placements.push({
      id: pId,
      presetId: picked.id,
      category: picked.cat,
      tileX: tx,
      tileZ: tz,
      position: tileToWorld(tx, tz, grid),
      rotationYRadians: Number((scatterRng.nextFloat() * Math.PI * 2).toFixed(4)),
      colliderRadius: picked.r,
      solid: picked.solid,
    });
  }

  // 4. Validate connectivity & enemy spawns
  grid = { ...grid, tiles: mutableTiles };
  const reachable = computeReachableSet(grid, spawnPt, solidBlocked);
  const exitIdx = exitPt.tileZ * w + exitPt.tileX;
  const connectedSpawnToExit = reachable.has(exitIdx);
  const allPoisReachable = pois.every((p) => reachable.has(p.tileZ * w + p.tileX));

  const blockedCorridorViolations = placements.filter(
    (p) => p.solid && p.category !== 'interactive' && reservedTiles.has(p.tileZ * w + p.tileX),
  ).length;

  // Pick up to 6 reachable enemy spawn points >= 6 tiles from player spawn
  const enemySpawns: GridPoint[] = [];
  const reachableList = Array.from(reachable);
  for (
    let attempt = 0;
    attempt < 80 && enemySpawns.length < 6 && reachableList.length > 0;
    attempt++
  ) {
    const pickIdx = reachableList[spawnRng.nextInt(0, reachableList.length)];
    const ex = pickIdx % w;
    const ez = Math.floor(pickIdx / w);
    if (Math.hypot(ex - spawnPt.tileX, ez - spawnPt.tileZ) >= 6 && !solidBlocked.has(pickIdx)) {
      if (!enemySpawns.some((s) => Math.hypot(s.tileX - ex, s.tileZ - ez) < 4)) {
        enemySpawns.push({ tileX: ex, tileZ: ez });
      }
    }
  }

  const teamSpaceValid = [
    [0, 0],
    [1, 0],
    [-1, 0],
    [0, 1],
  ].every(([dx, dz]) => {
    const idx = (spawnPt.tileZ + dz) * w + (spawnPt.tileX + dx);
    return mutableTiles[idx]?.walkable && !solidBlocked.has(idx);
  });

  const tEnd = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const pathLengthTiles = paths.reduce((sum, seg) => sum + seg.tiles.length, 0);

  const validation = {
    connectedSpawnToExit,
    allPoisReachable,
    pathLengthTiles,
    repairCount,
    usedFallback: baseGrid.usedFallback || repairCount > 0,
    blockedCorridorViolations,
    enemySpawnPointsCount: enemySpawns.length,
    teamSpaceValid,
    generationTimeMs: Number((tEnd - tStart).toFixed(2)),
  };

  const worldHash = hashString32(
    canonicalStringify({
      seed,
      biomeId: config.id,
      gridHash: grid.gridHash,
      pois,
      paths,
      enemySpawns,
      placements,
    }),
  )
    .toString(16)
    .padStart(8, '0');

  return {
    schemaVersion: '1.0.0',
    seed,
    biomeId: config.id,
    grid,
    pois,
    paths,
    enemySpawns,
    placements,
    validation,
    worldHash,
  };
}
