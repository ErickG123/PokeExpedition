import { createHash } from 'node:crypto';

/**
 * Produces a deterministic SHA-256 hex digest over canonical JSON,
 * explicitly stripping volatile timestamps like `generatedAt`.
 */
export function computeDeterministicContentHash(payload) {
  const clone = { ...payload };
  delete clone.generatedAt;
  delete clone.contentHash;
  return createHash('sha256').update(JSON.stringify(clone)).digest('hex').slice(0, 16);
}

export function validateSpeciesRecord(record) {
  const errors = [];
  if (!record || typeof record !== 'object') {
    return ['Species record must be an object.'];
  }
  if (!Number.isInteger(record.dexId) || record.dexId <= 0) {
    errors.push(`Invalid dexId for ${record.slug ?? 'unknown'}`);
  }
  if (!Number.isInteger(record.speciesId) || record.speciesId <= 0) {
    errors.push(`Missing or invalid speciesId for ${record.slug ?? 'unknown'}`);
  }
  if (!Number.isInteger(record.pokemonId) || record.pokemonId <= 0) {
    errors.push(`Missing or invalid pokemonId for ${record.slug ?? 'unknown'}`);
  }
  if (typeof record.defaultFormId !== 'string' || record.defaultFormId.length === 0) {
    errors.push(`Missing defaultFormId for ${record.slug ?? 'unknown'}`);
  }
  if (typeof record.slug !== 'string' || record.slug.length === 0) {
    errors.push(`Invalid slug for dexId=${record.dexId}`);
  }
  if (!Array.isArray(record.types) || record.types.length === 0) {
    errors.push(`Missing types for ${record.slug}`);
  }
  if (!Array.isArray(record.abilities) || record.abilities.length === 0) {
    errors.push(`Missing abilities for ${record.slug}`);
  }
  if (!Array.isArray(record.selectedMoves) || record.selectedMoves.length === 0) {
    errors.push(`Missing selectedMoves for ${record.slug}`);
  }
  const stats = record.baseStats;
  if (!stats || typeof stats !== 'object') {
    errors.push(`Missing baseStats for ${record.slug}`);
  } else {
    for (const k of ['hp', 'attack', 'defense', 'specialAttack', 'specialDefense', 'speed']) {
      if (!Number.isFinite(stats[k]) || stats[k] <= 0) {
        errors.push(`Invalid baseStats.${k} for ${record.slug}`);
      }
    }
  }
  return errors;
}

export function validateCatalogPayload(catalog) {
  const errors = [];
  if (!catalog || typeof catalog !== 'object') {
    return ['Catalog payload must be an object.'];
  }
  if (typeof catalog.schemaVersion !== 'string' || catalog.schemaVersion.length === 0) {
    errors.push('Missing schemaVersion.');
  }
  if (catalog.source !== 'pokeapi-v2') {
    errors.push(`Unexpected source: ${catalog.source}`);
  }
  if (typeof catalog.contentHash !== 'string' || catalog.contentHash.length < 8) {
    errors.push('Missing or invalid contentHash.');
  }
  if (!Array.isArray(catalog.species) || catalog.species.length === 0) {
    errors.push('Catalog species list must be a non-empty array.');
  } else {
    for (const sp of catalog.species) {
      errors.push(...validateSpeciesRecord(sp));
    }
  }
  return errors;
}
