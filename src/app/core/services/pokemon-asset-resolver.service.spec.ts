import { TestBed } from '@angular/core/testing';
import { PokemonAssetResolverService } from './pokemon-asset-resolver.service';

describe('PokemonAssetResolverService (Offline Fixtures)', () => {
  const mockCatalog = {
    schemaVersion: '1.0.0',
    source: 'pokeapi-v2',
    generatedAt: '2026-12-07T00:00:00Z',
    starters: [1, 4, 7],
    species: [
      {
        dexId: 1,
        pmdId: '0001',
        slug: 'bulbasaur',
        name: 'Bulbasaur',
        localizedNames: { en: 'Bulbasaur', 'pt-BR': 'Bulbasaur' },
        types: ['grass', 'poison'],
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

  const mockSprites = {
    schemaVersion: '1.0.0',
    source: 'PMDCollab/SpriteCollab',
    generatedAt: '2026-12-07T00:00:00Z',
    species: {
      '1': {
        dexId: 1,
        pmdId: '0001',
        slug: 'bulbasaur',
        defaultForm: {
          formKey: 'default',
          isShiny: false,
          shadowSize: 1,
          animDataXmlPath: 'assets/pokemon/sprites/0001/AnimData.xml',
          portraitPath: 'assets/pokemon/portraits/0001/Normal.png',
          credits: [],
          animations: {},
          missingLogicalAnimations: [],
        },
        shinyForm: null,
      },
    },
  };

  it('loads local manifests, resolves starters, and reports missing sprite diagnostics', async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('catalog.json')) {
        return new Response(JSON.stringify(mockCatalog), { status: 200 });
      }
      return new Response(JSON.stringify(mockSprites), { status: 200 });
    }) as typeof fetch;

    try {
      TestBed.configureTestingModule({});
      const resolver = TestBed.inject(PokemonAssetResolverService);
      await resolver.ensureLoaded();

      expect(resolver.loadStatus()).toBe('ready');
      expect(resolver.starterSpecies().map((s) => s.dexId)).toEqual([1]);

      const bulba = resolver.resolvePokemon(1);
      expect(bulba?.species.pmdId).toBe('0001');
      expect(bulba?.activeForm?.formKey).toBe('default');
      expect(bulba?.diagnostic).toBeNull();

      // Missing species returns null
      expect(resolver.resolvePokemon(999)).toBeNull();
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
