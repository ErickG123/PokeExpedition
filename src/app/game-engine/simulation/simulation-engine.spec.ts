import { ScheduledCommand, createEntityId, createTickCount, vec3 } from '../domain';
import { SimulationEngine } from './simulation-engine';

function buildReplayCommands(): readonly ScheduledCommand[] {
  const playerId = createEntityId('player-1');
  const rockId = createEntityId('rock-1');

  return [
    {
      tick: createTickCount(1),
      command: {
        type: 'spawn-test-entity',
        entityId: playerId,
        tag: 'player',
        position: vec3(0, 0, 0),
        collider: { shape: { kind: 'circle', radius: 0.5 }, solid: true },
      },
    },
    {
      tick: createTickCount(1),
      command: {
        type: 'spawn-test-entity',
        entityId: rockId,
        tag: 'prop',
        position: vec3(4, 0, 0),
        collider: { shape: { kind: 'circle', radius: 0.5 }, solid: true },
      },
    },
    {
      tick: createTickCount(10),
      command: {
        type: 'move',
        entityId: playerId,
        velocity: vec3(2, 0, 0),
      },
    },
    {
      tick: createTickCount(300),
      command: {
        type: 'move',
        entityId: playerId,
        velocity: vec3(0, 0, 1.5),
      },
    },
    {
      tick: createTickCount(450),
      command: {
        type: 'stop',
        entityId: playerId,
      },
    },
  ];
}

describe('SimulationEngine (Headless Node)', () => {
  it('produces identical snapshots and hashes across repeated 600-tick replays with the same seed', () => {
    const commands = buildReplayCommands();
    const engineA = new SimulationEngine({ seed: 'guild-seed-01' });
    const engineB = new SimulationEngine({ seed: 'guild-seed-01' });

    const snapA = engineA.runTicks(600, commands);
    const snapB = engineB.runTicks(600, commands);

    expect(snapA.clock.tick).toBe(600);
    expect(snapA.stateHash).toBe(snapB.stateHash);
    expect(snapA.entities).toEqual(snapB.entities);

    const diffSeedEngine = new SimulationEngine({ seed: 'guild-seed-02' });
    const snapDiff = diffSeedEngine.runTicks(600, commands);
    expect(snapDiff.stateHash).not.toBe(snapA.stateHash);
  });

  it('reaches the same tick state under irregular dt sequences and resets cleanly', () => {
    const fixedDelta = 1 / 60;
    const engineFixed = new SimulationEngine({ seed: 12345, fixedDeltaSeconds: fixedDelta });
    const engineIrregular = new SimulationEngine({ seed: 12345, fixedDeltaSeconds: fixedDelta });

    const playerId = createEntityId('player-1');
    engineFixed.enqueueCommand({
      type: 'spawn-test-entity',
      entityId: playerId,
      tag: 'player',
      position: vec3(0, 0, 0),
    });
    engineIrregular.enqueueCommand({
      type: 'spawn-test-entity',
      entityId: playerId,
      tag: 'player',
      position: vec3(0, 0, 0),
    });

    engineFixed.runTicks(120);

    // Feed irregular deltas totaling exactly 2.0 seconds (120 ticks at 1/60s)
    const irregularDeltas = [0.005, 0.033, 0.012, 0.05, 0.025, 0.041, 0.008, 0.026]; // sums to 0.2s per cycle
    for (let cycle = 0; cycle < 10; cycle++) {
      for (const dt of irregularDeltas) {
        engineIrregular.step(dt);
      }
    }

    expect(engineIrregular.getWorldState().clock.tick).toBe(120);
    expect(engineIrregular.getSnapshot(0).stateHash).toBe(engineFixed.getSnapshot(0).stateHash);

    engineFixed.reset(12345);
    expect(engineFixed.getWorldState().clock.tick).toBe(0);
    expect(engineFixed.getWorldState().entityOrder.length).toBe(0);
  });

  it('clamps extreme deltas via maxCatchUpSeconds and handles idempotent pause/resume', () => {
    const fixedDelta = 1 / 60;
    const engine = new SimulationEngine({
      seed: 99,
      fixedDeltaSeconds: fixedDelta,
      maxCatchUpSeconds: fixedDelta * 4,
    });

    // Extreme 10-second delta must be capped to at most 4 ticks, never 600 ticks
    const extremeStep = engine.step(10);
    expect(extremeStep.ticksExecuted).toBe(4);
    expect(engine.getWorldState().clock.tick).toBe(4);

    // Idempotent pause/resume
    engine.pause();
    engine.pause();
    expect(engine.getWorldState().paused).toBe(true);
    const pausedStep = engine.step(0.5);
    expect(pausedStep.ticksExecuted).toBe(0);
    expect(engine.getWorldState().clock.tick).toBe(4);

    engine.resume();
    engine.resume();
    expect(engine.getWorldState().paused).toBe(false);
    const resumedStep = engine.step(fixedDelta);
    expect(resumedStep.ticksExecuted).toBe(1);
    expect(engine.getWorldState().clock.tick).toBe(5);
  });
});
