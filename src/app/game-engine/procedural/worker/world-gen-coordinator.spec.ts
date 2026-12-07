import { createBiomeId, createSeedValue } from '../../domain';
import { BIOME_TERRAIN_PRESETS } from '../biomes/biome-presets';
import { WorldDescriptor } from '../world/world-generator.model';
import { WorldGenCoordinator } from './world-gen-coordinator';
import {
  WorkerPortAdapter,
  WorldGenWorkerRequest,
  WorldGenWorkerResponse,
} from './world-gen-worker.model';

function makeStubWorld(seedNum: number, worldHash: string): WorldDescriptor {
  const cfg = BIOME_TERRAIN_PRESETS[1];
  const seed = createSeedValue(seedNum);
  return {
    schemaVersion: '1.0.0',
    seed,
    biomeId: createBiomeId('cave'),
    grid: {
      width: 64,
      height: 64,
      seed,
      config: cfg,
      tiles: [],
      walkableCount: 1800,
      waterCount: 0,
      usedFallback: false,
      gridHash: worldHash,
    },
    pois: [],
    paths: [],
    enemySpawns: [],
    placements: [],
    validation: {
      connectedSpawnToExit: true,
      allPoisReachable: true,
      pathLengthTiles: 10,
      repairCount: 0,
      usedFallback: false,
      blockedCorridorViolations: 0,
      enemySpawnPointsCount: 2,
      teamSpaceValid: true,
      generationTimeMs: 1,
    },
    worldHash,
  };
}

describe('WorldGenCoordinator (Web Worker, cancellation, stale filtering & fallback)', () => {
  it('runs deterministic synchronous fallback for 64x64 and 128x128 when Worker is unavailable', async () => {
    const coordinator = new WorldGenCoordinator();
    const stages: string[] = [];

    const res64 = await coordinator.generate({
      biomeId: 'forest',
      seed: createSeedValue(2026),
      mapSize: 64,
      onProgress: (ev) => stages.push(ev.stage),
    });

    expect(res64.workerUsed).toBe(false);
    expect(res64.world.grid.width).toBe(64);
    expect(res64.chunkMeshes.length).toBe(16);
    expect(stages).toEqual(['terrain', 'composition', 'chunks', 'complete']);

    const res128 = await coordinator.generate({
      biomeId: 'coast',
      seed: createSeedValue(777),
      mapSize: 128,
    });
    expect(res128.world.grid.width).toBe(128);
    expect(res128.chunkMeshes.length).toBe(64);
    expect(res128.world.validation.connectedSpawnToExit).toBe(true);
    coordinator.dispose();
  });

  it('cancels superseded requests, ignores stale worker responses, and keeps only final seed in 20x rapid regeneration', async () => {
    let messageListener: ((res: WorldGenWorkerResponse) => void) | null = null;
    const posted: WorldGenWorkerRequest[] = [];
    let terminated = false;

    const mockPort: WorkerPortAdapter = {
      postMessage: (msg) => posted.push(msg),
      addMessageListener: (cb) => {
        messageListener = cb;
      },
      addErrorListener: () => undefined,
      terminate: () => {
        terminated = true;
      },
    };

    const coordinator = new WorldGenCoordinator(() => mockPort);
    expect(coordinator.isWorkerBacked()).toBe(true);

    const promises: Promise<number | 'cancelled'>[] = [];
    for (let i = 0; i < 20; i++) {
      const p = coordinator
        .generate({
          biomeId: 'cave',
          seed: createSeedValue(100 + i),
          mapSize: 64,
        })
        .then((res) => res.requestId)
        .catch(() => 'cancelled' as const);
      promises.push(p);
    }

    expect(coordinator.getActiveRequestId()).toBe(20);

    // Simulate stale out-of-order response for request #5 -> must be ignored
    messageListener!({
      kind: 'complete',
      requestId: 5,
      world: makeStubWorld(104, 'stale000'),
      chunkMeshes: [],
      elapsedMs: 1,
    });

    expect(coordinator.getActiveRequestId()).toBe(20);

    // Emit completion for #20
    messageListener!({
      kind: 'complete',
      requestId: 20,
      world: makeStubWorld(119, 'final020'),
      chunkMeshes: [],
      elapsedMs: 2,
    });

    const settled = await Promise.all(promises);
    expect(settled.slice(0, 19).every((r) => r === 'cancelled')).toBe(true);
    expect(settled[19]).toBe(20);
    expect(posted.some((m) => m.kind === 'cancel')).toBe(true);

    coordinator.dispose();
    expect(terminated).toBe(true);
  });
});
