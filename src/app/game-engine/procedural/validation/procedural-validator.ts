import {
  AssetRecipe,
  BiomeProfile,
  GenerationVersion,
  TextureRecipe,
} from '../models/procedural-contracts.model';

export interface ValidationResult<T> {
  readonly valid: boolean;
  readonly value?: T;
  readonly errors: readonly string[];
}

const SEMVER_RE = /^\d+\.\d+\.\d+$/;
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

export const MAX_ALLOWED_ASSET_TRIANGLES = 10_000;
export const MAX_ALLOWED_ASSET_INSTANCES = 5_000;

export function isValidGenerationVersion(value: unknown): value is GenerationVersion {
  return typeof value === 'string' && SEMVER_RE.test(value);
}

export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

export function isValidHexColor(value: unknown): value is string {
  return typeof value === 'string' && HEX_COLOR_RE.test(value);
}

function validateNumericRecord(
  record: unknown,
  fieldPrefix: string,
  errors: string[],
): record is Readonly<Record<string, number>> {
  if (typeof record !== 'object' || record === null || Array.isArray(record)) {
    errors.push(`${fieldPrefix} must be an object of finite numbers.`);
    return false;
  }

  for (const [key, val] of Object.entries(record)) {
    if (!isFiniteNumber(val)) {
      errors.push(`${fieldPrefix}.${key} must be a finite number (NaN/Infinity rejected).`);
    }
  }
  return true;
}

export function validateAssetRecipe(input: unknown): ValidationResult<AssetRecipe> {
  const errors: string[] = [];
  if (typeof input !== 'object' || input === null) {
    return { valid: false, errors: ['AssetRecipe must be a non-null object.'] };
  }

  const obj = input as Partial<AssetRecipe>;
  if (typeof obj.id !== 'string' || obj.id.trim().length === 0) {
    errors.push('id must be a non-empty string.');
  }
  if (typeof obj.family !== 'string' || obj.family.trim().length === 0) {
    errors.push('family must be a non-empty string.');
  }
  if (typeof obj.generatorType !== 'string' || obj.generatorType.trim().length === 0) {
    errors.push('generatorType must be a non-empty string.');
  }
  if (!isValidGenerationVersion(obj.generatorVersion)) {
    errors.push('generatorVersion must follow semver format (e.g. 1.0.0).');
  }
  if (
    !isFiniteNumber(obj.maxTriangles) ||
    obj.maxTriangles <= 0 ||
    obj.maxTriangles > MAX_ALLOWED_ASSET_TRIANGLES
  ) {
    errors.push(`maxTriangles must be in (0, ${MAX_ALLOWED_ASSET_TRIANGLES}].`);
  }
  if (
    !isFiniteNumber(obj.maxInstances) ||
    obj.maxInstances <= 0 ||
    obj.maxInstances > MAX_ALLOWED_ASSET_INSTANCES
  ) {
    errors.push(`maxInstances must be in (0, ${MAX_ALLOWED_ASSET_INSTANCES}].`);
  }

  validateNumericRecord(obj.params, 'params', errors);

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, value: obj as AssetRecipe, errors: [] };
}

export function validateTextureRecipe(input: unknown): ValidationResult<TextureRecipe> {
  const errors: string[] = [];
  if (typeof input !== 'object' || input === null) {
    return { valid: false, errors: ['TextureRecipe must be a non-null object.'] };
  }

  const obj = input as Partial<TextureRecipe>;
  if (typeof obj.id !== 'string' || obj.id.trim().length === 0) {
    errors.push('id must be a non-empty string.');
  }
  if (!isValidGenerationVersion(obj.version)) {
    errors.push('version must follow semver format.');
  }
  if (![64, 128, 256, 512].includes(Number(obj.resolution))) {
    errors.push('resolution must be one of 64, 128, 256, 512.');
  }
  if (
    !Array.isArray(obj.palette) ||
    obj.palette.length === 0 ||
    !obj.palette.every(isValidHexColor)
  ) {
    errors.push('palette must be a non-empty array of #RRGGBB hex colors.');
  }

  validateNumericRecord(obj.params, 'params', errors);

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, value: obj as TextureRecipe, errors: [] };
}

export function validateBiomeProfile(input: unknown): ValidationResult<BiomeProfile> {
  const errors: string[] = [];
  if (typeof input !== 'object' || input === null) {
    return { valid: false, errors: ['BiomeProfile must be a non-null object.'] };
  }

  const obj = input as Partial<BiomeProfile>;
  if (typeof obj.id !== 'string' || obj.id.trim().length === 0) {
    errors.push('id must be a non-empty string.');
  }
  if (typeof obj.name !== 'string' || obj.name.trim().length === 0) {
    errors.push('name must be a non-empty string.');
  }
  if (!isValidGenerationVersion(obj.version)) {
    errors.push('version must follow semver format.');
  }
  if (!isValidHexColor(obj.baseColorHex)) {
    errors.push('baseColorHex must be a #RRGGBB hex color.');
  }
  if (!isFiniteNumber(obj.elevationScale) || obj.elevationScale <= 0) {
    errors.push('elevationScale must be a positive finite number.');
  }
  if (!isFiniteNumber(obj.moistureScale) || obj.moistureScale <= 0) {
    errors.push('moistureScale must be a positive finite number.');
  }
  if (!Array.isArray(obj.densityCurve) || obj.densityCurve.length === 0) {
    errors.push('densityCurve must be a non-empty array.');
  } else {
    for (const pt of obj.densityCurve) {
      if (!isFiniteNumber(pt?.t) || !isFiniteNumber(pt?.density) || pt.t < 0 || pt.t > 1) {
        errors.push('densityCurve points must have finite t in [0, 1] and finite density.');
      }
    }
  }
  if (!Array.isArray(obj.allowedAssetIds)) {
    errors.push('allowedAssetIds must be an array.');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, value: obj as BiomeProfile, errors: [] };
}
