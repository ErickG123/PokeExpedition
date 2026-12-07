import { AssetInstance, AssetRecipe } from '../models/procedural-contracts.model';

export type AssetPresetId =
  | 'tree-pine'
  | 'tree-round'
  | 'tree-dead'
  | 'bush'
  | 'berry-bush'
  | 'grass-tuft'
  | 'flower'
  | 'mushroom'
  | 'rock'
  | 'crystal'
  | 'fallen-log';

export interface AssetFamilyPreset {
  readonly id: AssetPresetId;
  readonly labelKey: string;
  readonly category: 'tree' | 'flora' | 'mineral' | 'resource';
  readonly recipe: AssetRecipe;
}

export interface InstancedBatchResult {
  readonly recipeId: string;
  readonly instances: readonly AssetInstance[];
}
