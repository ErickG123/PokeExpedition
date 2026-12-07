import { describe, expect, it } from 'vitest';
import { computeSpritePlacement, resolveSpriteAnchorOverride } from './sprite-anchoring';

describe('Sprite Anchoring & Pivot Normalization (EXP-02)', () => {
  it('grounds Charmander (dex 4) feet on y = 0 and separates flying species levitation', () => {
    const charmanderOverride = resolveSpriteAnchorOverride(4);
    const idlePlacement = computeSpritePlacement(
      { name: 'Idle', frameWidth: 32, frameHeight: 40 },
      charmanderOverride,
    );
    const walkPlacement = computeSpritePlacement(
      { name: 'Walk', frameWidth: 40, frameHeight: 44 },
      charmanderOverride,
    );

    expect(charmanderOverride.levitationOffsetUnits).toBe(0);
    // Foot bottom = meshCenterY - visualHeight * (0.5 - footOffsetRatio) === 0
    const idleFootY =
      idlePlacement.meshCenterY -
      idlePlacement.visualHeight * (0.5 - idlePlacement.footOffsetRatio);
    const walkFootY =
      walkPlacement.meshCenterY -
      walkPlacement.visualHeight * (0.5 - walkPlacement.footOffsetRatio);
    expect(idleFootY).toBeCloseTo(0, 5);
    expect(walkFootY).toBeCloseTo(0, 5);

    // Flying species (Zubat dex 41) has intentional levitation > 0
    const zubatOverride = resolveSpriteAnchorOverride(41);
    const zubatPlacement = computeSpritePlacement(
      { name: 'Idle', frameWidth: 32, frameHeight: 32 },
      zubatOverride,
    );
    expect(zubatPlacement.levitationOffsetUnits).toBeGreaterThan(0);
  });
});
