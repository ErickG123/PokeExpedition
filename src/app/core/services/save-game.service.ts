import { Injectable, inject, signal } from '@angular/core';
import {
  SaveGamePayload,
  SaveImportPreview,
  SaveRepositoryPort,
  SaveSlotSummary,
  parseAndValidateSaveImport,
  stampSavePayload,
} from '../../game-engine/domain';
import { DexieSaveRepository, InMemorySaveRepository } from './dexie-save.repository';
import { SaveAvailabilityService } from './save-availability.service';

@Injectable({ providedIn: 'root' })
export class SaveGameService {
  private readonly availability = inject(SaveAvailabilityService);
  private repo: SaveRepositoryPort = this.createRepository();

  readonly slots = signal<readonly SaveSlotSummary[]>([]);
  readonly isPersistent = signal<boolean>(this.repo.isPersistent);
  readonly lastError = signal<string | null>(null);

  constructor() {
    void this.refreshSlots();
  }

  async refreshSlots(): Promise<readonly SaveSlotSummary[]> {
    try {
      const list = await this.repo.listSlots();
      this.slots.set(list);
      this.availability.setSaveAvailable(list.length > 0);
      return list;
    } catch (err) {
      this.fallbackToMemory(err);
      return [];
    }
  }

  async saveSnapshot(
    draft: Omit<SaveGamePayload, 'checksum' | 'schemaVersion'>,
    expectedRevision?: number,
  ): Promise<SaveGamePayload> {
    const stamped = stampSavePayload(draft);
    try {
      const saved = await this.repo.saveSlot(stamped, expectedRevision);
      await this.refreshSlots();
      this.lastError.set(null);
      return saved;
    } catch (err) {
      if (err instanceof Error && err.message.includes('Save conflict')) {
        this.lastError.set(err.message);
        throw err;
      }
      this.fallbackToMemory(err);
      const saved = await this.repo.saveSlot(stamped, expectedRevision);
      await this.refreshSlots();
      return saved;
    }
  }

  async loadSlot(slotId: string): Promise<SaveGamePayload | null> {
    return this.repo.loadSlot(slotId);
  }

  async deleteSlot(slotId: string): Promise<void> {
    await this.repo.deleteSlot(slotId);
    await this.refreshSlots();
  }

  previewImport(jsonText: string): SaveImportPreview {
    return parseAndValidateSaveImport(
      jsonText,
      this.slots().map((s) => s.slotId),
    );
  }

  async commitImport(preview: SaveImportPreview): Promise<SaveGamePayload | null> {
    if (!preview.valid || !preview.payload) {
      return null;
    }
    const saved = await this.repo.saveSlot(preview.payload);
    await this.refreshSlots();
    return saved;
  }

  private createRepository(): SaveRepositoryPort {
    if (typeof indexedDB === 'undefined') {
      return new InMemorySaveRepository();
    }
    try {
      return new DexieSaveRepository();
    } catch {
      return new InMemorySaveRepository();
    }
  }

  private fallbackToMemory(err: unknown): void {
    this.repo = new InMemorySaveRepository();
    this.isPersistent.set(false);
    this.lastError.set(
      err instanceof Error
        ? `IndexedDB unavailable (${err.message}); using temporary non-persistent fallback.`
        : 'IndexedDB unavailable; using temporary non-persistent fallback.',
    );
  }
}
