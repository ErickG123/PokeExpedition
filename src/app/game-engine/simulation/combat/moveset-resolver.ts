import { PokemonMoveRecord, PokemonSpeciesRecord } from '../../domain';
import { CuratedMoveSpec } from './combat.model';
import { CURATED_MOVES, getCuratedMove } from './type-effectiveness';

const TYPE_FALLBACK_MOVE: Readonly<Record<string, string>> = {
  grass: 'vine-whip',
  fire: 'ember',
  water: 'water-gun',
  electric: 'shock-wave',
  normal: 'tackle',
};

function toCuratedMoveSpec(record: PokemonMoveRecord): CuratedMoveSpec {
  const isSpecial = record.damageClass === 'special';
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
    kind: isSpecial ? 'projectile' : 'melee',
    power: record.power ?? 40,
    range: isSpecial ? 8.5 : 2.6,
    cooldownTicks: isSpecial ? 18 : 14,
    telegraphTicks: 0,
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
    if (imported && (imported.power ?? 0) > 0) {
      seen.add(slug);
      resolved.push(toCuratedMoveSpec(imported));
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
