import { ExpeditionBiomeKind } from '../expedition/expedition.model';
import {
  IdleClaimResult,
  IdleDurationPreset,
  IdleExpeditionSlot,
  IdleSystemState,
} from './idle-expedition.model';

export const IDLE_DURATION_SECONDS: Readonly<Record<IdleDurationPreset, number>> = {
  short: 1800, // 30 minutes
  medium: 7200, // 2 hours
  long: 28800, // 8 hours
};

export const DEFAULT_OFFLINE_CAP_SECONDS = 28800; // 8 hours

export function createInitialIdleState(): IdleSystemState {
  return {
    maxOfflineCapSeconds: DEFAULT_OFFLINE_CAP_SECONDS,
    activeSlot: null,
    reservedInstanceIds: [],
    claimedTransactionIds: [],
    history: [],
    nextSeq: 1,
  };
}

export function startIdleExpedition(
  state: IdleSystemState,
  biomeId: ExpeditionBiomeKind,
  instanceIds: readonly string[],
  durationPreset: IdleDurationPreset,
  nowMs: number,
  seed: number,
  activeExpeditionBusyIds: readonly string[] = [],
): IdleSystemState {
  if (state.activeSlot || instanceIds.length === 0) {
    return state;
  }

  // Prevent using Pokémon already committed to active expedition
  const hasConflict = instanceIds.some((id) => activeExpeditionBusyIds.includes(id));
  if (hasConflict) {
    return state;
  }

  const durationSeconds = IDLE_DURATION_SECONDS[durationPreset];
  const seq = state.nextSeq;
  const txId = `idle-tx-${biomeId}-${seed}-${seq}`;
  const biomeMult = biomeId === 'coast' ? 1.8 : biomeId === 'cave' ? 1.4 : 1;
  const durMult = durationPreset === 'long' ? 4 : durationPreset === 'medium' ? 2 : 1;

  const slot: IdleExpeditionSlot = {
    slotId: 'idle-slot-1',
    rewardTransactionId: txId,
    biomeId,
    seed,
    reservedInstanceIds: [...instanceIds],
    durationPreset,
    durationSeconds,
    startedAtMs: nowMs,
    endsAtMs: nowMs + durationSeconds * 1000,
    status: 'pending',
    progressRatio: 0,
    clockWarning: null,
    xpReward: Math.round(120 * biomeMult * durMult),
    goldReward: Math.round(45 * biomeMult * durMult),
  };

  return {
    ...state,
    activeSlot: slot,
    reservedInstanceIds: [...instanceIds],
    nextSeq: seq + 1,
  };
}

export function evaluateIdleProgress(state: IdleSystemState, nowMs: number): IdleSystemState {
  const slot = state.activeSlot;
  if (!slot || slot.status === 'claimed' || slot.status === 'cancelled') {
    return state;
  }

  const rawElapsedSec = (nowMs - slot.startedAtMs) / 1000;
  let clockWarning: string | null = null;
  let clampedElapsedSec = rawElapsedSec;

  if (rawElapsedSec < 0) {
    clampedElapsedSec = 0;
    clockWarning = 'Regressive clock detected; elapsed progress clamped safely to 0s.';
  } else if (rawElapsedSec > state.maxOfflineCapSeconds) {
    clampedElapsedSec = state.maxOfflineCapSeconds;
  }

  const progressRatio = Number(
    Math.min(1, Math.max(0, clampedElapsedSec / Math.max(1, slot.durationSeconds))).toFixed(3),
  );
  const completed = progressRatio >= 1;

  return {
    ...state,
    activeSlot: {
      ...slot,
      status: completed ? 'completed' : 'pending',
      progressRatio,
      clockWarning,
    },
  };
}

export function claimIdleExpedition(state: IdleSystemState, nowMs: number): IdleClaimResult {
  const evaluated = evaluateIdleProgress(state, nowMs);
  const slot = evaluated.activeSlot;
  if (!slot || slot.status !== 'completed') {
    return {
      claimed: false,
      xpAwarded: 0,
      goldAwarded: 0,
      rewardTransactionId: null,
      updatedState: evaluated,
    };
  }

  if (evaluated.claimedTransactionIds.includes(slot.rewardTransactionId)) {
    return {
      claimed: false,
      xpAwarded: 0,
      goldAwarded: 0,
      rewardTransactionId: slot.rewardTransactionId,
      updatedState: {
        ...evaluated,
        activeSlot: null,
        reservedInstanceIds: [],
      },
    };
  }

  return {
    claimed: true,
    xpAwarded: slot.xpReward,
    goldAwarded: slot.goldReward,
    rewardTransactionId: slot.rewardTransactionId,
    updatedState: {
      ...evaluated,
      activeSlot: null,
      reservedInstanceIds: [],
      claimedTransactionIds: [...evaluated.claimedTransactionIds, slot.rewardTransactionId],
      history: [
        {
          rewardTransactionId: slot.rewardTransactionId,
          biomeId: slot.biomeId,
          status: 'claimed',
          goldAwarded: slot.goldReward,
          xpAwarded: slot.xpReward,
        },
        ...evaluated.history,
      ],
    },
  };
}

export function cancelIdleExpedition(state: IdleSystemState): IdleSystemState {
  const slot = state.activeSlot;
  if (!slot) {
    return state;
  }

  return {
    ...state,
    activeSlot: null,
    reservedInstanceIds: [],
    history: [
      {
        rewardTransactionId: slot.rewardTransactionId,
        biomeId: slot.biomeId,
        status: 'cancelled',
        goldAwarded: 0,
        xpAwarded: 0,
      },
      ...state.history,
    ],
  };
}
