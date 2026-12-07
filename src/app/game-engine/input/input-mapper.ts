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

/** Rotates a normalized 2D screen movement vector by camera yaw into world XZ coordinates. */
export function screenInputToWorldVector(
  screenX: number,
  screenZ: number,
  cameraYawRadians = 0,
): MovementVector2D {
  const len = Math.hypot(screenX, screenZ);
  if (len < 1e-4) {
    return { x: 0, z: 0 };
  }
  const nx = screenX / len;
  const nz = screenZ / len;
  if (Math.abs(cameraYawRadians) < 1e-6) {
    return { x: nx, z: nz };
  }
  const cos = Math.cos(cameraYawRadians);
  const sin = Math.sin(cameraYawRadians);
  return {
    x: nx * cos - nz * sin,
    z: nx * sin + nz * cos,
  };
}

/** Computes a normalized 8-direction XZ movement vector from pressed keys. */
export function resolveMovementVector(
  pressedKeys: ReadonlySet<string>,
  bindings: InputBindingProfile = DEFAULT_INPUT_BINDINGS,
  cameraYawRadians = 0,
): MovementVector2D {
  const hasAny = (keys: readonly string[]) => keys.some((k) => pressedKeys.has(k));
  const rawX = (hasAny(bindings.moveRight) ? 1 : 0) - (hasAny(bindings.moveLeft) ? 1 : 0);
  const rawZ = (hasAny(bindings.moveDown) ? 1 : 0) - (hasAny(bindings.moveUp) ? 1 : 0);
  return screenInputToWorldVector(rawX, rawZ, cameraYawRadians);
}

/** Resolves virtual joystick pointer offset into a deadzone-filtered normalized vector. */
export function resolveVirtualJoystickVector(
  deltaX: number,
  deltaY: number,
  maxRadius: number,
  deadzoneRatio = 0.16,
  cameraYawRadians = 0,
): MovementVector2D {
  const safeRadius = Math.max(1, maxRadius);
  const dist = Math.hypot(deltaX, deltaY);
  if (dist / safeRadius <= deadzoneRatio) {
    return { x: 0, z: 0 };
  }
  return screenInputToWorldVector(deltaX, deltaY, cameraYawRadians);
}

/** Pure input state controller handling keyboard + virtual joystick + focus/pause clearing. */
export class InputController {
  private readonly pressedKeys = new Set<string>();
  private joystickVector: MovementVector2D = { x: 0, z: 0 };

  setKeyDown(key: string): void {
    this.pressedKeys.add(key.toLowerCase());
  }

  setKeyUp(key: string): boolean {
    return this.pressedKeys.delete(key.toLowerCase());
  }

  setJoystickVector(vector: MovementVector2D): void {
    this.joystickVector = vector;
  }

  clearAll(): void {
    this.pressedKeys.clear();
    this.joystickVector = { x: 0, z: 0 };
  }

  hasActiveInput(): boolean {
    return this.pressedKeys.size > 0 || this.joystickVector.x !== 0 || this.joystickVector.z !== 0;
  }

  getMovementVector(
    bindings: InputBindingProfile = DEFAULT_INPUT_BINDINGS,
    cameraYawRadians = 0,
  ): MovementVector2D {
    const keyVec = resolveMovementVector(this.pressedKeys, bindings, cameraYawRadians);
    if (keyVec.x !== 0 || keyVec.z !== 0) {
      return keyVec;
    }
    return this.joystickVector;
  }
}
