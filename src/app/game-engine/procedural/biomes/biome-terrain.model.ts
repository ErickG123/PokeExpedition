import { BiomeId, SeedValue } from '../../domain';
import { GenerationVersion } from '../models/procedural-contracts.model';

export type CoreBiomeKind = 'forest' | 'cave' | 'coast' | 'snow' | 'desert' | 'volcano';

export type TerrainSurfaceKind = 'grass' | 'dirt' | 'stone' | 'sand' | 'water' | 'crystal';

export interface BiomeLightingProfile {
  readonly skyColorHex: string;
  readonly groundShadowHex: string;
  readonly sunColorHex: string;
  readonly sunIntensity: number;
}

export interface BiomePaletteConfig {
  readonly lowColorHex: string;
  readonly midColorHex: string;
  readonly highColorHex: string;
  readonly waterColorHex: string;
}

export interface BiomeTerrainConfig {
  readonly id: BiomeId;
  readonly kind: CoreBiomeKind;
  readonly version: GenerationVersion;
  readonly labelKey: string;
  readonly mapSize: 32 | 64 | 96 | 128 | 256;
  readonly chunkSize: 16 | 32;
  readonly heightScale: number;
  readonly waterLevel: number;
  readonly moistureFrequency: number;
  readonly vegetationDensity: number;
  readonly slopeLimit: number;
  readonly temperatureCelsius: number;
  readonly palette: BiomePaletteConfig;
  readonly lighting: BiomeLightingProfile;
}

export interface WorldTileCell {
  readonly tileX: number;
  readonly tileZ: number;
  readonly height: number;
  readonly moisture: number;
  readonly biome: BiomeId;
  readonly surfaceKind: TerrainSurfaceKind;
  readonly walkable: boolean;
  readonly occupied: boolean;
  readonly water: boolean;
}

export interface WorldGrid {
  readonly width: number;
  readonly height: number;
  readonly seed: SeedValue;
  readonly config: BiomeTerrainConfig;
  readonly tiles: readonly WorldTileCell[];
  readonly walkableCount: number;
  readonly waterCount: number;
  readonly usedFallback: boolean;
  readonly gridHash: string;
}

export interface TerrainChunkMeshData {
  readonly chunkX: number;
  readonly chunkZ: number;
  readonly tilesX: number;
  readonly tilesZ: number;
  readonly positions: Float32Array;
  readonly normals: Float32Array;
  readonly uvs: Float32Array;
  readonly colors: Float32Array;
  readonly indices: Uint16Array;
}

export type MiniMapLayerMode = 'terrain' | 'height' | 'walkable';
