import { PokemonMoveRecord, PokemonSpeciesRecord } from '../../domain';
import { CuratedMoveSpec, ImportedMoveGameplayOverride } from './combat.model';
import { CURATED_MOVES, getCuratedMove } from './type-effectiveness';

/**
 * Formal PokéAPI Imported -> Gameplay mapping matrix for status effects, shields, and heals.
 */
export const IMPORTED_MOVE_STATUS_MATRIX: Readonly<Record<string, ImportedMoveGameplayOverride>> = {
  ember: { statusEffect: 'burn', statusChance: 0.15, statusDurationTicks: 18 },
  flamethrower: { statusEffect: 'burn', statusChance: 0.25, statusDurationTicks: 20 },
  'poison-sting': { statusEffect: 'poison', statusChance: 0.35, statusDurationTicks: 20 },
  'poison-powder': { statusEffect: 'poison', statusChance: 1.0, statusDurationTicks: 24 },
  sludge: { statusEffect: 'poison', statusChance: 0.3, statusDurationTicks: 20 },
  'thunder-wave': { statusEffect: 'paralysis', statusChance: 1.0, statusDurationTicks: 22 },
  'thunder-shock': { statusEffect: 'paralysis', statusChance: 0.2, statusDurationTicks: 18 },
  'sleep-powder': { statusEffect: 'sleep', statusChance: 1.0, statusDurationTicks: 14 },
  hypnosis: { statusEffect: 'sleep', statusChance: 0.85, statusDurationTicks: 14 },
  'ice-beam': { statusEffect: 'freeze', statusChance: 0.2, statusDurationTicks: 12 },
  'powder-snow': { statusEffect: 'freeze', statusChance: 0.15, statusDurationTicks: 10 },
  confusion: { statusEffect: 'confusion', statusChance: 0.25, statusDurationTicks: 16 },
  supersonic: { statusEffect: 'confusion', statusChance: 0.85, statusDurationTicks: 16 },
  'string-shot': { statusEffect: 'slow', statusChance: 1.0, statusDurationTicks: 20 },
  bubble: { statusEffect: 'slow', statusChance: 0.25, statusDurationTicks: 16 },
  withdraw: { kind: 'support', shieldAmount: 16 },
  'defense-curl': { kind: 'support', shieldAmount: 14 },
  synthesis: { kind: 'support', healAmount: 18 },
  recover: { kind: 'support', healAmount: 24 },
};

const TYPE_FALLBACK_MOVE: Readonly<Record<string, string>> = {
  grass: 'vine-whip',
  fire: 'ember',
  water: 'water-gun',
  electric: 'shock-wave',
  normal: 'tackle',
};

export function resolveImportedMoveGameplaySpec(record: PokemonMoveRecord): CuratedMoveSpec {
  const override = IMPORTED_MOVE_STATUS_MATRIX[record.slug];
  const isSpecial = record.damageClass === 'special';
  const isStatus = record.damageClass === 'status';
  const defaultKind: CuratedMoveSpec['kind'] =
    override?.kind ?? (isSpecial ? 'projectile' : isStatus ? 'melee' : 'melee');

  return {
    id: record.slug,
    name: record.name,
    type: record.type,
    damageClass:
      record.damageClass === 'special'
        ? 'special'
        : record.damageClass === 'status'
          ? 'status'
          : 'physical',
    kind: defaultKind,
    power: record.power ?? (isStatus ? 0 : 40),
    range: defaultKind === 'support' ? 0 : isSpecial || isStatus ? 8.5 : 2.6,
    cooldownTicks: defaultKind === 'support' ? 40 : isSpecial ? 18 : 14,
    telegraphTicks: 0,
    aoeRadius: override?.aoeRadius,
    healAmount: override?.healAmount,
    shieldAmount: override?.shieldAmount,
    statusEffect: override?.statusEffect,
    statusChance: override?.statusChance,
    statusDurationTicks: override?.statusDurationTicks,
  };
}

/**
 * Resolves up to 4 valid moves for a Pokémon species from its imported PokéAPI selectedMoves,
 * guaranteeing at least one offensive starter move and safe migration for empty movesets.
 */
export function resolveSpeciesMoveset(
  species: PokemonSpeciesRecord | undefined,
  moveCatalog: readonly PokemonMoveRecord[] = [],
  existingMoveIds: readonly string[] = [],
): readonly CuratedMoveSpec[] {
  const resolved: CuratedMoveSpec[] = [];
  const seen = new Set<string>();

  const tryAddSlug = (slug: string): void => {
    if (resolved.length >= 4 || seen.has(slug)) return;
    const curated = CURATED_MOVES.find((m) => m.id === slug);
    if (curated) {
      seen.add(slug);
      resolved.push(curated);
      return;
    }
    const imported = moveCatalog.find((m) => m.slug === slug);
    if (imported && ((imported.power ?? 0) > 0 || IMPORTED_MOVE_STATUS_MATRIX[imported.slug])) {
      seen.add(slug);
      resolved.push(resolveImportedMoveGameplaySpec(imported));
    }
  };

  for (const id of existingMoveIds) {
    tryAddSlug(id);
  }
  if (species) {
    for (const slug of species.selectedMoves) {
      tryAddSlug(slug);
    }
  }

  // Ensure at least 2 valid offensive moves (primary type + Tackle)
  const primaryType = species?.types[0] ?? 'normal';
  const typeMove = TYPE_FALLBACK_MOVE[primaryType];
  if (typeMove) {
    tryAddSlug(typeMove);
  }
  tryAddSlug('tackle');

  if (resolved.length === 0) {
    resolved.push(getCuratedMove('tackle') ?? CURATED_MOVES[0]);
  }

  return resolved;
}
