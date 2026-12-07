import { RandomStream, SeedValue } from '../../domain';
import {
  AssetDefinition,
  AssetRecipe,
  GeneratedResourceManifest,
  GenerationVersion,
  ProceduralQuality,
} from './procedural-contracts.model';

export interface FbmOptions {
  readonly octaves?: number;
  readonly persistence?: number;
  readonly lacunarity?: number;
}

export interface WeightedOption<T> {
  readonly value: T;
  readonly weight: number;
}

export interface ValidationResult<T> {
  readonly valid: boolean;
  readonly value?: T;
  readonly errors: readonly string[];
}

export interface CachedAssetEntry {
  readonly key: string;
  readonly definition: AssetDefinition;
  readonly manifest: GeneratedResourceManifest;
  readonly memoryBytes: number;
}

export interface GeneratorContext {
  readonly recipe: AssetRecipe;
  readonly seed: SeedValue;
  readonly quality: ProceduralQuality;
  readonly rng: RandomStream;
}

export interface ProceduralAssetGenerator {
  readonly generatorType: string;
  readonly version: GenerationVersion;
  generate(ctx: GeneratorContext): Omit<AssetDefinition, 'descriptorHash'>;
}

export interface GenerateAssetOptions {
  readonly quality?: ProceduralQuality;
  readonly variant?: string;
  readonly chunkKey?: string;
}

export interface GenerateAssetResult {
  readonly ok: boolean;
  readonly definition?: AssetDefinition;
  readonly manifest?: GeneratedResourceManifest;
  readonly errors: readonly string[];
  readonly fromCache: boolean;
}
