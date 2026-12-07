import { SeedValue } from '../../domain';

function hashCoords2D(seed: SeedValue, ix: number, iy: number): number {
  let h = (seed ^ Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Deterministic 2D value noise returning values in [0, 1]. */
export function valueNoise2D(seed: SeedValue, x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;

  const u = smoothstep(fx);
  const v = smoothstep(fy);

  const n00 = hashCoords2D(seed, ix, iy);
  const n10 = hashCoords2D(seed, ix + 1, iy);
  const n01 = hashCoords2D(seed, ix, iy + 1);
  const n11 = hashCoords2D(seed, ix + 1, iy + 1);

  return lerp(lerp(n00, n10, u), lerp(n01, n11, u), v);
}

export interface FbmOptions {
  readonly octaves?: number;
  readonly persistence?: number;
  readonly lacunarity?: number;
}

/** Deterministic Fractal Brownian Motion (fBm) in [0, 1]. */
export function fbm2D(seed: SeedValue, x: number, y: number, options: FbmOptions = {}): number {
  const octaves = Math.max(1, Math.min(8, Math.trunc(options.octaves ?? 4)));
  const persistence = options.persistence ?? 0.5;
  const lacunarity = options.lacunarity ?? 2.0;

  let total = 0;
  let amplitude = 1;
  let frequency = 1;
  let maxAmplitude = 0;

  for (let i = 0; i < octaves; i++) {
    total += valueNoise2D(seed, x * frequency, y * frequency) * amplitude;
    maxAmplitude += amplitude;
    amplitude *= persistence;
    frequency *= lacunarity;
  }

  return maxAmplitude > 0 ? total / maxAmplitude : 0;
}
