import { SimulationSnapshot, WorldState } from './world.model';

/** Port for driving frame ticks from an external clock/RAF adapter. */
export interface FrameLoopPort {
  start(onFrame: (deltaSeconds: number) => void): void;
  stop(): void;
  dispose(): void;
  isRunning(): boolean;
}

/** Port for projecting simulation snapshots into a visual renderer. */
export interface RendererPort {
  render(snapshot: SimulationSnapshot): void;
  dispose(): void;
}

/** Port for persisting authoritative world states. */
export interface WorldStoragePort {
  saveState(slotId: string, state: WorldState): Promise<void>;
  loadState(slotId: string): Promise<WorldState | null>;
}
