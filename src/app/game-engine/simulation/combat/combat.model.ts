import { Vec3 } from '../../domain';

export type CombatMoveKind = 'melee' | 'projectile' | 'area' | 'support';
export type CombatDamageClass = 'physical' | 'special' | 'status';
export type AutoCombatMode = 'off' | 'auto_attack' | 'auto_skills';
export type StatusEffectKind =
  'burn' | 'poison' | 'paralysis' | 'sleep' | 'freeze' | 'confusion' | 'slow';

export interface ActiveStatusEffect {
  readonly kind: StatusEffectKind;
  readonly remainingTicks: number;
}

export interface CuratedMoveSpec {
  readonly id: string;
  readonly name: string;
  readonly type: string;
  readonly damageClass: CombatDamageClass;
  readonly kind: CombatMoveKind;
  readonly power: number;
  readonly range: number;
  readonly cooldownTicks: number;
  readonly telegraphTicks: number;
  readonly aoeRadius?: number;
  readonly healAmount?: number;
  readonly shieldAmount?: number;
  readonly statusEffect?: StatusEffectKind;
  readonly statusChance?: number;
  readonly statusDurationTicks?: number;
  readonly critRate?: number;
  readonly accuracy?: number;
}

export interface CombatDamageResult {
  readonly damage: number;
  readonly effectiveness: number;
  readonly isCrit: boolean;
  readonly evaded: boolean;
}

export interface ImportedMoveGameplayOverride {
  readonly kind?: CombatMoveKind;
  readonly statusEffect?: StatusEffectKind;
  readonly statusChance?: number;
  readonly statusDurationTicks?: number;
  readonly shieldAmount?: number;
  readonly healAmount?: number;
  readonly aoeRadius?: number;
}

export interface CombatActorState {
  readonly id: string;
  readonly team: 'player' | 'enemy';
  readonly dexId: number;
  readonly name: string;
  readonly level: number;
  readonly hp: number;
  readonly maxHp: number;
  readonly attack: number;
  readonly defense: number;
  readonly specialAttack: number;
  readonly specialDefense: number;
  readonly speed: number;
  readonly types: readonly string[];
  readonly position: Vec3;
  readonly cooldownTicks: number;
  readonly invulnTicks: number;
  readonly isMiniBoss: boolean;
  readonly dead: boolean;
  readonly deathEventEmitted: boolean;
  readonly statuses?: readonly ActiveStatusEffect[];
  readonly shieldHp?: number;
}

export interface ActiveTelegraph {
  readonly id: string;
  readonly casterId: string;
  readonly team: 'player' | 'enemy';
  readonly moveId: string;
  readonly targetPos: Vec3;
  readonly remainingTicks: number;
  readonly radius: number;
}

export interface ActiveProjectile {
  readonly id: string;
  readonly casterId: string;
  readonly team: 'player' | 'enemy';
  readonly moveId: string;
  readonly position: Vec3;
  readonly vx: number;
  readonly vz: number;
  readonly remainingTicks: number;
  readonly hitRadius: number;
}

export interface CombatCommand {
  readonly casterId: string;
  readonly moveId: string;
  readonly targetPos: Vec3;
  readonly targetId?: string;
}

export interface CombatEvent {
  readonly tick: number;
  readonly kind:
    'telegraph' | 'hit' | 'miss' | 'heal' | 'shield' | 'status' | 'ko' | 'victory' | 'defeat';
  readonly sourceId: string;
  readonly targetId?: string;
  readonly moveId?: string;
  readonly amount?: number;
  readonly effectiveness?: number;
  readonly isCrit?: boolean;
  readonly evaded?: boolean;
  readonly statusKind?: StatusEffectKind;
}

export interface CombatArenaState {
  readonly tick: number;
  readonly actors: readonly CombatActorState[];
  readonly telegraphs: readonly ActiveTelegraph[];
  readonly projectiles: readonly ActiveProjectile[];
  readonly events: readonly CombatEvent[];
  readonly outcome: 'ongoing' | 'victory' | 'defeat';
  readonly exitUnlocked: boolean;
  readonly devInvulnerable: boolean;
  readonly nextEntitySeq: number;
  readonly autoCombatMode?: AutoCombatMode;
}
