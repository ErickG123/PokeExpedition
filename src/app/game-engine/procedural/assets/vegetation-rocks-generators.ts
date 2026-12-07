import { Bounds2D, SeedValue, createDerivedRandomStream, vec3 } from '../../domain';
import {
  AssetInstance,
  AssetRecipe,
  GeometricPrimitiveDescriptor,
} from '../models/procedural-contracts.model';
import { ProceduralAssetGenerator } from '../models/procedural-runtime.model';
import { generateJitteredGridPoints } from '../noise/sampling';
import { ProceduralDescriptorCache } from '../registry/descriptor-cache';
import {
  GEOMETRIC_MARKER_GENERATOR,
  ProceduralGeneratorRegistry,
} from '../registry/generator-registry';

function r4(n: number): number {
  return Number(n.toFixed(4));
}

function makePineGenerator(): ProceduralAssetGenerator {
  return {
    generatorType: 'tree-pine',
    version: '1.0.0',
    generate(ctx) {
      const h = ctx.recipe.params['height'] ?? 3.2;
      const r = ctx.recipe.params['radius'] ?? 0.95;
      const seg = Math.max(5, Math.round(ctx.recipe.params['segments'] ?? 6));
      const tilt = (ctx.rng.nextFloat() - 0.5) * (ctx.recipe.params['tilt'] ?? 0.06);
      const asymX = (ctx.rng.nextFloat() - 0.5) * r * 0.16;
      const asymZ = (ctx.rng.nextFloat() - 0.5) * r * 0.16;
      const trunkH = r4(h * 0.42);

      const primitives: readonly GeometricPrimitiveDescriptor[] = [
        // Tapered main trunk
        {
          kind: 'cylinder',
          dimensions: [r4(r * 0.12), r4(r * 0.24), trunkH, seg],
          position: vec3(0, r4(trunkH * 0.5), 0),
          rotationRadians: vec3(r4(tilt), 0, r4(-tilt * 0.6)),
          colorHex: '#5c4028',
          roughness: 0.9,
          metalness: 0.02,
        },
        // Flared root buttresses anchored at y = 0
        {
          kind: 'box',
          dimensions: [r4(r * 0.44), r4(trunkH * 0.22), r4(r * 0.16)],
          position: vec3(0, r4(trunkH * 0.1), 0),
          rotationRadians: vec3(0, 0.5, 0),
          colorHex: '#4b3320',
          roughness: 0.92,
          metalness: 0.02,
        },
        {
          kind: 'box',
          dimensions: [r4(r * 0.16), r4(trunkH * 0.2), r4(r * 0.42)],
          position: vec3(0, r4(trunkH * 0.09), 0),
          rotationRadians: vec3(0, -0.35, 0),
          colorHex: '#4b3320',
          roughness: 0.92,
          metalness: 0.02,
        },
        // Asymmetric lower bough clusters
        {
          kind: 'dodecahedron',
          dimensions: [r4(r * 0.72), 0],
          position: vec3(r4(asymX), r4(trunkH + h * 0.14), r4(asymZ)),
          rotationRadians: vec3(r4(tilt * 0.7), 0.3, 0.08),
          colorHex: '#2c5e34',
          roughness: 0.86,
          metalness: 0.02,
        },
        {
          kind: 'dodecahedron',
          dimensions: [r4(r * 0.56), 0],
          position: vec3(r4(-asymX * 1.4 + r * 0.22), r4(trunkH + h * 0.18), r4(-asymZ)),
          rotationRadians: vec3(0.05, 1.1, -0.06),
          colorHex: '#336b3b',
          roughness: 0.85,
          metalness: 0.02,
        },
        // Mid & upper layered crown
        {
          kind: 'cone',
          dimensions: [r4(r * 0.74), r4(h * 0.36), seg],
          position: vec3(r4(-asymX * 0.5), r4(trunkH + h * 0.36), r4(asymZ * 0.5)),
          rotationRadians: vec3(r4(tilt * 0.5), 0.45, 0.04),
          colorHex: '#3a7842',
          roughness: 0.84,
          metalness: 0.02,
        },
        {
          kind: 'cone',
          dimensions: [r4(r * 0.44), r4(h * 0.28), seg],
          position: vec3(r4(asymX * 0.4), r4(trunkH + h * 0.54), r4(-asymZ * 0.4)),
          rotationRadians: vec3(0, 0.9, -0.04),
          colorHex: '#4b9252',
          roughness: 0.82,
          metalness: 0.02,
        },
      ];

      return {
        id: ctx.recipe.id,
        recipe: ctx.recipe,
        bounds: { min: vec3(-r, 0, -r), max: vec3(r, h, r) },
        collider: { kind: 'circle', radius: r4(r * 0.38), solid: true },
        estimatedTriangles: seg * 12,
        primitives,
      };
    },
  };
}

