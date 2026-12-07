import { SeedValue } from './identifiers.model';

/** Serializable state of an independent PRNG stream. */
export interface PrngState {
  readonly seed: SeedValue;
  readonly state: number;
}

/** Injectable deterministic random stream contract. */
export interface RandomStream {
  nextFloat(): number;
  nextInt(minInclusive: number, maxExclusive: number): number;
  getState(): PrngState;
}
