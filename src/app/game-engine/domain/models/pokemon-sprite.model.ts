/** 8-way PMD SpriteCollab direction indices (row order in *-Anim.png). */
export type PmdDirectionIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type LogicalAnimationState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'attack'
  | 'special-attack'
  | 'hurt'
  | 'sleep'
  | 'faint'
  | 'charge'
  | 'victory';

export interface SpriteAnimationSpec {
  readonly name: string;
  readonly index: number;
  readonly frameWidth: number;
  readonly frameHeight: number;
  readonly durations: readonly number[];
  readonly copyOf?: string;
  readonly rushFrame?: number;
  readonly hitFrame?: number;
  readonly returnFrame?: number;
  readonly spriteSheetPath: string;
  readonly offsetsPath?: string;
  readonly directionCount: number;
}

export interface PokemonCreditEntry {
  readonly name: string;
  readonly contact: string;
  readonly role: 'primary' | 'secondary';
}

export interface PokemonSpriteFormManifest {
  readonly formKey: string;
  readonly isShiny: boolean;
  readonly shadowSize: number;
  readonly animDataXmlPath: string;
  readonly portraitPath: string | null;
  readonly credits: readonly PokemonCreditEntry[];
  readonly animations: Readonly<Record<string, SpriteAnimationSpec>>;
  readonly missingLogicalAnimations: readonly LogicalAnimationState[];
}

export interface PokemonSpriteSpeciesManifest {
  readonly dexId: number;
  readonly pmdId: string;
  readonly slug: string;
  readonly defaultForm: PokemonSpriteFormManifest;
  readonly shinyForm: PokemonSpriteFormManifest | null;
}

export interface PokemonMasterSpriteManifest {
  readonly schemaVersion: string;
  readonly source: 'PMDCollab/SpriteCollab';
  readonly generatedAt: string;
  readonly species: Readonly<Record<string, PokemonSpriteSpeciesManifest>>;
}

export interface SpritePlaybackState {
  readonly logicalState: LogicalAnimationState;
  readonly resolvedAnimationName: string;
  readonly usedFallback: boolean;
  readonly direction: PmdDirectionIndex;
  readonly frameIndex: number;
  readonly tickAccumulator: number;
  readonly speedMultiplier: number;
  readonly playing: boolean;
}

export type AssetFallbackMode =
  'real-sprite' | 'animation-fallback' | 'missing-diagnostic' | 'geometric-demo';

export interface ResolvedSpriteAnimation {
  readonly spec: SpriteAnimationSpec;
  readonly usedFallback: boolean;
}
