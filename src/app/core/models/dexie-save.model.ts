import { SaveGamePayload } from '../../game-engine/domain';

export interface SaveSlotRow {
  readonly slotId: string;
  readonly updatedAtIso: string;
  readonly payload: SaveGamePayload;
}

export interface SaveBackupRow {
  readonly id?: number;
  readonly slotId: string;
  readonly backedUpAtIso: string;
  readonly payload: SaveGamePayload;
}