function makeRoundTreeGenerator(): ProceduralAssetGenerator {
  return {
    generatorType: 'tree-round',
    version: '1.0.0',
    generate(ctx) {
      const h = ctx.recipe.params['height'] ?? 2.9;
      const r = ctx.recipe.params['radius'] ?? 1.05;
      const seg = Math.max(5, Math.round(ctx.recipe.params['segments'] ?? 7));
      const tilt = (ctx.rng.nextFloat() - 0.5) * (ctx.recipe.params['tilt'] ?? 0.06);
      const trunkH = r4(h * 0.48);

      const primitives: readonly GeometricPrimitiveDescriptor[] = [
        // Tapered trunk with root flare
        {
          kind: 'cylinder',
          dimensions: [r4(r * 0.15), r4(r * 0.28), trunkH, seg],
          position: vec3(0, r4(trunkH * 0.5), 0),
          rotationRadians: vec3(r4(tilt), 0, r4(-tilt * 0.5)),
          colorHex: '#63442b',
          roughness: 0.9,
          metalness: 0.02,
        },
        // Branch fork
        {
          kind: 'cylinder',
          dimensions: [r4(r * 0.08), r4(r * 0.12), r4(trunkH * 0.48), seg],
          position: vec3(r4(r * 0.18), r4(trunkH * 0.85), r4(r * 0.08)),
          rotationRadians: vec3(0.25, 0, -0.45),
          colorHex: '#5c3f27',
          roughness: 0.9,
          metalness: 0.02,
        },
        // Asymmetric multi-lobe organic canopy
        {
          kind: 'dodecahedron',
          dimensions: [r4(r * 0.68), 0],
          position: vec3(r4(-r * 0.14), r4(trunkH + r * 0.32), r4(r * 0.08)),
          rotationRadians: vec3(0.2, 0.4, 0.1),
          colorHex: '#3c7c41',
          roughness: 0.84,
          metalness: 0.02,
        },
        {
          kind: 'dodecahedron',
          dimensions: [r4(r * 0.54), 0],
          position: vec3(r4(r * 0.32), r4(trunkH + r * 0.24), r4(-r * 0.16)),
          rotationRadians: vec3(-0.1, 1.2, 0.15),
          colorHex: '#4d914e',
          roughness: 0.83,
          metalness: 0.02,
        },
        {
          kind: 'dodecahedron',
          dimensions: [r4(r * 0.46), 0],
          position: vec3(r4(r * 0.04), r4(trunkH + r * 0.58), r4(-r * 0.06)),
          rotationRadians: vec3(0.15, 2.0, -0.1),
          colorHex: '#5aa357',
          roughness: 0.81,
          metalness: 0.02,
        },
      ];

      return {
        id: ctx.recipe.id,
        recipe: ctx.recipe,
        bounds: { min: vec3(-r, 0, -r), max: vec3(r, h, r) },
        collider: { kind: 'circle', radius: r4(r * 0.38), solid: true },
        estimatedTriangles: 120,
        primitives,
      };
    },
  };
}

