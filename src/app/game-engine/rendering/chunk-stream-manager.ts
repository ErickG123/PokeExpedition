import { TerrainChunkMeshData } from '../procedural';
import { ChunkStreamConfig, ChunkStreamFramePlan, ChunkStreamStats } from './chunk-stream.model';
import { DisposableResource } from './rendering.model';
import { ResourceCache } from './resource-cache';

export function makeChunkKey(chunkX: number, chunkZ: number): string {
  return `chunk-${chunkX}-${chunkZ}`;
}

/**
 * Deterministic on-demand chunk streaming manager with per-frame load budget,
 * view-distance culling, LRU eviction, and reference-counted resource safety.
 * Preserves all chunk descriptors off-scene so simulation/collision remain intact.
 */
export class ChunkStreamManager<TResource extends DisposableResource = DisposableResource> {
  private readonly descriptorsByKey = new Map<string, TerrainChunkMeshData>();
  private readonly loadedTouchOrder = new Map<string, number>();
  private tickCounter = 0;
  private evictedCount = 0;
  private cacheHits = 0;
  private lastVisibleCount = 0;

  constructor(
    chunks: readonly TerrainChunkMeshData[],
    private readonly resourceCache: ResourceCache<TResource>,
    private readonly config: ChunkStreamConfig,
  ) {
    for (const chunk of chunks) {
      this.descriptorsByKey.set(makeChunkKey(chunk.chunkX, chunk.chunkZ), chunk);
    }
  }

  updateFrame(
    focusWorldX: number,
    focusWorldZ: number,
    acquireFactory: (chunk: TerrainChunkMeshData) => TResource,
  ): ChunkStreamFramePlan {
    this.tickCounter++;

    const halfW = this.config.mapWidth / 2;
    const halfH = this.config.mapHeight / 2;
    const focusChunkX = Math.floor((focusWorldX + halfW) / this.config.chunkSize);
    const focusChunkZ = Math.floor((focusWorldZ + halfH) / this.config.chunkSize);

    const visibleKeys = new Set<string>();
    const missingCandidates: { chunk: TerrainChunkMeshData; distSq: number }[] = [];

    for (const [key, chunk] of this.descriptorsByKey.entries()) {
      const dx = chunk.chunkX - focusChunkX;
      const dz = chunk.chunkZ - focusChunkZ;
      const dist = Math.max(Math.abs(dx), Math.abs(dz));
      if (dist <= this.config.viewDistanceChunks) {
        visibleKeys.add(key);
        if (this.loadedTouchOrder.has(key)) {
          this.loadedTouchOrder.set(key, this.tickCounter);
          this.cacheHits++;
        } else {
          missingCandidates.push({ chunk, distSq: dx * dx + dz * dz });
        }
      }
    }

    missingCandidates.sort((a, b) => a.distSq - b.distSq);
    const budget = Math.max(1, this.config.maxChunksPerFrame);
    const chunksToLoad: TerrainChunkMeshData[] = [];

    for (let i = 0; i < missingCandidates.length && i < budget; i++) {
      const candidate = missingCandidates[i].chunk;
      const key = makeChunkKey(candidate.chunkX, candidate.chunkZ);
      this.resourceCache.acquire(key, () => acquireFactory(candidate));
      this.loadedTouchOrder.set(key, this.tickCounter);
      chunksToLoad.push(candidate);
    }

    // Evict chunks outside evictDistanceChunks, or oldest LRU if over maxCachedChunks
    const chunkKeysToEvict: string[] = [];
    for (const key of this.loadedTouchOrder.keys()) {
      const chunk = this.descriptorsByKey.get(key);
      if (!chunk) continue;
      const dist = Math.max(
        Math.abs(chunk.chunkX - focusChunkX),
        Math.abs(chunk.chunkZ - focusChunkZ),
      );
      if (dist > this.config.evictDistanceChunks) {
        chunkKeysToEvict.push(key);
      }
    }

    for (const key of chunkKeysToEvict) {
      this.evictKey(key);
    }

    if (this.loadedTouchOrder.size > this.config.maxCachedChunks) {
      const lruSorted = Array.from(this.loadedTouchOrder.entries())
        .filter(([key]) => !visibleKeys.has(key))
        .sort((a, b) => a[1] - b[1]);

      for (const [key] of lruSorted) {
        if (this.loadedTouchOrder.size <= this.config.maxCachedChunks) {
          break;
        }
        chunkKeysToEvict.push(key);
        this.evictKey(key);
      }
    }

    this.lastVisibleCount = visibleKeys.size;

    return {
      chunksToLoad,
      chunkKeysToEvict,
      visibleChunkCount: visibleKeys.size,
      loadedChunkCount: this.loadedTouchOrder.size,
    };
  }

  isChunkLoaded(chunkX: number, chunkZ: number): boolean {
    return this.loadedTouchOrder.has(makeChunkKey(chunkX, chunkZ));
  }

  getDescriptor(chunkX: number, chunkZ: number): TerrainChunkMeshData | undefined {
    return this.descriptorsByKey.get(makeChunkKey(chunkX, chunkZ));
  }

  getLoadedChunkKeys(): readonly string[] {
    return Array.from(this.loadedTouchOrder.keys());
  }

  getStats(): ChunkStreamStats {
    return {
      totalChunks: this.descriptorsByKey.size,
      loadedChunks: this.loadedTouchOrder.size,
      visibleChunks: this.lastVisibleCount,
      evictedCount: this.evictedCount,
      cacheHits: this.cacheHits,
      preservedDescriptors: this.descriptorsByKey.size,
    };
  }

  dispose(): void {
    for (const key of Array.from(this.loadedTouchOrder.keys())) {
      this.resourceCache.release(key);
    }
    this.loadedTouchOrder.clear();
  }

  private evictKey(key: string): void {
    if (!this.loadedTouchOrder.has(key)) {
      return;
    }
    this.loadedTouchOrder.delete(key);
    this.resourceCache.release(key);
    this.evictedCount++;
  }
}
