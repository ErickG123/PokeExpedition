import { SeedValue } from '../../domain';
import { TextureKind, TextureRecipe } from '../models/procedural-contracts.model';

export interface RgbColor {
  readonly r: number;
  readonly g: number;
  readonly b: number;
}

export interface TextureBuffer {
  readonly width: number;
  readonly height: number;
  readonly rgba: Uint8ClampedArray;
  readonly bufferHash: string;
}

export interface TexturePresetEntry {
  readonly id: string;
  readonly kind: TextureKind;
  readonly labelKey: string;
  readonly recipe: TextureRecipe;
}

export interface TextureAtlasRegion {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface TextureAtlasResult {
  readonly width: number;
  readonly height: number;
  readonly padding: number;
  readonly rgba: Uint8ClampedArray;
  readonly regions: readonly TextureAtlasRegion[];
}

export interface TextureHistoryEntry {
  readonly id: string;
  readonly recipeId: string;
  readonly seed: SeedValue;
  readonly resolution: number;
  readonly bufferHash: string;
}

export interface PeriodicFbmOptions {
  readonly octaves?: number;
  readonly persistence?: number;
  readonly lacunarity?: number;
}
