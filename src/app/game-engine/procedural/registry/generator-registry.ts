import {
  RandomStream,
  SeedValue,
  canonicalStringify,
  createDerivedRandomStream,
  hashString32,
  vec3,
} from '../../domain';
import {
  AssetDefinition,
  AssetRecipe,
  GeneratedResourceManifest,
  GenerationVersion,
  GeometricPrimitiveDescriptor,
  ProceduralQuality,
} from '../models/procedural-contracts.model';
import { validateAssetRecipe } from '../validation/procedural-validator';
import {
  CachedAssetEntry,
  ProceduralDescriptorCache,
  buildProceduralCacheKey,
} from './descriptor-cache';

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

function parseVersionNumber(version: GenerationVersion): number {
  const [major, minor, patch] = version.split('.').map(Number);
  return major * 10_000 + minor * 100 + patch;
}

/** Built-in Phase 04 sample generator producing a deterministic geometric marker. */
export const GEOMETRIC_MARKER_GENERATOR: ProceduralAssetGenerator = {
  generatorType: 'geometric-marker',
  version: '1.0.0',
  generate(ctx) {
    const baseHeight = ctx.recipe.params['height'] ?? 1.2;
    const scaleJitter = 0.85 + ctx.rng.nextFloat() * 0.3;
    const height = Number((baseHeight * scaleJitter).toFixed(4));
    const radius = Number((0.35 + ctx.rng.nextFloat() * 0.15).toFixed(4));

    const primitives: readonly GeometricPrimitiveDescriptor[] = [
      {
        kind: 'cylinder',
        dimensions: [radius, radius * 1.1, 0.16, 8],
        position: vec3(0, 0.08, 0),
        rotationRadians: vec3(0, 0, 0),
        colorHex: '#3b2f21',
        roughness: 0.85,
        metalness: 0.05,
      },
      {
        kind: 'octahedron',
        dimensions: [radius * 0.9, 0],
        position: vec3(0, Number((height * 0.55).toFixed(4)), 0),
        rotationRadians: vec3(0, Number((ctx.rng.nextFloat() * Math.PI).toFixed(4)), 0),
        colorHex: '#5cb874',
        roughness: 0.4,
        metalness: 0.15,
      },
    ];

    return {
      id: ctx.recipe.id,
      recipe: ctx.recipe,
      bounds: {
        min: vec3(-radius, 0, -radius),
        max: vec3(radius, height, radius),
      },
      collider: {
        kind: 'circle',
        radius,
        solid: true,
      },
      estimatedTriangles: 40,
      primitives,
    };
  },
};

export class ProceduralGeneratorRegistry {
  private readonly generators = new Map<string, ProceduralAssetGenerator>();

  constructor(
    private readonly cache: ProceduralDescriptorCache = new ProceduralDescriptorCache(),
  ) {}

  register(generator: ProceduralAssetGenerator): void {
    const key = `${generator.generatorType}@${generator.version}`;
    this.generators.set(key, generator);
  }

  has(generatorType: string, version: GenerationVersion): boolean {
    return this.generators.has(`${generatorType}@${version}`);
  }

  generateAsset(
    rawRecipe: AssetRecipe,
    seed: SeedValue,
    options: GenerateAssetOptions = {},
  ): GenerateAssetResult {
    const validation = validateAssetRecipe(rawRecipe);
    if (!validation.valid || !validation.value) {
      return { ok: false, errors: validation.errors, fromCache: false };
    }

    const recipe = validation.value;
    const quality = options.quality ?? 'medium';
    const generator = this.generators.get(`${recipe.generatorType}@${recipe.generatorVersion}`);
    if (!generator) {
      return {
        ok: false,
        errors: [`No generator registered for ${recipe.generatorType}@${recipe.generatorVersion}.`],
        fromCache: false,
      };
    }

    const cacheKey = buildProceduralCacheKey(recipe, seed, quality);
    const cached = this.cache.get(cacheKey);
    if (cached) {
      return {
        ok: true,
        definition: cached.definition,
        manifest: cached.manifest,
        errors: [],
        fromCache: true,
      };
    }

    const subKey = `${recipe.id}:${options.variant ?? 'default'}:${options.chunkKey ?? 'global'}`;
    const rng = createDerivedRandomStream(
      seed,
      'procedural-asset',
      subKey,
      parseVersionNumber(recipe.generatorVersion),
    );

    const rawDef = generator.generate({ recipe, seed, quality, rng });
    if (rawDef.estimatedTriangles > recipe.maxTriangles) {
      return {
        ok: false,
        errors: [
          `Generated triangle count (${rawDef.estimatedTriangles}) exceeds recipe maxTriangles (${recipe.maxTriangles}).`,
        ],
        fromCache: false,
      };
    }

    const descriptorHash = hashString32(canonicalStringify(rawDef)).toString(16).padStart(8, '0');
    const definition: AssetDefinition = {
      ...rawDef,
      descriptorHash,
    };

    const memoryBytes = Math.max(
      256,
      definition.primitives.length * 128 + definition.estimatedTriangles * 24,
    );
    const manifest: GeneratedResourceManifest = {
      origin: 'procedural',
      recipeId: recipe.id,
      generatorType: recipe.generatorType,
      generatorVersion: recipe.generatorVersion,
      seed,
      quality,
      parameters: recipe.params,
      dependencies: recipe.materialRecipeId ? [recipe.materialRecipeId] : [],
      bounds: definition.bounds,
      estimatedCost: {
        triangles: definition.estimatedTriangles,
        drawCalls: definition.primitives.length,
        memoryBytes,
      },
      collider: definition.collider,
      descriptorHash,
    };

    const entry: CachedAssetEntry = {
      key: cacheKey,
      definition,
      manifest,
      memoryBytes,
    };
    this.cache.set(entry);

    return {
      ok: true,
      definition,
      manifest,
      errors: [],
      fromCache: false,
    };
  }
}

export function createDefaultProceduralRegistry(
  cache?: ProceduralDescriptorCache,
): ProceduralGeneratorRegistry {
  const registry = new ProceduralGeneratorRegistry(cache);
  registry.register(GEOMETRIC_MARKER_GENERATOR);
  return registry;
}
