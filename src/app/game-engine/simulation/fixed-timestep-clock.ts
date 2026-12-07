export interface FixedTimestepConfig {
  readonly fixedDeltaSeconds?: number;
  readonly maxCatchUpSeconds?: number;
}

export interface TimestepAdvanceResult {
  readonly ticksToRun: number;
  readonly interpolationAlpha: number;
}

export class FixedTimestepClock {
  readonly fixedDeltaSeconds: number;
  readonly maxCatchUpSeconds: number;
  private accumulatorSeconds = 0;

  constructor(config: FixedTimestepConfig = {}) {
    this.fixedDeltaSeconds = config.fixedDeltaSeconds ?? 1 / 60;
    this.maxCatchUpSeconds = config.maxCatchUpSeconds ?? this.fixedDeltaSeconds * 4;
  }

  /**
   * Advances the accumulator with a clamped frame delta and returns how many fixed ticks
   * should execute plus the visual interpolation alpha in [0, 1).
   */
  advance(rawDeltaSeconds: number): TimestepAdvanceResult {
    if (!Number.isFinite(rawDeltaSeconds) || rawDeltaSeconds <= 0) {
      return {
        ticksToRun: 0,
        interpolationAlpha: this.getInterpolationAlpha(),
      };
    }

    const clampedDelta = Math.min(rawDeltaSeconds, this.maxCatchUpSeconds);
    this.accumulatorSeconds += clampedDelta;

    let ticksToRun = 0;
    while (this.accumulatorSeconds + 1e-9 >= this.fixedDeltaSeconds) {
      this.accumulatorSeconds = Math.max(0, this.accumulatorSeconds - this.fixedDeltaSeconds);
      ticksToRun++;
    }

    return {
      ticksToRun,
      interpolationAlpha: this.getInterpolationAlpha(),
    };
  }

  getInterpolationAlpha(): number {
    return Math.max(0, Math.min(1, this.accumulatorSeconds / this.fixedDeltaSeconds));
  }

  reset(): void {
    this.accumulatorSeconds = 0;
  }
}