function makeDeadTreeGenerator(): ProceduralAssetGenerator {
  return {
    generatorType: 'tree-dead',
    version: '1.0.0',
    generate(ctx) {
      const h = ctx.recipe.params['height'] ?? 2.5;
      const r = ctx.recipe.params['radius'] ?? 0.75;
      const seg = Math.max(5, Math.round(ctx.recipe.params['segments'] ?? 6));
      const trunkH = r4(h * 0.78);

      const primitives: readonly GeometricPrimitiveDescriptor[] = [
        {
          kind: 'cylinder',
          dimensions: [r4(r * 0.12), r4(r * 0.24), trunkH, seg],
          position: vec3(0, r4(trunkH * 0.5), 0),
          rotationRadians: vec3(0.06, 0, -0.05),
          colorHex: '#594a3f',
          roughness: 0.94,
          metalness: 0.01,
        },
        {
          kind: 'cylinder',
          dimensions: [r4(r * 0.05), r4(r * 0.11), r4(h * 0.42), seg],
          position: vec3(r4(r * 0.25), r4(h * 0.65), 0),
          rotationRadians: vec3(0, 0, -0.78),
          colorHex: '#6b594c',
          roughness: 0.94,
          metalness: 0.01,
        },
        {
          kind: 'cylinder',
          dimensions: [r4(r * 0.04), r4(r * 0.09), r4(h * 0.34), seg],
          position: vec3(r4(-r * 0.22), r4(h * 0.55), r4(r * 0.12)),
          rotationRadians: vec3(0.3, 0, 0.85),
          colorHex: '#6b594c',
          roughness: 0.94,
          metalness: 0.01,
        },
      ];

      return {
        id: ctx.recipe.id,
        recipe: ctx.recipe,
        bounds: { min: vec3(-r, 0, -r), max: vec3(r, h, r) },
        collider: { kind: 'circle', radius: r4(r * 0.35), solid: true },
        estimatedTriangles: seg * 6,
        primitives,
      };
    },
  };
}

function makeBushGenerator(withBerries: boolean): ProceduralAssetGenerator {
  return {
    generatorType: withBerries ? 'berry-bush' : 'bush',
    version: '1.0.0',
    generate(ctx) {
      const h = ctx.recipe.params['height'] ?? 0.95;
      const r = ctx.recipe.params['radius'] ?? 0.65;

      const primitives: GeometricPrimitiveDescriptor[] = [
        {
          kind: 'dodecahedron',
          dimensions: [r4(r * 0.72), 0],
          position: vec3(0, r4(h * 0.45), 0),
          rotationRadians: vec3(0, r4(ctx.rng.nextFloat() * 1.2), 0),
          colorHex: '#3d783f',
          roughness: 0.85,
          metalness: 0.02,
        },
        {
          kind: 'dodecahedron',
          dimensions: [r4(r * 0.48), 0],
          position: vec3(r4(r * 0.34), r4(h * 0.36), r4(r * 0.15)),
          rotationRadians: vec3(0.2, 0.5, 0),
          colorHex: '#52964f',
          roughness: 0.85,
          metalness: 0.02,
        },
      ];

      if (withBerries) {
        const offsets = [
          vec3(r4(r * 0.45), r4(h * 0.58), r4(r * 0.25)),
          vec3(r4(-r * 0.35), r4(h * 0.52), r4(r * 0.32)),
          vec3(r4(r * 0.1), r4(h * 0.72), r4(-r * 0.28)),
        ];
        for (const pos of offsets) {
          primitives.push({
            kind: 'sphere',
            dimensions: [r4(r * 0.14)],
            position: pos,
            rotationRadians: vec3(0, 0, 0),
            colorHex: '#d94848',
            roughness: 0.4,
            metalness: 0.05,
          });
        }
      }

      return {
        id: ctx.recipe.id,
        recipe: ctx.recipe,
        bounds: { min: vec3(-r, 0, -r), max: vec3(r, h, r) },
        collider: { kind: 'circle', radius: r4(r * 0.8), solid: true },
        estimatedTriangles: withBerries ? 140 : 72,
        primitives,
      };
    },
  };
}

