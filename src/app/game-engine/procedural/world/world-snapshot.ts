import { SeedValue, vec3 } from '../../domain';
import { BiomeTerrainConfig } from '../biomes/biome-terrain.model';
import { composeWorld } from './world-composer';
import { WorldDescriptor, WorldSnapshot, WorldSnapshotSource } from './world-generator.model';

export const WORLD_SNAPSHOT_VERSION = '2.0.0';

/**
 * Wraps a composed WorldDescriptor into an immutable, versioned WorldSnapshot
 * separating logical generation identity from decorative profile hashes.
 */
export function createWorldSnapshot(
  descriptor: WorldDescriptor,
  source: WorldSnapshotSource = 'composer',
  visualProfileHash = 'default',
  tileSize = 1,
): WorldSnapshot {
  return {
    snapshotVersion: WORLD_SNAPSHOT_VERSION,
    generatorVersion: descriptor.schemaVersion,
    seed: descriptor.seed,
    biomeId: descriptor.biomeId,
    origin: vec3(-descriptor.grid.width / 2, 0, -descriptor.grid.height / 2),
    tileSize,
    width: descriptor.grid.width,
    height: descriptor.grid.height,
    logicalHash: descriptor.worldHash,
    visualProfileHash,
    source,
    descriptor,
  };
}

export function composeWorldSnapshot(
  config: BiomeTerrainConfig,
  seed: SeedValue,
  visualProfileHash = 'default',
): WorldSnapshot {
  const descriptor = composeWorld(config, seed);
  return createWorldSnapshot(descriptor, 'composer', visualProfileHash, 1);
}
