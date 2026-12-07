import { CuratedMoveSpec } from './combat.model';

export const CURATED_MOVES: readonly CuratedMoveSpec[] = [
  {
    id: 'tackle',
    name: 'Tackle',
    type: 'normal',
    damageClass: 'physical',
    kind: 'melee',
    power: 40,
    range: 2.2,
    cooldownTicks: 12,
    telegraphTicks: 0,
  },
  {
    id: 'vine-whip',
    name: 'Vine Whip',
    type: 'grass',
    damageClass: 'physical',
    kind: 'melee',
    power: 45,
    range: 3.0,
    cooldownTicks: 16,
    telegraphTicks: 0,
  },
  {
    id: 'ember',
    name: 'Ember',
    type: 'fire',
    damageClass: 'special',
    kind: 'projectile',
    power: 45,
    range: 8.5,
    cooldownTicks: 18,
    telegraphTicks: 0,
    statusEffect: 'burn',
    statusChance: 0.15,
    statusDurationTicks: 18,
  },
  {
    id: 'water-gun',
    name: 'Water Gun',
    type: 'water',
    damageClass: 'special',
    kind: 'projectile',
    power: 45,
    range: 8.5,
    cooldownTicks: 18,
    telegraphTicks: 0,
  },
  {
    id: 'shock-wave',
    name: 'Shock Wave',
    type: 'electric',
    damageClass: 'special',
    kind: 'area',
    power: 55,
    range: 6.0,
    cooldownTicks: 30,
    telegraphTicks: 8,
    aoeRadius: 2.4,
    statusEffect: 'paralysis',
    statusChance: 0.2,
    statusDurationTicks: 16,
  },
  {
    id: 'synthesis',
    name: 'Synthesis',
    type: 'grass',
    damageClass: 'status',
    kind: 'support',
    power: 0,
    range: 0,
    cooldownTicks: 45,
    telegraphTicks: 0,
    healAmount: 18,
  },
  {
    id: 'withdraw',
    name: 'Withdraw',
    type: 'water',
    damageClass: 'status',
    kind: 'support',
    power: 0,
    range: 0,
    cooldownTicks: 40,
    telegraphTicks: 0,
    shieldAmount: 16,
  },
];

const TYPE_CHART: Readonly<Record<string, Readonly<Record<string, number>>>> = {
  normal: { rock: 0.5 },
  fire: { grass: 2, bug: 2, fire: 0.5, water: 0.5, rock: 0.5 },
  water: { fire: 2, rock: 2, water: 0.5, grass: 0.5 },
  grass: { water: 2, rock: 2, fire: 0.5, grass: 0.5, poison: 0.5, flying: 0.5, bug: 0.5 },
  electric: { water: 2, flying: 2, grass: 0.5, electric: 0.5 },
  poison: { grass: 2, poison: 0.5, rock: 0.5 },
  flying: { grass: 2, bug: 2, electric: 0.5, rock: 0.5 },
  bug: { grass: 2, fire: 0.5, flying: 0.5, poison: 0.5 },
  rock: { fire: 2, flying: 2, bug: 2 },
};

export function getCuratedMove(moveId: string): CuratedMoveSpec | undefined {
  return CURATED_MOVES.find((m) => m.id === moveId);
}

export function getTypeEffectiveness(moveType: string, defenderTypes: readonly string[]): number {
  const row = TYPE_CHART[moveType] ?? {};
  let mult = 1;
  for (const defType of defenderTypes) {
    mult *= row[defType] ?? 1;
  }
  return Number(mult.toFixed(2));
}
