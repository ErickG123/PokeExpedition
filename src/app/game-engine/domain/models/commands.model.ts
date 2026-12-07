import { EntityId } from './identifiers.model';
import { Vec3 } from './math.model';
import { TickCount } from './time.model';
import { Collider } from './world.model';

export type InputCommand =
  | {
      readonly type: 'move';
      readonly entityId: EntityId;
      readonly velocity: Vec3;
    }
  | {
      readonly type: 'stop';
      readonly entityId: EntityId;
    }
  | {
      readonly type: 'spawn-test-entity';
      readonly entityId: EntityId;
      readonly tag: 'player' | 'creature' | 'prop';
      readonly position: Vec3;
      readonly collider?: Collider;
    };

/** Recorded command bound to a specific simulation tick for deterministic replay. */
export interface ScheduledCommand {
  readonly tick: TickCount;
  readonly command: InputCommand;
}
