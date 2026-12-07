export type PokemonOrigin = 'starter' | 'capture' | 'fixture';

export interface PokemonInstance {
  readonly instanceId: string;
  readonly dexId: number;
  readonly speciesId: number;
  readonly name: string;
  readonly types: readonly string[];
  readonly level: number;
  readonly xp: number;
  readonly xpToNextLevel: number;
  readonly hp: number;
  readonly maxHp: number;
  readonly attack: number;
  readonly defense: number;
  readonly specialAttack: number;
  readonly specialDefense: number;
  readonly speed: number;
  readonly shiny: boolean;
  readonly formId: string;
  readonly origin: PokemonOrigin;
  readonly capturedAtTick: number;
  readonly nickname?: string;
  readonly moveIds?: readonly string[];
  readonly friendship?: number;
  readonly heldItemId?: string | null;
}

export interface PokedexEntryState {
  readonly dexId: number;
  readonly seen: boolean;
  readonly recruitedCount: number;
  readonly seenForms?: readonly string[];
  readonly shinyUnlocked?: boolean;
}

export interface TeamPreset {
  readonly id: string;
  readonly name: string;
  readonly memberInstanceIds: readonly string[];
}

export interface TeamPresetApplyResult {
  readonly updatedCollection: CollectionState;
  readonly applied: boolean;
  readonly reason: string;
}

export interface CollectionState {
  readonly maxCapacity: number;
  readonly roster: readonly PokemonInstance[];
  readonly activePartyIds: readonly string[];
  readonly pokedex: Readonly<Record<number, PokedexEntryState>>;
  readonly nextInstanceSeq: number;
  readonly teamPresets?: readonly TeamPreset[];
}

export interface XpAwardResult {
  readonly updatedInstance: PokemonInstance;
  readonly levelsGained: number;
  readonly evolvedFromDexId: number | null;
  readonly evolvedToDexId: number | null;
  readonly unsupportedEvolutionReason: string | null;
}

export type CaptureBallKind = 'pokeball' | 'greatball' | 'ultraball' | 'masterball';

export interface MoveLearnResult {
  readonly updatedInstance: PokemonInstance;
  readonly learned: boolean;
  readonly replacedMoveId: string | null;
  readonly reason: string;
}

export interface CaptureAttemptResult {
  readonly success: boolean;
  readonly probability: number;
  readonly roll: number;
  readonly instance: PokemonInstance | null;
  readonly updatedCollection: CollectionState;
  readonly reason: string;
  readonly sentToStorage: boolean;
  readonly ballUsed: CaptureBallKind;
}
