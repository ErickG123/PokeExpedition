import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { SaveGameService } from '../../core/services/save-game.service';
import { SaveImportPreview } from '../../game-engine/domain';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { BreadcrumbItem } from '../../shared/models/ui.model';
import { ToastService } from '../../shared/services/toast.service';

@Component({
  selector: 'app-save-manager',
  imports: [TranslocoPipe, BreadcrumbsComponent],
  templateUrl: './save-manager.component.html',
  styleUrl: './save-manager.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SaveManagerComponent {
  private readonly transloco = inject(TranslocoService);
  protected readonly saveService = inject(SaveGameService);
  private readonly toast = inject(ToastService);

  readonly breadcrumbs = computed<readonly BreadcrumbItem[]>(() => [
    { label: this.transloco.translate('nav.menu'), route: '/menu' },
    { label: this.transloco.translate('saves.heading') },
  ]);

  readonly exportedJson = signal<string>('');
  readonly importText = signal<string>('');
  readonly importPreview = signal<SaveImportPreview | null>(null);
  readonly pendingDeleteSlotId = signal<string | null>(null);

  async createDemoSnapshot(): Promise<void> {
    const slotId = 'slot-1';
    const existing = await this.saveService.loadSlot(slotId);
    const saved = await this.saveService.saveSnapshot(
      {
        slotId,
        label: 'Emerald Forest Save',
        savedAtIso: new Date().toISOString(),
        revisionToken: existing?.revisionToken ?? 1,
        playtimeSeconds: (existing?.playtimeSeconds ?? 0) + 45,
        world: {
          seed: 2026,
          biomeId: 'forest',
          generationVersion: '1.0.0',
          worldHash: '6b48e527',
          dynamicChanges: ['starter-selected'],
        },
        collection: {
          maxCapacity: 24,
          roster: [
            {
              instanceId: 'pkmn-1-1',
              dexId: 1,
              speciesId: 1,
              name: 'Bulbasaur',
              types: ['grass', 'poison'],
              level: 5,
              xp: 120,
              xpToNextLevel: 720,
              hp: 24,
              maxHp: 24,
              attack: 10,
              defense: 10,
              specialAttack: 12,
              specialDefense: 12,
              speed: 10,
              shiny: false,
              formId: 'bulbasaur',
              origin: 'starter',
              capturedAtTick: 0,
            },
          ],
          activePartyIds: ['pkmn-1-1'],
          pokedex: { 1: { dexId: 1, seen: true, recruitedCount: 1 } },
          nextInstanceSeq: 2,
        },
        journalEntries: [
          {
            tick: 1,
            event: 'Expedition saved locally',
            timestampIso: new Date().toISOString(),
          },
        ],
      },
      existing?.revisionToken,
    );
    this.exportedJson.set(JSON.stringify(saved, null, 2));
    this.toast.show(`Saved ${saved.slotId} (rev ${saved.revisionToken})`, 'success');
  }

  async exportSlot(slotId: string): Promise<void> {
    const payload = await this.saveService.loadSlot(slotId);
    if (!payload) return;
    const json = JSON.stringify(payload, null, 2);
    this.exportedJson.set(json);
    this.importText.set(json);
  }

  onImportInput(event: Event): void {
    this.importText.set((event.target as HTMLTextAreaElement).value);
    this.importPreview.set(null);
  }

  validateImport(): void {
    this.importPreview.set(this.saveService.previewImport(this.importText()));
  }

  async confirmImport(): Promise<void> {
    const preview = this.importPreview();
    if (!preview?.valid) return;
    await this.saveService.commitImport(preview);
    this.importPreview.set(null);
    this.toast.show(`Imported ${preview.payload?.slotId}`, 'success');
  }

  requestDelete(slotId: string): void {
    this.pendingDeleteSlotId.set(slotId);
  }

  cancelDelete(): void {
    this.pendingDeleteSlotId.set(null);
  }

  async confirmDelete(slotId: string): Promise<void> {
    await this.saveService.deleteSlot(slotId);
    this.pendingDeleteSlotId.set(null);
    this.toast.show(`Deleted ${slotId}`, 'info');
  }
}
