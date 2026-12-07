import { EntityId, SeedValue } from './identifiers.model';
import { Bounds2D, Vec2, Vec3 } from './math.model';
import { PrngState } from './random.model';
import { SimulationClockState } from './time.model';
import { GameEvent } from './events.model';

/** Explicit world position in meters/grid units (Y-up). */
export type Position = Vec3;

/** Explicit linear velocity in units per second. */
export type Velocity = Vec3;

/** Spatial transform component for an entity. */
export interface Transform {
  readonly position: Position;
  readonly rotationYRadians: number;
  readonly scale: Vec3;
}

export type ColliderShape =
  | { readonly kind: 'circle'; readonly radius: number }
  | { readonly kind: 'aabb'; readonly halfExtents: Vec2 };

/** Collision component for an entity in the XZ plane. */
export interface Collider {
  readonly shape: ColliderShape;
  readonly solid: boolean;
}

/** Lightweight entity composition record. */
export interface EntityRecord {
  readonly id: EntityId;
  readonly tag: 'player' | 'creature' | 'prop';
  readonly transform: Transform;
  readonly velocity: Velocity;
  readonly collider?: Collider;
}

/** Authoritative pure world state. */
export interface WorldState {
  readonly schemaVersion: number;
  readonly seed: SeedValue;
  readonly bounds: Bounds2D;
  readonly paused: boolean;
  readonly clock: SimulationClockState;
  readonly prng: PrngState;
  readonly entities: Readonly<Record<string, EntityRecord>>;
  readonly entityOrder: readonly EntityId[];
}

/** Immutable snapshot projected to adapters (renderer, UI, storage). */
export interface SimulationSnapshot {
  readonly schemaVersion: number;
  readonly seed: SeedValue;
  readonly paused: boolean;
  readonly clock: SimulationClockState;
  readonly interpolationAlpha: number;
  readonly entities: readonly EntityRecord[];
  readonly events: readonly GameEvent[];
  readonly stateHash: string;
}
