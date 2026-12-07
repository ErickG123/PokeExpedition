import { PokemonCatalogBundle, PokemonTargetManifest } from '../models/pokemon-catalog.model';
import { validatePokemonCatalogAgainstManifest } from './pokemon-catalog-validator';

describe('validatePokemonCatalogAgainstManifest', () => {
  const sampleManifest: PokemonTargetManifest = {
    schemaVersion: '1.0.0',
    starters: [1, 4],
    species: [
      { dexId: 1, pmdId: '0001', slug: 'bulbasaur' },
      { dexId: 4, pmdId: '0004', slug: 'charmander' },
    ],
  };

  it('reports valid=true when catalog matches manifest and includes identity fields', () => {
    const catalog: PokemonCatalogBundle = {
      schemaVersion: '1.0.0',
      source: 'pokeapi-v2',
      contentHash: 'abcd1234abcd1234',
      generatedAt: '2026-12-07T00:00:00.000Z',
      starters: [1, 4],
      species: [
        {
          dexId: 1,
          speciesId: 1,
          pokemonId: 1,
          defaultFormId: 'bulbasaur',
          pmdId: '0001',
          slug: 'bulbasaur',
          name: 'Bulbasaur',
          localizedNames: { en: 'Bulbasaur', 'pt-BR': 'Bulbasaur' },
          ptBrFallbackToEn: true,
          types: ['grass', 'poison'],
          abilities: ['overgrow'],
          selectedMoves: ['vine-whip'],
          baseStats: {
            hp: 45,
            attack: 49,
            defense: 49,
            specialAttack: 65,
            specialDefense: 65,
            speed: 45,
          },
          heightDecimeters: 7,
          weightHectograms: 69,
          genus: 'Seed Pokémon',
          forms: [{ formId: 'bulbasaur', name: 'bulbasaur', isDefault: true }],
          evolutionChainId: 1,
        },
        {
          dexId: 4,
          speciesId: 4,
          pokemonId: 4,
          defaultFormId: 'charmander',
          pmdId: '0004',
          slug: 'charmander',
          name: 'Charmander',
          localizedNames: { en: 'Charmander', 'pt-BR': 'Charmander' },
          ptBrFallbackToEn: true,
          types: ['fire'],
          abilities: ['blaze'],
          selectedMoves: ['ember'],
          baseStats: {
            hp: 39,
            attack: 52,
            defense: 43,
            specialAttack: 60,
            specialDefense: 50,
            speed: 65,
          },
          heightDecimeters: 6,
          weightHectograms: 85,
          genus: 'Lizard Pokémon',
          forms: [{ formId: 'charmander', name: 'charmander', isDefault: true }],
          evolutionChainId: 2,
        },
      ],
    };

    const report = validatePokemonCatalogAgainstManifest(catalog, sampleManifest);
    expect(report.valid).toBe(true);
    expect(report.missingFromCatalog).toEqual([]);
    expect(report.extraInCatalog).toEqual([]);
    expect(report.fallbackTranslationCount).toBe(2);
  });

  it('reports missing species and missing identity fields', () => {
    const incomplete: PokemonCatalogBundle = {
      schemaVersion: '1.0.0',
      source: 'pokeapi-v2',
      generatedAt: '2026-12-07T00:00:00.000Z',
      starters: [1],
      species: [
        {
          dexId: 1,
          pmdId: '0001',
          slug: 'bulbasaur',
          name: 'Bulbasaur',
          localizedNames: { en: 'Bulbasaur', 'pt-BR': 'Bulbasaur' },
          types: ['grass'],
          abilities: ['overgrow'],
          selectedMoves: ['tackle'],
          baseStats: {
            hp: 45,
            attack: 49,
            defense: 49,
            specialAttack: 65,
            specialDefense: 65,
            speed: 45,
          },
          heightDecimeters: 7,
          weightHectograms: 69,
          genus: 'Seed Pokémon',
          forms: [{ formId: 'bulbasaur', name: 'bulbasaur', isDefault: true }],
          evolutionChainId: 1,
        },
      ],
    };

    const report = validatePokemonCatalogAgainstManifest(incomplete, sampleManifest);
    expect(report.valid).toBe(false);
    expect(report.missingFromCatalog).toEqual([4]);
    expect(report.issues.length).toBeGreaterThanOrEqual(2);
  });
});
