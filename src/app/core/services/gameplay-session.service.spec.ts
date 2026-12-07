import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { PokemonSpeciesRecord, createSeedValue } from '../../game-engine/domain';
import { GameplaySessionService } from './gameplay-session.service';

function makeSpecies(dexId: number, name: string, type: string): PokemonSpeciesRecord {
  return {
    dexId,
    pmdId: String(dexId).padStart(4, '0'),
    slug: name.toLowerCase(),
    name,
    localizedNames: { 'pt-BR': name, en: name },
    types: [type],
    abilities: ['blaze'],
    selectedMoves: ['ember', 'tackle'],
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
    genus: 'Pokemon',
    forms: [{ formId: '0000', name: 'Normal', isDefault: true }],
    evolutionChainId: 1,
  };
}

describe('GameplaySessionService (ADV-01 Full Loop)', () => {
  it('runs Menu -> Starter -> Guild -> Expedition -> Combat/Capture -> Return -> Reload cleanly', async () => {
    const service = TestBed.inject(GameplaySessionService);
    const charmander = makeSpecies(4, 'Charmander', 'fire');
    const caterpie = makeSpecies(10, 'Caterpie', 'bug');

    await service.startNewGameWithStarter(charmander, 2026, 'forest', 'hash-2026');
    expect(service.state().initialized).toBe(true);
    expect(service.activeLeader()?.dexId).toBe(4);
    expect(service.state().pokeballs).toBe(10);

    service.beginExpedition('forest', 2026);
    expect(service.state().guild.activeSession?.biomeId).toBe('forest');

    const defeatRes = service.recordWildDefeat(35, 15, [charmander, caterpie], []);
    expect(defeatRes.newLevel).toBeGreaterThanOrEqual(5);
    expect(service.state().guild.gold).toBeGreaterThan(100);

    const cap = service.recordWildCapture(caterpie, 3, 1, 25, createSeedValue(2026), 1);
    expect(service.state().pokeballs).toBe(9);
    expect(typeof cap.probability).toBe('number');

    service.completeExpedition('victory');
    expect(service.state().guild.activeSession).toBeNull();
    expect(service.state().guild.unlockedBiomes).toContain('cave');

    await service.persistCurrentState();
    const loaded = await service.loadFromSaveSlot('slot-1');
    expect(loaded).toBe(true);
    expect(service.state().collection.roster.length).toBeGreaterThanOrEqual(1);
  });
});
