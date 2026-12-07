import { collisionSystem } from './collision.system';
import { inputSystem } from './input.system';
import { movementSystem } from './movement.system';
import { SimulationSystem, TickStepContext } from './simulation-context.model';

/** Phase 14 stub: AI decisions run after collision resolution. */
export function aiSystem(_ctx: TickStepContext): void {
  // Intentionally no-op in Phase 02
}

/** Phase 15 stub: Combat resolution runs after AI decisions. */
export function combatSystem(_ctx: TickStepContext): void {
  // Intentionally no-op in Phase 02
}

/** Phase 02 stub: Events are already accumulated on ctx.events in deterministic order. */
export function eventSystem(_ctx: TickStepContext): void {
  // Intentionally no-op in Phase 02
}

/**
 * Documented deterministic system execution order:
 * 1. input -> 2. movement -> 3. collision -> 4. ai -> 5. combat -> 6. events
 */
export const SIMULATION_PIPELINE: readonly SimulationSystem[] = [
  inputSystem,
  movementSystem,
  collisionSystem,
  aiSystem,
  combatSystem,
  eventSystem,
];
