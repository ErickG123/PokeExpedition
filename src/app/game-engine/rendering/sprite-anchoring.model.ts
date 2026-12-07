import { PmdDirectionIndex } from '../domain';

export interface SpriteAnchorOverride {
  readonly speciesId?: number;
  readonly animationName?: string;
  /** Fraction of frame height that is transparent padding below the feet (0..0.4). */
  readonly footOffsetRatio: number;
  /** Target world height in units for a standard 32px-tall reference frame. */
  readonly baseHeightUnits: number;
  /** Intentional levitation height above ground in world units (0 for grounded Pokémon). */
  readonly levitationOffsetUnits: number;
  /** Contact shadow disc radius multiplier. */
  readonly shadowScale: number;
}

export interface ComputedSpritePlacement {
  readonly visualWidth: number;
  readonly visualHeight: number;
  readonly meshCenterY: number;
  readonly shadowY: number;
  readonly shadowRadius: number;
  readonly footOffsetRatio: number;
  readonly levitationOffsetUnits: number;
}

export type PmdDirectionName = 'S' | 'SE' | 'E' | 'NE' | 'N' | 'NW' | 'W' | 'SW';

export const PMD_DIRECTION_NAMES: Readonly<Record<PmdDirectionIndex, PmdDirectionName>> = {
  0: 'S',
  1: 'SE',
  2: 'E',
  3: 'NE',
  4: 'N',
  5: 'NW',
  6: 'W',
  7: 'SW',
};
