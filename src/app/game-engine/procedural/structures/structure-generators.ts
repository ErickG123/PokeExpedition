import { SeedValue, canonicalStringify, createSeedValue, hashString32, vec3 } from '../../domain';
import {
  AssetDefinition,
  AssetRecipe,
  GeometricPrimitiveDescriptor,
} from '../models/procedural-contracts.model';
import { STRUCTURE_PRESETS } from './structure-presets';
import { StructureDescriptor, StructurePresetId, VillagePlacement } from './structure.model';

function r4(n: number): number {
  return Number(n.toFixed(4));
}

function finalizeDefinition(
  id: string,
  recipe: AssetRecipe,
  min: readonly [number, number, number],
  max: readonly [number, number, number],
  collider: AssetDefinition['collider'],
  primitives: readonly GeometricPrimitiveDescriptor[],
): AssetDefinition {
  const raw = {
    id,
    recipe,
    bounds: { min: vec3(min[0], min[1], min[2]), max: vec3(max[0], max[1], max[2]) },
    collider,
    estimatedTriangles: primitives.length * 14,
    primitives,
  };
  const descriptorHash = hashString32(canonicalStringify(raw)).toString(16).padStart(8, '0');
  return { ...raw, descriptorHash };
}

export function generateStructureDescriptor(
  presetId: StructurePresetId,
  recipe: AssetRecipe,
  _seed: SeedValue,
): StructureDescriptor {
  const w = Math.max(0.4, recipe.params['width'] ?? 1.8);
  const d = Math.max(0.25, recipe.params['depth'] ?? 1.2);
  const h = Math.max(0.5, recipe.params['height'] ?? 1.6);
  const isOpen = (recipe.params['open'] ?? 0) >= 0.5;

  switch (presetId) {
    case 'cabin': {
      const wallH = r4(h * 0.65);
      const roofH = r4(h * 0.45);
      const halfW = r4(w * 0.5);
      const halfD = r4(d * 0.5);
      const primitives: GeometricPrimitiveDescriptor[] = [
        // Stone foundation slightly wider, zero z-fighting
        {
          kind: 'box',
          dimensions: [r4(w + 0.14), 0.18, r4(d + 0.14)],
          position: vec3(0, 0.09, 0),
          rotationRadians: vec3(0, 0, 0),
          colorHex: '#5f686e',
          roughness: 0.92,
          metalness: 0.04,
        },
        // Timber walls
        {
          kind: 'box',
          dimensions: [w, wallH, d],
          position: vec3(0, r4(0.18 + wallH * 0.5), 0),
          rotationRadians: vec3(0, 0, 0),
          colorHex: '#8a603b',
          roughness: 0.88,
          metalness: 0.02,
        },
        // Pitched pyramid roof
        {
          kind: 'cone',
          dimensions: [r4(Math.max(w, d) * 0.82), roofH, 4],
          position: vec3(0, r4(0.18 + wallH + roofH * 0.5), 0),
          rotationRadians: vec3(0, r4(Math.PI / 4), 0),
          colorHex: '#8f3b31',
          roughness: 0.82,
          metalness: 0.03,
        },
        // Front door (offset +0.04 in Z to prevent z-fighting)
        {
          kind: 'box',
          dimensions: [0.64, 1.05, 0.08],
          position: vec3(isOpen ? 0.34 : 0, 0.72, r4(halfD + 0.04)),
          rotationRadians: vec3(0, isOpen ? 1.25 : 0, 0),
          colorHex: '#4d311b',
          roughness: 0.85,
          metalness: 0.05,
        },
        // Side window
        {
          kind: 'box',
          dimensions: [0.08, 0.45, 0.5],
          position: vec3(r4(halfW + 0.04), r4(0.18 + wallH * 0.55), 0),
          rotationRadians: vec3(0, 0, 0),
          colorHex: '#8ed3f2',
          roughness: 0.25,
          metalness: 0.1,
        },
      ];

      const def = finalizeDefinition(
        recipe.id,
        recipe,
        [-halfW - 0.1, 0, -halfD - 0.1],
        [halfW + 0.1, r4(0.18 + wallH + roofH), halfD + 0.1],
        { kind: 'aabb', halfExtents: { x: halfW, y: halfD }, solid: true },
        primitives,
      );

      return {
        definition: def,
        footprint: { minX: -halfW, minY: -halfD, maxX: halfW, maxY: halfD },
        entryPoint: vec3(0, 0, r4(halfD + 0.85)),
        interactiveZone: {
          minX: -0.7,
          minY: halfD,
          maxX: 0.7,
          maxY: r4(halfD + 1.1),
        },
        sockets: [vec3(0, 0, r4(halfD + 0.85))],
        visualState: isOpen ? 'open' : 'closed',
      };
    }

    case 'bridge': {
      const segments = Math.max(3, Math.round(recipe.params['segments'] ?? 6));
      const deckH = 0.28;
      const halfW = r4(w * 0.5);
      const halfD = r4(d * 0.5);
      const plankLen = r4((d - 0.15) / segments);
      const primitives: GeometricPrimitiveDescriptor[] = [];

      for (let i = 0; i < segments; i++) {
        const pz = r4(-halfD + (i + 0.5) * (d / segments));
        primitives.push({
          kind: 'box',
          dimensions: [w, 0.1, plankLen],
          position: vec3(0, deckH, pz),
          rotationRadians: vec3(0, 0, 0),
          colorHex: i % 2 === 0 ? '#785130' : '#6b4728',
          roughness: 0.88,
          metalness: 0.02,
        });
      }

      // 4 corner posts + side rails
      for (const sx of [-halfW + 0.08, halfW - 0.08]) {
        for (const sz of [-halfD + 0.12, halfD - 0.12]) {
          primitives.push({
            kind: 'cylinder',
            dimensions: [0.07, 0.08, h, 6],
            position: vec3(r4(sx), r4(h * 0.5), r4(sz)),
            rotationRadians: vec3(0, 0, 0),
            colorHex: '#4f341d',
            roughness: 0.9,
            metalness: 0.02,
          });
        }
        primitives.push({
          kind: 'box',
          dimensions: [0.08, 0.08, d],
          position: vec3(r4(sx), r4(h * 0.88), 0),
          rotationRadians: vec3(0, 0, 0),
          colorHex: '#5c3d23',
          roughness: 0.88,
          metalness: 0.02,
        });
      }

      const def = finalizeDefinition(
        recipe.id,
        recipe,
        [-halfW, 0, -halfD],
        [halfW, h, halfD],
        // Bridge deck is navigable (non-solid collider)
        { kind: 'none', solid: false },
        primitives,
      );

      return {
        definition: def,
        footprint: { minX: -halfW, minY: -halfD, maxX: halfW, maxY: halfD },
        entryPoint: vec3(0, deckH, r4(halfD + 0.4)),
        walkableDeckHeight: deckH,
        sockets: [vec3(0, deckH, -halfD), vec3(0, deckH, halfD)],
      };
    }

    case 'fence': {
      const segments = Math.max(1, Math.round(recipe.params['segments'] ?? 2));
      const halfW = r4(w * 0.5);
      const halfD = r4(d * 0.5);
      const primitives: GeometricPrimitiveDescriptor[] = [];

      for (let i = 0; i <= segments; i++) {
        const px = r4(-halfW + (i / segments) * w);
        primitives.push({
          kind: 'box',
          dimensions: [0.14, h, 0.14],
          position: vec3(px, r4(h * 0.5), 0),
          rotationRadians: vec3(0, 0, 0),
          colorHex: '#5c3d23',
          roughness: 0.9,
          metalness: 0.02,
        });
      }
      primitives.push(
        {
          kind: 'box',
          dimensions: [w, 0.1, 0.08],
          position: vec3(0, r4(h * 0.72), 0),
          rotationRadians: vec3(0, 0, 0),
          colorHex: '#785130',
          roughness: 0.88,
          metalness: 0.02,
        },
        {
          kind: 'box',
          dimensions: [w, 0.1, 0.08],
          position: vec3(0, r4(h * 0.36), 0),
          rotationRadians: vec3(0, 0, 0),
          colorHex: '#785130',
          roughness: 0.88,
          metalness: 0.02,
        },
      );

      const def = finalizeDefinition(
        recipe.id,
        recipe,
        [-halfW - 0.07, 0, -halfD],
        [halfW + 0.07, h, halfD],
        { kind: 'aabb', halfExtents: { x: halfW, y: 0.15 }, solid: true },
        primitives,
      );

      return {
        definition: def,
        footprint: { minX: -halfW, minY: -0.15, maxX: halfW, maxY: 0.15 },
        sockets: [vec3(-halfW, 0, 0), vec3(halfW, 0, 0)],
      };
    }

    case 'chest': {
      const halfW = r4(w * 0.5);
      const halfD = r4(d * 0.5);
      const baseH = r4(h * 0.58);
      const lidH = r4(h * 0.36);

      const primitives: GeometricPrimitiveDescriptor[] = [
        {
          kind: 'box',
          dimensions: [w, baseH, d],
          position: vec3(0, r4(baseH * 0.5), 0),
          rotationRadians: vec3(0, 0, 0),
          colorHex: '#784c26',
          roughness: 0.82,
          metalness: 0.1,
        },
        {
          kind: 'box',
          dimensions: [r4(w + 0.04), lidH, r4(d + 0.04)],
          position: vec3(
            0,
            r4(baseH + (isOpen ? lidH * 0.85 : lidH * 0.5)),
            isOpen ? r4(-halfD * 0.45) : 0,
          ),
          rotationRadians: vec3(isOpen ? -0.9 : 0, 0, 0),
          colorHex: '#946133',
          roughness: 0.78,
          metalness: 0.12,
        },
        {
          kind: 'box',
          dimensions: [0.14, 0.16, 0.08],
          position: vec3(0, r4(baseH * 0.85), r4(halfD + 0.04)),
          rotationRadians: vec3(0, 0, 0),
          colorHex: '#e0b345',
          roughness: 0.35,
          metalness: 0.7,
        },
      ];

      const def = finalizeDefinition(
        recipe.id,
        recipe,
        [-halfW, 0, -halfD],
        [halfW, h, halfD],
        { kind: 'aabb', halfExtents: { x: halfW, y: halfD }, solid: true },
        primitives,
      );

      return {
        definition: def,
        footprint: { minX: -halfW, minY: -halfD, maxX: halfW, maxY: halfD },
        interactiveZone: {
          minX: -halfW - 0.5,
          minY: -halfD - 0.5,
          maxX: halfW + 0.5,
          maxY: halfD + 0.8,
        },
        sockets: [vec3(0, 0, r4(halfD + 0.5))],
        visualState: isOpen ? 'open' : 'closed',
      };
    }

    case 'portal': {
      const halfW = r4(w * 0.5);
      const halfD = r4(d * 0.5);
      const pillarW = 0.36;
      const primitives: GeometricPrimitiveDescriptor[] = [
        {
          kind: 'box',
          dimensions: [pillarW, h, d],
          position: vec3(r4(-halfW + pillarW * 0.5), r4(h * 0.5), 0),
          rotationRadians: vec3(0, 0, 0),
          colorHex: '#5a6369',
          roughness: 0.88,
          metalness: 0.08,
        },
        {
          kind: 'box',
          dimensions: [pillarW, h, d],
          position: vec3(r4(halfW - pillarW * 0.5), r4(h * 0.5), 0),
          rotationRadians: vec3(0, 0, 0),
          colorHex: '#5a6369',
          roughness: 0.88,
          metalness: 0.08,
        },
        {
          kind: 'box',
          dimensions: [r4(w + 0.25), 0.36, r4(d + 0.1)],
          position: vec3(0, r4(h + 0.18), 0),
          rotationRadians: vec3(0, 0, 0),
          colorHex: '#6c767d',
          roughness: 0.85,
          metalness: 0.1,
        },
        // Glowing portal core
        {
          kind: 'box',
          dimensions: [r4(w - pillarW * 2 - 0.06), r4(h - 0.2), 0.12],
          position: vec3(0, r4(h * 0.5), 0),
          rotationRadians: vec3(0, 0, 0),
          colorHex: '#4ec7e8',
          roughness: 0.2,
          metalness: 0.4,
        },
      ];

      const def = finalizeDefinition(
        recipe.id,
        recipe,
        [-halfW - 0.12, 0, -halfD],
        [halfW + 0.12, r4(h + 0.36), halfD],
        { kind: 'none', solid: false },
        primitives,
      );

      return {
        definition: def,
        footprint: { minX: -halfW, minY: -halfD, maxX: halfW, maxY: halfD },
        entryPoint: vec3(0, 0, r4(halfD + 0.6)),
        interactiveZone: { minX: -halfW, minY: -halfD - 0.5, maxX: halfW, maxY: halfD + 0.5 },
        sockets: [vec3(0, 0, r4(halfD + 0.6))],
      };
    }

    case 'signpost': {
      const def = finalizeDefinition(
        recipe.id,
        recipe,
        [-0.45, 0, -0.15],
        [0.45, h, 0.15],
        { kind: 'circle', radius: 0.35, solid: true },
        [
          {
            kind: 'cylinder',
            dimensions: [0.08, 0.1, h, 6],
            position: vec3(0, r4(h * 0.5), 0),
            rotationRadians: vec3(0, 0, 0),
            colorHex: '#5c3d23',
            roughness: 0.9,
            metalness: 0.02,
          },
          {
            kind: 'box',
            dimensions: [w, 0.46, 0.1],
            position: vec3(0, r4(h * 0.78), 0.08),
            rotationRadians: vec3(0, 0, 0),
            colorHex: '#8a603b',
            roughness: 0.85,
            metalness: 0.02,
          },
        ],
      );
      return {
        definition: def,
        footprint: { minX: -0.45, minY: -0.2, maxX: 0.45, maxY: 0.2 },
        interactiveZone: { minX: -0.7, minY: -0.7, maxX: 0.7, maxY: 0.7 },
        sockets: [vec3(0, 0, 0.5)],
      };
    }

    case 'well': {
      const radius = r4(w * 0.5);
      const def = finalizeDefinition(
        recipe.id,
        recipe,
        [-radius, 0, -radius],
        [radius, h, radius],
        { kind: 'circle', radius, solid: true },
        [
          {
            kind: 'cylinder',
            dimensions: [radius, r4(radius * 1.05), 0.75, 10],
            position: vec3(0, 0.375, 0),
            rotationRadians: vec3(0, 0, 0),
            colorHex: '#6c767d',
            roughness: 0.92,
            metalness: 0.04,
          },
          {
            kind: 'cylinder',
            dimensions: [r4(radius * 0.82), r4(radius * 0.82), 0.1, 10],
            position: vec3(0, 0.52, 0),
            rotationRadians: vec3(0, 0, 0),
            colorHex: '#2c78a8',
            roughness: 0.2,
            metalness: 0.1,
          },
          {
            kind: 'cone',
            dimensions: [r4(radius * 1.15), 0.65, 4],
            position: vec3(0, r4(h - 0.32), 0),
            rotationRadians: vec3(0, r4(Math.PI / 4), 0),
            colorHex: '#8f3b31',
            roughness: 0.85,
            metalness: 0.03,
          },
        ],
      );
      return {
        definition: def,
        footprint: { minX: -radius, minY: -radius, maxX: radius, maxY: radius },
        interactiveZone: {
          minX: -radius - 0.4,
          minY: -radius - 0.4,
          maxX: radius + 0.4,
          maxY: radius + 0.4,
        },
        sockets: [vec3(0, 0, r4(radius + 0.5))],
      };
    }

    case 'bench': {
      const halfW = r4(w * 0.5);
      const halfD = r4(d * 0.5);
      const def = finalizeDefinition(
        recipe.id,
        recipe,
        [-halfW, 0, -halfD],
        [halfW, h, halfD],
        { kind: 'aabb', halfExtents: { x: halfW, y: halfD }, solid: true },
        [
          {
            kind: 'box',
            dimensions: [w, 0.1, d],
            position: vec3(0, 0.42, 0),
            rotationRadians: vec3(0, 0, 0),
            colorHex: '#8a603b',
            roughness: 0.85,
            metalness: 0.02,
          },
          {
            kind: 'box',
            dimensions: [0.12, 0.42, r4(d * 0.85)],
            position: vec3(r4(-halfW + 0.16), 0.21, 0),
            rotationRadians: vec3(0, 0, 0),
            colorHex: '#4f341d',
            roughness: 0.9,
            metalness: 0.04,
          },
          {
            kind: 'box',
            dimensions: [0.12, 0.42, r4(d * 0.85)],
            position: vec3(r4(halfW - 0.16), 0.21, 0),
            rotationRadians: vec3(0, 0, 0),
            colorHex: '#4f341d',
            roughness: 0.9,
            metalness: 0.04,
          },
        ],
      );
      return {
        definition: def,
        footprint: { minX: -halfW, minY: -halfD, maxX: halfW, maxY: halfD },
        sockets: [vec3(0, 0, r4(halfD + 0.4))],
      };
    }

    case 'lamppost': {
      const def = finalizeDefinition(
        recipe.id,
        recipe,
        [-0.25, 0, -0.25],
        [0.25, h, 0.25],
        { kind: 'circle', radius: 0.25, solid: true },
        [
          {
            kind: 'cylinder',
            dimensions: [0.07, 0.12, h, 6],
            position: vec3(0, r4(h * 0.5), 0),
            rotationRadians: vec3(0, 0, 0),
            colorHex: '#394045',
            roughness: 0.65,
            metalness: 0.4,
          },
          {
            kind: 'octahedron',
            dimensions: [0.2, 0],
            position: vec3(0, r4(h + 0.12), 0),
            rotationRadians: vec3(0, 0, 0),
            colorHex: '#f5cc66',
            roughness: 0.2,
            metalness: 0.1,
          },
        ],
      );
      return {
        definition: def,
        footprint: { minX: -0.25, minY: -0.25, maxX: 0.25, maxY: 0.25 },
        sockets: [],
      };
    }
  }
}

