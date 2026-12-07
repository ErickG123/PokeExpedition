import { PokemonInstance } from '../progression/progression.model';

export type ItemCategory =
  'capture' | 'consumable' | 'berry' | 'evolution_stone' | 'held_equipment';

export interface ItemDefinition {
  readonly id: string;
  readonly name: string;
  readonly category: ItemCategory;
  readonly healAmount?: number;
  readonly attackBonus?: number;
  readonly defenseBonus?: number;
  readonly xpMultiplier?: number;
  readonly buyPrice: number;
}

export interface InventoryState {
  readonly items: Readonly<Record<string, number>>;
}

export interface InventoryTransactionResult {
  readonly success: boolean;
  readonly inventory: InventoryState;
  readonly reason: string;
}

export interface PokemonItemUseResult {
  readonly success: boolean;
  readonly inventory: InventoryState;
  readonly updatedInstance: PokemonInstance;
  readonly reason: string;
}
