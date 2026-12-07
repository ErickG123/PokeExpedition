export type GameActionKey = 'moveUp' | 'moveDown' | 'moveLeft' | 'moveRight' | 'interact' | 'pause';

export interface InputBindingProfile {
  readonly moveUp: readonly string[];
  readonly moveDown: readonly string[];
  readonly moveLeft: readonly string[];
  readonly moveRight: readonly string[];
  readonly interact: readonly string[];
  readonly pause: readonly string[];
}

export const DEFAULT_INPUT_BINDINGS: InputBindingProfile = {
  moveUp: ['w', 'arrowup'],
  moveDown: ['s', 'arrowdown'],
  moveLeft: ['a', 'arrowleft'],
  moveRight: ['d', 'arrowright'],
  interact: ['e', 'enter'],
  pause: ['p', 'escape'],
};

export interface MovementVector2D {
  readonly x: number;
  readonly z: number;
}
