import { Injectable, signal } from '@angular/core';

/** Tracks whether a local save slot exists (Dexie persistence arrives in Phase 17). */
@Injectable({ providedIn: 'root' })
export class SaveAvailabilityService {
  private readonly saveExists = signal<boolean>(false);

  readonly hasLocalSave = this.saveExists.asReadonly();

  setSaveAvailable(available: boolean): void {
    this.saveExists.set(available);
  }
}
