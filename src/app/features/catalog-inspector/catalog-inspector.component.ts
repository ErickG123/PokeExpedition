import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import {
  PokemonAbilityRecord,
  PokemonCatalogBundle,
  PokemonEvolutionChainRecord,
  PokemonMoveRecord,
  PokemonSpeciesRecord,
  PokemonTargetManifest,
  PokemonTypeRecord,
  validatePokemonCatalogAgainstManifest,
} from '../../game-engine/domain';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { StatePanelComponent } from '../../shared/components/state-panel/state-panel.component';
import { BreadcrumbItem } from '../../shared/models/ui.model';
import { ToastService } from '../../shared/services/toast.service';

@Component({
  selector: 'app-catalog-inspector',
  imports: [TranslocoPipe, BreadcrumbsComponent, StatePanelComponent],
  templateUrl: './catalog-inspector.component.html',
  styleUrl: './catalog-inspector.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CatalogInspectorComponent implements OnInit {
  private readonly transloco = inject(TranslocoService);
  private readonly toast = inject(ToastService);

  readonly breadcrumbs = computed<readonly BreadcrumbItem[]>(() => [
    { label: this.transloco.translate('nav.menu'), route: '/menu' },
    { label: this.transloco.translate('nav.devTools'), route: '/dev-tools' },
    { label: 'Catalog Inspector' },
  ]);

  readonly loading = signal<boolean>(true);
  readonly loadError = signal<string | null>(null);
  readonly catalog = signal<PokemonCatalogBundle | null>(null);
  readonly manifest = signal<PokemonTargetManifest | null>(null);
  readonly moves = signal<readonly PokemonMoveRecord[]>([]);
  readonly types = signal<readonly PokemonTypeRecord[]>([]);
  readonly abilities = signal<readonly PokemonAbilityRecord[]>([]);
  readonly evolutions = signal<readonly PokemonEvolutionChainRecord[]>([]);

  readonly searchQuery = signal<string>('');
  readonly selectedType = signal<string>('all');
  readonly startersOnly = signal<boolean>(false);
  readonly selectedDexId = signal<number>(1);

  readonly validationReport = computed(() => {
    const cat = this.catalog();
    const man = this.manifest();
    if (!cat || !man) return null;
    return validatePokemonCatalogAgainstManifest(cat, man);
  });

  readonly filteredSpecies = computed<readonly PokemonSpeciesRecord[]>(() => {
    const cat = this.catalog();
    if (!cat) return [];
    const query = this.searchQuery().trim().toLowerCase();
    const typeFilter = this.selectedType();
    const onlyStarters = this.startersOnly();
    const starterSet = new Set(cat.starters);

    return cat.species.filter((s) => {
      if (onlyStarters && !starterSet.has(s.dexId)) {
        return false;
      }
      if (typeFilter !== 'all' && !s.types.includes(typeFilter)) {
        return false;
      }
      if (query.length > 0) {
        const matchesQuery =
          s.name.toLowerCase().includes(query) ||
          s.slug.toLowerCase().includes(query) ||
          String(s.dexId).includes(query);
        if (!matchesQuery) return false;
      }
      return true;
    });
  });

  readonly activeSpecies = computed<PokemonSpeciesRecord | null>(() => {
    const list = this.filteredSpecies();
    const chosen = list.find((s) => s.dexId === this.selectedDexId());
    return chosen ?? list[0] ?? null;
  });

  readonly exportedSelectionJson = computed(() => {
    const list = this.filteredSpecies();
    return JSON.stringify(
      {
        schemaVersion: '1.0.0',
        contentHash: this.catalog()?.contentHash ?? null,
        selectedCount: list.length,
        species: list.map((s) => ({
          dexId: s.dexId,
          speciesId: s.speciesId ?? s.dexId,
          pokemonId: s.pokemonId ?? s.dexId,
          defaultFormId: s.defaultFormId ?? s.slug,
          pmdId: s.pmdId,
          slug: s.slug,
        })),
      },
      null,
      2,
    );
  });

  ngOnInit(): void {
    void this.loadLocalCatalog();
  }

  onSearchInput(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  onTypeChange(event: Event): void {
    this.selectedType.set((event.target as HTMLSelectElement).value);
  }

  toggleStartersOnly(event: Event): void {
    this.startersOnly.set((event.target as HTMLInputElement).checked);
  }

  exportSelectionJson(): void {
    const json = this.exportedSelectionJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'catalog-selection.manifest.json';
    a.click();
    URL.revokeObjectURL(url);
    this.toast.show(`Catalog: ${this.filteredSpecies().length} species`, 'success');
  }

  async loadLocalCatalog(): Promise<void> {
    this.loading.set(true);
    this.loadError.set(null);
    try {
      const [catRes, manRes, movRes, typRes, ablRes, evoRes] = await Promise.all([
        fetch('game-data/pokemon/catalog.json'),
        fetch('game-data/pokemon/target-catalog.manifest.json'),
        fetch('game-data/moves/moves.json'),
        fetch('game-data/types/types.json'),
        fetch('game-data/abilities/abilities.json'),
        fetch('game-data/evolutions/evolutions.json'),
      ]);
      if (!catRes.ok || !manRes.ok) {
        throw new Error(`HTTP error loading local game-data (${catRes.status}/${manRes.status})`);
      }

      const [catJson, manJson, movJson, typJson, ablJson, evoJson] = await Promise.all([
        catRes.json() as Promise<PokemonCatalogBundle>,
        manRes.json() as Promise<PokemonTargetManifest>,
        movRes.json() as Promise<PokemonMoveRecord[]>,
        typRes.json() as Promise<PokemonTypeRecord[]>,
        ablRes.json() as Promise<PokemonAbilityRecord[]>,
        evoRes.json() as Promise<PokemonEvolutionChainRecord[]>,
      ]);

      this.catalog.set(catJson);
      this.manifest.set(manJson);
      this.moves.set(movJson);
      this.types.set(typJson);
      this.abilities.set(ablJson);
      this.evolutions.set(evoJson);
    } catch (err) {
      this.loadError.set(err instanceof Error ? err.message : String(err));
    } finally {
      this.loading.set(false);
    }
  }
}
