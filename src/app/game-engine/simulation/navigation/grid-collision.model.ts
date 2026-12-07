import { GridPoint } from '../../procedural/world/world-generator.model';

export interface GridMoveResult {
  readonly x: number;
  readonly z: number;
  readonly y: number;
  readonly blockedX: boolean;
  readonly blockedZ: boolean;
}

export interface ClickToMoveState {
  readonly targetTile: GridPoint;
  readonly waypoints: readonly GridPoint[];
  readonly waypointIndex: number;
}

export interface ClickToMoveStepResult {
  readonly vx: number;
  readonly vz: number;
  readonly nextState: ClickToMoveState | null;
  readonly replanned: boolean;
}

export interface WorldCircleCollider {
  readonly id: string;
  readonly presetId: string;
  readonly x: number;
  readonly z: number;
  /** Physical trunk/rock radius (independent of visual canopy extent). */
  readonly radius: number;
}
