import { BIOME_TERRAIN_PRESETS } from '../biomes/biome-presets';
import { buildTerrainChunkMeshes } from '../biomes/terrain-generator';
import { composeWorld } from '../world/world-composer';
import {
  PendingWorldGenJob,
  WorkerPortAdapter,
  WorldGenJobOptions,
  WorldGenResult,
  WorldGenWorkerRequest,
  WorldGenWorkerResponse,
} from './world-gen-worker.model';

/**
 * Coordinates world generation requests across a Web Worker (or synchronous fallback),
 * enforcing logical cancellation and discarding stale out-of-order responses.
 */
export class WorldGenCoordinator {
  private nextRequestId = 1;
  private activeRequestId = 0;
  private pending: PendingWorldGenJob | null = null;
  private workerPort: WorkerPortAdapter | null;
  private disposed = false;

  constructor(private readonly workerFactory?: () => WorkerPortAdapter | null) {
    this.workerPort = workerFactory ? workerFactory() : null;
    if (this.workerPort) {
      this.bindWorker(this.workerPort);
    }
  }

  getActiveRequestId(): number {
    return this.activeRequestId;
  }

  isWorkerBacked(): boolean {
    return this.workerPort !== null;
  }

  cancelActive(): void {
    if (this.activeRequestId === 0) {
      return;
    }
    const cancelledId = this.activeRequestId;
    this.activeRequestId = 0;

    if (this.workerPort) {
      const cancelMsg: WorldGenWorkerRequest = { kind: 'cancel', requestId: cancelledId };
      this.workerPort.postMessage(cancelMsg);
    }

    if (this.pending && this.pending.requestId === cancelledId) {
      const job = this.pending;
      this.pending = null;
      job.reject(new Error(`World generation request ${cancelledId} cancelled.`));
    }
  }

  async generate(options: WorldGenJobOptions): Promise<WorldGenResult> {
    if (this.disposed) {
      throw new Error('WorldGenCoordinator has been disposed.');
    }

    if (this.pending) {
      this.cancelActive();
    }

    const requestId = this.nextRequestId++;
    this.activeRequestId = requestId;

    if (!this.workerPort) {
      return this.runSynchronously(requestId, options);
    }

    return new Promise<WorldGenResult>((resolve, reject) => {
      this.pending = {
        requestId,
        onProgress: options.onProgress,
        resolve,
        reject,
      };

      const request: WorldGenWorkerRequest = {
        kind: 'generate',
        requestId,
        biomeId: options.biomeId,
        seed: options.seed,
        mapSize: options.mapSize,
        chunkSize: options.chunkSize ?? 16,
        config: options.config,
      };
      this.workerPort!.postMessage(request);
    });
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.cancelActive();
    this.disposed = true;
    this.workerPort?.terminate();
    this.workerPort = null;
  }

  private bindWorker(port: WorkerPortAdapter): void {
    port.addMessageListener((response) => this.handleWorkerResponse(response));
    port.addErrorListener((message) => {
      if (this.pending) {
        const job = this.pending;
        this.pending = null;
        this.activeRequestId = 0;
        job.reject(new Error(message || 'World generation worker error.'));
      }
    });
  }

  private handleWorkerResponse(response: WorldGenWorkerResponse): void {
    // Discard stale responses from superseded or cancelled requests
    if (response.requestId !== this.activeRequestId || !this.pending) {
      return;
    }

    if (response.kind === 'progress') {
      this.pending.onProgress?.({
        requestId: response.requestId,
        stage: response.stage,
        percent: response.percent,
      });
      return;
    }

    if (response.kind === 'complete') {
      const job = this.pending;
      this.pending = null;
      this.activeRequestId = 0;
      job.resolve({
        requestId: response.requestId,
        world: response.world,
        chunkMeshes: response.chunkMeshes,
        elapsedMs: response.elapsedMs,
        workerUsed: true,
      });
      return;
    }

    if (response.kind === 'cancelled') {
      const job = this.pending;
      this.pending = null;
      this.activeRequestId = 0;
      job.reject(new Error(`World generation request ${response.requestId} cancelled.`));
      return;
    }

    const job = this.pending;
    this.pending = null;
    this.activeRequestId = 0;
    job.reject(new Error(response.message));
  }

  private runSynchronously(requestId: number, options: WorldGenJobOptions): WorldGenResult {
    const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    options.onProgress?.({ requestId, stage: 'terrain', percent: 20 });

    const baseConfig =
      options.config ??
      BIOME_TERRAIN_PRESETS.find((b) => b.kind === options.biomeId) ??
      BIOME_TERRAIN_PRESETS[0];
    const sizedConfig = {
      ...baseConfig,
      mapSize: options.mapSize,
      chunkSize: options.chunkSize === 32 ? (32 as const) : (16 as const),
    };

    options.onProgress?.({ requestId, stage: 'composition', percent: 55 });
    const world = composeWorld(sizedConfig, options.seed);

    options.onProgress?.({ requestId, stage: 'chunks', percent: 85 });
    const chunkMeshes = buildTerrainChunkMeshes(world.grid);

    const finishedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    options.onProgress?.({ requestId, stage: 'complete', percent: 100 });
    this.activeRequestId = 0;

    return {
      requestId,
      world,
      chunkMeshes,
      elapsedMs: Number((finishedAt - startedAt).toFixed(2)),
      workerUsed: false,
    };
  }
}

/** Creates a browser Web Worker adapter when running in a Worker-capable environment. */
export function createBrowserWorldGenWorkerPort(): WorkerPortAdapter | null {
  if (typeof Worker === 'undefined') {
    return null;
  }

  const worker = new Worker(new URL('./world-gen.worker', import.meta.url), {
    type: 'module',
  });

  return {
    postMessage: (message) => worker.postMessage(message),
    addMessageListener: (listener) => {
      worker.addEventListener('message', (ev: MessageEvent<WorldGenWorkerResponse>) => {
        listener(ev.data);
      });
    },
    addErrorListener: (listener) => {
      worker.addEventListener('error', (ev: ErrorEvent) => {
        listener(ev.message || 'Worker execution failed');
      });
    },
    terminate: () => worker.terminate(),
  };
}
