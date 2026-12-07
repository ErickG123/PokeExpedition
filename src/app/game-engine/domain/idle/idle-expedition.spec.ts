import {
  IDLE_DURATION_SECONDS,
  cancelIdleExpedition,
  claimIdleExpedition,
  createInitialIdleState,
  evaluateIdleProgress,
  startIdleExpedition,
} from './idle-expedition';

describe('Idle Expeditions & Offline Progress', () => {
  it('handles injectable clock, regressive clock safety, 8h cap, and idempotent reward claim', () => {
    const t0 = 1_700_000_000_000;
    let state = createInitialIdleState();

    // Conflict if Pokémon is already in active expedition
    const blocked = startIdleExpedition(state, 'forest', ['pkmn-1'], 'short', t0, 2026, ['pkmn-1']);
    expect(blocked.activeSlot).toBeNull();

    // Start valid short (30m) idle expedition
    state = startIdleExpedition(state, 'forest', ['pkmn-2'], 'short', t0, 2026);
    expect(state.reservedInstanceIds).toEqual(['pkmn-2']);

    // Regressive clock (-500s) -> clamped safely to 0 with warning
    const regressive = evaluateIdleProgress(state, t0 - 500_000);
    expect(regressive.activeSlot?.progressRatio).toBe(0);
    expect(regressive.activeSlot?.clockWarning).toContain('Regressive');

    // Multi-day offline elapsed (e.g., 72h) -> capped & completed
    const after3Days = t0 + 72 * 3600 * 1000;
    const claim1 = claimIdleExpedition(state, after3Days);
    expect(claim1.claimed).toBe(true);
    expect(claim1.goldAwarded).toBeGreaterThan(0);
    expect(claim1.updatedState.reservedInstanceIds).toEqual([]);

    // Re-attempting claim with same transaction ID never duplicates reward
    const replayState = {
      ...claim1.updatedState,
      activeSlot: { ...state.activeSlot!, status: 'completed' as const },
    };
    const claim2 = claimIdleExpedition(replayState, after3Days);
    expect(claim2.claimed).toBe(false);
    expect(claim2.goldAwarded).toBe(0);
  });

  it('allows cancelling pending idle expedition and releases reserved team', () => {
    const t0 = 1_700_000_000_000;
    let state = createInitialIdleState();
    state = startIdleExpedition(state, 'cave', ['pkmn-3'], 'long', t0, 99);
    expect(state.activeSlot?.durationSeconds).toBe(IDLE_DURATION_SECONDS.long);

    state = cancelIdleExpedition(state);
    expect(state.activeSlot).toBeNull();
    expect(state.reservedInstanceIds).toEqual([]);
    expect(state.history[0].status).toBe('cancelled');
  });
});
