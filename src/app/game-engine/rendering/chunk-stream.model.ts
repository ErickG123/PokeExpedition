import { QualityPreset } from '../../core/models/app-settings.model';
import { CoreBiomeKind, MapSizeOption, TerrainChunkMeshData } from '../procedural';

export interface QualityTierSettings {
  readonly preset: QualityPreset;
  readonly maxDpr: number;
  readonly shadowsEnabled: boolean;
  readonly shadowMapSize: number;
  readonly antialias: boolean;
  readonly viewDistanceChunks: number;
  readonly evictDistanceChunks: number;
  readonly maxChunksPerFrame: number;
  readonly decorativeDensityScale: number;
}

export const QUALITY_TIER_SETTINGS: Readonly<Record<QualityPreset, QualityTierSettings>> = {
  low: {
    preset: 'low',
    maxDpr: 1,
    shadowsEnabled: false,
    shadowMapSize: 512,
    antialias: false,
    viewDistanceChunks: 2,
    evictDistanceChunks: 3,
    maxChunksPerFrame: 2,
    decorativeDensityScale: 0.45,
  },
  medium: {
    preset: 'medium',
    maxDpr: 1.5,
    shadowsEnabled: true,
    shadowMapSize: 1024,
    antialias: true,
    viewDistanceChunks: 3,
    evictDistanceChunks: 5,
    maxChunksPerFrame: 4,
    decorativeDensityScale: 0.75,
  },
  high: {
    preset: 'high',
    maxDpr: 2,
    shadowsEnabled: true,
    shadowMapSize: 2048,
    antialias: true,
    viewDistanceChunks: 5,
    evictDistanceChunks: 7,
    maxChunksPerFrame: 6,
    decorativeDensityScale: 1,
  },
};

export interface ChunkStreamConfig {
  readonly mapWidth: number;
  readonly mapHeight: number;
  readonly chunkSize: number;
  readonly viewDistanceChunks: number;
  readonly evictDistanceChunks: number;
  readonly maxChunksPerFrame: number;
  readonly maxCachedChunks: number;
}

export interface ChunkStreamFramePlan {
  readonly chunksToLoad: readonly TerrainChunkMeshData[];
  readonly chunkKeysToEvict: readonly string[];
  readonly visibleChunkCount: number;
  readonly loadedChunkCount: number;
}

export interface ChunkStreamStats {
  readonly totalChunks: number;
  readonly loadedChunks: number;
  readonly visibleChunks: number;
  readonly evictedCount: number;
  readonly cacheHits: number;
  readonly preservedDescriptors: number;
}

export interface BenchmarkRunConfig {
  readonly biomeId: CoreBiomeKind;
  readonly seed: number;
  readonly mapSize: MapSizeOption;
  readonly qualityPreset: QualityPreset;
  readonly frameCount: number;
}

export interface BenchmarkRunMetrics {
  readonly schemaVersion: '1.0.0';
  readonly biomeId: CoreBiomeKind;
  readonly seed: number;
  readonly mapSize: MapSizeOption;
  readonly qualityPreset: QualityPreset;
  readonly worldHash: string;
  readonly workerUsed: boolean;
  readonly generationTimeMs: number;
  readonly totalChunks: number;
  readonly loadedChunks: number;
  readonly evictedChunks: number;
  readonly estimatedGeometryMemoryMb: number;
  readonly avgFps: number;
  readonly p50FrameMs: number;
  readonly p95FrameMs: number;
  readonly drawCalls: number;
  readonly triangles: number;
  readonly instanceCount: number;
  readonly webglSupported: boolean;
  readonly contextLostObserved: boolean;
  readonly hardwareConcurrency: number;
  readonly devicePixelRatio: number;
  readonly userAgent: string;
}
