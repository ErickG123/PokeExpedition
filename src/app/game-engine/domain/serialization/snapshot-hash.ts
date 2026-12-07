import { SimulationSnapshot } from '../models/world.model';
import { hashString32 } from '../prng/mulberry32';

/** Canonical JSON serialization with sorted object keys for deterministic hashing. */
export function canonicalStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalStringify(item)).join(',')}]`;
  }

  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  const entries = keys
    .filter((key) => record[key] !== undefined)
    .map((key) => `${JSON.stringify(key)}:${canonicalStringify(record[key])}`);
  return `{${entries.join(',')}}`;
}

/** Computes a stable 8-char hex FNV-1a hash of a simulation snapshot (excluding transient stateHash). */
export function hashSimulationSnapshot(snapshot: Omit<SimulationSnapshot, 'stateHash'>): string {
  const sortedEntities = [...snapshot.entities].sort((a, b) => a.id.localeCompare(b.id));
  const payload = canonicalStringify({
    schemaVersion: snapshot.schemaVersion,
    seed: snapshot.seed,
    paused: snapshot.paused,
    clock: snapshot.clock,
    entities: sortedEntities,
    events: snapshot.events,
  });
  return hashString32(payload).toString(16).padStart(8, '0');
}
