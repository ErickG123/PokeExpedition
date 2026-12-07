import { PokemonSpriteFormManifest } from '../domain';
import {
  advanceSpritePlayback,
  createInitialPlaybackState,
  resolveSpriteAnimation,
  vectorToPmdDirection,
} from './sprite-animation.controller';

const SAMPLE_FORM: PokemonSpriteFormManifest = {
  formKey: 'default',
  isShiny: false,
  shadowSize: 1,
  animDataXmlPath: 'assets/pokemon/sprites/0001/AnimData.xml',
  portraitPath: 'assets/pokemon/portraits/0001/Normal.png',
  credits: [],
  animations: {
    Idle: {
      name: 'Idle',
      index: 0,
      frameWidth: 32,
      frameHeight: 32,
      durations: [6, 6],
      spriteSheetPath: 'assets/pokemon/sprites/0001/Idle-Anim.png',
      directionCount: 8,
    },
    Walk: {
      name: 'Walk',
      index: 1,
      frameWidth: 40,
      frameHeight: 40,
      durations: [4, 4, 4, 4],
      spriteSheetPath: 'assets/pokemon/sprites/0001/Walk-Anim.png',
      directionCount: 8,
    },
  },
  missingLogicalAnimations: ['attack'],
};

describe('SpriteAnimationController', () => {
  it('resolves exact animations and applies explicit fallback when an animation is missing', () => {
    const walk = resolveSpriteAnimation(SAMPLE_FORM, 'walk');
    expect(walk?.spec.name).toBe('Walk');
    expect(walk?.usedFallback).toBe(false);

    // 'run' falls back to Walk (or Idle) explicitly
    const run = resolveSpriteAnimation(SAMPLE_FORM, 'run');
    expect(run?.spec.name).toBe('Walk');
    expect(run?.usedFallback).toBe(true);
  });

  it('maps movement vectors to 8-way PMD directions and advances frames by 60Hz ticks', () => {
    expect(vectorToPmdDirection(0, 1, 8)).toBe(0); // South (+Z)
    expect(vectorToPmdDirection(1, 0, 8)).toBe(2); // East (+X)
    expect(vectorToPmdDirection(0, -1, 8)).toBe(4); // North (-Z)
    expect(vectorToPmdDirection(-1, 0, 8)).toBe(6); // West (-X)

    let state = createInitialPlaybackState(SAMPLE_FORM, 'walk');
    expect(state.frameIndex).toBe(0);

    // 4 ticks at 60Hz = 4/60s -> advances to frame 1
    state = advanceSpritePlayback(state, SAMPLE_FORM, 4 / 60);
    expect(state.frameIndex).toBe(1);

    // Paused state must not advance
    state = { ...state, playing: false };
    state = advanceSpritePlayback(state, SAMPLE_FORM, 1);
    expect(state.frameIndex).toBe(1);
  });
});
