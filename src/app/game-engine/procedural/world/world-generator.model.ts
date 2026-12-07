import { BiomeId, SeedValue, Vec3 } from '../../domain';
import { BiomeTerrainConfig, WorldGrid } from '../biomes/biome-terrain.model';
import { GenerationVersion } from '../models/procedural-contracts.model';

export type PoiKind = 'spawn' | 'exit' | 'clearing' | 'chest' | 'portal';

export interface GridPoint {
  readonly tileX: number;
  readonly tileZ: number;
}

export interface WorldPoi {
  readonly id: string;
  readonly kind: PoiKind;
  readonly tileX: number;
  readonly tileZ: number;
  readonly position: Vec3;
  readonly radius: number;
}

export interface PathSegment {
  readonly fromPoiId: string;
  readonly toPoiId: string;
  readonly tiles: readonly GridPoint[];
}

export interface WorldObjectPlacement {
  readonly id: string;
  readonly presetId: string;
  readonly category: 'flora' | 'mineral' | 'structure' | 'interactive';
  readonly tileX: number;
  readonly tileZ: number;
  readonly position: Vec3;
  readonly rotationYRadians: number;
  readonly colliderRadius: number;
  readonly solid: boolean;
}

export interface WorldValidationReport {
  readonly connectedSpawnToExit: boolean;
  readonly allPoisReachable: boolean;
  readonly pathLengthTiles: number;
  readonly repairCount: number;
  readonly usedFallback: boolean;
  readonly blockedCorridorViolations: number;
  readonly enemySpawnPointsCount: number;
  readonly teamSpaceValid: boolean;
  readonly generationTimeMs: number;
}

export interface WorldDescriptor {
  readonly schemaVersion: GenerationVersion;
  readonly seed: SeedValue;
  readonly biomeId: BiomeId;
  readonly grid: WorldGrid;
  readonly pois: readonly WorldPoi[];
  readonly paths: readonly PathSegment[];
  readonly enemySpawns: readonly GridPoint[];
  readonly placements: readonly WorldObjectPlacement[];
  readonly validation: WorldValidationReport;
  readonly worldHash: string;
}

export type WorldSnapshotSource = 'composer' | 'worker';

export interface WorldSnapshot {
  readonly snapshotVersion: string;
  readonly generatorVersion: GenerationVersion;
  readonly seed: SeedValue;
  readonly biomeId: BiomeId;
  readonly origin: Vec3;
  readonly tileSize: number;
  readonly width: number;
  readonly height: number;
  readonly logicalHash: string;
  readonly visualProfileHash: string;
  readonly source: WorldSnapshotSource;
  readonly descriptor: WorldDescriptor;
}

export interface WorldComposerOptions {
  readonly config: BiomeTerrainConfig;
  readonly seed: SeedValue;
}

export interface ScatterPaletteItem {
  readonly id: string;
  readonly cat: 'flora' | 'mineral';
  readonly r: number;
  readonly solid: boolean;
}

export interface SpatialItem {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly radius: number;
}
