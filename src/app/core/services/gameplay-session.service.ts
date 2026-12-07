import { Injectable, computed, inject, signal } from '@angular/core';
import {
  CaptureBallKind,
  CollectionState,
  ExpeditionBiomeKind,
  GuildBaseState,
  IdleSystemState,
  PokemonEvolutionChainRecord,
  PokemonSpeciesRecord,
  SeedValue,
  attemptCapture,
  awardXpAndCheckEvolution,
  completeExpeditionSession,
  consumeInventoryItem,
  createInitialGuildState,
  createInitialIdleState,
  createPokemonInstance,
  createStarterInventory,
  startExpeditionSession,
} from '../../game-engine/domain';
import { GameplaySessionState } from '../models/gameplay-session.model';
import { SaveGameService } from './save-game.service';

function createEmptyCollection(): CollectionState {
  return {
    maxCapacity: 24,
    roster: [],
    activePartyIds: [],
    pokedex: {},
    nextInstanceSeq: 1,
  };
}

@Injectable({ providedIn: 'root' })
export class GameplaySessionService {
  private readonly saveGame = inject(SaveGameService);

  readonly state = signal<GameplaySessionState>({
    initialized: false,
    slotId: 'slot-1',
    revisionToken: 0,
    starterDexId: 4,
    partyHpPercent: 100,
    pokeballs: 10,
    activeBiome: 'forest',
    activeSeed: 2026,
    activeWorldHash: 'pending',
    guild: createInitialGuildState(),
    idle: createInitialIdleState(),
    collection: createEmptyCollection(),
    inventory: createStarterInventory(),
    journalEntries: [],
  });

  readonly activeLeader = computed(() => {
    const st = this.state();
    const leaderId = st.collection.activePartyIds[0];
    return (
      st.collection.roster.find((r) => r.instanceId === leaderId) ?? st.collection.roster[0] ?? null
    );
  });

  async startNewGameWithStarter(
    species: PokemonSpeciesRecord,
    seed: number,
    biomeId: string,
    worldHash: string,
  ): Promise<void> {
    const starter = createPokemonInstance(species, 5, 'starter', 1);
    const collection: CollectionState = {
      maxCapacity: 24,
      roster: [starter],
      activePartyIds: [starter.instanceId],
      pokedex: {
        [species.dexId]: {
          dexId: species.dexId,
          seen: true,
          recruitedCount: 1,
        },
      },
      nextInstanceSeq: 2,
    };

    const next: GameplaySessionState = {
      initialized: true,
      slotId: 'slot-1',
      revisionToken: this.state().revisionToken + 1,
      starterDexId: species.dexId,
      partyHpPercent: 100,
      pokeballs: 10,
      activeBiome: biomeId,
      activeSeed: seed,
      activeWorldHash: worldHash,
      guild: createInitialGuildState(),
      idle: createInitialIdleState(),
      collection,
      journalEntries: [
        {
          tick: 1,
          event: `New expedition started with ${species.name}`,
          timestampIso: new Date().toISOString(),
        },
      ],
    };

    this.state.set(next);
    await this.persistCurrentState();
  }

  async loadFromSaveSlot(slotId: string): Promise<boolean> {
    const payload = await this.saveGame.loadSlot(slotId);
    if (!payload) {
      return false;
    }
    const leader =
      payload.collection.roster.find(
        (r) => r.instanceId === payload.collection.activePartyIds[0],
      ) ?? payload.collection.roster[0];

    this.state.update((prev) => ({
      ...prev,
      initialized: true,
      slotId: payload.slotId,
      revisionToken: payload.revisionToken,
      starterDexId: leader?.dexId ?? prev.starterDexId,
      activeBiome: payload.world.biomeId,
      activeSeed: payload.world.seed,
      activeWorldHash: payload.world.worldHash,
      collection: payload.collection,
      journalEntries: payload.journalEntries,
    }));
    return true;
  }

  recordWildDefeat(
    xpGain: number,
    goldGain: number,
    speciesList: readonly PokemonSpeciesRecord[] = [],
    evolutions: readonly PokemonEvolutionChainRecord[] = [],
  ): { evolvedToDexId: number | null; newLevel: number } {
    const st = this.state();
    const leader = this.activeLeader();
    let updatedCollection = st.collection;
    let evolvedToDexId: number | null = null;
    let newLevel = leader?.level ?? 5;

    if (leader && speciesList.length > 0) {
      const res = awardXpAndCheckEvolution(leader, xpGain, speciesList, evolutions);
      evolvedToDexId = res.evolvedToDexId;
      newLevel = res.updatedInstance.level;
      const nextDex = { ...st.collection.pokedex };
      if (res.evolvedToDexId) {
        const prev = nextDex[res.evolvedToDexId];
        nextDex[res.evolvedToDexId] = {
          dexId: res.evolvedToDexId,
          seen: true,
          recruitedCount: (prev?.recruitedCount ?? 0) + 1,
        };
      }
      updatedCollection = {
        ...st.collection,
        roster: st.collection.roster.map((r) =>
          r.instanceId === leader.instanceId ? res.updatedInstance : r,
        ),
        pokedex: nextDex,
      };
    }

    this.state.update((prev) => ({
      ...prev,
      guild: { ...prev.guild, gold: prev.guild.gold + goldGain },
      collection: updatedCollection,
      journalEntries: [
        ...prev.journalEntries.slice(-24),
        {
          tick: prev.journalEntries.length + 1,
          event: `Defeated wild Pokémon (+${xpGain} XP, +${goldGain}g)`,
          timestampIso: new Date().toISOString(),
        },
      ],
    }));
    void this.persistCurrentState();
    return { evolvedToDexId, newLevel };
  }

