import { Vec3 } from '../../domain';
import { CoreBiomeKind } from '../../procedural';
import { GridPoint } from '../../procedural/world/world-generator.model';

export type AiBehaviorState =
  | 'idle'
  | 'wander'
  | 'patrol'
  | 'aggro'
  | 'chase'
  | 'retreat'
  | 'flee'
  | 'return'
  | 'follow_leader'
  | 'dead';
export type AiBehaviorProfile = 'pacific' | 'aggressive' | 'territorial' | 'timid' | 'protector';
export type EncounterRarity = 'common' | 'uncommon' | 'rare';
export type EncounterTerrainPreference = 'any' | 'near_water' | 'high_ground' | 'clearing';

export interface EncounterGroupSize {
  readonly min: number;
  readonly max: number;
}

export interface EncounterEntry {
  readonly dexId: number;
  readonly minLevel: number;
  readonly maxLevel: number;
  readonly weight: number;
  readonly rarity?: EncounterRarity;
  readonly preferredTerrain?: EncounterTerrainPreference;
  readonly groupSize?: EncounterGroupSize;
}

export interface BiomeEncounterTable {
  readonly biomeKind: CoreBiomeKind;
  readonly maxActiveWild: number;
  readonly minPlayerDistance: number;
  readonly minPoiDistance: number;
  readonly respawnCooldownTicks: number;
  readonly despawnCooldownTicks?: number;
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
  readonly rarity?: EncounterRarity;
  readonly spawnGroupId?: string;
  readonly deadTicks?: number;
  readonly profile?: AiBehaviorProfile;
  readonly patrolPhaseTicks?: number;
}

export interface WildEcosystemStepResult {
  readonly actors: readonly WildActorState[];
  readonly spawnedActors: readonly WildActorState[];
  readonly despawnedIds: readonly string[];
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

export type PartyFormationMode = 'triangle' | 'line' | 'free' | 'defensive';

export interface PartyFormationState {
  readonly leaderIndex: 0 | 1 | 2;
  readonly formationMode?: PartyFormationMode;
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
