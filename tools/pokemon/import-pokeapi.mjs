import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const CACHE_DIR = resolve(process.cwd(), '.cache/pokeapi');
const REFRESH = process.argv.includes('--refresh');
const CONCURRENCY = 4;

async function fetchCachedJson(url, cacheKey) {
  mkdirSync(CACHE_DIR, { recursive: true });
  const cacheFile = resolve(CACHE_DIR, `${cacheKey}.json`);
  if (!REFRESH && existsSync(cacheFile)) {
    return JSON.parse(readFileSync(cacheFile, 'utf8'));
  }
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`PokéAPI HTTP ${res.status} for ${url}`);
  }
  const data = await res.json();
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

async function main() {
  const manifestPath = resolve(
    process.cwd(),
    'public/game-data/pokemon/target-catalog.manifest.json',
  );
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const targetIds = new Set(manifest.species.map((s) => s.dexId));

  const moveSlugs = new Set();
  const typeSlugs = new Set();
  const abilitySlugs = new Set();
  const chainIds = new Set();

  const speciesRecords = await runPool(manifest.species, CONCURRENCY, async (entry) => {
    const pokemon = await fetchCachedJson(
      `https://pokeapi.co/api/v2/pokemon/${entry.dexId}`,
      `pokemon-${entry.dexId}`,
    );
    const sp = await fetchCachedJson(
      `https://pokeapi.co/api/v2/pokemon-species/${entry.dexId}`,
      `species-${entry.dexId}`,
    );

    const types = pokemon.types.map((t) => t.type.name);
    types.forEach((t) => typeSlugs.add(t));

    const abilities = pokemon.abilities.map((a) => a.ability.name);
    abilities.forEach((a) => abilitySlugs.add(a));

    // Select up to 6 level-up moves deterministically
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
    const genus = sp.genera.find((g) => g.language.name === 'en')?.genus ?? 'Pokémon';

    return {
      dexId: entry.dexId,
      pmdId: entry.pmdId,
      slug: pokemon.name,
      name: enName,
      localizedNames: { en: enName, 'pt-BR': enName },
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

  const moves = await runPool([...moveSlugs].sort(), CONCURRENCY, async (slug) => {
    const m = await fetchCachedJson(`https://pokeapi.co/api/v2/move/${slug}`, `move-${slug}`);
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

  const types = await runPool([...typeSlugs].sort(), CONCURRENCY, async (slug) => {
    const t = await fetchCachedJson(`https://pokeapi.co/api/v2/type/${slug}`, `type-${slug}`);
    return {
      slug: t.name,
      name: t.names.find((n) => n.language.name === 'en')?.name ?? t.name,
      doubleDamageTo: t.damage_relations.double_damage_to.map((x) => x.name),
      halfDamageTo: t.damage_relations.half_damage_to.map((x) => x.name),
      noDamageTo: t.damage_relations.no_damage_to.map((x) => x.name),
    };
  });

  const abilities = await runPool([...abilitySlugs].sort(), CONCURRENCY, async (slug) => {
    const a = await fetchCachedJson(`https://pokeapi.co/api/v2/ability/${slug}`, `ability-${slug}`);
    const shortEffect = a.effect_entries.find((e) => e.language.name === 'en')?.short_effect ?? '';
    return {
      slug: a.name,
      name: a.names.find((n) => n.language.name === 'en')?.name ?? a.name,
      shortEffect,
    };
  });

  const evolutions = await runPool(
    [...chainIds].sort((a, b) => a - b),
    CONCURRENCY,
    async (id) => {
      const c = await fetchCachedJson(
        `https://pokeapi.co/api/v2/evolution-chain/${id}`,
        `evo-${id}`,
      );
      const links = [];
      flattenEvolutionChain(c.chain, targetIds, links);
      return { chainId: id, links };
    },
  );

  const dirs = ['pokemon', 'moves', 'types', 'abilities', 'evolutions'];
  for (const d of dirs) {
    mkdirSync(resolve(process.cwd(), 'public/game-data', d), { recursive: true });
  }

  writeFileSync(
    resolve(process.cwd(), 'public/game-data/pokemon/catalog.json'),
    JSON.stringify(
      {
        schemaVersion: '1.0.0',
        source: 'pokeapi-v2',
        generatedAt: new Date().toISOString(),
        starters: manifest.starters,
        species: speciesRecords,
      },
      null,
      2,
    ),
  );
  writeFileSync(
    resolve(process.cwd(), 'public/game-data/moves/moves.json'),
    JSON.stringify(moves, null, 2),
  );
  writeFileSync(
    resolve(process.cwd(), 'public/game-data/types/types.json'),
    JSON.stringify(types, null, 2),
  );
  writeFileSync(
    resolve(process.cwd(), 'public/game-data/abilities/abilities.json'),
    JSON.stringify(abilities, null, 2),
  );
  writeFileSync(
    resolve(process.cwd(), 'public/game-data/evolutions/evolutions.json'),
    JSON.stringify(evolutions, null, 2),
  );

  console.log(
    `PokéAPI import complete: ${speciesRecords.length} species, ${moves.length} moves, ${types.length} types, ${abilities.length} abilities, ${evolutions.length} evolution chains.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
