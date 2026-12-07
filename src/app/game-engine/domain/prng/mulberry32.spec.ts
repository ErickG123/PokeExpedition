import { createSeedValue } from '../models/identifiers.model';
import { createDerivedRandomStream, createRandomStream, normalizeSeedInput } from './mulberry32';

describe('Mulberry32 PRNG & Stream Derivation', () => {
  it('normalizes string and numeric seeds deterministically', () => {
    expect(normalizeSeedInput('forest-alpha')).toBe(normalizeSeedInput('forest-alpha'));
    expect(normalizeSeedInput('forest-alpha')).not.toBe(normalizeSeedInput('forest-beta'));
    expect(normalizeSeedInput('   ')).toBe(normalizeSeedInput('default-seed'));
  });

  it('produces identical sequences for the same seed and independent derived streams', () => {
    const a = createRandomStream('expedition-42');
    const b = createRandomStream('expedition-42');

    const seqA = Array.from({ length: 10 }, () => a.nextFloat());
    const seqB = Array.from({ length: 10 }, () => b.nextFloat());
    expect(seqA).toEqual(seqB);

    const baseSeed = createSeedValue(42);
    const biomeStream = createDerivedRandomStream(baseSeed, 'biome', 'chunk_0_0', 1);
    const lootStream = createDerivedRandomStream(baseSeed, 'loot', 'chunk_0_0', 1);
    const v2Stream = createDerivedRandomStream(baseSeed, 'biome', 'chunk_0_0', 2);

    expect(biomeStream.nextInt(0, 1000)).not.toBe(lootStream.nextInt(0, 1000));
    expect(biomeStream.getState().seed).not.toBe(v2Stream.getState().seed);
  });
});
