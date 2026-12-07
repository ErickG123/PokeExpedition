import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseAnimDataXml } from './anim-xml-parser.mjs';

const BASE_RAW = 'https://raw.githubusercontent.com/PMDCollab/SpriteCollab/master';
const CACHE_DIR = resolve(process.cwd(), '.cache/spritecollab');
const REFRESH = process.argv.includes('--refresh');
const CONCURRENCY = 4;

const LOGICAL_ANIM_MAP = {
  idle: ['Idle', 'DeepBreath', 'Pose'],
  walk: ['Walk'],
  run: ['Hop', 'Walk'],
  attack: ['Attack', 'Strike'],
  'special-attack': ['Shoot', 'Charge', 'Attack'],
  hurt: ['Hurt', 'Pain'],
  sleep: ['Sleep', 'EventSleep'],
  faint: ['Faint', 'Tumble'],
  charge: ['Charge', 'Shake'],
  victory: ['Pose', 'Dance', 'Hop', 'Idle'],
};

const PRIORITY_ANIM_NAMES = new Set([
  'Idle',
  'Walk',
  'Attack',
  'Strike',
  'Shoot',
  'Hurt',
  'Sleep',
  'Faint',
  'Charge',
  'Pose',
  'Hop',
]);

async function fetchTextCached(url, cacheKey) {
  mkdirSync(CACHE_DIR, { recursive: true });
  const file = resolve(CACHE_DIR, cacheKey);
  if (!REFRESH && existsSync(file)) {
    return readFileSync(file, 'utf8');
  }
  const res = await fetch(url);
  if (!res.ok) {
    return null;
  }
  const txt = await res.text();
  writeFileSync(file, txt, 'utf8');
  return txt;
}

