import { ExpeditionBiomeKind } from '../expedition/expedition.model';

export type IdleDurationPreset = 'short' | 'medium' | 'long';
export type IdleExpeditionStatus = 'pending' | 'completed' | 'claimed' | 'cancelled';

export interface IdleExpeditionSlot {
  readonly slotId: string;
  readonly rewardTransactionId: string;
  readonly biomeId: ExpeditionBiomeKind;
  readonly seed: number;
  readonly reservedInstanceIds: readonly string[];
  readonly durationPreset: IdleDurationPreset;
  readonly durationSeconds: number;
  readonly startedAtMs: number;
  readonly endsAtMs: number;
  readonly status: IdleExpeditionStatus;
  readonly progressRatio: number;
  readonly clockWarning: string | null;
  readonly xpReward: number;
  readonly goldReward: number;
}

export interface IdleHistoryEntry {
  readonly rewardTransactionId: string;
  readonly biomeId: ExpeditionBiomeKind;
  readonly status: 'claimed' | 'cancelled';
  readonly goldAwarded: number;
  readonly xpAwarded: number;
}

export interface IdleSystemState {
  readonly maxOfflineCapSeconds: number;
  readonly activeSlot: IdleExpeditionSlot | null;
  readonly reservedInstanceIds: readonly string[];
  readonly claimedTransactionIds: readonly string[];
  readonly history: readonly IdleHistoryEntry[];
  readonly nextSeq: number;
}

export interface IdleClaimResult {
  readonly claimed: boolean;
  readonly xpAwarded: number;
  readonly goldAwarded: number;
  readonly rewardTransactionId: string | null;
  readonly updatedState: IdleSystemState;
}
