import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const errors = [];
const root = process.cwd();

const targetManifest = JSON.parse(
  readFileSync(resolve(root, 'public/game-data/pokemon/target-catalog.manifest.json'), 'utf8'),
);
const catalog = JSON.parse(
  readFileSync(resolve(root, 'public/game-data/pokemon/catalog.json'), 'utf8'),
);
const spriteManifest = JSON.parse(
  readFileSync(resolve(root, 'public/assets/pokemon/manifests/sprites.manifest.json'), 'utf8'),
);

if (catalog.species.length !== targetManifest.species.length) {
  errors.push(
    `Catalog count (${catalog.species.length}) != target (${targetManifest.species.length}).`,
  );
}

for (const entry of targetManifest.species) {
  const sp = spriteManifest.species[String(entry.dexId)];
  if (!sp) {
    errors.push(`Missing sprite manifest for dexId ${entry.dexId} (${entry.slug}).`);
    continue;
  }
  const xmlPath = resolve(root, 'public', sp.defaultForm.animDataXmlPath);
  if (!existsSync(xmlPath)) {
    errors.push(`Missing AnimData.xml at ${sp.defaultForm.animDataXmlPath}`);
  }
  for (const anim of Object.values(sp.defaultForm.animations)) {
    const pngPath = resolve(root, 'public', anim.spriteSheetPath);
    if (!existsSync(pngPath)) {
      errors.push(`Missing spritesheet ${anim.spriteSheetPath}`);
    }
  }
  if (sp.defaultForm.portraitPath) {
    const pPath = resolve(root, 'public', sp.defaultForm.portraitPath);
    if (!existsSync(pPath)) {
      errors.push(`Missing portrait ${sp.defaultForm.portraitPath}`);
    }
  }
}

if (errors.length > 0) {
  console.error('Pokemon asset validation failed:');
  for (const e of errors) {
    console.error(' - ' + e);
  }
  process.exit(1);
}

console.log(
  `Pokemon asset validation passed: ${catalog.species.length} catalog species, ${Object.keys(spriteManifest.species).length} sprite manifests verified on disk.`,
);
