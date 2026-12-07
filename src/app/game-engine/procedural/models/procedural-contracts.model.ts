import { BiomeId, SeedValue, Vec2, Vec3 } from '../../domain';

export type GenerationVersion = `${number}.${number}.${number}`;
export type ProceduralQuality = 'low' | 'medium' | 'high';

export interface WorldSeed {
  readonly seed: SeedValue;
  readonly raw: string;
  readonly version: GenerationVersion;
}

export interface Bounds3D {
  readonly min: Vec3;
  readonly max: Vec3;
}

export type ColliderDescriptor =
  | { readonly kind: 'none'; readonly solid: false }
  | { readonly kind: 'circle'; readonly radius: number; readonly solid: boolean }
  | { readonly kind: 'aabb'; readonly halfExtents: Vec2; readonly solid: boolean };

export type TextureKind =
  | 'grass'
  | 'dirt'
  | 'stone'
  | 'sand'
  | 'snow'
  | 'lava'
  | 'wood'
  | 'roof'
  | 'water'
  | 'noise'
  | 'brick'
  | 'foliage';

export interface TextureRecipe {
  readonly id: string;
  readonly version: GenerationVersion;
  readonly kind: TextureKind;
  readonly resolution: 64 | 128 | 256 | 512;
  readonly palette: readonly string[];
  readonly params: Readonly<Record<string, number>>;
}

export interface MaterialRecipe {
  readonly id: string;
  readonly version: GenerationVersion;
  readonly baseColorHex: string;
  readonly roughness: number;
  readonly metalness: number;
  readonly textureRecipeId?: string;
}

export type PrimitiveShapeKind =
  'box' | 'cylinder' | 'cone' | 'sphere' | 'octahedron' | 'dodecahedron';

export interface GeometricPrimitiveDescriptor {
  readonly kind: PrimitiveShapeKind;
  readonly dimensions: readonly number[];
  readonly position: Vec3;
  readonly rotationRadians: Vec3;
  readonly colorHex: string;
  readonly roughness: number;
  readonly metalness: number;
}

export interface AssetRecipe {
  readonly id: string;
  readonly family: string;
  readonly generatorType: string;
  readonly generatorVersion: GenerationVersion;
  readonly maxTriangles: number;
  readonly maxInstances: number;
  readonly materialRecipeId?: string;
  readonly params: Readonly<Record<string, number>>;
}

export interface AssetDefinition {
  readonly id: string;
  readonly recipe: AssetRecipe;
  readonly bounds: Bounds3D;
  readonly collider: ColliderDescriptor;
  readonly estimatedTriangles: number;
  readonly primitives: readonly GeometricPrimitiveDescriptor[];
  readonly descriptorHash: string;
}

export interface AssetInstance {
  readonly instanceId: string;
  readonly assetId: string;
  readonly seed: SeedValue;
  readonly position: Vec3;
  readonly rotationYRadians: number;
  readonly scale: Vec3;
}

export interface DensityPoint {
  readonly t: number;
  readonly density: number;
}

export interface BiomeProfile {
  readonly id: BiomeId;
  readonly name: string;
  readonly version: GenerationVersion;
  readonly baseColorHex: string;
  readonly elevationScale: number;
  readonly moistureScale: number;
  readonly densityCurve: readonly DensityPoint[];
  readonly allowedAssetIds: readonly string[];
}

export interface EstimatedResourceCost {
  readonly triangles: number;
  readonly drawCalls: number;
  readonly memoryBytes: number;
}

export interface GeneratedResourceManifest {
  readonly origin: 'procedural';
  readonly recipeId: string;
  readonly generatorType: string;
  readonly generatorVersion: GenerationVersion;
  readonly seed: SeedValue;
  readonly quality: ProceduralQuality;
  readonly parameters: Readonly<Record<string, number>>;
  readonly dependencies: readonly string[];
  readonly bounds: Bounds3D;
  readonly estimatedCost: EstimatedResourceCost;
  readonly collider: ColliderDescriptor;
  readonly descriptorHash: string;
}

export interface ProceduralWorkerRequest {
  readonly protocolVersion: GenerationVersion;
  readonly requestId: string;
  readonly type: 'generate-asset' | 'cancel';
  readonly recipe?: AssetRecipe;
  readonly seed?: SeedValue;
  readonly quality?: ProceduralQuality;
  readonly variant?: string;
  readonly chunkKey?: string;
}

export interface ProceduralWorkerResponse {
  readonly protocolVersion: GenerationVersion;
  readonly requestId: string;
  readonly status: 'ok' | 'cancelled' | 'error';
  readonly definition?: AssetDefinition;
  readonly manifest?: GeneratedResourceManifest;
  readonly errorMessage?: string;
}
