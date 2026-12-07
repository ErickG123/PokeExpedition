import { createSeedValue } from '../../domain';
import { BIOME_TERRAIN_PRESETS } from '../biomes/biome-presets';
import { buildTerrainChunkMeshes } from '../biomes/terrain-generator';
import { composeWorld } from '../world/world-composer';
import {
  WorkerGlobalScopeLike,
  WorldGenWorkerRequest,
  WorldGenWorkerResponse,
} from './world-gen-worker.model';

const workerScope = globalThis as unknown as WorkerGlobalScopeLike;
const cancelledRequestIds = new Set<number>();

function postResponse(response: WorldGenWorkerResponse, transfer: Transferable[] = []): void {
  if (transfer.length > 0) {
    workerScope.postMessage(response, transfer);
    return;
  }
  workerScope.postMessage(response);
}

function collectTransferBuffers(
  chunks: ReturnType<typeof buildTerrainChunkMeshes>,
): Transferable[] {
  const buffers = new Set<ArrayBuffer>();
  for (const chunk of chunks) {
    if (chunk.positions.buffer instanceof ArrayBuffer) buffers.add(chunk.positions.buffer);
    if (chunk.normals.buffer instanceof ArrayBuffer) buffers.add(chunk.normals.buffer);
    if (chunk.uvs.buffer instanceof ArrayBuffer) buffers.add(chunk.uvs.buffer);
    if (chunk.colors.buffer instanceof ArrayBuffer) buffers.add(chunk.colors.buffer);
    if (chunk.indices.buffer instanceof ArrayBuffer) buffers.add(chunk.indices.buffer);
  }
  return Array.from(buffers);
}

workerScope.addEventListener('message', (event: MessageEvent<WorldGenWorkerRequest>) => {
  const msg = event.data;
  if (!msg) {
    return;
  }

  if (msg.kind === 'cancel') {
    cancelledRequestIds.add(msg.requestId);
    postResponse({ kind: 'cancelled', requestId: msg.requestId });
    return;
  }

  const { requestId, biomeId, seed, mapSize, chunkSize = 16 } = msg;
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();

  try {
    if (cancelledRequestIds.has(requestId)) {
      postResponse({ kind: 'cancelled', requestId });
      return;
    }

    postResponse({ kind: 'progress', requestId, stage: 'terrain', percent: 15 });

    const baseConfig =
      msg.config ??
      BIOME_TERRAIN_PRESETS.find((b) => b.kind === biomeId) ??
      BIOME_TERRAIN_PRESETS[0];
    const sizedConfig = {
      ...baseConfig,
      mapSize,
      chunkSize: chunkSize === 32 ? (32 as const) : (16 as const),
    };

    postResponse({ kind: 'progress', requestId, stage: 'composition', percent: 45 });
    const world = composeWorld(sizedConfig, createSeedValue(seed));

    if (cancelledRequestIds.has(requestId)) {
      postResponse({ kind: 'cancelled', requestId });
      return;
    }

    postResponse({ kind: 'progress', requestId, stage: 'chunks', percent: 75 });
    const chunkMeshes = buildTerrainChunkMeshes(world.grid);

    if (cancelledRequestIds.has(requestId)) {
      postResponse({ kind: 'cancelled', requestId });
      return;
    }

    const finishedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const elapsedMs = Number((finishedAt - startedAt).toFixed(2));
    const transfer = collectTransferBuffers(chunkMeshes);

    postResponse({ kind: 'progress', requestId, stage: 'complete', percent: 100 });
    postResponse(
      {
        kind: 'complete',
        requestId,
        world,
        chunkMeshes,
        elapsedMs,
      },
      transfer,
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    postResponse({ kind: 'error', requestId, message });
  } finally {
    cancelledRequestIds.delete(requestId);
  }
});
