import { SeedValue, createDerivedRandomStream, hashString32 } from '../../domain';
import { ValidationResult } from '../models/procedural-runtime.model';
import { fbm2D } from '../noise/value-noise-2d';
import { parseHexRgb } from '../textures/texture-generator';
import {
  isFiniteNumber,
  isValidGenerationVersion,
  isValidHexColor,
} from '../validation/procedural-validator';
import {
  BiomeTerrainConfig,
  TerrainChunkMeshData,
  TerrainSurfaceKind,
  WorldGrid,
  WorldTileCell,
} from './biome-terrain.model';

const MIN_WALKABLE_RATIO = 0.35;

function idxOf(x: number, z: number, width: number): number {
  return z * width + x;
}

function generateCaveWalkableMask(width: number, height: number, seed: SeedValue): Uint8Array {
  const rng = createDerivedRandomStream(seed, 'cave-automata', 'base', 1);
  let grid = new Uint8Array(width * height);

  for (let z = 0; z < height; z++) {
    for (let x = 0; x < width; x++) {
      const border = x <= 1 || z <= 1 || x >= width - 2 || z >= height - 2;
      grid[idxOf(x, z, width)] = border ? 1 : rng.nextFloat() < 0.43 ? 1 : 0; // 1 = wall, 0 = floor
    }
  }

  // 4 cellular automaton smoothing passes
  for (let pass = 0; pass < 4; pass++) {
    const next = new Uint8Array(width * height);
    for (let z = 0; z < height; z++) {
      for (let x = 0; x < width; x++) {
        if (x <= 1 || z <= 1 || x >= width - 2 || z >= height - 2) {
          next[idxOf(x, z, width)] = 1;
          continue;
        }
        let walls = 0;
        for (let dz = -1; dz <= 1; dz++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dz === 0) continue;
            walls += grid[idxOf(x + dx, z + dz, width)];
          }
        }
        next[idxOf(x, z, width)] = walls >= 5 || walls === 0 ? 1 : 0;
      }
    }
    grid = next;
  }

  // Guarantee central cavern opening & connect largest regions via deterministic corridors
  const cx = Math.floor(width / 2);
  const cz = Math.floor(height / 2);
  for (let dz = -2; dz <= 2; dz++) {
    for (let dx = -2; dx <= 2; dx++) {
      grid[idxOf(cx + dx, cz + dz, width)] = 0;
    }
  }

  // Flood-fill from center; carve deterministic L-corridors to any disconnected floor pocket
  const visited = new Uint8Array(width * height);
  const queue: number[] = [idxOf(cx, cz, width)];
  visited[idxOf(cx, cz, width)] = 1;
  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    const x = cur % width;
    const z = Math.floor(cur / width);
    const neighbors = [
      [x + 1, z],
      [x - 1, z],
      [x, z + 1],
      [x, z - 1],
    ];
    for (const [nx, nz] of neighbors) {
      if (nx < 1 || nz < 1 || nx >= width - 1 || nz >= height - 1) continue;
      const nIdx = idxOf(nx, nz, width);
      if (!visited[nIdx] && grid[nIdx] === 0) {
        visited[nIdx] = 1;
        queue.push(nIdx);
      }
    }
  }

  // Any unvisited floor cell gets connected to center via L-corridor
  for (let z = 2; z < height - 2; z++) {
    for (let x = 2; x < width - 2; x++) {
      const i = idxOf(x, z, width);
      if (grid[i] === 0 && !visited[i]) {
        let tx = x;
        let tz = z;
        while (tx !== cx) {
          grid[idxOf(tx, tz, width)] = 0;
          visited[idxOf(tx, tz, width)] = 1;
          tx += tx < cx ? 1 : -1;
        }
        while (tz !== cz) {
          grid[idxOf(tx, tz, width)] = 0;
          visited[idxOf(tx, tz, width)] = 1;
          tz += tz < cz ? 1 : -1;
        }
      }
    }
  }

  return grid;
}

