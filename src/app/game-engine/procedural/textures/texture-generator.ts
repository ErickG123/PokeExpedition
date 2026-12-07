import { SeedValue, createDerivedRandomStream, createSeedValue, hashString32 } from '../../domain';
import { TextureKind, TextureRecipe } from '../models/procedural-contracts.model';
import { ValidationResult } from '../models/procedural-runtime.model';
import { validateTextureRecipe } from '../validation/procedural-validator';
import { periodicFbm2D } from './periodic-noise';
import { RgbColor, TextureAtlasRegion, TextureAtlasResult, TextureBuffer } from './texture.model';

export const MAX_TEXTURE_RESOLUTION = 256;

export function parseHexRgb(hex: string): RgbColor {
  const clean = hex.startsWith('#') ? hex.slice(1) : hex;
  const num = Number.parseInt(clean, 16);
  return {
    r: (num >> 16) & 0xff,
    g: (num >> 8) & 0xff,
    b: num & 0xff,
  };
}

function hashRgbaBuffer(rgba: Uint8ClampedArray): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < rgba.length; i++) {
    h ^= rgba[i];
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

function evaluatePatternValue(
  kind: TextureKind,
  seed: SeedValue,
  u: number,
  v: number,
  recipe: TextureRecipe,
): number {
  const macroScale = Math.max(2, Math.round(recipe.params['macroScale'] ?? 4));
  const microScale = Math.max(4, Math.round(recipe.params['microScale'] ?? 12));
  const macro = periodicFbm2D(seed, u, v, macroScale, { octaves: 3 });
  const micro = periodicFbm2D(createSeedValue(seed ^ 0x9e3779b9), u, v, microScale, { octaves: 2 });

  switch (kind) {
    case 'wood': {
      const planks = Math.max(2, Math.round(recipe.params['planks'] ?? 4));
      const plankEdge = (v * planks) % 1;
      const seam = plankEdge < 0.06 || plankEdge > 0.94 ? -0.35 : 0;
      const grain = periodicFbm2D(seed, u * 0.5, v * 2.0, macroScale, { octaves: 2 });
      return Math.max(0, Math.min(1, 0.55 * grain + 0.35 * macro + 0.1 * micro + seam));
    }
    case 'roof': {
      const tilesX = Math.max(2, Math.round(recipe.params['tilesX'] ?? 4));
      const tilesY = Math.max(2, Math.round(recipe.params['tilesY'] ?? 8));
      const row = Math.floor(v * tilesY);
      const offsetU = (u * tilesX + (row % 2) * 0.5) % 1;
      const localV = (v * tilesY) % 1;
      const mortar = offsetU < 0.06 || localV < 0.08 ? -0.35 : 0;
      return Math.max(0, Math.min(1, 0.5 * macro + 0.35 * micro + 0.15 * localV + mortar));
    }
    case 'water': {
      const ripples = Math.max(2, Math.round(recipe.params['ripples'] ?? 6));
      const wave = 0.5 + 0.5 * Math.sin((u * ripples + macro * 1.5) * Math.PI * 2);
      return Math.max(0, Math.min(1, 0.45 * macro + 0.35 * wave + 0.2 * micro));
    }
    case 'lava': {
      const ridge = 1 - Math.abs(macro * 2 - 1);
      return Math.max(0, Math.min(1, ridge * 0.75 + micro * 0.25));
    }
    case 'stone': {
      const quantized = Math.round(macro * 5) / 5;
      return Math.max(0, Math.min(1, quantized * 0.65 + micro * 0.35));
    }
    default:
      return Math.max(0, Math.min(1, macro * 0.65 + micro * 0.35));
  }
}

/** Generates a deterministic tileable RGBA texture buffer without DOM or Three.js dependencies. */
export function generateTextureBuffer(
  recipe: TextureRecipe,
  seed: SeedValue,
  biomeTint?: RgbColor,
): TextureBuffer {
  const validation = validateTextureRecipe(recipe);
  if (!validation.valid) {
    throw new Error(`Invalid TextureRecipe: ${validation.errors.join(' ')}`);
  }
  if (recipe.resolution > MAX_TEXTURE_RESOLUTION) {
    throw new Error(
      `Resolution ${recipe.resolution} exceeds MAX_TEXTURE_RESOLUTION (${MAX_TEXTURE_RESOLUTION}).`,
    );
  }

  const size = recipe.resolution;
  const rgba = new Uint8ClampedArray(size * size * 4);
  const paletteRgb = recipe.palette.map(parseHexRgb);
  const derivedSeed = createDerivedRandomStream(seed, 'texture', recipe.id, 1).getState().seed;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const val = evaluatePatternValue(recipe.kind, derivedSeed, u, v, recipe);
      const idx = Math.min(paletteRgb.length - 1, Math.max(0, Math.floor(val * paletteRgb.length)));
      const color = paletteRgb[idx];

      let r = color.r;
      let g = color.g;
      let b = color.b;
      if (biomeTint) {
        r = Math.round(r * 0.8 + biomeTint.r * 0.2);
        g = Math.round(g * 0.8 + biomeTint.g * 0.2);
        b = Math.round(b * 0.8 + biomeTint.b * 0.2);
      }

      const offset = (y * size + x) * 4;
      rgba[offset] = r;
      rgba[offset + 1] = g;
      rgba[offset + 2] = b;
      rgba[offset + 3] = 255;
    }
  }

  return {
    width: size,
    height: size,
    rgba,
    bufferHash: hashRgbaBuffer(rgba),
  };
}

