import { createSeedValue } from '../domain';
import { BIOME_TERRAIN_PRESETS, buildTerrainChunkMeshes, generateWorldGrid } from '../procedural';
import { ChunkStreamManager, makeChunkKey } from './chunk-stream-manager';
import { DisposableResource } from './rendering.model';
import { ResourceCache } from './resource-cache';

describe('ChunkStreamManager & ResourceCache', () => {
  it('enforces per-frame load budget, evicts distant chunks, preserves descriptors, and respects refCount', () => {
    const base = BIOME_TERRAIN_PRESETS[0];
    const grid = generateWorldGrid({ ...base, mapSize: 128 }, createSeedValue(2026));
    const chunks = buildTerrainChunkMeshes(grid); // 8x8 = 64 chunks

    const disposedKeys: string[] = [];
    const cache = new ResourceCache<DisposableResource>();
    const manager = new ChunkStreamManager(chunks, cache, {
      mapWidth: 128,
      mapHeight: 128,
      chunkSize: 16,
      viewDistanceChunks: 1,
      evictDistanceChunks: 2,
      maxChunksPerFrame: 2,
      maxCachedChunks: 16,
    });

    const makeRes = (key: string): DisposableResource => ({
      dispose: () => disposedKeys.push(key),
    });

    // Frame 1 at center (0, 0): 3x3 = 9 visible chunks, but budget limits to 2 loads
    const plan1 = manager.updateFrame(0, 0, (c) => makeRes(makeChunkKey(c.chunkX, c.chunkZ)));
    expect(plan1.chunksToLoad.length).toBe(2);
    expect(plan1.loadedChunkCount).toBe(2);

    // Frame 2..5 finishes loading remaining visible chunks within budget
    for (let f = 0; f < 4; f++) {
      manager.updateFrame(0, 0, (c) => makeRes(makeChunkKey(c.chunkX, c.chunkZ)));
    }
    expect(manager.getStats().loadedChunks).toBe(9);

    // Hold an external reference to chunk (4,4) so eviction must NOT dispose it while refCount > 0
    const pinnedKey = makeChunkKey(4, 4);
    cache.acquire(pinnedKey, () => makeRes(pinnedKey));
    expect(cache.getRefCount(pinnedKey)).toBe(2);

    // Move camera far away to (-56, -56) -> old center chunks get evicted
    const farPlan = manager.updateFrame(-56, -56, (c) => makeRes(makeChunkKey(c.chunkX, c.chunkZ)));
    expect(farPlan.chunkKeysToEvict.length).toBeGreaterThan(0);
    expect(disposedKeys).not.toContain(pinnedKey);
    expect(cache.getRefCount(pinnedKey)).toBe(1);

    // Descriptor for evicted chunk is still preserved
    expect(manager.getDescriptor(4, 4)).toBeDefined();
    expect(manager.getStats().preservedDescriptors).toBe(64);

    // Releasing external ref disposes pinnedKey cleanly
    cache.release(pinnedKey);
    expect(disposedKeys).toContain(pinnedKey);

    manager.dispose();
    cache.disposeAll();
  });
});
