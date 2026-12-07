import { EntityId } from './identifiers.model';
import { Vec3 } from './math.model';
import { TickCount } from './time.model';

export type GameEvent =
  | {
      readonly type: 'entity-spawned';
      readonly tick: TickCount;
      readonly entityId: EntityId;
    }
  | {
      readonly type: 'entity-moved';
      readonly tick: TickCount;
      readonly entityId: EntityId;
      readonly position: Vec3;
    }
  | {
      readonly type: 'collision-detected';
      readonly tick: TickCount;
      readonly entityA: EntityId;
      readonly entityB: EntityId;
    }
  | {
      readonly type: 'simulation-paused';
      readonly tick: TickCount;
    }
  | {
      readonly type: 'simulation-resumed';
      readonly tick: TickCount;
    };
