import { createSeedValue } from '../models/identifiers.model';
import { PokemonEvolutionChainRecord, PokemonSpeciesRecord } from '../models/pokemon-catalog.model';
import { CollectionState, PokemonInstance } from './progression.model';
import {
  applyTeamPreset,
  attemptCapture,
  awardXpAndCheckEvolution,
  createPokemonInstance,
  evolveWithStone,
  learnOrReplaceMove,
  markPokedexSeen,
  saveTeamPreset,
  togglePartyMembership,
} from './progression-rules';

const SPECIES_FIXTURES: readonly PokemonSpeciesRecord[] = [
  {
    dexId: 1,
    speciesId: 1,
    pokemonId: 1,
    defaultFormId: 'bulbasaur',
    pmdId: '0001',
    slug: 'bulbasaur',
    name: 'Bulbasaur',
    localizedNames: { en: 'Bulbasaur', 'pt-BR': 'Bulbasaur' },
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
    dexId: 2,
    speciesId: 2,
    pokemonId: 2,
    defaultFormId: 'ivysaur',
    pmdId: '0002',
    slug: 'ivysaur',
    name: 'Ivysaur',
    localizedNames: { en: 'Ivysaur', 'pt-BR': 'Ivysaur' },
    types: ['grass', 'poison'],
    abilities: ['overgrow'],
    selectedMoves: ['vine-whip'],
    baseStats: {
      hp: 60,
      attack: 62,
      defense: 63,
      specialAttack: 80,
      specialDefense: 80,
      speed: 60,
    },
    heightDecimeters: 10,
    weightHectograms: 130,
    genus: 'Seed Pokémon',
    forms: [{ formId: 'ivysaur', name: 'ivysaur', isDefault: true }],
    evolutionChainId: 1,
  },
  {
    dexId: 25,
    speciesId: 25,
    pokemonId: 25,
    defaultFormId: 'pikachu',
    pmdId: '0025',
    slug: 'pikachu',
    name: 'Pikachu',
    localizedNames: { en: 'Pikachu', 'pt-BR': 'Pikachu' },
    types: ['electric'],
    abilities: ['static'],
    selectedMoves: ['tackle'],
    baseStats: {
      hp: 35,
      attack: 55,
      defense: 40,
      specialAttack: 50,
      specialDefense: 50,
      speed: 90,
    },
    heightDecimeters: 4,
    weightHectograms: 60,
    genus: 'Mouse Pokémon',
    forms: [{ formId: 'pikachu', name: 'pikachu', isDefault: true }],
    evolutionChainId: 10,
  },
];

const EVO_FIXTURES: readonly PokemonEvolutionChainRecord[] = [
  { chainId: 1, links: [{ fromDexId: 1, toDexId: 2, minLevel: 16, trigger: 'level-up' }] },
  { chainId: 10, links: [{ fromDexId: 25, toDexId: 26, minLevel: null, trigger: 'use-item' }] },
];

