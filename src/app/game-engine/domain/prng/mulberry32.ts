import { SeedValue, createSeedValue } from '../models/identifiers.model';
import { PrngState, RandomStream } from '../models/random.model';

/** FNV-1a 32-bit hash for normalizing seed strings and deriving stream namespaces. */
export function hashString32(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Normalizes a numeric or string seed into a deterministic 32-bit SeedValue. */
export function normalizeSeedInput(seed: SeedValue | string | number): SeedValue {
  if (typeof seed === 'string') {
    const trimmed = seed.trim();
    return createSeedValue(hashString32(trimmed.length > 0 ? trimmed : 'default-seed'));
  }
  return createSeedValue(seed);
}

/** Derives an independent 32-bit seed for a given namespace, sub-key/chunk, and version. */
export function deriveSeed(
  baseSeed: SeedValue,
  namespace: string,
  subKey: string,
  version: number,
): SeedValue {
  const composite = `${baseSeed >>> 0}:${namespace}:${subKey}:v${Math.trunc(version)}`;
  return createSeedValue(hashString32(composite));
}

/**
 * Deterministic 32-bit Mulberry32 PRNG stream.
 * Never uses Math.random() or implicit system clocks.
 */
export class Mulberry32RandomStream implements RandomStream {
  private readonly seed: SeedValue;
  private state: number;

  constructor(seed: SeedValue, initialState?: number) {
    this.seed = seed;
    this.state = (initialState ?? seed) >>> 0;
  }

  nextFloat(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  nextInt(minInclusive: number, maxExclusive: number): number {
    const min = Math.trunc(minInclusive);
    const max = Math.trunc(maxExclusive);
    if (max <= min) {
      return min;
    }
    return min + Math.floor(this.nextFloat() * (max - min));
  }

  getState(): PrngState {
    return {
      seed: this.seed,
      state: this.state >>> 0,
    };
  }
}

export function createRandomStream(seed: SeedValue | string | number): Mulberry32RandomStream {
  return new Mulberry32RandomStream(normalizeSeedInput(seed));
}

export function restoreRandomStream(prngState: PrngState): Mulberry32RandomStream {
  return new Mulberry32RandomStream(prngState.seed, prngState.state);
}

export function createDerivedRandomStream(
  baseSeed: SeedValue,
  namespace: string,
  subKey: string,
  version = 1,
): Mulberry32RandomStream {
  return new Mulberry32RandomStream(deriveSeed(baseSeed, namespace, subKey, version));
}
