import {
  PokemonCatalogBundle,
  PokemonMasterSpriteManifest,
  PokemonSpeciesRecord,
  PokemonSpriteFormManifest,
  PokemonSpriteSpeciesManifest,
} from '../../game-engine/domain';

export interface PokemonAssetsLoadState {
  readonly status: 'idle' | 'loading' | 'ready' | 'error';
  readonly catalog: PokemonCatalogBundle | null;
  readonly sprites: PokemonMasterSpriteManifest | null;
  readonly errorMessage: string | null;
}

export interface ResolvedPokemonBundle {
  readonly species: PokemonSpeciesRecord;
  readonly spriteSpecies: PokemonSpriteSpeciesManifest | null;
  readonly activeForm: PokemonSpriteFormManifest | null;
  readonly diagnostic: string | null;
}
