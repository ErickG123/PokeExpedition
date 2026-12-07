import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const SEMVER_RE = /^\d+\.\d+\.\d+$/;
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function assertFiniteNumber(value, label, errors) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    errors.push(`${label} must be a finite number.`);
  }
}

function validateFixtureCatalog(catalog) {
  const errors = [];
  if (!catalog || typeof catalog !== 'object') {
    return ['Catalog must be a JSON object.'];
  }

  if (!Array.isArray(catalog.recipes) || catalog.recipes.length === 0) {
    errors.push('Catalog must include a non-empty recipes array.');
  } else {
    for (const recipe of catalog.recipes) {
      if (typeof recipe.id !== 'string' || !recipe.id.trim()) {
        errors.push('Recipe id must be a non-empty string.');
      }
      if (!SEMVER_RE.test(String(recipe.generatorVersion ?? ''))) {
        errors.push(`Recipe ${recipe.id}: invalid generatorVersion.`);
      }
      assertFiniteNumber(recipe.maxTriangles, `Recipe ${recipe.id}.maxTriangles`, errors);
      assertFiniteNumber(recipe.maxInstances, `Recipe ${recipe.id}.maxInstances`, errors);
      if (recipe.params && typeof recipe.params === 'object') {
        for (const [k, v] of Object.entries(recipe.params)) {
          assertFiniteNumber(v, `Recipe ${recipe.id}.params.${k}`, errors);
        }
      }
    }
  }

  if (!Array.isArray(catalog.biomes) || catalog.biomes.length === 0) {
    errors.push('Catalog must include a non-empty biomes array.');
  } else {
    for (const biome of catalog.biomes) {
      if (!HEX_COLOR_RE.test(String(biome.baseColorHex ?? ''))) {
        errors.push(`Biome ${biome.id}: invalid baseColorHex.`);
      }
      assertFiniteNumber(biome.elevationScale, `Biome ${biome.id}.elevationScale`, errors);
      assertFiniteNumber(biome.moistureScale, `Biome ${biome.id}.moistureScale`, errors);
    }
  }

  return errors;
}

const targetPath = resolve(process.cwd(), 'public/game-data/procedural-fixtures.json');
const raw = readFileSync(targetPath, 'utf8');
const catalog = JSON.parse(raw);
const errors = validateFixtureCatalog(catalog);

if (errors.length > 0) {
  console.error('Procedural manifest validation failed:');
  for (const err of errors) {
    console.error(` - ${err}`);
  }
  process.exit(1);
}

console.log(
  `Procedural manifest valid: ${catalog.recipes.length} recipe(s), ${catalog.biomes.length} biome(s).`,
);
