import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import test from 'node:test';
import { runPokeApiImport } from './import-pokeapi.mjs';
import { validateCatalogPayload } from './pokeapi-schema.mjs';

test('runPokeApiImport runs deterministically offline with selective --ids and separates speciesId/pokemonId/formId', async () => {
  const root = mkdtempSync(resolve(tmpdir(), 'poke-import-test-'));
  try {
    const manifestPath = resolve(root, 'manifest.json');
    const cacheDir = resolve(root, 'cache');
    const outDir = resolve(root, 'out');
    mkdtempSync(resolve(cacheDir), { recursive: true });
  } catch {
    // cacheDir created below
  }

  try {
    const manifestPath = resolve(root, 'manifest.json');
    const cacheDir = resolve(root, 'cache');
    const outDir = resolve(root, 'out');
    writeFileSync(
      manifestPath,
      JSON.stringify({
        schemaVersion: '1.0.0',
        starters: [1, 4],
        species: [
          { dexId: 1, pmdId: '0001', slug: 'bulbasaur' },
          { dexId: 4, pmdId: '0004', slug: 'charmander' },
        ],
      }),
    );

    // Seed cache only for dexId 4 (selective import)
    const fsMod = await import('node:fs');
    fsMod.mkdirSync(cacheDir, { recursive: true });
    fsMod.writeFileSync(
      resolve(cacheDir, 'pokemon-4.json'),
      JSON.stringify({
        id: 10004,
        name: 'charmander',
        height: 6,
        weight: 85,
        types: [{ type: { name: 'fire' } }],
        abilities: [{ ability: { name: 'blaze' } }],
        moves: [
          {
            move: { name: 'ember' },
            version_group_details: [{ move_learn_method: { name: 'level-up' } }],
          },
        ],
        stats: [
          { stat: { name: 'hp' }, base_stat: 39 },
          { stat: { name: 'attack' }, base_stat: 52 },
          { stat: { name: 'defense' }, base_stat: 43 },
          { stat: { name: 'special-attack' }, base_stat: 60 },
          { stat: { name: 'special-defense' }, base_stat: 50 },
          { stat: { name: 'speed' }, base_stat: 65 },
        ],
        forms: [{ name: 'charmander-default' }],
      }),
    );
    fsMod.writeFileSync(
      resolve(cacheDir, 'species-4.json'),
      JSON.stringify({
        id: 4,
        evolution_chain: { url: 'https://pokeapi.co/api/v2/evolution-chain/2/' },
        names: [{ language: { name: 'en' }, name: 'Charmander' }],
        genera: [{ language: { name: 'en' }, genus: 'Lizard Pokémon' }],
      }),
    );
    fsMod.writeFileSync(
      resolve(cacheDir, 'move-ember.json'),
      JSON.stringify({
        name: 'ember',
        type: { name: 'fire' },
        power: 40,
        accuracy: 100,
        pp: 25,
        damage_class: { name: 'special' },
        names: [{ language: { name: 'en' }, name: 'Ember' }],
      }),
    );
    fsMod.writeFileSync(
      resolve(cacheDir, 'type-fire.json'),
      JSON.stringify({
        name: 'fire',
        names: [{ language: { name: 'en' }, name: 'Fire' }],
        damage_relations: {
          double_damage_to: [{ name: 'grass' }],
          half_damage_to: [{ name: 'water' }],
          no_damage_to: [],
        },
      }),
    );
    fsMod.writeFileSync(
      resolve(cacheDir, 'ability-blaze.json'),
      JSON.stringify({
        name: 'blaze',
        names: [{ language: { name: 'en' }, name: 'Blaze' }],
        effect_entries: [{ language: { name: 'en' }, short_effect: 'Boosts Fire moves.' }],
      }),
    );
    fsMod.writeFileSync(
      resolve(cacheDir, 'evo-2.json'),
      JSON.stringify({
        chain: {
          species: { url: 'https://pokeapi.co/api/v2/pokemon-species/4/' },
          evolves_to: [],
        },
      }),
    );

    const runA = await runPokeApiImport({
      manifestPath,
      cacheDir,
      outDir,
      offline: true,
      selectedIds: ['4'],
    });
    const runB = await runPokeApiImport({
      manifestPath,
      cacheDir,
      outDir,
      offline: true,
      dryRun: true,
      selectedIds: ['charmander'],
    });

    assert.equal(runA.catalog.species.length, 1);
    assert.equal(runA.catalog.species[0].speciesId, 4);
    assert.equal(runA.catalog.species[0].pokemonId, 10004);
    assert.equal(runA.catalog.species[0].defaultFormId, 'charmander-default');
    assert.equal(runA.catalog.contentHash, runB.catalog.contentHash);

    await assert.rejects(
      () =>
        runPokeApiImport({
          manifestPath,
          cacheDir,
          outDir,
          offline: true,
          selectedIds: ['1'],
        }),
      /Offline mode enabled and cache miss/,
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('public/game-data/pokemon/catalog.json passes strict schema validation with 30 species', () => {
  const catalog = JSON.parse(
    readFileSync(resolve(process.cwd(), 'public/game-data/pokemon/catalog.json'), 'utf8'),
  );
  const errors = validateCatalogPayload(catalog);
  assert.deepEqual(errors, []);
  assert.equal(catalog.species.length, 30);
});
