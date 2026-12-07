import { Bounds2D, SeedValue, SimulationSnapshot } from '../domain';

export interface FixedTimestepConfig {
  readonly fixedDeltaSeconds?: number;
  readonly maxCatchUpSeconds?: number;
}

export interface TimestepAdvanceResult {
  readonly ticksToRun: number;
  readonly interpolationAlpha: number;
}

export interface SimulationEngineConfig extends FixedTimestepConfig {
  readonly seed: SeedValue | string | number;
  readonly bounds?: Bounds2D;
}

export interface StepResult {
  readonly ticksExecuted: number;
  readonly snapshot: SimulationSnapshot;
}
