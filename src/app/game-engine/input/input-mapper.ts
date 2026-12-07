import {
  DEFAULT_INPUT_BINDINGS,
  InputBindingProfile,
  MovementVector2D,
} from './input-binding.model';

/** Returns true if a keyboard event targets a text input, select, textarea, or open modal. */
export function shouldIgnoreGameKeyEvent(
  targetTagName: string | undefined,
  hasOpenModal = false,
): boolean {
  if (hasOpenModal) {
    return true;
  }
  const tag = (targetTagName ?? '').toUpperCase();
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}

/** Computes a normalized 8-direction XZ movement vector from pressed keys. */
export function resolveMovementVector(
  pressedKeys: ReadonlySet<string>,
  bindings: InputBindingProfile = DEFAULT_INPUT_BINDINGS,
): MovementVector2D {
  const hasAny = (keys: readonly string[]) => keys.some((k) => pressedKeys.has(k));
  const rawX = (hasAny(bindings.moveRight) ? 1 : 0) - (hasAny(bindings.moveLeft) ? 1 : 0);
  const rawZ = (hasAny(bindings.moveDown) ? 1 : 0) - (hasAny(bindings.moveUp) ? 1 : 0);
  if (rawX === 0 && rawZ === 0) {
    return { x: 0, z: 0 };
  }
  const len = Math.hypot(rawX, rawZ);
  return {
    x: rawX / len,
    z: rawZ / len,
  };
}