function computeGridHash(
  tiles: readonly WorldTileCell[],
  seed: SeedValue,
  config: BiomeTerrainConfig,
): string {
  let h = 0x811c9dc5 ^ (seed >>> 0);
  h = Math.imul(h ^ hashString32(`${config.id}@${config.version}`), 0x01000193);
  for (let i = 0; i < tiles.length; i++) {
    const t = tiles[i];
    const qh = Math.round(t.height * 100);
    const flags = (t.walkable ? 1 : 0) | (t.water ? 2 : 0);
    h ^= (qh & 0xffff) ^ (flags << 16);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/**
 * Generates a finite deterministic WorldGrid for Forest, Cave, or Coast biomes.
 * Applies a deterministic fallback clearing if walkable ratio is below MIN_WALKABLE_RATIO.
 */
export function generateWorldGrid(config: BiomeTerrainConfig, seed: SeedValue): WorldGrid {
  const width = config.mapSize;
  const height = config.mapSize;
  const heightSeed = createDerivedRandomStream(seed, 'terrain-height', config.id, 1).getState()
    .seed;
  const moistSeed = createDerivedRandomStream(seed, 'terrain-moisture', config.id, 1).getState()
    .seed;

  const caveWalls = config.kind === 'cave' ? generateCaveWalkableMask(width, height, seed) : null;

  const tiles: WorldTileCell[] = [];
  let walkableCount = 0;
  let waterCount = 0;

  for (let z = 0; z < height; z++) {
    for (let x = 0; x < width; x++) {
      const border = x === 0 || z === 0 || x === width - 1 || z === height - 1;
      const nx = x * 0.055;
      const nz = z * 0.055;
      const rawNoise = fbm2D(heightSeed, nx, nz, { octaves: 4 });
      const moisture = fbm2D(
        moistSeed,
        x * config.moistureFrequency,
        z * config.moistureFrequency,
        {
          octaves: 3,
        },
      );

      let elevation: number;
      let water: boolean;
      let walkable: boolean;
      let surfaceKind: TerrainSurfaceKind;

      if (config.kind === 'cave' && caveWalls) {
        const isWall = caveWalls[idxOf(x, z, width)] === 1;
        elevation = isWall
          ? Number((config.heightScale * (0.45 + rawNoise * 0.7 + moisture * 0.35)).toFixed(3))
          : 0;
        water = !isWall && rawNoise < config.waterLevel * 0.6;
        walkable = !isWall && !water && !border;
        surfaceKind = isWall ? (rawNoise > 0.62 ? 'crystal' : 'stone') : water ? 'water' : 'stone';
      } else if (config.kind === 'coast') {
        const coastSlope = z / Math.max(1, height - 1); // south (+Z) approaches ocean
        const landValue = Math.max(0, Math.min(1, rawNoise * 0.65 + (1 - coastSlope) * 0.55));
        water = landValue < config.waterLevel;
        const isBeach = !water && landValue < config.waterLevel + 0.14;
        elevation = water
          ? Number(Math.max(-0.35, (landValue - config.waterLevel) * 1.4).toFixed(3))
          : isBeach
            ? Number((0.02 + (landValue - config.waterLevel) * 0.9).toFixed(3))
            : Number(((landValue - config.waterLevel) * config.heightScale).toFixed(3));
        walkable = !water && !border && elevation <= config.heightScale * 0.85;
        surfaceKind = water ? 'water' : isBeach ? 'sand' : landValue > 0.78 ? 'stone' : 'grass';
      } else {
        // Forest (and extensible land biomes)
        const distFromCenter = Math.hypot(x - width * 0.5, z - height * 0.5);
        const clearingFactor = Math.min(1, distFromCenter / 6);
        water = distFromCenter > 5 && rawNoise < config.waterLevel;
        elevation = water
          ? -0.2
          : Number((rawNoise * config.heightScale * 0.65 * clearingFactor).toFixed(3));
        walkable = !water && !border && elevation <= config.heightScale * 0.8;
        surfaceKind = water ? 'water' : moisture > 0.62 ? 'grass' : 'dirt';
      }

      if (walkable) walkableCount++;
      if (water) waterCount++;

      tiles.push({
        tileX: x,
        tileZ: z,
        height: elevation,
        moisture: Number(moisture.toFixed(3)),
        biome: config.id,
        surfaceKind,
        walkable,
        occupied: false,
        water,
      });
    }
  }

  let usedFallback = false;
  if (walkableCount < width * height * MIN_WALKABLE_RATIO) {
    usedFallback = true;
    const cx = Math.floor(width / 2);
    const cz = Math.floor(height / 2);
    for (let z = 2; z < height - 2; z++) {
      for (let x = 2; x < width - 2; x++) {
        if (Math.abs(x - cx) <= 2 || Math.abs(z - cz) <= 2) {
          const i = idxOf(x, z, width);
          if (!tiles[i].walkable) {
            if (tiles[i].water) waterCount--;
            tiles[i] = {
              ...tiles[i],
              height: 0,
              water: false,
              walkable: true,
              surfaceKind: 'dirt',
            };
            walkableCount++;
          }
        }
      }
    }
  }

  return {
    width,
    height,
    seed,
    config,
    tiles,
    walkableCount,
    waterCount,
    usedFallback,
    gridHash: computeGridHash(tiles, seed, config),
  };
}

/** Builds chunked terrain mesh buffers with coherent border heights, normals, UVs, and vertex colors. */
export function buildTerrainChunkMeshes(grid: WorldGrid): readonly TerrainChunkMeshData[] {
  const chunkSize = grid.config.chunkSize;
  const chunksX = Math.ceil(grid.width / chunkSize);
  const chunksZ = Math.ceil(grid.height / chunkSize);
  const lowRgb = parseHexRgb(grid.config.palette.lowColorHex);
  const midRgb = parseHexRgb(grid.config.palette.midColorHex);
  const highRgb = parseHexRgb(grid.config.palette.highColorHex);
  const waterRgb = parseHexRgb(grid.config.palette.waterColorHex);

  const chunks: TerrainChunkMeshData[] = [];
  const halfW = grid.width / 2;
  const halfH = grid.height / 2;

  for (let cz = 0; cz < chunksZ; cz++) {
    for (let cx = 0; cx < chunksX; cx++) {
      const startX = cx * chunkSize;
      const startZ = cz * chunkSize;
      const tilesX = Math.min(chunkSize, grid.width - startX);
      const tilesZ = Math.min(chunkSize, grid.height - startZ);
      const vertsX = tilesX + 1;
      const vertsZ = tilesZ + 1;

      const positions = new Float32Array(vertsX * vertsZ * 3);
      const normals = new Float32Array(vertsX * vertsZ * 3);
      const uvs = new Float32Array(vertsX * vertsZ * 2);
      const colors = new Float32Array(vertsX * vertsZ * 3);
      const indices = new Uint16Array(tilesX * tilesZ * 6);

      for (let vz = 0; vz < vertsZ; vz++) {
        const gz = Math.min(grid.height - 1, startZ + vz);
        for (let vx = 0; vx < vertsX; vx++) {
          const gx = Math.min(grid.width - 1, startX + vx);
          const tile = grid.tiles[idxOf(gx, gz, grid.width)];
          const vIdx = vz * vertsX + vx;

          positions[vIdx * 3] = startX + vx - halfW;
          positions[vIdx * 3 + 1] = tile.height;
          positions[vIdx * 3 + 2] = startZ + vz - halfH;

          normals[vIdx * 3] = 0;
          normals[vIdx * 3 + 1] = 1;
          normals[vIdx * 3 + 2] = 0;

          uvs[vIdx * 2] = (startX + vx) / grid.width;
          uvs[vIdx * 2 + 1] = (startZ + vz) / grid.height;

          // Continuous world-space macro/micro noise + soft surface & path blending (zero chunk seams)
          const gxGlobal = startX + vx;
          const gzGlobal = startZ + vz;
          const macro = fbm2D(grid.seed, gxGlobal * 0.085, gzGlobal * 0.085, { octaves: 3 });
          const micro = fbm2D(grid.seed, gxGlobal * 0.34 + 17.3, gzGlobal * 0.34 + 9.1, {
            octaves: 2,
          });
          const heightT = Math.max(
            0,
            Math.min(1, tile.height / Math.max(0.25, grid.config.heightScale)),
          );

          // Smooth height-band interpolation between low -> mid -> high
          let r: number;
          let g: number;
          let b: number;
          if (tile.water) {
            r = waterRgb.r;
            g = waterRgb.g;
            b = waterRgb.b;
          } else if (heightT < 0.5) {
            const k = heightT * 2;
            r = lowRgb.r + (midRgb.r - lowRgb.r) * k;
            g = lowRgb.g + (midRgb.g - lowRgb.g) * k;
            b = lowRgb.b + (midRgb.b - lowRgb.b) * k;
          } else {
            const k = (heightT - 0.5) * 2;
            r = midRgb.r + (highRgb.r - midRgb.r) * k;
            g = midRgb.g + (highRgb.g - midRgb.g) * k;
            b = midRgb.b + (highRgb.b - midRgb.b) * k;
          }

          // Soft wet-sand & shoreline blending for coast, crystal vein highlight for cave
          if (grid.config.kind === 'coast' && !tile.water) {
            const left = gx > 0 ? grid.tiles[idxOf(gx - 1, gz, grid.width)] : undefined;
            const right =
              gx < grid.width - 1 ? grid.tiles[idxOf(gx + 1, gz, grid.width)] : undefined;
            const up = gz > 0 ? grid.tiles[idxOf(gx, gz - 1, grid.width)] : undefined;
            const down =
              gz < grid.height - 1 ? grid.tiles[idxOf(gx, gz + 1, grid.width)] : undefined;
            const nearWater = left?.water || right?.water || up?.water || down?.water;
            if (nearWater) {
              // Wet sand transition toward shallow turquoise-taupe shore
              r = r * 0.78 + 145 * 0.22;
              g = g * 0.78 + 158 * 0.22;
              b = b * 0.78 + 132 * 0.22;
            }
          } else if (grid.config.kind === 'cave' && tile.surfaceKind === 'crystal') {
            r = Math.min(255, r * 0.7 + 72 * 0.3);
            g = Math.min(255, g * 0.7 + 160 * 0.3);
            b = Math.min(255, b * 0.7 + 235 * 0.3);
          }

          // Soft dirt path & neighbor edge blending so WorldSnapshot A* paths read clearly
          if (!tile.water) {
            let dirtWeight = tile.surfaceKind === 'dirt' ? 0.85 : 0;
            if (dirtWeight === 0) {
              const left = gx > 0 ? grid.tiles[idxOf(gx - 1, gz, grid.width)] : undefined;
              const right =
                gx < grid.width - 1 ? grid.tiles[idxOf(gx + 1, gz, grid.width)] : undefined;
              const up = gz > 0 ? grid.tiles[idxOf(gx, gz - 1, grid.width)] : undefined;
              const down =
                gz < grid.height - 1 ? grid.tiles[idxOf(gx, gz + 1, grid.width)] : undefined;
              if (
                left?.surfaceKind === 'dirt' ||
                right?.surfaceKind === 'dirt' ||
                up?.surfaceKind === 'dirt' ||
                down?.surfaceKind === 'dirt'
              ) {
                dirtWeight = 0.32;
              }
            }
            if (dirtWeight > 0) {
              const dirtR = grid.config.kind === 'cave' ? 112 : 174;
              const dirtG = grid.config.kind === 'cave' ? 102 : 142;
              const dirtB = grid.config.kind === 'cave' ? 132 : 98;
              r = r + (dirtR - r) * dirtWeight;
              g = g + (dirtG - g) * dirtWeight;
              b = b + (dirtB - b) * dirtWeight;
            }
          }

          // Apply continuous macro/micro tonal variation
          const shade = 0.88 + macro * 0.16 + (micro - 0.5) * 0.1;
          colors[vIdx * 3] = Math.max(0, Math.min(1, (r * shade) / 255));
          colors[vIdx * 3 + 1] = Math.max(0, Math.min(1, (g * shade) / 255));
          colors[vIdx * 3 + 2] = Math.max(0, Math.min(1, (b * shade) / 255));
        }
      }

      let ptr = 0;
      for (let tz = 0; tz < tilesZ; tz++) {
        for (let tx = 0; tx < tilesX; tx++) {
          const a = tz * vertsX + tx;
          const b = a + 1;
          const c = a + vertsX;
          const d = c + 1;
          indices[ptr++] = a;
          indices[ptr++] = c;
          indices[ptr++] = b;
          indices[ptr++] = b;
          indices[ptr++] = c;
          indices[ptr++] = d;
        }
      }

      chunks.push({
        chunkX: cx,
        chunkZ: cz,
        tilesX,
        tilesZ,
        positions,
        normals,
        uvs,
        colors,
        indices,
      });
    }
  }

  return chunks;
}

export function exportBiomeConfigJson(config: BiomeTerrainConfig): string {
  return JSON.stringify(config, null, 2);
}

export function importBiomeConfigJson(jsonText: string): ValidationResult<BiomeTerrainConfig> {
  try {
    const parsed = JSON.parse(jsonText) as Partial<BiomeTerrainConfig>;
    const errors: string[] = [];

    if (!parsed || typeof parsed !== 'object') {
      return { valid: false, errors: ['BiomeTerrainConfig must be an object.'] };
    }
    if (!isValidGenerationVersion(parsed.version)) {
      errors.push('version must follow semver (e.g. 1.0.0).');
    }
    if (!isFiniteNumber(parsed.heightScale) || parsed.heightScale <= 0) {
      errors.push('heightScale must be a positive finite number.');
    }
    if (!isFiniteNumber(parsed.waterLevel) || parsed.waterLevel < 0 || parsed.waterLevel > 1) {
      errors.push('waterLevel must be in [0, 1].');
    }
    if (
      !isFiniteNumber(parsed.vegetationDensity) ||
      parsed.vegetationDensity < 0 ||
      parsed.vegetationDensity > 1
    ) {
      errors.push('vegetationDensity must be in [0, 1].');
    }
    if (
      !parsed.palette ||
      !isValidHexColor(parsed.palette.lowColorHex) ||
      !isValidHexColor(parsed.palette.midColorHex) ||
      !isValidHexColor(parsed.palette.highColorHex) ||
      !isValidHexColor(parsed.palette.waterColorHex)
    ) {
      errors.push('palette colors must be valid #RRGGBB hex strings.');
    }

    if (errors.length > 0) {
      return { valid: false, errors };
    }
    return { valid: true, value: parsed as BiomeTerrainConfig, errors: [] };
  } catch (err) {
    return {
      valid: false,
      errors: [`Invalid JSON: ${err instanceof Error ? err.message : String(err)}`],
    };
  }
}