/** Composes a deterministic code-generated village demonstration without overlapping footprints. */
export function generateVillageDemoSet(seed: SeedValue): readonly VillagePlacement[] {
  const layout: readonly { id: string; presetId: StructurePresetId; x: number; z: number }[] = [
    { id: 'v-cabin-west', presetId: 'cabin', x: -5.5, z: -4.5 },
    { id: 'v-cabin-east', presetId: 'cabin', x: 5.5, z: -4.5 },
    { id: 'v-well', presetId: 'well', x: 0, z: -3.2 },
    { id: 'v-sign', presetId: 'signpost', x: -2.2, z: -1.5 },
    { id: 'v-bench', presetId: 'bench', x: 2.4, z: -1.5 },
    { id: 'v-lamp-l', presetId: 'lamppost', x: -2.8, z: 0.8 },
    { id: 'v-lamp-r', presetId: 'lamppost', x: 2.8, z: 0.8 },
    { id: 'v-fence-l', presetId: 'fence', x: -5.5, z: 0.8 },
    { id: 'v-fence-r', presetId: 'fence', x: 5.5, z: 0.8 },
    { id: 'v-chest', presetId: 'chest', x: -3.6, z: -2.2 },
    { id: 'v-bridge', presetId: 'bridge', x: 0, z: 3.4 },
    { id: 'v-portal', presetId: 'portal', x: 0, z: 7.4 },
  ];

  return layout.map((item, idx) => {
    const preset = STRUCTURE_PRESETS.find((p) => p.id === item.presetId)!;
    const itemSeed = createSeedValue(seed + idx);
    const descriptor = generateStructureDescriptor(item.presetId, preset.recipe, itemSeed);
    return {
      id: item.id,
      presetId: item.presetId,
      seed: itemSeed,
      position: vec3(item.x, 0, item.z),
      rotationYRadians: 0,
      descriptor,
    };
  });
}
