import { SeedValue } from '../../domain';
import { PeriodicFbmOptions } from './texture.model';

function wrapMod(n: number, period: number): number {
  const m = n % period;
  return m < 0 ? m + period : m;
}

function hashPeriodicCoords(
  seed: SeedValue,
  ix: number,
  iy: number,
  periodX: number,
  periodY: number,
): number {
  const wx = wrapMod(ix, periodX);
  const wy = wrapMod(iy, periodY);
  let h = (seed ^ Math.imul(wx, 374761393) ^ Math.imul(wy, 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Tileable 2D value noise with exact integer period wrapping.
 * Sampling at (x + periodX, y) or (x, y + periodY) produces identical values.
 */
export function periodicValueNoise2D(
  seed: SeedValue,
  x: number,
  y: number,
  periodX: number,
  periodY: number,
): number {
  const px = Math.max(1, Math.trunc(periodX));
  const py = Math.max(1, Math.trunc(periodY));

  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;

  const u = smoothstep(fx);
  const v = smoothstep(fy);

  const n00 = hashPeriodicCoords(seed, ix, iy, px, py);
  const n10 = hashPeriodicCoords(seed, ix + 1, iy, px, py);
  const n01 = hashPeriodicCoords(seed, ix, iy + 1, px, py);
  const n11 = hashPeriodicCoords(seed, ix + 1, iy + 1, px, py);

  return lerp(lerp(n00, n10, u), lerp(n01, n11, u), v);
}

/**
 * Tileable fBm where each octave scales period by integer lacunarity (default 2)
 * so seamless periodicity is preserved across all octaves.
 */
export function periodicFbm2D(
  seed: SeedValue,
  u: number,
  v: number,
  basePeriod: number,
  options: PeriodicFbmOptions = {},
): number {
  const octaves = Math.max(1, Math.min(6, Math.trunc(options.octaves ?? 3)));
  const persistence = options.persistence ?? 0.5;
  const lacunarity = Math.max(1, Math.round(options.lacunarity ?? 2));
  const safeBase = Math.max(1, Math.trunc(basePeriod));

  let total = 0;
  let amplitude = 1;
  let freq = 1;
  let maxAmp = 0;

  for (let i = 0; i < octaves; i++) {
    const period = safeBase * freq;
    total += periodicValueNoise2D(seed, u * period, v * period, period, period) * amplitude;
    maxAmp += amplitude;
    amplitude *= persistence;
    freq *= lacunarity;
  }

  return maxAmp > 0 ? total / maxAmp : 0;
}
