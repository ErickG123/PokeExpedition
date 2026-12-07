import { GameEvent, InputCommand, RandomStream, WorldState } from '../../domain';

/** Mutable step context owned by a single simulation tick. */
export interface TickStepContext {
  world: WorldState;
  readonly commands: readonly InputCommand[];
  readonly rng: RandomStream;
  readonly events: GameEvent[];
}

export type SimulationSystem = (ctx: TickStepContext) => void;
