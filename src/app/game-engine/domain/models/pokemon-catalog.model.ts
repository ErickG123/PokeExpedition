export interface PokemonBaseStats {
  readonly hp: number;
  readonly attack: number;
  readonly defense: number;
  readonly specialAttack: number;
  readonly specialDefense: number;
  readonly speed: number;
}

export interface PokemonEvolutionLink {
  readonly fromDexId: number;
  readonly toDexId: number;
  readonly minLevel: number | null;
  readonly trigger: string;
  readonly item?: string | null;
}

export interface PokemonFormInfo {
  readonly formId: string;
  readonly name: string;
  readonly isDefault: boolean;
}

export interface PokemonSpeciesRecord {
  readonly dexId: number;
  readonly speciesId?: number;
  readonly pokemonId?: number;
  readonly defaultFormId?: string;
  readonly pmdId: string;
  readonly slug: string;
  readonly name: string;
  readonly localizedNames: Readonly<Record<string, string>>;
  readonly ptBrFallbackToEn?: boolean;
  readonly types: readonly string[];
  readonly abilities: readonly string[];
  readonly selectedMoves: readonly string[];
  readonly baseStats: PokemonBaseStats;
  readonly heightDecimeters: number;
  readonly weightHectograms: number;
  readonly genus: string;
  readonly forms: readonly PokemonFormInfo[];
  readonly evolutionChainId: number;
}

export interface PokemonMoveRecord {
  readonly slug: string;
  readonly name: string;
  readonly type: string;
  readonly power: number | null;
  readonly accuracy: number | null;
  readonly pp: number;
  readonly damageClass: string;
}

export interface PokemonAbilityRecord {
  readonly slug: string;
  readonly name: string;
  readonly shortEffect: string;
}

export interface PokemonTypeRecord {
  readonly slug: string;
  readonly name: string;
  readonly doubleDamageTo: readonly string[];
  readonly halfDamageTo: readonly string[];
  readonly noDamageTo: readonly string[];
}

export interface PokemonEvolutionChainRecord {
  readonly chainId: number;
  readonly links: readonly PokemonEvolutionLink[];
}

export interface PokemonCatalogBundle {
  readonly schemaVersion: string;
  readonly source: 'pokeapi-v2';
  readonly contentHash?: string;
  readonly generatedAt: string;
  readonly starters: readonly number[];
  readonly species: readonly PokemonSpeciesRecord[];
}

export interface PokemonTargetManifestEntry {
  readonly dexId: number;
  readonly pmdId: string;
  readonly slug: string;
}

export interface PokemonTargetManifest {
  readonly schemaVersion: string;
  readonly starters: readonly number[];
  readonly species: readonly PokemonTargetManifestEntry[];
}

export interface PokemonCatalogValidationReport {
  readonly valid: boolean;
  readonly missingFromCatalog: readonly number[];
  readonly extraInCatalog: readonly number[];
  readonly fallbackTranslationCount: number;
  readonly issues: readonly string[];
}
