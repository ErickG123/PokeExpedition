import { SeedValue, canonicalStringify, hashString32 } from '../../domain';
import { hashString32 as _unused } from '../../domain';
import {
  AssetDefinition,
  AssetRecipe,
  GeneratedResourceManifest,
  ProceduralQuality,
} from '../models/procedural-contracts.model';

export interface CachedAssetEntry {
  readonly key: string;
  readonly definition: AssetDefinition;
  readonly manifest: GeneratedResourceManifest;
  readonly memoryBytes: number;
}

export function buildProceduralCacheKey(
  recipe: AssetRecipe,
  seed: SeedValue,
  quality: ProceduralQuality,
): string {
  const recipeHash = hashString32(canonicalStringify(recipe)).toString(16).padStart(8, '0');
  return `${recipe.generatorType}@${recipe.generatorVersion}:${recipeHash}:${seed >>> 0}:${quality}`;
}

/** Bounded LRU cache for procedural asset definitions & manifests. */
export class ProceduralDescriptorCache {
  private readonly entries = new Map<string, CachedAssetEntry>();
  private currentMemoryBytes = 0;

  constructor(private readonly maxMemoryBytes: number = 8 * 1024 * 1024) {}

  get(key: string): CachedAssetEntry | null {
    const entry = this.entries.get(key);
    if (!entry) {
      return null;
    }
    // Refresh LRU order
    this.entries.delete(key);
    this.entries.set(key, entry);
    return entry;
  }

  set(entry: CachedAssetEntry): void {
    if (entry.memoryBytes > this.maxMemoryBytes) {
      return;
    }

    const existing = this.entries.get(entry.key);
    if (existing) {
      this.currentMemoryBytes -= existing.memoryBytes;
      this.entries.delete(entry.key);
    }

    while (this.currentMemoryBytes + entry.memoryBytes > this.maxMemoryBytes) {
      const oldestKey = this.entries.keys().next().value as string | undefined;
      if (!oldestKey) {
        break;
      }
      const oldest = this.entries.get(oldestKey);
      if (oldest) {
        this.currentMemoryBytes -= oldest.memoryBytes;
      }
      this.entries.delete(oldestKey);
    }

    this.entries.set(entry.key, entry);
    this.currentMemoryBytes += entry.memoryBytes;
  }

  getMemoryUsageBytes(): number {
    return this.currentMemoryBytes;
  }

  size(): number {
    return this.entries.size;
  }

  clear(): void {
    this.entries.clear();
    this.currentMemoryBytes = 0;
  }
}