function makeGrassTuftGenerator(): ProceduralAssetGenerator {
  return {
    generatorType: 'grass-tuft',
    version: '1.0.0',
    generate(ctx) {
      const h = ctx.recipe.params['height'] ?? 0.55;
      const r = ctx.recipe.params['radius'] ?? 0.35;
      const primitives: readonly GeometricPrimitiveDescriptor[] = [
        {
          kind: 'cone',
          dimensions: [r4(r * 0.22), r4(h), 4],
          position: vec3(0, r4(h * 0.5), 0),
          rotationRadians: vec3(0.12, 0.2, -0.1),
          colorHex: '#5ca34d',
          roughness: 0.85,
          metalness: 0,
        },
        {
          kind: 'cone',
          dimensions: [r4(r * 0.18), r4(h * 0.82), 4],
          position: vec3(r4(r * 0.25), r4(h * 0.41), r4(r * 0.15)),
          rotationRadians: vec3(-0.18, 1.1, 0.22),
          colorHex: '#71bd5e',
          roughness: 0.85,
          metalness: 0,
        },
        {
          kind: 'cone',
          dimensions: [r4(r * 0.18), r4(h * 0.78), 4],
          position: vec3(r4(-r * 0.24), r4(h * 0.39), r4(-r * 0.12)),
          rotationRadians: vec3(0.2, 2.0, -0.25),
          colorHex: '#4b8c3f',
          roughness: 0.85,
          metalness: 0,
        },
      ];

      return {
        id: ctx.recipe.id,
        recipe: ctx.recipe,
        bounds: { min: vec3(-r, 0, -r), max: vec3(r, h, r) },
        collider: { kind: 'none', solid: false },
        estimatedTriangles: 24,
        primitives,
      };
    },
  };
}

function makeFlowerGenerator(): ProceduralAssetGenerator {
  return {
    generatorType: 'flower',
    version: '1.0.0',
    generate(ctx) {
      const h = ctx.recipe.params['height'] ?? 0.5;
      const r = ctx.recipe.params['radius'] ?? 0.25;
      const stemH = r4(h * 0.7);
      const petalColors = ['#f5c542', '#eb6b7a', '#8ab4f8', '#f2994a'];
      const petalColor = petalColors[ctx.rng.nextInt(0, petalColors.length)];

      const primitives: readonly GeometricPrimitiveDescriptor[] = [
        {
          kind: 'cylinder',
          dimensions: [r4(r * 0.12), r4(r * 0.14), stemH, 5],
          position: vec3(0, r4(stemH * 0.5), 0),
          rotationRadians: vec3(0, 0, 0),
          colorHex: '#4c8c42',
          roughness: 0.8,
          metalness: 0,
        },
        {
          kind: 'cylinder',
          dimensions: [r4(r * 0.65), r4(r * 0.2), r4(h * 0.18), 6],
          position: vec3(0, r4(stemH + h * 0.09), 0),
          rotationRadians: vec3(0, 0, 0),
          colorHex: petalColor,
          roughness: 0.6,
          metalness: 0.05,
        },
      ];

      return {
        id: ctx.recipe.id,
        recipe: ctx.recipe,
        bounds: { min: vec3(-r, 0, -r), max: vec3(r, h, r) },
        collider: { kind: 'none', solid: false },
        estimatedTriangles: 34,
        primitives,
      };
    },
  };
}