/** Generates a 1-channel transition/trail mask encoded in RGBA grayscale. */
export function generateTrailMaskBuffer(size: number, seed: SeedValue): TextureBuffer {
  const safeSize = Math.min(MAX_TEXTURE_RESOLUTION, Math.max(16, Math.trunc(size)));
  const rgba = new Uint8ClampedArray(safeSize * safeSize * 4);

  for (let y = 0; y < safeSize; y++) {
    const v = y / safeSize;
    for (let x = 0; x < safeSize; x++) {
      const u = x / safeSize;
      const distFromCenter = Math.abs(u - 0.5) * 2;
      const noise = periodicFbm2D(seed, u, v, 4, { octaves: 2 });
      const mask = Math.max(0, Math.min(1, 1 - distFromCenter + (noise - 0.5) * 0.45));
      const byte = Math.round(mask * 255);
      const offset = (y * safeSize + x) * 4;
      rgba[offset] = byte;
      rgba[offset + 1] = byte;
      rgba[offset + 2] = byte;
      rgba[offset + 3] = 255;
    }
  }

  return {
    width: safeSize,
    height: safeSize,
    rgba,
    bufferHash: hashRgbaBuffer(rgba),
  };
}

/** Packs equal-sized TextureBuffers into a padded atlas to avoid UV bleeding. */
export function buildTextureAtlas(
  entries: readonly { readonly id: string; readonly buffer: TextureBuffer }[],
  padding = 2,
): TextureAtlasResult {
  if (entries.length === 0) {
    return { width: 0, height: 0, padding, rgba: new Uint8ClampedArray(0), regions: [] };
  }

  const tileSize = entries[0].buffer.width;
  const cols = Math.ceil(Math.sqrt(entries.length));
  const rows = Math.ceil(entries.length / cols);
  const cellSpan = tileSize + padding * 2;
  const atlasWidth = cols * cellSpan;
  const atlasHeight = rows * cellSpan;
  const rgba = new Uint8ClampedArray(atlasWidth * atlasHeight * 4);
  const regions: TextureAtlasRegion[] = [];

  for (let i = 0; i < entries.length; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const originX = col * cellSpan + padding;
    const originY = row * cellSpan + padding;
    const { id, buffer } = entries[i];

    for (let py = -padding; py < tileSize + padding; py++) {
      const srcY = ((py % tileSize) + tileSize) % tileSize;
      const dstY = originY + py;
      for (let px = -padding; px < tileSize + padding; px++) {
        const srcX = ((px % tileSize) + tileSize) % tileSize;
        const dstX = originX + px;
        const srcIdx = (srcY * tileSize + srcX) * 4;
        const dstIdx = (dstY * atlasWidth + dstX) * 4;
        rgba[dstIdx] = buffer.rgba[srcIdx];
        rgba[dstIdx + 1] = buffer.rgba[srcIdx + 1];
        rgba[dstIdx + 2] = buffer.rgba[srcIdx + 2];
        rgba[dstIdx + 3] = buffer.rgba[srcIdx + 3];
      }
    }

    regions.push({ id, x: originX, y: originY, width: tileSize, height: tileSize });
  }

  return { width: atlasWidth, height: atlasHeight, padding, rgba, regions };
}

export function exportTextureRecipeJson(recipe: TextureRecipe): string {
  return JSON.stringify(recipe, null, 2);
}

export function importTextureRecipeJson(jsonText: string): ValidationResult<TextureRecipe> {
  try {
    const parsed = JSON.parse(jsonText) as unknown;
    const result = validateTextureRecipe(parsed);
    if (!result.valid || !result.value) {
      return result;
    }
    if (result.value.resolution > MAX_TEXTURE_RESOLUTION) {
      return {
        valid: false,
        errors: [`resolution exceeds MAX_TEXTURE_RESOLUTION (${MAX_TEXTURE_RESOLUTION}).`],
      };
    }
    return result;
  } catch (err) {
    return {
      valid: false,
      errors: [`Invalid JSON: ${err instanceof Error ? err.message : String(err)}`],
    };
  }
}

export function hashRecipeSignature(recipe: TextureRecipe, seed: SeedValue): string {
  return hashString32(`${JSON.stringify(recipe)}:${seed >>> 0}`)
    .toString(16)
    .padStart(8, '0');
}