async function downloadBinaryIfNeeded(url, destPath) {
  if (!REFRESH && existsSync(destPath)) {
    return readFileSync(destPath);
  }
  const res = await fetch(url);
  if (!res.ok) {
    return null;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  mkdirSync(resolve(destPath, '..'), { recursive: true });
  writeFileSync(destPath, buf);
  return buf;
}

function readPngDimensions(buf) {
  if (!buf || buf.length < 24 || buf.toString('ascii', 1, 4) !== 'PNG') {
    return { width: 0, height: 0 };
  }
  return {
    width: buf.readUInt32BE(16),
    height: buf.readUInt32BE(20),
  };
}

function parseCreditNames(txt) {
  const map = new Map();
  for (const line of txt.split(/\r?\n/).slice(1)) {
    const parts = line.split('\t');
    if (parts.length >= 2) {
      const name = parts[0].trim();
      const discord = parts[1].trim();
      const contact = (parts[2] ?? '').trim();
      if (discord) {
        map.set(discord, { name, contact });
      }
    }
  }
  return map;
}

function resolveCredits(trackerNode, creditMap) {
  const credits = [];
  const sc = trackerNode?.sprite_credit;
  if (!sc) {
    return credits;
  }
  const addId = (id, role) => {
    if (!id) {
      return;
    }
    const found = creditMap.get(id);
    credits.push({
      name: found?.name ?? id,
      contact: found?.contact ?? '',
      role,
    });
  };
  addId(sc.primary, 'primary');
  for (const sec of sc.secondary ?? []) {
    addId(sec, 'secondary');
  }
  return credits;
}

async function importForm(pmdId, subPath, formKey, isShiny, trackerNode, creditMap) {
  const remotePrefix = subPath ? `sprite/${pmdId}/${subPath}` : `sprite/${pmdId}`;
  const localDir = subPath
    ? resolve(process.cwd(), 'public/assets/pokemon/sprites', pmdId, subPath)
    : resolve(process.cwd(), 'public/assets/pokemon/sprites', pmdId);
  const publicPrefix = subPath
    ? `assets/pokemon/sprites/${pmdId}/${subPath}`
    : `assets/pokemon/sprites/${pmdId}`;

  mkdirSync(localDir, { recursive: true });
  const xmlText = await fetchTextCached(
    `${BASE_RAW}/${remotePrefix}/AnimData.xml`,
    `${pmdId}-${formKey}-AnimData.xml`,
  );
  if (!xmlText) {
    return null;
  }
  writeFileSync(resolve(localDir, 'AnimData.xml'), xmlText, 'utf8');

  const parsed = parseAnimDataXml(xmlText);
  const animations = {};

  for (const anim of parsed.anims) {
    if (!PRIORITY_ANIM_NAMES.has(anim.name) && anim.name !== 'DeepBreath') {
      continue;
    }
    const sheetSourceName = anim.copyOf ?? anim.name;
    const sheetFile = `${sheetSourceName}-Anim.png`;
    const sheetBuf = await downloadBinaryIfNeeded(
      `${BASE_RAW}/${remotePrefix}/${sheetFile}`,
      resolve(localDir, sheetFile),
    );
    if (!sheetBuf) {
      continue;
    }

    const { height } = readPngDimensions(sheetBuf);
    const directionCount =
      anim.frameHeight > 0 ? Math.max(1, Math.round(height / anim.frameHeight)) : 1;

    const offsetsFile = `${sheetSourceName}-Offsets.png`;
    const offsetsBuf = await downloadBinaryIfNeeded(
      `${BASE_RAW}/${remotePrefix}/${offsetsFile}`,
      resolve(localDir, offsetsFile),
    );

    animations[anim.name] = {
      name: anim.name,
      index: anim.index,
      frameWidth: anim.frameWidth,
      frameHeight: anim.frameHeight,
      durations: anim.durations,
      copyOf: anim.copyOf,
      rushFrame: anim.rushFrame,
      hitFrame: anim.hitFrame,
      returnFrame: anim.returnFrame,
      spriteSheetPath: `${publicPrefix}/${sheetFile}`,
      offsetsPath: offsetsBuf ? `${publicPrefix}/${offsetsFile}` : undefined,
      directionCount,
    };
  }

  // Portrait Normal.png
  const portraitSub = subPath
    ? `portrait/${pmdId}/${subPath}/Normal.png`
    : `portrait/${pmdId}/Normal.png`;
  const portraitLocal = subPath
    ? resolve(process.cwd(), 'public/assets/pokemon/portraits', pmdId, subPath, 'Normal.png')
    : resolve(process.cwd(), 'public/assets/pokemon/portraits', pmdId, 'Normal.png');
  const portraitBuf = await downloadBinaryIfNeeded(`${BASE_RAW}/${portraitSub}`, portraitLocal);
  const portraitPath = portraitBuf
    ? subPath
      ? `assets/pokemon/portraits/${pmdId}/${subPath}/Normal.png`
      : `assets/pokemon/portraits/${pmdId}/Normal.png`
    : null;

  const availableNames = new Set(Object.keys(animations));
  const missingLogicalAnimations = Object.entries(LOGICAL_ANIM_MAP)
    .filter(([, candidates]) => !candidates.some((c) => availableNames.has(c)))
    .map(([logical]) => logical);

  return {
    formKey,
    isShiny,
    shadowSize: parsed.shadowSize,
    animDataXmlPath: `${publicPrefix}/AnimData.xml`,
    portraitPath,
    credits: resolveCredits(trackerNode, creditMap),
    animations,
    missingLogicalAnimations,
  };
}

async function main() {
  const manifestPath = resolve(
    process.cwd(),
    'public/game-data/pokemon/target-catalog.manifest.json',
  );
  const catalog = JSON.parse(readFileSync(manifestPath, 'utf8'));

  const trackerText = await fetchTextCached(`${BASE_RAW}/tracker.json`, 'tracker.json');
  const creditText = await fetchTextCached(`${BASE_RAW}/credit_names.txt`, 'credit_names.txt');
  if (!trackerText || !creditText) {
    throw new Error('Failed to fetch tracker.json or credit_names.txt from SpriteCollab.');
  }

  const tracker = JSON.parse(trackerText);
  const creditMap = parseCreditNames(creditText);

  const speciesManifests = {};
  const coverage = [];

  let idx = 0;
  async function worker() {
    while (idx < catalog.species.length) {
      const entry = catalog.species[idx++];
      const node = tracker[entry.pmdId];
      if (!node) {
        coverage.push({ dexId: entry.dexId, pmdId: entry.pmdId, status: 'missing-in-tracker' });
        continue;
      }

      const defaultForm = await importForm(entry.pmdId, null, 'default', false, node, creditMap);
      const shinyNode = node?.subgroups?.['0000']?.subgroups?.['0001'];
      const shinyForm = shinyNode
        ? await importForm(entry.pmdId, '0000/0001', 'shiny', true, shinyNode, creditMap)
        : null;

      if (!defaultForm) {
        coverage.push({ dexId: entry.dexId, pmdId: entry.pmdId, status: 'missing-animdata' });
        continue;
      }

      speciesManifests[String(entry.dexId)] = {
        dexId: entry.dexId,
        pmdId: entry.pmdId,
        slug: entry.slug,
        defaultForm,
        shinyForm,
      };

      coverage.push({
        dexId: entry.dexId,
        pmdId: entry.pmdId,
        slug: entry.slug,
        animationsCount: Object.keys(defaultForm.animations).length,
        hasShiny: shinyForm !== null,
        hasPortrait: defaultForm.portraitPath !== null,
        missingLogicalAnimations: defaultForm.missingLogicalAnimations,
        creditsCount: defaultForm.credits.length,
      });
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  const manifestsDir = resolve(process.cwd(), 'public/assets/pokemon/manifests');
  mkdirSync(manifestsDir, { recursive: true });
  writeFileSync(
    resolve(manifestsDir, 'sprites.manifest.json'),
    JSON.stringify(
      {
        schemaVersion: '1.0.0',
        source: 'PMDCollab/SpriteCollab',
        generatedAt: new Date().toISOString(),
        species: speciesManifests,
      },
      null,
      2,
    ),
  );
  writeFileSync(
    resolve(manifestsDir, 'coverage-report.json'),
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        requested: catalog.species.length,
        imported: Object.keys(speciesManifests).length,
        species: coverage.sort((a, b) => a.dexId - b.dexId),
      },
      null,
      2,
    ),
  );

  console.log(
    `SpriteCollab import complete: ${Object.keys(speciesManifests).length}/${catalog.species.length} species imported.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
