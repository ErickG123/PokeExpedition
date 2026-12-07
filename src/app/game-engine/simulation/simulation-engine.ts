import {
  Bounds2D,
  GameEvent,
  InputCommand,
  ScheduledCommand,
  SeedValue,
  SimulationSnapshot,
  Vec3,
  WorldState,
  createInitialClockState,
  createRandomStream,
  createSeconds,
  createTickCount,
  hashSimulationSnapshot,
  normalizeSeedInput,
  restoreRandomStream,
} from '../domain';
import { FixedTimestepClock } from './fixed-timestep-clock';
import { SimulationEngineConfig, StepResult } from './simulation.model';
import { SIMULATION_PIPELINE } from './systems/pipeline';
import { TickStepContext } from './systems/simulation-context.model';

const DEFAULT_BOUNDS: Bounds2D = {
  minX: -64,
  minY: -64,
  maxX: 64,
  maxY: 64,
};

export class SimulationEngine {
  private readonly clock: FixedTimestepClock;
  private readonly bounds: Bounds2D;
  private world: WorldState;
  private pendingCommands: InputCommand[] = [];
  private lastEvents: GameEvent[] = [];

  constructor(config: SimulationEngineConfig) {
    this.clock = new FixedTimestepClock(config);
    this.bounds = config.bounds ?? DEFAULT_BOUNDS;
    this.world = this.createInitialWorld(normalizeSeedInput(config.seed));
  }

  enqueueCommand(command: InputCommand): void {
    this.pendingCommands.push(command);
  }

  pause(): void {
    if (this.world.paused) {
      return;
    }
    this.world = { ...this.world, paused: true };
    this.clock.reset();
    this.lastEvents = [{ type: 'simulation-paused', tick: this.world.clock.tick }];
  }

  resume(): void {
    if (!this.world.paused) {
      return;
    }
    this.world = { ...this.world, paused: false };
    this.clock.reset();
    this.lastEvents = [{ type: 'simulation-resumed', tick: this.world.clock.tick }];
  }

  reset(newSeed?: SeedValue | string | number): void {
    const seed = newSeed !== undefined ? normalizeSeedInput(newSeed) : this.world.seed;
    this.clock.reset();
    this.pendingCommands = [];
    this.lastEvents = [];
    this.world = this.createInitialWorld(seed);
  }

  step(deltaSeconds: number): StepResult {
    if (this.world.paused) {
      return {
        ticksExecuted: 0,
        snapshot: this.getSnapshot(0),
      };
    }

    const { ticksToRun, interpolationAlpha } = this.clock.advance(deltaSeconds);
    for (let i = 0; i < ticksToRun; i++) {
      this.executeSingleTick();
    }

    return {
      ticksExecuted: ticksToRun,
      snapshot: this.getSnapshot(interpolationAlpha),
    };
  }

  /** Headless deterministic runner for N fixed ticks with optional recorded commands. */
  runTicks(
    totalTicks: number,
    recordedCommands: readonly ScheduledCommand[] = [],
  ): SimulationSnapshot {
    const byTick = new Map<number, InputCommand[]>();
    for (const entry of recordedCommands) {
      const list = byTick.get(entry.tick) ?? [];
      list.push(entry.command);
      byTick.set(entry.tick, list);
    }

    for (let i = 0; i < totalTicks; i++) {
      if (this.world.paused) {
        break;
      }
      const nextTick = this.world.clock.tick + 1;
      const scheduled = byTick.get(nextTick);
      if (scheduled) {
        for (const cmd of scheduled) {
          this.enqueueCommand(cmd);
        }
      }
      this.executeSingleTick();
    }

    return this.getSnapshot(0);
  }

  getWorldState(): WorldState {
    return this.world;
  }

  /** Updates an entity's authoritative position (e.g. after sub-stepped collision/grounding). */
  setEntityPosition(entityId: string, position: Vec3): void {
    const existing = this.world.entities[entityId];
    if (!existing) {
      return;
    }
    this.world = {
      ...this.world,
      entities: {
        ...this.world.entities,
        [entityId]: {
          ...existing,
          transform: {
            ...existing.transform,
            position,
          },
        },
      },
    };
  }

  /** Removes an entity from the authoritative world state (e.g. defeated or captured). */
  removeEntity(entityId: string): void {
    if (!this.world.entities[entityId]) {
      return;
    }
    const nextEntities = { ...this.world.entities };
    delete nextEntities[entityId];
    this.world = {
      ...this.world,
      entities: nextEntities,
      entityOrder: this.world.entityOrder.filter((id) => id !== entityId),
    };
  }

  getSnapshot(interpolationAlpha = this.clock.getInterpolationAlpha()): SimulationSnapshot {
    const entities = this.world.entityOrder
      .map((id) => this.world.entities[id])
      .filter((entity): entity is NonNullable<typeof entity> => entity !== undefined);

    const base = {
      schemaVersion: this.world.schemaVersion,
      seed: this.world.seed,
      paused: this.world.paused,
      clock: this.world.clock,
      interpolationAlpha,
      entities,
      events: this.lastEvents,
    };

    return {
      ...base,
      stateHash: hashSimulationSnapshot(base),
    };
  }

  private executeSingleTick(): void {
    const nextTick = createTickCount(this.world.clock.tick + 1);
    const nextElapsed = createSeconds(nextTick * this.clock.fixedDeltaSeconds);

    const commands = this.pendingCommands;
    this.pendingCommands = [];

    const rng = restoreRandomStream(this.world.prng);
    const ctx: TickStepContext = {
      world: {
        ...this.world,
        clock: {
          ...this.world.clock,
          tick: nextTick,
          elapsedSeconds: nextElapsed,
        },
      },
      commands,
      rng,
      events: [],
    };

    for (const system of SIMULATION_PIPELINE) {
      system(ctx);
    }

    this.world = {
      ...ctx.world,
      prng: rng.getState(),
    };
    this.lastEvents = ctx.events;
  }

  private createInitialWorld(seed: SeedValue): WorldState {
    const stream = createRandomStream(seed);
    return {
      schemaVersion: 1,
      seed,
      bounds: this.bounds,
      paused: false,
      clock: createInitialClockState(this.clock.fixedDeltaSeconds),
      prng: stream.getState(),
      entities: {},
      entityOrder: [],
    };
  }
}
