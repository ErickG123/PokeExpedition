import { CollectionState } from '../progression/progression.model';

export const CURRENT_SAVE_SCHEMA_VERSION = 2;
export const MAX_SAVE_EXPORT_BYTES = 2 * 1024 * 1024;

export interface SaveWorldDescriptor {
  readonly seed: number;
  readonly biomeId: string;
  readonly generationVersion: string;
  readonly worldHash: string;
  readonly dynamicChanges: readonly string[];
}

export interface SaveJournalEntry {
  readonly tick: number;
  readonly event: string;
  readonly timestampIso: string;
}

export interface SaveGamePayload {
  readonly schemaVersion: number;
  readonly checksum: string;
  readonly slotId: string;
  readonly label: string;
  readonly savedAtIso: string;
  readonly revisionToken: number;
  readonly playtimeSeconds: number;
  readonly world: SaveWorldDescriptor;
  readonly collection: CollectionState;
  readonly journalEntries: readonly SaveJournalEntry[];
}

export interface SaveSlotSummary {
  readonly slotId: string;
  readonly label: string;
  readonly savedAtIso: string;
  readonly schemaVersion: number;
  readonly revisionToken: number;
  readonly playtimeSeconds: number;
  readonly leaderName: string;
  readonly leaderLevel: number;
}

export interface SaveImportPreview {
  readonly valid: boolean;
  readonly errors: readonly string[];
  readonly checksumValid: boolean;
  readonly migratedFromVersion: number | null;
  readonly conflictWithExistingSlot: boolean;
  readonly payload: SaveGamePayload | null;
}

export interface SaveRepositoryPort {
  readonly isPersistent: boolean;
  listSlots(): Promise<readonly SaveSlotSummary[]>;
  loadSlot(slotId: string): Promise<SaveGamePayload | null>;
  saveSlot(payload: SaveGamePayload, expectedRevision?: number): Promise<SaveGamePayload>;
  deleteSlot(slotId: string): Promise<void>;
}
