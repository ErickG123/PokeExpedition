import { describe, expect, it } from 'vitest';
import {
  InputController,
  resolveMovementVector,
  resolveVirtualJoystickVector,
  screenInputToWorldVector,
} from './input-mapper';

describe('InputController & Camera-Relative Movement (EXP-03)', () => {
  it('normalizes diagonal keyboard vectors and clears inputs on blur/pause', () => {
    const ctrl = new InputController();
    ctrl.setKeyDown('w');
    ctrl.setKeyDown('d');

    const diag = ctrl.getMovementVector();
    expect(Math.hypot(diag.x, diag.z)).toBeCloseTo(1, 5);
    expect(diag.x).toBeGreaterThan(0);
    expect(diag.z).toBeLessThan(0);

    ctrl.clearAll();
    expect(ctrl.getMovementVector()).toEqual({ x: 0, z: 0 });
  });

  it('rotates screen vector by camera yaw and applies joystick deadzone', () => {
    const rotated = screenInputToWorldVector(1, 0, Math.PI / 2);
    expect(rotated.x).toBeCloseTo(0, 5);
    expect(rotated.z).toBeCloseTo(1, 5);

    expect(resolveVirtualJoystickVector(2, 2, 40, 0.2)).toEqual({ x: 0, z: 0 });
    const active = resolveVirtualJoystickVector(30, 0, 40, 0.2);
    expect(active.x).toBeCloseTo(1, 5);
    expect(active.z).toBeCloseTo(0, 5);

    const keys = new Set(['a']);
    const left = resolveMovementVector(keys);
    expect(left).toEqual({ x: -1, z: 0 });
  });
});