function makeMushroomGenerator(): ProceduralAssetGenerator {
  return {
    generatorType: 'mushroom',
    version: '1.0.0',
    generate(ctx) {
      const h = ctx.recipe.params['height'] ?? 0.52;
      const r = ctx.recipe.params['radius'] ?? 0.32;
      const seg = Math.max(5, Math.round(ctx.recipe.params['segments'] ?? 7));
      const stemH = r4(h * 0.55);

      const primitives: readonly GeometricPrimitiveDescriptor[] = [
        {
          kind: 'cylinder',
          dimensions: [r4(r * 0.28), r4(r * 0.36), stemH, seg],
          position: vec3(0, r4(stemH * 0.5), 0),
          rotationRadians: vec3(0, 0, 0),
          colorHex: '#e8dec8',
          roughness: 0.8,
          metalness: 0,
        },
        {
          kind: 'cone',
          dimensions: [r4(r), r4(h * 0.45), seg],
          position: vec3(0, r4(stemH + h * 0.22), 0),
          rotationRadians: vec3(0, 0, 0),
          colorHex: '#c94a38',
          roughness: 0.65,
          metalness: 0.05,
        },
      ];

      return {
        id: ctx.recipe.id,
        recipe: ctx.recipe,
        bounds: { min: vec3(-r, 0, -r), max: vec3(r, h, r) },
        collider: { kind: 'circle', radius: r4(r * 0.75), solid: true },
        estimatedTriangles: seg * 4,
        primitives,
      };
    },
  };
}

function makeRockGenerator(): ProceduralAssetGenerator {
  return {
    generatorType: 'rock',
    version: '1.0.0',
    generate(ctx) {
      const h = ctx.recipe.params['height'] ?? 0.9;
      const r = ctx.recipe.params['radius'] ?? 0.65;
      const rotY = r4(ctx.rng.nextFloat() * Math.PI);

      const primitives: readonly GeometricPrimitiveDescriptor[] = [
        {
          kind: 'dodecahedron',
          dimensions: [r4(r * 0.82), 0],
          position: vec3(0, r4(h * 0.42), 0),
          rotationRadians: vec3(0.15, rotY, -0.1),
          colorHex: '#6c767d',
          roughness: 0.92,
          metalness: 0.06,
        },
        {
          kind: 'dodecahedron',
          dimensions: [r4(r * 0.48), 0],
          position: vec3(r4(r * 0.36), r4(h * 0.26), r4(r * 0.2)),
          rotationRadians: vec3(-0.2, rotY + 0.8, 0.2),
          colorHex: '#576066',
          roughness: 0.94,
          metalness: 0.05,
        },
      ];

      return {
        id: ctx.recipe.id,
        recipe: ctx.recipe,
        bounds: { min: vec3(-r, 0, -r), max: vec3(r, h, r) },
        collider: { kind: 'circle', radius: r4(r * 0.9), solid: true },
        estimatedTriangles: 72,
        primitives,
      };
    },
  };
}

function makeCrystalGenerator(): ProceduralAssetGenerator {
  return {
    generatorType: 'crystal',
    version: '1.0.0',
    generate(ctx) {
      const h = ctx.recipe.params['height'] ?? 1.35;
      const r = ctx.recipe.params['radius'] ?? 0.48;
      const seg = Math.max(4, Math.round(ctx.recipe.params['segments'] ?? 5));

      const primitives: readonly GeometricPrimitiveDescriptor[] = [
        {
          kind: 'cone',
          dimensions: [r4(r * 0.45), r4(h), seg],
          position: vec3(0, r4(h * 0.5), 0),
          rotationRadians: vec3(0.08, 0.3, -0.06),
          colorHex: '#56c2e6',
          roughness: 0.2,
          metalness: 0.35,
        },
        {
          kind: 'cone',
          dimensions: [r4(r * 0.3), r4(h * 0.68), seg],
          position: vec3(r4(r * 0.32), r4(h * 0.32), r4(r * 0.14)),
          rotationRadians: vec3(0.22, 0.9, -0.35),
          colorHex: '#7ed8f5',
          roughness: 0.2,
          metalness: 0.35,
        },
        {
          kind: 'cone',
          dimensions: [r4(r * 0.26), r4(h * 0.54), seg],
          position: vec3(r4(-r * 0.28), r4(h * 0.26), r4(-r * 0.16)),
          rotationRadians: vec3(-0.25, 0.1, 0.32),
          colorHex: '#3fa5cc',
          roughness: 0.22,
          metalness: 0.35,
        },
      ];

      return {
        id: ctx.recipe.id,
        recipe: ctx.recipe,
        bounds: { min: vec3(-r, 0, -r), max: vec3(r, h, r) },
        collider: { kind: 'circle', radius: r4(r * 0.78), solid: true },
        estimatedTriangles: seg * 6,
        primitives,
      };
    },
  };
}

