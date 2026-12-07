import { Bounds2D, RandomStream, Vec2, vec2 } from '../../domain';
import { DensityPoint } from '../models/procedural-contracts.model';

export interface WeightedOption<T> {
  readonly value: T;
  readonly weight: number;
}

/** Selects one item deterministically using positive weights. */
export function pickWeighted<T>(
  rng: RandomStream,
  options: readonly WeightedOption<T>[],
): T | null {
  let totalWeight = 0;
  for (const opt of options) {
    if (Number.isFinite(opt.weight) && opt.weight > 0) {
      totalWeight += opt.weight;
    }
  }
  if (totalWeight <= 0) {
    return null;
  }

  let cursor = rng.nextFloat() * totalWeight;
  for (const opt of options) {
    if (!Number.isFinite(opt.weight) || opt.weight <= 0) {
      continue;
    }
    cursor -= opt.weight;
    if (cursor <= 0) {
      return opt.value;
    }
  }

  return options[options.length - 1]?.value ?? null;
}

/** Evaluates a piecewise-linear density curve for t in [0, 1]. */
export function sampleDensityCurve(curve: readonly DensityPoint[], t: number): number {
  if (curve.length === 0) {
    return 0;
  }
  const clampedT = Math.max(0, Math.min(1, t));
  const sorted = [...curve].sort((a, b) => a.t - b.t);

  if (clampedT <= sorted[0].t) {
    return sorted[0].density;
  }
  const last = sorted[sorted.length - 1];
  if (clampedT >= last.t) {
    return last.density;
  }

  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (clampedT >= a.t && clampedT <= b.t) {
      const span = b.t - a.t;
      const alpha = span > 0 ? (clampedT - a.t) / span : 0;
      return a.density + (b.density - a.density) * alpha;
    }
  }
  return last.density;
}

/** Generates deterministic jittered grid points inside 2D bounds. */
export function generateJitteredGridPoints(
  rng: RandomStream,
  bounds: Bounds2D,
  cellSize: number,
  jitterFactor = 0.75,
): readonly Vec2[] {
  const safeCell = Math.max(0.5, cellSize);
  const safeJitter = Math.max(0, Math.min(1, jitterFactor));
  const points: Vec2[] = [];

  for (let x = bounds.minX; x < bounds.maxX; x += safeCell) {
    for (let y = bounds.minY; y < bounds.maxY; y += safeCell) {
      const ox = (0.5 + (rng.nextFloat() - 0.5) * safeJitter) * safeCell;
      const oy = (0.5 + (rng.nextFloat() - 0.5) * safeJitter) * safeCell;
      const px = Math.min(bounds.maxX, x + ox);
      const py = Math.min(bounds.maxY, y + oy);
      points.push(vec2(Number(px.toFixed(4)), Number(py.toFixed(4))));
    }
  }

  return points;
}
