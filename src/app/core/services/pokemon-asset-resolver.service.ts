import { Injectable, computed, signal } from '@angular/core';
import {
  PokemonCatalogBundle,
  PokemonMasterSpriteManifest,
  PokemonSpeciesRecord,
} from '../../game-engine/domain';
import { PokemonAssetsLoadState, ResolvedPokemonBundle } from '../models/pokemon-resolver.model';

/**
 * Central offline-first asset resolver shared across Starter Selection, Sprite Lab,
 * Play Viewport, and future features (Pokedex, Battle, Guild).
 */
@Injectable({ providedIn: 'root' })
export class PokemonAssetResolverService {
  private readonly state = signal<PokemonAssetsLoadState>({
    status: 'idle',
    catalog: null,
    sprites: null,
    errorMessage: null,
  });

  private loadPromise: Promise<void> | null = null;

  readonly loadStatus = computed(() => this.state().status);
  readonly errorMessage = computed(() => this.state().errorMessage);
  readonly speciesList = computed<readonly PokemonSpeciesRecord[]>(
    () => this.state().catalog?.species ?? [],
  );
  readonly starterSpecies = computed<readonly PokemonSpeciesRecord[]>(() => {
    const catalog = this.state().catalog;
    if (!catalog) {
      return [];
    }
    const starterSet = new Set(catalog.starters);
    return catalog.species.filter((s) => starterSet.has(s.dexId));
  });

  async ensureLoaded(): Promise<void> {
    if (this.state().status === 'ready') {
      return;
    }
    if (this.loadPromise) {
      return this.loadPromise;
    }

    this.state.update((s) => ({ ...s, status: 'loading', errorMessage: null }));
    this.loadPromise = this.fetchLocalManifests();
    return this.loadPromise;
  }

  resolvePokemon(dexId: number, preferShiny = false): ResolvedPokemonBundle | null {
    const { catalog, sprites } = this.state();
    if (!catalog) {
      return null;
    }

    const species = catalog.species.find((s) => s.dexId === dexId);
    if (!species) {
      return null;
    }

    const spriteSpecies = sprites?.species[String(dexId)] ?? null;
    if (!spriteSpecies) {
      return {
        species,
        spriteSpecies: null,
        activeForm: null,
        diagnostic: `Missing sprite manifest for dexId ${dexId} (${species.name}).`,
      };
    }

    const activeForm =
      preferShiny && spriteSpecies.shinyForm ? spriteSpecies.shinyForm : spriteSpecies.defaultForm;
    return {
      species,
      spriteSpecies,
      activeForm,
      diagnostic: null,
    };
  }

  private async fetchLocalManifests(): Promise<void> {
    try {
      const [catRes, sprRes] = await Promise.all([
        fetch('game-data/pokemon/catalog.json'),
        fetch('assets/pokemon/manifests/sprites.manifest.json'),
      ]);

      if (!catRes.ok) {
        throw new Error(`Failed to load local catalog (${catRes.status}).`);
      }
      if (!sprRes.ok) {
        throw new Error(`Failed to load local sprite manifest (${sprRes.status}).`);
      }

      const catalog = (await catRes.json()) as PokemonCatalogBundle;
      const sprites = (await sprRes.json()) as PokemonMasterSpriteManifest;

      this.state.set({
        status: 'ready',
        catalog,
        sprites,
        errorMessage: null,
      });
    } catch (err) {
      this.loadPromise = null;
      this.state.set({
        status: 'error',
        catalog: null,
        sprites: null,
        errorMessage: err instanceof Error ? err.message : String(err),
      });
    }
  }
}
