import { describe, expect, it } from 'vitest';
import { PokemonSpeciesRecord } from '../../domain';
import { resolveSpeciesMoveset } from './moveset-resolver';

function makeStarter(
  dexId: number,
  name: string,
  type: string,
  selectedMoves: string[],
): PokemonSpeciesRecord {
  return {
    dexId,
    pmdId: String(dexId).padStart(4, '0'),
    slug: name.toLowerCase(),
    name,
    localizedNames: { 'pt-BR': name, en: name },
    types: [type],
    abilities: ['blaze'],
    selectedMoves,
    baseStats: {
      hp: 45,
      attack: 50,
      defense: 45,
      specialAttack: 60,
      specialDefense: 50,
      speed: 60,
    },
    heightDecimeters: 6,
    weightHectograms: 85,
    genus: 'Starter',
    forms: [{ formId: '0000', name: 'Normal', isDefault: true }],
    evolutionChainId: 1,
  };
}

describe('Moveset Resolver & Save Migration (BUG-002)', () => {
  it('equips valid offensive moves for starters and safely migrates empty movesets', () => {
    const bulbasaur = makeStarter(1, 'Bulbasaur', 'grass', ['vine-whip', 'tackle']);
    const charmander = makeStarter(4, 'Charmander', 'fire', ['ember', 'scratch']);
    const squirtle = makeStarter(7, 'Squirtle', 'water', ['water-gun', 'tackle']);

    expect(resolveSpeciesMoveset(bulbasaur).map((m) => m.id)).toContain('vine-whip');
    expect(resolveSpeciesMoveset(charmander).map((m) => m.id)).toContain('ember');
    expect(resolveSpeciesMoveset(squirtle).map((m) => m.id)).toContain('water-gun');

    // Empty moveset migration fallback
    const legacy = makeStarter(4, 'Charmander', 'fire', []);
    const migrated = resolveSpeciesMoveset(legacy, [], []);
    expect(migrated.length).toBeGreaterThanOrEqual(2);
    expect(migrated[0].power).toBeGreaterThan(0);
  });
});
