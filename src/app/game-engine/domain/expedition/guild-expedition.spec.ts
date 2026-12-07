import {
  completeExpeditionSession,
  createGuildHubStations,
  createInitialGuildState,
  healPartyAtHub,
  startExpeditionSession,
} from './guild-expedition';

describe('Guild Hub & Active Expedition Lifecycle', () => {
  it('provides 5 fixed-seed hub stations and heals party HP cleanly', () => {
    const stations = createGuildHubStations();
    expect(stations.length).toBe(5);
    expect(stations.map((s) => s.kind)).toContain('expedition-portal');

    const healed = healPartyAtHub({
      maxCapacity: 24,
      roster: [
        {
          instanceId: 'p1',
          dexId: 1,
          speciesId: 1,
          name: 'Bulbasaur',
          types: ['grass'],
          level: 5,
          xp: 0,
          xpToNextLevel: 720,
          hp: 4,
          maxHp: 24,
          attack: 10,
          defense: 10,
          specialAttack: 12,
          specialDefense: 12,
          speed: 10,
          shiny: false,
          formId: 'bulbasaur',
          origin: 'starter',
          capturedAtTick: 0,
        },
      ],
      activePartyIds: ['p1'],
      pokedex: {},
      nextInstanceSeq: 2,
    });
    expect(healed.roster[0].hp).toBe(24);
  });

  it('unlocks biomes sequentially, prevents starting locked biomes, and applies rewards idempotently', () => {
    let guild = createInitialGuildState();
    // Cave is locked initially
    expect(startExpeditionSession(guild, 'cave', 100).activeSession).toBeNull();

    // Start & win Forest -> unlocks Cave & awards 80 gold
    guild = startExpeditionSession(guild, 'forest', 2026);
    const activeForest = guild.activeSession!;
    expect(activeForest.status).toBe('active');

    guild = completeExpeditionSession(guild, 'victory');
    expect(guild.gold).toBe(180);
    expect(guild.unlockedBiomes).toEqual(['forest', 'cave']);

    // Simulate reload/replay attempting to re-apply the same rewardId -> gold must NOT duplicate!
    const replayed = completeExpeditionSession(
      { ...guild, activeSession: activeForest },
      'victory',
    );
    expect(replayed.gold).toBe(180);

    // Abandoning Cave grants 0 gold and does not unlock Coast
    guild = startExpeditionSession(guild, 'cave', 3030);
    guild = completeExpeditionSession(guild, 'abandoned');
    expect(guild.gold).toBe(180);
    expect(guild.unlockedBiomes).toEqual(['forest', 'cave']);
  });
});
