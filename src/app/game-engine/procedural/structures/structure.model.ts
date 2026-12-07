import { Bounds2D, SeedValue, Vec3 } from '../../domain';
import { AssetDefinition, AssetRecipe } from '../models/procedural-contracts.model';

export type StructurePresetId =
  'cabin' | 'bridge' | 'fence' | 'chest' | 'portal' | 'signpost' | 'well' | 'bench' | 'lamppost';

export type StructureVisualState = 'closed' | 'open';

export interface StructurePresetEntry {
  readonly id: StructurePresetId;
  readonly labelKey: string;
  readonly recipe: AssetRecipe;
}

export interface StructureDescriptor {
  readonly definition: AssetDefinition;
  readonly footprint: Bounds2D;
  readonly entryPoint?: Vec3;
  readonly interactiveZone?: Bounds2D;
  readonly walkableDeckHeight?: number;
  readonly sockets: readonly Vec3[];
  readonly visualState?: StructureVisualState;
}

export interface VillagePlacement {
  readonly id: string;
  readonly presetId: StructurePresetId;
  readonly seed: SeedValue;
  readonly position: Vec3;
  readonly rotationYRadians: number;
  readonly descriptor: StructureDescriptor;
}
