import { createSeedValue } from '../../domain';
import { STRUCTURE_PRESETS, generateStructureDescriptor, generateVillageDemoSet } from '../index';

describe('Procedural Structure Generators & Village Demo', () => {
  it('generates all 9 modular structures with ground pivot y=0 and deterministic hashes', () => {
    expect(STRUCTURE_PRESETS.length).toBe(9);
    const seed = createSeedValue(707);

    for (const preset of STRUCTURE_PRESETS) {
      const a = generateStructureDescriptor(preset.id, preset.recipe, seed);
      const b = generateStructureDescriptor(preset.id, preset.recipe, seed);

      expect(a.definition.bounds.min.y).toBe(0);
      expect(a.definition.descriptorHash).toBe(b.definition.descriptorHash);
      expect(a.footprint.maxX).toBeGreaterThan(a.footprint.minX);
    }
  });

  it('validates navigable bridge, solid fence, reachable cabin entry, and open/closed states', () => {
    const seed = createSeedValue(1);
    const bridgePreset = STRUCTURE_PRESETS.find((p) => p.id === 'bridge')!;
    const bridge = generateStructureDescriptor('bridge', bridgePreset.recipe, seed);
    expect(bridge.definition.collider.solid).toBe(false);
    expect(bridge.walkableDeckHeight).toBeGreaterThan(0);

    const fencePreset = STRUCTURE_PRESETS.find((p) => p.id === 'fence')!;
    const fence = generateStructureDescriptor('fence', fencePreset.recipe, seed);
    expect(fence.definition.collider.solid).toBe(true);

    const cabinPreset = STRUCTURE_PRESETS.find((p) => p.id === 'cabin')!;
    const cabinClosed = generateStructureDescriptor('cabin', cabinPreset.recipe, seed);
    const cabinOpen = generateStructureDescriptor(
      'cabin',
      { ...cabinPreset.recipe, params: { ...cabinPreset.recipe.params, open: 1 } },
      seed,
    );
    expect(cabinClosed.entryPoint).toBeDefined();
    expect(cabinClosed.entryPoint!.z).toBeGreaterThan(cabinClosed.footprint.maxY);
    expect(cabinClosed.visualState).toBe('closed');
    expect(cabinOpen.visualState).toBe('open');
    expect(cabinOpen.definition.descriptorHash).not.toBe(cabinClosed.definition.descriptorHash);
  });

  it('composes a non-overlapping deterministic Village Demo set', () => {
    const village = generateVillageDemoSet(createSeedValue(2026));
    expect(village.length).toBe(12);

    // Check pairwise footprint separation in world coordinates
    for (let i = 0; i < village.length; i++) {
      const a = village[i];
      const aMinX = a.position.x + a.descriptor.footprint.minX;
      const aMaxX = a.position.x + a.descriptor.footprint.maxX;
      const aMinZ = a.position.z + a.descriptor.footprint.minY;
      const aMaxZ = a.position.z + a.descriptor.footprint.maxY;

      for (let j = i + 1; j < village.length; j++) {
        const b = village[j];
        const bMinX = b.position.x + b.descriptor.footprint.minX;
        const bMaxX = b.position.x + b.descriptor.footprint.maxX;
        const bMinZ = b.position.z + b.descriptor.footprint.minY;
        const bMaxZ = b.position.z + b.descriptor.footprint.maxY;

        const overlaps = aMinX < bMaxX && aMaxX > bMinX && aMinZ < bMaxZ && aMaxZ > bMinZ;
        expect(overlaps, `Village overlap between ${a.id} and ${b.id}`).toBe(false);
      }
    }
  });
});
