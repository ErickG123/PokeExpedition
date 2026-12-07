import Dexie, { Table } from 'dexie';
import {
  SaveGamePayload,
  SaveRepositoryPort,
  SaveSlotSummary,
  toSaveSlotSummary,
} from '../../game-engine/domain';

import { SaveBackupRow, SaveSlotRow } from '../models/dexie-save.model';

class PokeExpeditionDatabase extends Dexie {
  slots!: Table<SaveSlotRow, string>;
  backups!: Table<SaveBackupRow, number>;

  constructor() {
    super('poke-expedition-db');
    this.version(1).stores({
      slots: 'slotId, updatedAtIso',
      backups: '++id, slotId, backedUpAtIso',
    });
  }
}

/** Dexie/IndexedDB atomic persistence adapter with optimistic revision check and backups. */
export class DexieSaveRepository implements SaveRepositoryPort {
  readonly isPersistent = true;
  private readonly db = new PokeExpeditionDatabase();

  async listSlots(): Promise<readonly SaveSlotSummary[]> {
    const rows = await this.db.slots.orderBy('updatedAtIso').reverse().toArray();
    return rows.map((r) => toSaveSlotSummary(r.payload));
  }

  async loadSlot(slotId: string): Promise<SaveGamePayload | null> {
    const row = await this.db.slots.get(slotId);
    return row?.payload ?? null;
  }

  async saveSlot(payload: SaveGamePayload, expectedRevision?: number): Promise<SaveGamePayload> {
    return this.db.transaction('rw', this.db.slots, this.db.backups, async () => {
      const existing = await this.db.slots.get(payload.slotId);
      if (
        existing &&
        expectedRevision !== undefined &&
        existing.payload.revisionToken !== expectedRevision
      ) {
        throw new Error(
          `Save conflict for slot "${payload.slotId}": expected revision ${expectedRevision}, found ${existing.payload.revisionToken}.`,
        );
      }

      if (existing && existing.payload.schemaVersion < payload.schemaVersion) {
        await this.db.backups.add({
          slotId: existing.slotId,
          backedUpAtIso: new Date().toISOString(),
          payload: existing.payload,
        });
      }

      const nextPayload: SaveGamePayload = {
        ...payload,
        revisionToken: existing ? existing.payload.revisionToken + 1 : payload.revisionToken,
      };

      await this.db.slots.put({
        slotId: nextPayload.slotId,
        updatedAtIso: nextPayload.savedAtIso,
        payload: nextPayload,
      });

      return nextPayload;
    });
  }

  async deleteSlot(slotId: string): Promise<void> {
    await this.db.slots.delete(slotId);
  }
}

/** Explicit non-persistent fallback when IndexedDB is blocked, private, or quota-exceeded. */
export class InMemorySaveRepository implements SaveRepositoryPort {
  readonly isPersistent = false;
  private readonly store = new Map<string, SaveGamePayload>();

  async listSlots(): Promise<readonly SaveSlotSummary[]> {
    return Array.from(this.store.values()).map((p) => toSaveSlotSummary(p));
  }

  async loadSlot(slotId: string): Promise<SaveGamePayload | null> {
    return this.store.get(slotId) ?? null;
  }

  async saveSlot(payload: SaveGamePayload, expectedRevision?: number): Promise<SaveGamePayload> {
    const existing = this.store.get(payload.slotId);
    if (existing && expectedRevision !== undefined && existing.revisionToken !== expectedRevision) {
      throw new Error(
        `Save conflict for slot "${payload.slotId}": expected revision ${expectedRevision}, found ${existing.revisionToken}.`,
      );
    }

    const nextPayload: SaveGamePayload = {
      ...payload,
      revisionToken: existing ? existing.revisionToken + 1 : payload.revisionToken,
    };
    this.store.set(nextPayload.slotId, nextPayload);
    return nextPayload;
  }

  async deleteSlot(slotId: string): Promise<void> {
    this.store.delete(slotId);
  }
}
