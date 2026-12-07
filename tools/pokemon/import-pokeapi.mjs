import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeDeterministicContentHash, validateCatalogPayload } from './pokeapi-schema.mjs';

const DEFAULT_CONCURRENCY = 4;
const DEFAULT_TIMEOUT_MS = 10000;
const DEFAULT_RETRIES = 3;

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function fetchWithRetry(url, fetchImpl, timeoutMs, maxRetries) {
  let lastError = null;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetchImpl(url, { signal: controller.signal });
      clearTimeout(timer);
      if (res.status === 429) {
        const retryAfter = Number.parseInt(res.headers?.get?.('retry-after') ?? '1', 10);
        const waitMs = (Number.isFinite(retryAfter) ? retryAfter : 1) * 1000;
        if (attempt < maxRetries) {
          await sleep(waitMs);
          continue;
        }
        throw new Error(`PokéAPI HTTP 429 rate-limited for ${url}`);
      }
      if (!res.ok) {
        throw new Error(`PokéAPI HTTP ${res.status} for ${url}`);
      }
      return await res.json();
    } catch (err) {
      clearTimeout(timer);
      lastError = err;
      if (attempt < maxRetries) {
        await sleep(250 * 2 ** attempt);
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

async function fetchCachedJson(url, cacheKey, options) {
  mkdirSync(options.cacheDir, { recursive: true });
  const cacheFile = resolve(options.cacheDir, `${cacheKey}.json`);
  if (!options.refresh && existsSync(cacheFile)) {
    return JSON.parse(readFileSync(cacheFile, 'utf8'));
  }
  if (options.offline) {
    throw new Error(`Offline mode enabled and cache miss for ${cacheKey} (${url})`);
  }
  const data = await fetchWithRetry(url, options.fetchImpl, options.timeoutMs, options.maxRetries);
  writeFileSync(cacheFile, JSON.stringify(data), 'utf8');
  return data;
}

async function runPool(items, limit, worker) {
  const results = [];
  let idx = 0;
  async function next() {
    while (idx < items.length) {
      const current = items[idx++];
      results.push(await worker(current));
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => next()));
  return results;
}

function getStat(pokemon, statName) {
  return pokemon.stats.find((s) => s.stat.name === statName)?.base_stat ?? 0;
}

function extractIdFromUrl(url) {
  const m = /\/(\d+)\/?$/.exec(url);
  return m ? Number.parseInt(m[1], 10) : 0;
}

function flattenEvolutionChain(chainNode, targetIds, outLinks) {
  const fromDexId = extractIdFromUrl(chainNode.species.url);
  for (const next of chainNode.evolves_to ?? []) {
    const toDexId = extractIdFromUrl(next.species.url);
    if (targetIds.has(fromDexId) || targetIds.has(toDexId)) {
      const details = next.evolution_details?.[0];
      outLinks.push({
        fromDexId,
        toDexId,
        minLevel: details?.min_level ?? null,
        trigger: details?.trigger?.name ?? 'level-up',
      });
    }
    flattenEvolutionChain(next, targetIds, outLinks);
  }
}

export function parseCliArgs(argv) {
  const idsArg = argv.find((a) => a.startsWith('--ids='));
  const selectedIds = idsArg
    ? idsArg
        .slice('--ids='.length)
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean)
    : null;

  const cacheArg = argv.find((a) => a.startsWith('--cache-dir='));
  const outArg = argv.find((a) => a.startsWith('--out-dir='));
  const manifestArg = argv.find((a) => a.startsWith('--manifest='));

  return {
    refresh: argv.includes('--refresh'),
    offline: argv.includes('--offline'),
    dryRun: argv.includes('--dry-run'),
    selectedIds,
    cacheDir: cacheArg ? resolve(process.cwd(), cacheArg.slice('--cache-dir='.length)) : undefined,
    outDir: outArg ? resolve(process.cwd(), outArg.slice('--out-dir='.length)) : undefined,
    manifestPath: manifestArg
      ? resolve(process.cwd(), manifestArg.slice('--manifest='.length))
      : undefined,
  };
}

export async function runPokeApiImport(userOptions = {}) {
  const options = {
    manifestPath:
      userOptions.manifestPath ??
      resolve(process.cwd(), 'public/game-data/pokemon/target-catalog.manifest.json'),
    cacheDir: userOptions.cacheDir ?? resolve(process.cwd(), '.cache/pokeapi'),
    outDir: userOptions.outDir ?? resolve(process.cwd(), 'public/game-data'),
    refresh: Boolean(userOptions.refresh),
    offline: Boolean(userOptions.offline),
    dryRun: Boolean(userOptions.dryRun),
    selectedIds: userOptions.selectedIds ?? null,
    concurrency: userOptions.concurrency ?? DEFAULT_CONCURRENCY,
    timeoutMs: userOptions.timeoutMs ?? DEFAULT_TIMEOUT_MS,
    maxRetries: userOptions.maxRetries ?? DEFAULT_RETRIES,
    fetchImpl: userOptions.fetchImpl ?? globalThis.fetch,
  };

  const manifest = JSON.parse(readFileSync(options.manifestPath, 'utf8'));
  const selectedSet = options.selectedIds
    ? new Set(options.selectedIds.map((v) => String(v).toLowerCase()))
    : null;
  const manifestEntries = selectedSet
    ? manifest.species.filter(
        (s) => selectedSet.has(String(s.dexId)) || selectedSet.has(s.slug.toLowerCase()),
      )
    : manifest.species;

  if (manifestEntries.length === 0) {
    throw new Error('No matching species found in manifest for selection.');
  }

  const targetIds = new Set(manifestEntries.map((s) => s.dexId));
  const moveSlugs = new Set();
  const typeSlugs = new Set();
  const abilitySlugs = new Set();
  const chainIds = new Set();

  const speciesRecords = await runPool(manifestEntries, options.concurrency, async (entry) => {
    const pokemon = await fetchCachedJson(
      `https://pokeapi.co/api/v2/pokemon/${entry.dexId}`,
      `pokemon-${entry.dexId}`,
      options,
    );
    const sp = await fetchCachedJson(
      `https://pokeapi.co/api/v2/pokemon-species/${entry.dexId}`,
      `species-${entry.dexId}`,
      options,
    );

    const types = pokemon.types.map((t) => t.type.name);
    types.forEach((t) => typeSlugs.add(t));

    const abilities = pokemon.abilities.map((a) => a.ability.name);
    abilities.forEach((a) => abilitySlugs.add(a));

    const selectedMoves = pokemon.moves
      .filter((m) => m.version_group_details.some((d) => d.move_learn_method.name === 'level-up'))
      .slice(0, 6)
      .map((m) => m.move.name);
    if (selectedMoves.length === 0 && pokemon.moves.length > 0) {
      selectedMoves.push(pokemon.moves[0].move.name);
    }
    selectedMoves.forEach((m) => moveSlugs.add(m));

    const evolutionChainId = extractIdFromUrl(sp.evolution_chain.url);
    chainIds.add(evolutionChainId);

    const enName = sp.names.find((n) => n.language.name === 'en')?.name ?? pokemon.name;
    const ptBrName = sp.names.find((n) => n.language.name === 'pt-BR')?.name ?? null;
    const genus = sp.genera.find((g) => g.language.name === 'en')?.genus ?? 'Pokémon';
    const defaultFormId = pokemon.forms?.[0]?.name ?? pokemon.name;

    return {
      dexId: entry.dexId,
      speciesId: sp.id ?? entry.dexId,
      pokemonId: pokemon.id ?? entry.dexId,
      defaultFormId,
      pmdId: entry.pmdId,
      slug: pokemon.name,
      name: enName,
      localizedNames: {
        en: enName,
        'pt-BR': ptBrName ?? enName,
      },
      ptBrFallbackToEn: ptBrName === null,
      types,
      abilities,
      selectedMoves,
      baseStats: {
        hp: getStat(pokemon, 'hp'),
        attack: getStat(pokemon, 'attack'),
        defense: getStat(pokemon, 'defense'),
        specialAttack: getStat(pokemon, 'special-attack'),
        specialDefense: getStat(pokemon, 'special-defense'),
        speed: getStat(pokemon, 'speed'),
      },
      heightDecimeters: pokemon.height,
      weightHectograms: pokemon.weight,
      genus,
      forms: pokemon.forms.map((f, idx) => ({
        formId: f.name,
        name: f.name,
        isDefault: idx === 0,
      })),
      evolutionChainId,
    };
  });

  speciesRecords.sort((a, b) => a.dexId - b.dexId);

  const moves = await runPool([...moveSlugs].sort(), options.concurrency, async (slug) => {
    const m = await fetchCachedJson(
      `https://pokeapi.co/api/v2/move/${slug}`,
      `move-${slug}`,
      options,
    );
    const enName = m.names.find((n) => n.language.name === 'en')?.name ?? m.name;
    return {
      slug: m.name,
      name: enName,
      type: m.type.name,
      power: m.power,
      accuracy: m.accuracy,
      pp: m.pp ?? 15,
      damageClass: m.damage_class?.name ?? 'physical',
    };
  });

  const types = await runPool([...typeSlugs].sort(), options.concurrency, async (slug) => {
    const t = await fetchCachedJson(
      `https://pokeapi.co/api/v2/type/${slug}`,
      `type-${slug}`,
      options,
    );
    return {
      slug: t.name,
      name: t.names.find((n) => n.language.name === 'en')?.name ?? t.name,
      doubleDamageTo: t.damage_relations.double_damage_to.map((x) => x.name),
      halfDamageTo: t.damage_relations.half_damage_to.map((x) => x.name),
      noDamageTo: t.damage_relations.no_damage_to.map((x) => x.name),
    };
  });

  const abilities = await runPool([...abilitySlugs].sort(), options.concurrency, async (slug) => {
    const a = await fetchCachedJson(
      `https://pokeapi.co/api/v2/ability/${slug}`,
      `ability-${slug}`,
      options,
    );
    const shortEffect = a.effect_entries.find((e) => e.language.name === 'en')?.short_effect ?? '';
    return {
      slug: a.name,
      name: a.names.find((n) => n.language.name === 'en')?.name ?? a.name,
      shortEffect,
    };
  });

  const evolutions = await runPool(
    [...chainIds].sort((a, b) => a - b),
    options.concurrency,
    async (id) => {
      const c = await fetchCachedJson(
        `https://pokeapi.co/api/v2/evolution-chain/${id}`,
        `evo-${id}`,
        options,
      );
      const links = [];
      flattenEvolutionChain(c.chain, targetIds, links);
      return { chainId: id, links };
    },
  );

  const catalogBase = {
    schemaVersion: '1.0.0',
    source: 'pokeapi-v2',
    starters: manifest.starters.filter((id) => targetIds.has(id)),
    species: speciesRecords,
  };
  const contentHash = computeDeterministicContentHash(catalogBase);
  const catalogPayload = {
    ...catalogBase,
    contentHash,
    generatedAt: new Date().toISOString(),
  };

  const validationErrors = validateCatalogPayload(catalogPayload);
  if (validationErrors.length > 0) {
    throw new Error(`Catalog validation failed:\n${validationErrors.join('\n')}`);
  }

  if (!options.dryRun) {
    const dirs = ['pokemon', 'moves', 'types', 'abilities', 'evolutions'];
    for (const d of dirs) {
      mkdirSync(resolve(options.outDir, d), { recursive: true });
    }
    writeFileSync(
      resolve(options.outDir, 'pokemon/catalog.json'),
      JSON.stringify(catalogPayload, null, 2),
    );
    writeFileSync(resolve(options.outDir, 'moves/moves.json'), JSON.stringify(moves, null, 2));
    writeFileSync(resolve(options.outDir, 'types/types.json'), JSON.stringify(types, null, 2));
    writeFileSync(
      resolve(options.outDir, 'abilities/abilities.json'),
      JSON.stringify(abilities, null, 2),
    );
    writeFileSync(
      resolve(options.outDir, 'evolutions/evolutions.json'),
      JSON.stringify(evolutions, null, 2),
    );
  }

  return {
    catalog: catalogPayload,
    moves,
    types,
    abilities,
    evolutions,
    dryRun: options.dryRun,
  };
}

const isCliEntry =
  process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));

if (isCliEntry) {
  const cliOpts = parseCliArgs(process.argv.slice(2));
  runPokeApiImport(cliOpts)
    .then((res) => {
      console.log(
        `PokéAPI import ${res.dryRun ? '(dry-run) ' : ''}complete: ${res.catalog.species.length} species, ${res.moves.length} moves, ${res.types.length} types, ${res.abilities.length} abilities, ${res.evolutions.length} evolution chains. contentHash=${res.catalog.contentHash}`,
      );
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