  recordWildCapture(
    targetSpecies: PokemonSpeciesRecord,
    targetLevel: number,
    currentHp: number,
    maxHp: number,
    seed: SeedValue,
    seq: number,
    ballKind: CaptureBallKind = 'pokeball',
    rarityFactor = 1.0,
    statusBonus = 0,
  ): { success: boolean; reason: string; probability: number; sentToStorage: boolean } {
    const st = this.state();
    if (st.pokeballs <= 0) {
      return {
        success: false,
        reason: 'No Poké Balls remaining',
        probability: 0,
        sentToStorage: false,
      };
    }
    const res = attemptCapture(
      targetSpecies,
      targetLevel,
      currentHp,
      maxHp,
      rarityFactor,
      st.collection,
      seed,
      seq,
      ballKind,
      statusBonus,
    );
    const inv = st.inventory ?? createStarterInventory();
    const consumedBall = consumeInventoryItem(inv, ballKind, 1);
    const nextInv = consumedBall.success ? consumedBall.inventory : inv;
    this.state.update((prev) => ({
      ...prev,
      pokeballs: prev.pokeballs - 1,
      inventory: nextInv,
      collection: res.updatedCollection,
      guild: {
        ...prev.guild,
        gold: prev.guild.gold + (res.success ? 20 : 0),
      },
      journalEntries: [
        ...prev.journalEntries.slice(-24),
        {
          tick: prev.journalEntries.length + 1,
          event: res.success
            ? `Captured ${targetSpecies.name} Lv.${targetLevel}${res.sentToStorage ? ' (Storage)' : ''}`
            : `Capture missed ${targetSpecies.name}`,
          timestampIso: new Date().toISOString(),
        },
      ],
    }));
    void this.persistCurrentState();
    return {
      success: res.success,
      reason: res.reason,
      probability: res.probability,
      sentToStorage: res.sentToStorage,
    };
  }

  beginExpedition(biome: ExpeditionBiomeKind, seed: number): void {
    this.state.update((prev) => ({
      ...prev,
      activeBiome: biome,
      activeSeed: seed,
      guild: startExpeditionSession(prev.guild, biome, seed),
    }));
    void this.persistCurrentState();
  }

  completeExpedition(outcome: 'victory' | 'defeat' | 'abandoned'): void {
    this.state.update((prev) => ({
      ...prev,
      guild: completeExpeditionSession(prev.guild, outcome),
      pokeballs: outcome === 'victory' ? prev.pokeballs + 3 : prev.pokeballs,
    }));
    void this.persistCurrentState();
  }

  healParty(): void {
    this.state.update((prev) => ({ ...prev, partyHpPercent: 100 }));
  }

  updateCollection(updater: (col: CollectionState) => CollectionState): void {
    this.state.update((prev) => ({
      ...prev,
      collection: updater(prev.collection),
    }));
    void this.persistCurrentState();
  }

  updateGuildAndIdle(guild: GuildBaseState, idle: IdleSystemState): void {
    this.state.update((prev) => ({ ...prev, guild, idle }));
  }

  async persistCurrentState(): Promise<void> {
    const st = this.state();
    if (!st.initialized) {
      return;
    }
    const nextRev = st.revisionToken + 1;
    try {
      const saved = await this.saveGame.saveSnapshot({
        slotId: st.slotId,
        label: `Expedition ${st.activeBiome}`,
        savedAtIso: new Date().toISOString(),
        revisionToken: nextRev,
        playtimeSeconds: 0,
        world: {
          seed: st.activeSeed,
          biomeId: st.activeBiome,
          generationVersion: '2.0.0',
          worldHash: st.activeWorldHash,
          dynamicChanges: [],
        },
        collection: st.collection,
        journalEntries: st.journalEntries,
      });
      this.state.update((prev) => ({ ...prev, revisionToken: saved.revisionToken }));
    } catch {
      // Save errors are surfaced via SaveGameService.lastError
    }
  }
}
