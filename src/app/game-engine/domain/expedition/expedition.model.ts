import { Vec3 } from '../models/math.model';

export type ExpeditionBiomeKind = 'forest' | 'cave' | 'coast';
export type ExpeditionStatus = 'idle' | 'active' | 'victory' | 'defeat' | 'abandoned';
export type GuildStationKind =
  'guild-hall' | 'healing-center' | 'expedition-portal' | 'chest' | 'training-area';

export interface GuildHubStation {
  readonly id: string;
  readonly kind: GuildStationKind;
  readonly label: string;
  readonly position: Vec3;
}

export interface ExpeditionReward {
  readonly rewardId: string;
  readonly xp: number;
  readonly gold: number;
  readonly unlockedBiome: ExpeditionBiomeKind | null;
}

export interface ExpeditionSession {
  readonly sessionId: string;
  readonly biomeId: ExpeditionBiomeKind;
  readonly seed: number;
  readonly status: ExpeditionStatus;
  readonly objectiveComplete: boolean;
  readonly reward: ExpeditionReward;
}

export interface ExpeditionHistoryEntry {
  readonly sessionId: string;
  readonly biomeId: ExpeditionBiomeKind;
  readonly seed: number;
  readonly outcome: 'victory' | 'defeat' | 'abandoned';
  readonly goldEarned: number;
}

export interface GuildBaseState {
  readonly gold: number;
  readonly unlockedBiomes: readonly ExpeditionBiomeKind[];
  readonly appliedRewardIds: readonly string[];
  readonly activeSession: ExpeditionSession | null;
  readonly history: readonly ExpeditionHistoryEntry[];
  readonly nextSessionSeq: number;
}
