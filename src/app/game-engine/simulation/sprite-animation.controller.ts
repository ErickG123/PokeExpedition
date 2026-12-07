import {
  LogicalAnimationState,
  PmdDirectionIndex,
  PokemonSpriteFormManifest,
  ResolvedSpriteAnimation,
  SpritePlaybackState,
} from '../domain';

export const LOGICAL_ANIMATION_CHAIN: Readonly<Record<LogicalAnimationState, readonly string[]>> = {
  idle: ['Idle', 'DeepBreath', 'Pose', 'Walk'],
  walk: ['Walk', 'Hop', 'Idle'],
  run: ['Hop', 'Walk', 'Idle'],
  attack: ['Attack', 'Strike', 'Charge', 'Idle'],
  'special-attack': ['Shoot', 'Charge', 'Attack', 'Idle'],
  hurt: ['Hurt', 'Pain', 'Idle'],
  sleep: ['Sleep', 'EventSleep', 'Idle'],
  faint: ['Faint', 'Tumble', 'Hurt', 'Idle'],
  charge: ['Charge', 'Shake', 'Idle'],
  victory: ['Pose', 'Dance', 'Hop', 'Idle'],
};

/** Resolves a logical animation state to an imported SpriteAnimationSpec using explicit fallback. */
export function resolveSpriteAnimation(
  form: PokemonSpriteFormManifest,
  logicalState: LogicalAnimationState,
): ResolvedSpriteAnimation | null {
  const candidates = LOGICAL_ANIMATION_CHAIN[logicalState];
  for (let i = 0; i < candidates.length; i++) {
    const spec = form.animations[candidates[i]];
    if (spec && spec.durations.length > 0) {
      return {
        spec,
        usedFallback: i > 0,
      };
    }
  }
  const firstAvailable = Object.values(form.animations)[0];
  return firstAvailable ? { spec: firstAvailable, usedFallback: true } : null;
}

/**
 * Maps XZ movement vector to 8-way PMD SpriteCollab direction row:
 * 0=S(+Z), 1=SE(+X,+Z), 2=E(+X), 3=NE(+X,-Z), 4=N(-Z), 5=NW(-X,-Z), 6=W(-X), 7=SW(-X,+Z).
 */
export function vectorToPmdDirection(
  dx: number,
  dz: number,
  directionCount: number,
): PmdDirectionIndex {
  return cameraRelativeVectorToPmdDirection(dx, dz, directionCount, 0);
}

/**
 * Maps XZ movement vector relative to camera yaw into 8-way PMD SpriteCollab direction row.
 */
export function cameraRelativeVectorToPmdDirection(
  dx: number,
  dz: number,
  directionCount: number,
  cameraYawRadians = 0,
): PmdDirectionIndex {
  if (directionCount <= 1 || (Math.abs(dx) < 1e-4 && Math.abs(dz) < 1e-4)) {
    return 0;
  }
  const cos = Math.cos(-cameraYawRadians);
  const sin = Math.sin(-cameraYawRadians);
  const rx = dx * cos - dz * sin;
  const rz = dx * sin + dz * cos;
  const angle = Math.atan2(rx, rz); // 0 is +Z (South), +PI/2 is +X (East)
  const sector = Math.round(angle / (Math.PI / 4));
  const normalized = ((sector % 8) + 8) % 8;
  return (normalized % Math.max(1, directionCount)) as PmdDirectionIndex;
}

export function createInitialPlaybackState(
  form: PokemonSpriteFormManifest,
  logicalState: LogicalAnimationState = 'idle',
): SpritePlaybackState {
  const resolved = resolveSpriteAnimation(form, logicalState);
  return {
    logicalState,
    resolvedAnimationName: resolved?.spec.name ?? 'none',
    usedFallback: resolved?.usedFallback ?? true,
    direction: 0,
    frameIndex: 0,
    tickAccumulator: 0,
    speedMultiplier: 1,
    playing: true,
  };
}

/** Advances sprite animation state deterministically using PMD 60Hz tick durations. */
export function advanceSpritePlayback(
  state: SpritePlaybackState,
  form: PokemonSpriteFormManifest,
  deltaSeconds: number,
): SpritePlaybackState {
  if (!state.playing || deltaSeconds <= 0) {
    return state;
  }

  const resolved = resolveSpriteAnimation(form, state.logicalState);
  if (!resolved || resolved.spec.durations.length === 0) {
    return state;
  }

  const durations = resolved.spec.durations;
  let frameIndex = state.frameIndex % durations.length;
  let acc = state.tickAccumulator + deltaSeconds * 60 * Math.max(0.1, state.speedMultiplier);

  let guard = 0;
  while (acc >= (durations[frameIndex] || 4) && guard < 32) {
    acc -= durations[frameIndex] || 4;
    frameIndex = (frameIndex + 1) % durations.length;
    guard++;
  }

  return {
    ...state,
    resolvedAnimationName: resolved.spec.name,
    usedFallback: resolved.usedFallback,
    frameIndex,
    tickAccumulator: acc,
  };
}
