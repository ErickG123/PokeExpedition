/** Branded identifier for simulation entities. */
export type EntityId = string & { readonly __brand: 'EntityId' };

/** Branded identifier for creature species in the local catalog. */
export type SpeciesId = string & { readonly __brand: 'SpeciesId' };

/** Branded identifier for world biomes. */
export type BiomeId = string & { readonly __brand: 'BiomeId' };

/** Deterministic integer seed value. */
export type SeedValue = number & { readonly __brand: 'SeedValue' };

export function createEntityId(value: string): EntityId {
  return value as EntityId;
}

export function createSpeciesId(value: string): SpeciesId {
  return value as SpeciesId;
}

export function createBiomeId(value: string): BiomeId {
  return value as BiomeId;
}

/** Normalizes any finite number into an unsigned 32-bit integer seed. */
export function createSeedValue(value: number): SeedValue {
  const normalized = Number.isFinite(value) ? Math.trunc(value) >>> 0 : 0;
  return normalized as SeedValue;
}
