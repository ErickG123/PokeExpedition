/** Discrete simulation tick counter. */
export type TickCount = number & { readonly __brand: 'TickCount' };

/** Elapsed simulation time in seconds. */
export type Seconds = number & { readonly __brand: 'Seconds' };

/** Immutable snapshot of the simulation clock. */
export interface SimulationClockState {
  readonly tick: TickCount;
  readonly elapsedSeconds: Seconds;
  readonly fixedDeltaSeconds: Seconds;
}

export function createTickCount(value: number): TickCount {
  return Math.max(0, Math.trunc(value)) as TickCount;
}

export function createSeconds(value: number): Seconds {
  return Math.max(0, value) as Seconds;
}

export function createInitialClockState(fixedDeltaSeconds = 1 / 60): SimulationClockState {
  return {
    tick: createTickCount(0),
    elapsedSeconds: createSeconds(0),
    fixedDeltaSeconds: createSeconds(fixedDeltaSeconds),
  };
}