describe('Progression, XP, Capture & Evolution Rules', () => {
  it('awards multi-level XP and evolves only level-up chains while rejecting item evolutions', () => {
    const bulba = createPokemonInstance(SPECIES_FIXTURES[0], 14, 'starter', 1);
    const evoRes = awardXpAndCheckEvolution(bulba, 12000, SPECIES_FIXTURES, EVO_FIXTURES);
    expect(evoRes.levelsGained).toBeGreaterThanOrEqual(2);
    expect(evoRes.updatedInstance.level).toBeGreaterThanOrEqual(16);
    expect(evoRes.evolvedToDexId).toBe(2);
    expect(evoRes.updatedInstance.name).toBe('Ivysaur');

    const pika = createPokemonInstance(SPECIES_FIXTURES[2], 18, 'capture', 2);
    const pikaRes = awardXpAndCheckEvolution(pika, 10000, SPECIES_FIXTURES, EVO_FIXTURES);
    expect(pikaRes.evolvedToDexId).toBeNull();
    expect(pikaRes.unsupportedEvolutionReason).toContain('use-item');
  });

  it('handles auditable RNG capture, duplicates with unique IDs, and transactional party/capacity guards', () => {
    const starter = createPokemonInstance(SPECIES_FIXTURES[0], 5, 'starter', 1);
    let col: CollectionState = {
      maxCapacity: 4,
      roster: [starter],
      activePartyIds: [starter.instanceId],
      pokedex: { 1: { dexId: 1, seen: true, recruitedCount: 1 } },
      nextInstanceSeq: 2,
    };

    // High HP + low rarity can fail deterministically
    const seed = createSeedValue(7);
    let capturedCount = 0;
    for (let t = 1; t <= 10; t++) {
      const attempt = attemptCapture(SPECIES_FIXTURES[2], 4, 2, 40, 1.0, col, seed, t);
      col = attempt.updatedCollection;
      if (attempt.success) capturedCount++;
    }
    expect(capturedCount).toBe(3); // Stopped cleanly at maxCapacity=4
    expect(col.roster.length).toBe(4);
    expect(col.activePartyIds.length).toBe(3); // Party capped at 3
    expect(new Set(col.roster.map((r) => r.instanceId)).size).toBe(4); // Unique IDs even for duplicates

    // Cannot remove last remaining party member
    const singleParty: CollectionState = {
      ...col,
      activePartyIds: [starter.instanceId],
    };
    expect(togglePartyMembership(singleParty, starter.instanceId).activePartyIds).toEqual([
      starter.instanceId,
    ]);
  });

  it('supports ball selection, status bonus, rarity factor, and storage overflow (ADV-07)', () => {
    const seed = createSeedValue(99);
    const s1 = createPokemonInstance(SPECIES_FIXTURES[0], 5, 'starter', 1);
    const s2 = createPokemonInstance(SPECIES_FIXTURES[1], 5, 'capture', 2);
    const s3 = createPokemonInstance(SPECIES_FIXTURES[2], 5, 'capture', 3);

    const fullPartyCol: CollectionState = {
      maxCapacity: 20,
      roster: [s1, s2, s3],
      activePartyIds: [s1.instanceId, s2.instanceId, s3.instanceId],
      pokedex: {},
      nextInstanceSeq: 4,
    };

    const pokeAttempt = attemptCapture(
      SPECIES_FIXTURES[2],
      5,
      30,
      40,
      0.65,
      fullPartyCol,
      seed,
      1,
      'pokeball',
      0,
    );
    const ultraStatusAttempt = attemptCapture(
      SPECIES_FIXTURES[2],
      5,
      30,
      40,
      0.65,
      fullPartyCol,
      seed,
      1,
      'ultraball',
      0.25,
    );
    expect(ultraStatusAttempt.probability).toBeGreaterThan(pokeAttempt.probability);

    const masterAttempt = attemptCapture(
      SPECIES_FIXTURES[2],
      5,
      40,
      40,
      0.65,
      fullPartyCol,
      seed,
      2,
      'masterball',
      0,
    );
    expect(masterAttempt.success).toBe(true);
    expect(masterAttempt.probability).toBe(1);
    expect(masterAttempt.ballUsed).toBe('masterball');
    expect(masterAttempt.sentToStorage).toBe(true);
    expect(masterAttempt.updatedCollection.roster.length).toBe(4);
    expect(masterAttempt.updatedCollection.activePartyIds.length).toBe(3);
  });

  it('supports move learning/replacement and stone evolution preserving individual identity (ADV-08)', () => {
    const raichuSpecies: PokemonSpeciesRecord = {
      ...SPECIES_FIXTURES[2],
      dexId: 26,
      speciesId: 26,
      pokemonId: 26,
      defaultFormId: 'raichu',
      pmdId: '0026',
      slug: 'raichu',
      name: 'Raichu',
      localizedNames: { en: 'Raichu', 'pt-BR': 'Raichu' },
      baseStats: {
        hp: 60,
        attack: 90,
        defense: 55,
        specialAttack: 90,
        specialDefense: 80,
        speed: 110,
      },
      evolutionChainId: 10,
    };
    const pikachuSpecies: PokemonSpeciesRecord = {
      ...SPECIES_FIXTURES[2],
      evolutionChainId: 10,
      selectedMoves: ['tackle', 'thunder-shock', 'quick-attack', 'thunder-wave'],
    };
    const chains: readonly PokemonEvolutionChainRecord[] = [
      {
        chainId: 10,
        links: [
          {
            fromDexId: 25,
            toDexId: 26,
            trigger: 'use-item',
            minLevel: null,
            item: 'thunder-stone',
          },
        ],
      },
    ];

    let pika: PokemonInstance = {
      ...createPokemonInstance(pikachuSpecies, 12, 'capture', 7, true, 42),
      nickname: 'Sparky',
      friendship: 85,
    };

    // Full moveset (4 moves) -> reject without replaceIndex, succeed with replaceIndex
    const fullReject = learnOrReplaceMove(pika, 'thunderbolt');
    expect(fullReject.learned).toBe(false);
    const replaced = learnOrReplaceMove(pika, 'thunderbolt', 0);
    expect(replaced.learned).toBe(true);
    expect(replaced.replacedMoveId).toBe('tackle');
    pika = replaced.updatedInstance;

    const evoRes = evolveWithStone(pika, 'thunder-stone', [pikachuSpecies, raichuSpecies], chains);
    expect(evoRes.evolvedFromDexId).toBe(25);
    expect(evoRes.evolvedToDexId).toBe(26);
    expect(evoRes.updatedInstance.instanceId).toBe(pika.instanceId);
    expect(evoRes.updatedInstance.shiny).toBe(true);
    expect(evoRes.updatedInstance.origin).toBe('capture');
    expect(evoRes.updatedInstance.nickname).toBe('Sparky');
    expect(evoRes.updatedInstance.friendship).toBe(85);
    expect(evoRes.updatedInstance.moveIds).toContain('thunderbolt');
    expect(evoRes.updatedInstance.attack).toBeGreaterThan(pika.attack);
  });

  it('tracks seenForms/shiny in Pokédex, manages team presets, and blocks busy assignments (ADV-09)', () => {
    const s1 = createPokemonInstance(SPECIES_FIXTURES[0], 5, 'starter', 1);
    const s2 = createPokemonInstance(SPECIES_FIXTURES[1], 5, 'capture', 2);
    const s3 = createPokemonInstance(SPECIES_FIXTURES[2], 5, 'capture', 3, true);

    let col: CollectionState = {
      maxCapacity: 20,
      roster: [s1, s2, s3],
      activePartyIds: [s1.instanceId],
      pokedex: {},
      nextInstanceSeq: 4,
    };

    col = markPokedexSeen(col, 25, 'pikachu-cap', true);
    expect(col.pokedex[25]?.seenForms).toContain('pikachu-cap');
    expect(col.pokedex[25]?.shinyUnlocked).toBe(true);

    // Block adding busy member via togglePartyMembership
    const busySet = new Set([s3.instanceId]);
    const blockedToggle = togglePartyMembership(col, s3.instanceId, busySet);
    expect(blockedToggle.activePartyIds).toEqual([s1.instanceId]);

    // Save preset [s1, s3] and verify applyTeamPreset blocks while s3 is busy, then succeeds when free
    col = saveTeamPreset(col, 'alpha', 'Equipe Alpha', [s1.instanceId, s3.instanceId]);
    const blockedPreset = applyTeamPreset(col, 'alpha', busySet);
    expect(blockedPreset.applied).toBe(false);

    const appliedPreset = applyTeamPreset(col, 'alpha', new Set());
    expect(appliedPreset.applied).toBe(true);
    expect(appliedPreset.updatedCollection.activePartyIds).toEqual([s1.instanceId, s3.instanceId]);
  });
});
