import { Vec3 } from '../../domain';
import { CoreBiomeKind } from '../../procedural';
import { GridPoint } from '../../procedural/world/world-generator.model';

export type AiBehaviorState = 'idle' | 'wander' | 'aggro' | 'chase' | 'retreat' | 'return' | 'dead';

export interface EncounterEntry {
  readonly dexId: number;
  readonly minLevel: number;
  readonly maxLevel: number;
  readonly weight: number;
}

export interface BiomeEncounterTable {
  readonly biomeKind: CoreBiomeKind;
  readonly maxActiveWild: number;
  readonly minPlayerDistance: number;
  readonly minPoiDistance: number;
  readonly respawnCooldownTicks: number;
  readonly entries: readonly EncounterEntry[];
}

export interface WildActorState {
  readonly id: string;
  readonly dexId: number;
  readonly level: number;
  readonly hp: number;
  readonly maxHp: number;
  readonly position: Vec3;
  readonly homePosition: Vec3;
  readonly state: AiBehaviorState;
  readonly aggroRadius: number;
  readonly leashRadius: number;
  readonly repathCooldownTicks: number;
  readonly cachedPath: readonly GridPoint[];
  readonly desiredVelocityX: number;
  readonly desiredVelocityZ: number;
}

export interface PartySlotMember {
  readonly slotIndex: 0 | 1 | 2;
  readonly entityId: string;
  readonly dexId: number;
  readonly level: number;
  readonly hp: number;
  readonly maxHp: number;
  readonly position: Vec3;
  readonly stuckTicks: number;
}

export interface PartyFormationState {
  readonly leaderIndex: 0 | 1 | 2;
  readonly members: readonly PartySlotMember[];
}

export interface AiStepResult {
  readonly actors: readonly WildActorState[];
  readonly pathRequestsThisTick: number;
}

export interface PartyStepResult {
  readonly party: PartyFormationState;
  readonly stuckRecoveriesThisTick: number;
}
