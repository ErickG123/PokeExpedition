export interface DisposableResource {
  dispose(): void;
}

interface CacheEntry<T extends DisposableResource> {
  readonly resource: T;
  refCount: number;
}

/**
 * Reference-counted cache for Three.js geometries, materials, and textures.
 * Disposes a resource only when its refCount drops to 0.
 */
export class ResourceCache<T extends DisposableResource> {
  private readonly entries = new Map<string, CacheEntry<T>>();

  acquire(key: string, factory: () => T): T {
    const existing = this.entries.get(key);
    if (existing) {
      existing.refCount++;
      return existing.resource;
    }

    const resource = factory();
    this.entries.set(key, { resource, refCount: 1 });
    return resource;
  }

  release(key: string): void {
    const existing = this.entries.get(key);
    if (!existing) {
      return;
    }

    existing.refCount--;
    if (existing.refCount <= 0) {
      existing.resource.dispose();
      this.entries.delete(key);
    }
  }

  getRefCount(key: string): number {
    return this.entries.get(key)?.refCount ?? 0;
  }

  size(): number {
    return this.entries.size;
  }

  disposeAll(): void {
    for (const entry of this.entries.values()) {
      entry.resource.dispose();
    }
    this.entries.clear();
  }
}