function makeFallenLogGenerator(): ProceduralAssetGenerator {
  return {
    generatorType: 'fallen-log',
    version: '1.0.0',
    generate(ctx) {
      const h = ctx.recipe.params['height'] ?? 0.55;
      const r = ctx.recipe.params['radius'] ?? 0.9;
      const seg = Math.max(5, Math.round(ctx.recipe.params['segments'] ?? 7));
      const logRadius = r4(h * 0.42);
      const logLength = r4(r * 1.8);

      const primitives: readonly GeometricPrimitiveDescriptor[] = [
        {
          kind: 'cylinder',
          dimensions: [logRadius, r4(logRadius * 1.08), logLength, seg],
          position: vec3(0, logRadius, 0),
          rotationRadians: vec3(0, 0, r4(Math.PI / 2)),
          colorHex: '#634329',
          roughness: 0.92,
          metalness: 0.02,
        },
        {
          kind: 'dodecahedron',
          dimensions: [r4(logRadius * 0.62), 0],
          position: vec3(r4(logLength * 0.15), r4(logRadius * 1.45), r4(logRadius * 0.25)),
          rotationRadians: vec3(0.2, 0.4, 0),
          colorHex: '#4f8c47',
          roughness: 0.85,
          metalness: 0.01,
        },
      ];

      return {
        id: ctx.recipe.id,
        recipe: ctx.recipe,
        bounds: { min: vec3(-r, 0, -logRadius), max: vec3(r, h, logRadius) },
        collider: {
          kind: 'aabb',
          halfExtents: { x: r, y: logRadius },
          solid: true,
        },
        estimatedTriangles: seg * 2 + 36,
        primitives,
      };
    },
  };
}

export function createExtendedProceduralRegistry(
  cache?: ProceduralDescriptorCache,
): ProceduralGeneratorRegistry {
  const registry = new ProceduralGeneratorRegistry(cache);
  registry.register(GEOMETRIC_MARKER_GENERATOR);
  registry.register(makePineGenerator());
  registry.register(makeRoundTreeGenerator());
  registry.register(makeDeadTreeGenerator());
  registry.register(makeBushGenerator(false));
  registry.register(makeBushGenerator(true));
  registry.register(makeGrassTuftGenerator());
  registry.register(makeFlowerGenerator());
  registry.register(makeMushroomGenerator());
  registry.register(makeRockGenerator());
  registry.register(makeCrystalGenerator());
  registry.register(makeFallenLogGenerator());
  return registry;
}

/** Generates a deterministic batch of AssetInstances for InstancedMesh placement. */
export function generateAssetInstanceBatch(
  recipe: AssetRecipe,
  seed: SeedValue,
  count: number,
  bounds: Bounds2D,
): readonly AssetInstance[] {
  const safeCount = Math.max(1, Math.min(recipe.maxInstances, Math.trunc(count)));
  const rng = createDerivedRandomStream(seed, 'instance-batch', recipe.id, 1);

  const area = Math.max(1, (bounds.maxX - bounds.minX) * (bounds.maxY - bounds.minY));
  const cellSize = Math.max(0.6, Math.sqrt(area / safeCount));
  const points = generateJitteredGridPoints(rng, bounds, cellSize, 0.85);

  const instances: AssetInstance[] = [];
  for (let i = 0; i < safeCount; i++) {
    const pt = points[i % points.length];
    const scaleJitter = r4(0.82 + rng.nextFloat() * 0.36);
    const rotY = r4(rng.nextFloat() * Math.PI * 2);
    instances.push({
      instanceId: `${recipe.id}-${i}`,
      assetId: recipe.id,
      seed,
      position: vec3(pt.x, 0, pt.y),
      rotationYRadians: rotY,
      scale: vec3(scaleJitter, scaleJitter, scaleJitter),
    });
  }

  return instances;
}
