import { hashString32 } from '../prng/mulberry32';
import { canonicalStringify } from '../serialization/snapshot-hash';
import {
  CURRENT_SAVE_SCHEMA_VERSION,
  MAX_SAVE_EXPORT_BYTES,
  SaveGamePayload,
  SaveImportPreview,
  SaveSlotSummary,
} from './save-game.model';

export function computeSaveChecksum(payload: Omit<SaveGamePayload, 'checksum'>): string {
  const canonical = canonicalStringify(payload);
  return hashString32(canonical).toString(16).padStart(8, '0');
}

export function stampSavePayload(
  draft: Omit<SaveGamePayload, 'checksum' | 'schemaVersion'>,
): SaveGamePayload {
  const base: Omit<SaveGamePayload, 'checksum'> = {
    ...draft,
    schemaVersion: CURRENT_SAVE_SCHEMA_VERSION,
  };
  return {
    ...base,
    checksum: computeSaveChecksum(base),
  };
}

export function toSaveSlotSummary(payload: SaveGamePayload): SaveSlotSummary {
  const leaderId = payload.collection.activePartyIds[0];
  const leader =
    payload.collection.roster.find((r) => r.instanceId === leaderId) ??
    payload.collection.roster[0];

  return {
    slotId: payload.slotId,
    label: payload.label,
    savedAtIso: payload.savedAtIso,
    schemaVersion: payload.schemaVersion,
    revisionToken: payload.revisionToken,
    playtimeSeconds: payload.playtimeSeconds,
    leaderName: leader?.name ?? 'Unknown',
    leaderLevel: leader?.level ?? 1,
  };
}

export function migrateSavePayload(raw: unknown): {
  readonly payload: SaveGamePayload | null;
  readonly migratedFromVersion: number | null;
  readonly errors: readonly string[];
} {
  if (!raw || typeof raw !== 'object') {
    return {
      payload: null,
      migratedFromVersion: null,
      errors: ['Save payload must be an object.'],
    };
  }

  const obj = raw as Record<string, unknown>;
  const version = typeof obj['schemaVersion'] === 'number' ? obj['schemaVersion'] : 0;

  if (version < 1 || version > CURRENT_SAVE_SCHEMA_VERSION) {
    return {
      payload: null,
      migratedFromVersion: null,
      errors: [`Unsupported save schemaVersion: ${String(obj['schemaVersion'])}.`],
    };
  }

  if (typeof obj['slotId'] !== 'string' || !obj['world'] || !obj['collection']) {
    return {
      payload: null,
      migratedFromVersion: null,
      errors: ['Missing required save fields (slotId, world, collection).'],
    };
  }

  if (version === 1) {
    // v1 -> v2 migration: backfill revisionToken & journalEntries and recompute v2 checksum
    const migratedBase: Omit<SaveGamePayload, 'checksum'> = {
      schemaVersion: CURRENT_SAVE_SCHEMA_VERSION,
      slotId: String(obj['slotId']),
      label: typeof obj['label'] === 'string' ? obj['label'] : 'Migrated Save',
      savedAtIso:
        typeof obj['savedAtIso'] === 'string' ? obj['savedAtIso'] : new Date(0).toISOString(),
      revisionToken: typeof obj['revisionToken'] === 'number' ? obj['revisionToken'] : 1,
      playtimeSeconds: typeof obj['playtimeSeconds'] === 'number' ? obj['playtimeSeconds'] : 0,
      world: obj['world'] as SaveGamePayload['world'],
      collection: obj['collection'] as SaveGamePayload['collection'],
      journalEntries: Array.isArray(obj['journalEntries'])
        ? (obj['journalEntries'] as SaveGamePayload['journalEntries'])
        : [],
    };
    return {
      payload: {
        ...migratedBase,
        checksum: computeSaveChecksum(migratedBase),
      },
      migratedFromVersion: 1,
      errors: [],
    };
  }

  return {
    payload: raw as SaveGamePayload,
    migratedFromVersion: null,
    errors: [],
  };
}

export function parseAndValidateSaveImport(
  jsonText: string,
  existingSlotIds: readonly string[],
): SaveImportPreview {
  if (jsonText.length > MAX_SAVE_EXPORT_BYTES) {
    return {
      valid: false,
      errors: [`Import file exceeds maximum size of ${MAX_SAVE_EXPORT_BYTES} bytes.`],
      checksumValid: false,
      migratedFromVersion: null,
      conflictWithExistingSlot: false,
      payload: null,
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return {
      valid: false,
      errors: ['Invalid JSON syntax.'],
      checksumValid: false,
      migratedFromVersion: null,
      conflictWithExistingSlot: false,
      payload: null,
    };
  }

  const migrated = migrateSavePayload(parsed);
  if (!migrated.payload || migrated.errors.length > 0) {
    return {
      valid: false,
      errors: migrated.errors,
      checksumValid: false,
      migratedFromVersion: migrated.migratedFromVersion,
      conflictWithExistingSlot: false,
      payload: null,
    };
  }

  const candidate = migrated.payload;
  const { checksum, ...rest } = candidate;
  const expectedChecksum = computeSaveChecksum(rest);
  const checksumValid =
    migrated.migratedFromVersion !== null ? true : checksum === expectedChecksum;

  if (!checksumValid) {
    return {
      valid: false,
      errors: [`Checksum mismatch (expected ${expectedChecksum}, got ${checksum}).`],
      checksumValid: false,
      migratedFromVersion: migrated.migratedFromVersion,
      conflictWithExistingSlot: existingSlotIds.includes(candidate.slotId),
      payload: null,
    };
  }

  return {
    valid: true,
    errors: [],
    checksumValid: true,
    migratedFromVersion: migrated.migratedFromVersion,
    conflictWithExistingSlot: existingSlotIds.includes(candidate.slotId),
    payload: candidate,
  };
}
