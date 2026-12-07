import { vec3 } from '../models/math.model';
import { CollectionState } from '../progression/progression.model';
import {
  ExpeditionBiomeKind,
  ExpeditionSession,
  GuildBaseState,
  GuildHubStation,
} from './expedition.model';

export const GUILD_HUB_SEED = 1001;

export function createGuildHubStations(): readonly GuildHubStation[] {
  return [
    { id: 'station-hall', kind: 'guild-hall', label: 'Guild Hall', position: vec3(0, 0, -4) },
    {
      id: 'station-heal',
      kind: 'healing-center',
      label: 'Healing Center',
      position: vec3(-6, 0, 0),
    },
    {
      id: 'station-portal',
      kind: 'expedition-portal',
      label: 'Expedition Portal',
      position: vec3(6, 0, 0),
    },
    { id: 'station-chest', kind: 'chest', label: 'Guild Chest', position: vec3(-4, 0, 5) },
    { id: 'station-train', kind: 'training-area', label: 'Training Yard', position: vec3(4, 0, 5) },
  ];
}

export function createInitialGuildState(): GuildBaseState {
  return {
    gold: 100,
    unlockedBiomes: ['forest'],
    appliedRewardIds: [],
    activeSession: null,
    history: [],
    nextSessionSeq: 1,
  };
}

export function healPartyAtHub(collection: CollectionState): CollectionState {
  return {
    ...collection,
    roster: collection.roster.map((m) => ({
      ...m,
      hp: m.maxHp,
    })),
  };
}

function nextUnlockedBiomeFor(biome: ExpeditionBiomeKind): ExpeditionBiomeKind | null {
  if (biome === 'forest') return 'cave';
  if (biome === 'cave') return 'coast';
  return null;
}

export function startExpeditionSession(
  guild: GuildBaseState,
  biomeId: ExpeditionBiomeKind,
  seed: number,
): GuildBaseState {
  if (!guild.unlockedBiomes.includes(biomeId)) {
    return guild;
  }
  const seq = guild.nextSessionSeq;
  const sessionId = `exp-${biomeId}-${seed}-${seq}`;
  const session: ExpeditionSession = {
    sessionId,
    biomeId,
    seed,
    status: 'active',
    objectiveComplete: false,
    reward: {
      rewardId: `rew-${sessionId}`,
      xp: biomeId === 'coast' ? 600 : biomeId === 'cave' ? 400 : 250,
      gold: biomeId === 'coast' ? 180 : biomeId === 'cave' ? 120 : 80,
      unlockedBiome: nextUnlockedBiomeFor(biomeId),
    },
  };

  return {
    ...guild,
    activeSession: session,
    nextSessionSeq: seq + 1,
  };
}

export function completeExpeditionSession(
  guild: GuildBaseState,
  outcome: 'victory' | 'defeat' | 'abandoned',
): GuildBaseState {
  const session = guild.activeSession;
  if (!session || session.status !== 'active') {
    return guild;
  }

  const rewardId = session.reward.rewardId;
  const alreadyApplied = guild.appliedRewardIds.includes(rewardId);

  let goldEarned = 0;
  let unlockedBiomes = guild.unlockedBiomes;
  let appliedRewardIds = guild.appliedRewardIds;

  if (outcome === 'victory' && !alreadyApplied) {
    goldEarned = session.reward.gold;
    appliedRewardIds = [...guild.appliedRewardIds, rewardId];
    if (
      session.reward.unlockedBiome &&
      !guild.unlockedBiomes.includes(session.reward.unlockedBiome)
    ) {
      unlockedBiomes = [...guild.unlockedBiomes, session.reward.unlockedBiome];
    }
  }

  return {
    ...guild,
    gold: guild.gold + goldEarned,
    unlockedBiomes,
    appliedRewardIds,
    activeSession: null,
    history: [
      {
        sessionId: session.sessionId,
        biomeId: session.biomeId,
        seed: session.seed,
        outcome,
        goldEarned,
      },
      ...guild.history,
    ],
  };
}
