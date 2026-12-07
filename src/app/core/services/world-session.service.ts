import { Injectable, signal } from '@angular/core';
import { createSeedValue } from '../../game-engine/domain';
import {
  BIOME_TERRAIN_PRESETS,
  BiomeTerrainConfig,
  WorldGenCoordinator,
  WorldSnapshot,
  composeWorldSnapshot,
  createWorldSnapshot,
} from '../../game-engine/procedural';

/**
 * Unified session state holder for the active WorldSnapshot across /play,
 * World Generator, and Visual Lab. Never overwrites IndexedDB saves.
 */
@Injectable({ providedIn: 'root' })
export class WorldSessionService {
  private readonly coordinator = new WorldGenCoordinator();
  private latestRequestId = 0;

  readonly activeSnapshot = signal<WorldSnapshot | null>(null);
  readonly isGenerating = signal(false);
  readonly isPreviewSession = signal(false);

  generateSync(
    biomeIdOrKind: string,
    rawSeed: number,
    visualProfileHash = 'default',
    previewSession = false,
  ): WorldSnapshot {
    this.latestRequestId++;
    const cfg = this.resolveBiomeConfig(biomeIdOrKind);
    const snapshot = composeWorldSnapshot(cfg, createSeedValue(rawSeed), visualProfileHash);
    this.isPreviewSession.set(previewSession);
    this.activeSnapshot.set(snapshot);
    return snapshot;
  }

  async generateAsync(
    biomeIdOrKind: string,
    rawSeed: number,
    visualProfileHash = 'default',
    previewSession = false,
  ): Promise<WorldSnapshot | null> {
    const requestId = ++this.latestRequestId;
    this.isGenerating.set(true);
    const cfg = this.resolveBiomeConfig(biomeIdOrKind);
    try {
      const result = await this.coordinator.generate({
        biomeId: cfg.kind,
        mapSize: cfg.mapSize === 128 || cfg.mapSize === 256 ? cfg.mapSize : 64,
        seed: createSeedValue(rawSeed),
        chunkSize: cfg.chunkSize,
        config: cfg,
      });
      if (requestId !== this.latestRequestId) {
        return null;
      }
      const snapshot = createWorldSnapshot(result.world, 'worker', visualProfileHash, 1);
      this.isPreviewSession.set(previewSession);
      this.activeSnapshot.set(snapshot);
      return snapshot;
    } finally {
      if (requestId === this.latestRequestId) {
        this.isGenerating.set(false);
      }
    }
  }

  resolveBiomeConfig(biomeIdOrKind: string): BiomeTerrainConfig {
    return (
      BIOME_TERRAIN_PRESETS.find((b) => b.id === biomeIdOrKind || b.kind === biomeIdOrKind) ??
      BIOME_TERRAIN_PRESETS[0]
    );
  }
}
