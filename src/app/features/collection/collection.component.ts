import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { GameplaySessionService } from '../../core/services/gameplay-session.service';
import { PokemonAssetResolverService } from '../../core/services/pokemon-asset-resolver.service';
import {
  CollectionState,
  PokemonEvolutionChainRecord,
  applyTeamPreset,
  attemptCapture,
  awardXpAndCheckEvolution,
  createPokemonInstance,
  createSeedValue,
  saveTeamPreset,
  togglePartyMembership,
} from '../../game-engine/domain';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { BreadcrumbItem } from '../../shared/models/ui.model';
import { ToastService } from '../../shared/services/toast.service';

@Component({
  selector: 'app-collection',
  imports: [TranslocoPipe, BreadcrumbsComponent],
  templateUrl: './collection.component.html',
  styleUrl: './collection.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CollectionComponent implements OnInit {
  private readonly transloco = inject(TranslocoService);
  private readonly resolver = inject(PokemonAssetResolverService);
  private readonly gameplaySession = inject(GameplaySessionService);
  private readonly toast = inject(ToastService);

  private evolutions: readonly PokemonEvolutionChainRecord[] = [];
  private captureTick = 1;

  readonly breadcrumbs = computed<readonly BreadcrumbItem[]>(() => [
    { label: this.transloco.translate('nav.menu'), route: '/menu' },
    { label: this.transloco.translate('collection.heading') },
  ]);

  readonly searchQuery = signal<string>('');
  readonly selectedType = signal<string>('all');
  readonly feedbackText = signal<string | null>(null);
  readonly collection = signal<CollectionState>({
    maxCapacity: 24,
    roster: [],
    activePartyIds: [],
    pokedex: {},
    nextInstanceSeq: 1,
  });

  readonly filteredRoster = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const t = this.selectedType();
    return this.collection().roster.filter((r) => {
      if (t !== 'all' && !r.types.includes(t)) return false;
      if (q.length > 0 && !r.name.toLowerCase().includes(q) && !String(r.dexId).includes(q)) {
        return false;
      }
      return true;
    });
  });

  readonly activeParty = computed(() => {
    const col = this.collection();
    return col.activePartyIds
      .map((id) => col.roster.find((r) => r.instanceId === id))
      .filter((r): r is NonNullable<typeof r> => r !== undefined);
  });

  readonly pokedexSummary = computed(() => {
    const entries = Object.values(this.collection().pokedex);
    return {
      seen: entries.filter((e) => e.seen).length,
      recruited: entries.filter((e) => e.recruitedCount > 0).length,
      shiny: entries.filter((e) => e.shinyUnlocked).length,
    };
  });

  readonly teamPresets = computed(() => this.collection().teamPresets ?? []);

  ngOnInit(): void {
    void this.initRoster();
  }

  onSearchInput(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  onTypeChange(event: Event): void {
    this.selectedType.set((event.target as HTMLSelectElement).value);
  }

  trainInstance(instanceId: string): void {
    const col = this.collection();
    const target = col.roster.find((r) => r.instanceId === instanceId);
    if (!target) return;

    const res = awardXpAndCheckEvolution(
      target,
      2000,
      this.resolver.speciesList(),
      this.evolutions,
    );
    this.collection.update((c) => {
      const nextDex = { ...c.pokedex };
      if (res.evolvedToDexId) {
        const prev = nextDex[res.evolvedToDexId];
        nextDex[res.evolvedToDexId] = {
          dexId: res.evolvedToDexId,
          seen: true,
          recruitedCount: (prev?.recruitedCount ?? 0) + 1,
        };
      }
      return {
        ...c,
        roster: c.roster.map((r) => (r.instanceId === instanceId ? res.updatedInstance : r)),
        pokedex: nextDex,
      };
    });

    const msg = res.evolvedToDexId
      ? `${target.name} +${res.levelsGained} Lv -> Evolved to ${res.updatedInstance.name}!`
      : res.unsupportedEvolutionReason
        ? `${res.updatedInstance.name} Lv.${res.updatedInstance.level} (${res.unsupportedEvolutionReason})`
        : `${res.updatedInstance.name} Lv.${res.updatedInstance.level} (+${res.levelsGained} Lv)`;
    this.feedbackText.set(msg);
  }

  simulateCapture(): void {
    const speciesList = this.resolver.speciesList();
    if (speciesList.length === 0) return;
    const targetSpecies =
      speciesList[(this.captureTick * 3) % speciesList.length] ?? speciesList[0];
    const res = attemptCapture(
      targetSpecies,
      4,
      6,
      40,
      1.0,
      this.collection(),
      createSeedValue(2026),
      this.captureTick++,
    );
    this.collection.set(res.updatedCollection);
    const msg = `${targetSpecies.name}: ${res.reason} (p=${res.probability}, roll=${res.roll})`;
    this.feedbackText.set(msg);
    this.toast.show(msg, res.success ? 'success' : 'info');
  }

  private getBusyInstanceIds(): ReadonlySet<string> {
    return new Set(this.gameplaySession.state().idle.reservedInstanceIds);
  }

  toggleParty(instanceId: string): void {
    const busy = this.getBusyInstanceIds();
    if (busy.has(instanceId) && !this.collection().activePartyIds.includes(instanceId)) {
      this.feedbackText.set('Pokémon ocupado em expedição idle.');
      return;
    }
    this.collection.update((c) => togglePartyMembership(c, instanceId, busy));
  }

  saveCurrentTeamPreset(name = 'Preset 1'): void {
    const col = this.collection();
    const next = saveTeamPreset(col, 'preset-1', name, col.activePartyIds);
    this.collection.set(next);
    this.feedbackText.set(`Preset "${name}" salvo.`);
  }

  applyPreset(presetId: string): void {
    const res = applyTeamPreset(this.collection(), presetId, this.getBusyInstanceIds());
    this.collection.set(res.updatedCollection);
    this.feedbackText.set(res.reason);
  }

  setPartyLeader(instanceId: string): void {
    this.collection.update((c) => {
      if (!c.activePartyIds.includes(instanceId)) {
        return c;
      }
      return {
        ...c,
        activePartyIds: [instanceId, ...c.activePartyIds.filter((id) => id !== instanceId)],
      };
    });
  }

  getPortrait(dexId: number): string | null {
    return this.resolver.resolvePokemon(dexId)?.activeForm?.portraitPath ?? null;
  }

  private async initRoster(): Promise<void> {
    await this.resolver.ensureLoaded();
    try {
      const evoRes = await fetch('game-data/evolutions/evolutions.json');
      if (evoRes.ok) {
        this.evolutions = (await evoRes.json()) as PokemonEvolutionChainRecord[];
      }
    } catch {
      this.evolutions = [];
    }

    const session = this.gameplaySession.state();
    if (session.initialized && session.collection.roster.length > 0) {
      this.collection.set(session.collection);
      return;
    }

    const list = this.resolver.speciesList();
    const bulba = list.find((s) => s.dexId === 1) ?? list[0];
    const pika = list.find((s) => s.dexId === 25) ?? list[1];
    if (!bulba) return;

    const inst1 = createPokemonInstance(bulba, 15, 'starter', 1);
    const roster = pika ? [inst1, createPokemonInstance(pika, 12, 'fixture', 2)] : [inst1];
    const pokedex: Record<number, { dexId: number; seen: boolean; recruitedCount: number }> = {
      [bulba.dexId]: { dexId: bulba.dexId, seen: true, recruitedCount: 1 },
    };
    if (pika) {
      pokedex[pika.dexId] = { dexId: pika.dexId, seen: true, recruitedCount: 1 };
    }

    this.collection.set({
      maxCapacity: 24,
      roster,
      activePartyIds: roster.map((r) => r.instanceId),
      pokedex,
      nextInstanceSeq: roster.length + 1,
    });
  }
}
