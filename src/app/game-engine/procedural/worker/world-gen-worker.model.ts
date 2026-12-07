import { SeedValue } from '../../domain';
import {
  CoreBiomeKind,
  BiomeTerrainConfig,
  TerrainChunkMeshData,
} from '../biomes/biome-terrain.model';
import { WorldDescriptor } from '../world/world-generator.model';

export type MapSizeOption = 64 | 128 | 256;

export type WorldGenStage = 'terrain' | 'composition' | 'chunks' | 'complete';

export type WorldGenWorkerRequest =
  | {
      readonly kind: 'generate';
      readonly requestId: number;
      readonly biomeId: CoreBiomeKind;
      readonly seed: number;
      readonly mapSize: MapSizeOption;
      readonly chunkSize?: number;
      readonly config?: BiomeTerrainConfig;
    }
  | {
      readonly kind: 'cancel';
      readonly requestId: number;
    };

export type WorldGenWorkerResponse =
  | {
      readonly kind: 'progress';
      readonly requestId: number;
      readonly stage: WorldGenStage;
      readonly percent: number;
    }
  | {
      readonly kind: 'complete';
      readonly requestId: number;
      readonly world: WorldDescriptor;
      readonly chunkMeshes: readonly TerrainChunkMeshData[];
      readonly elapsedMs: number;
    }
  | {
      readonly kind: 'cancelled';
      readonly requestId: number;
    }
  | {
      readonly kind: 'error';
      readonly requestId: number;
      readonly message: string;
    };

export interface WorldGenProgressEvent {
  readonly requestId: number;
  readonly stage: WorldGenStage;
  readonly percent: number;
}

export interface WorldGenResult {
  readonly requestId: number;
  readonly world: WorldDescriptor;
  readonly chunkMeshes: readonly TerrainChunkMeshData[];
  readonly elapsedMs: number;
  readonly workerUsed: boolean;
}

export interface WorldGenJobOptions {
  readonly biomeId: CoreBiomeKind;
  readonly seed: SeedValue;
  readonly mapSize: MapSizeOption;
  readonly chunkSize?: number;
  readonly config?: BiomeTerrainConfig;
  readonly onProgress?: (event: WorldGenProgressEvent) => void;
}

export interface WorkerPortAdapter {
  postMessage(message: WorldGenWorkerRequest): void;
  addMessageListener(listener: (response: WorldGenWorkerResponse) => void): void;
  addErrorListener(listener: (message: string) => void): void;
  terminate(): void;
}

export interface WorkerGlobalScopeLike {
  addEventListener(
    type: 'message',
    listener: (event: MessageEvent<WorldGenWorkerRequest>) => void,
  ): void;
  postMessage(message: WorldGenWorkerResponse, transfer?: Transferable[]): void;
}

export interface PendingWorldGenJob {
  readonly requestId: number;
  readonly onProgress?: (event: WorldGenProgressEvent) => void;
  readonly resolve: (result: WorldGenResult) => void;
  readonly reject: (reason: Error) => void;
}
