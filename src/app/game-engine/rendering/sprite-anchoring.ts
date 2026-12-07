import { SpriteAnimationSpec } from '../domain';
import { ComputedSpritePlacement, SpriteAnchorOverride } from './sprite-anchoring.model';

export const DEFAULT_SPRITE_ANCHOR_OVERRIDE: SpriteAnchorOverride = {
  footOffsetRatio: 0.14,
  baseHeightUnits: 1.3,
  levitationOffsetUnits: 0,
  shadowScale: 1,
};

/**
 * Typed per-species/animation anchor overrides respecting artist sprite proportions
 * and distinguishing intentional levitation from ground contact.
 */
export const SPECIES_ANCHOR_OVERRIDES: Readonly<Record<number, Partial<SpriteAnchorOverride>>> = {
  // Charmander (4), Bulbasaur (1), Squirtle (7) — grounded starters
  1: { footOffsetRatio: 0.15, baseHeightUnits: 1.22, shadowScale: 1.0 },
  4: { footOffsetRatio: 0.16, baseHeightUnits: 1.28, shadowScale: 0.95 },
  7: { footOffsetRatio: 0.15, baseHeightUnits: 1.24, shadowScale: 0.95 },
  // Pikachu (25), Eevee (133)
  25: { footOffsetRatio: 0.15, baseHeightUnits: 1.18, shadowScale: 0.9 },
  133: { footOffsetRatio: 0.15, baseHeightUnits: 1.16, shadowScale: 0.9 },
  // Zubat (41), Gastly (92), Magnemite (81) — intentional levitation/flight
  41: {
    footOffsetRatio: 0.18,
    baseHeightUnits: 1.22,
    levitationOffsetUnits: 0.35,
    shadowScale: 0.75,
  },
  81: {
    footOffsetRatio: 0.18,
    baseHeightUnits: 1.15,
    levitationOffsetUnits: 0.3,
    shadowScale: 0.78,
  },
  92: {
    footOffsetRatio: 0.18,
    baseHeightUnits: 1.25,
    levitationOffsetUnits: 0.32,
    shadowScale: 0.8,
  },
};

export function resolveSpriteAnchorOverride(
  speciesId?: number,
  custom?: Partial<SpriteAnchorOverride>,
): SpriteAnchorOverride {
  const speciesPatch = speciesId !== undefined ? SPECIES_ANCHOR_OVERRIDES[speciesId] : undefined;
  return {
    ...DEFAULT_SPRITE_ANCHOR_OVERRIDE,
    ...speciesPatch,
    ...custom,
  };
}

/**
 * Computes world-space billboard size, vertical foot-grounded center Y, and contact shadow placement.
 * Keeps grounded feet planted on y = 0 regardless of frameHeight changes between Idle and Walk.
 */
export function computeSpritePlacement(
  spec: Pick<SpriteAnimationSpec, 'frameWidth' | 'frameHeight' | 'name'>,
  override: SpriteAnchorOverride = DEFAULT_SPRITE_ANCHOR_OVERRIDE,
): ComputedSpritePlacement {
  const safeH = Math.max(1, spec.frameHeight);
  const safeW = Math.max(1, spec.frameWidth);
  const aspect = safeW / safeH;

  // Normalize height around a 32px baseline with gentle clamping so Idle/Walk frame size changes don't jump
  const normalizedScale = Math.max(0.85, Math.min(2.2, override.baseHeightUnits * (safeH / 36)));
  const visualHeight = normalizedScale;
  const visualWidth = visualHeight * aspect;

  const footRatio = Math.max(0, Math.min(0.35, override.footOffsetRatio));
  const meshCenterY =
    visualHeight * (0.5 - footRatio) + Math.max(0, override.levitationOffsetUnits);

  return {
    visualWidth,
    visualHeight,
    meshCenterY,
    shadowY: 0.015,
    shadowRadius: 0.44 * Math.max(0.5, override.shadowScale),
    footOffsetRatio: footRatio,
    levitationOffsetUnits: Math.max(0, override.levitationOffsetUnits),
  };
}
