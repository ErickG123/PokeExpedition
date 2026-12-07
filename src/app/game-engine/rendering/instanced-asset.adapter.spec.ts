import * as THREE from 'three';
import { createSeedValue } from '../domain';
import {
  VEGETATION_ROCKS_PRESETS,
  createExtendedProceduralRegistry,
  generateAssetInstanceBatch,
} from '../procedural';
import { buildInstancedAssetBatch, disposeInstancedBatch } from './instanced-asset.adapter';
import { ResourceCache } from './resource-cache';

describe('InstancedAssetAdapter (520+ Stress Batch)', () => {
  it('shares geometries and materials across 520+ instances and disposes cleanly', () => {
    const registry = createExtendedProceduralRegistry();
    const pine = VEGETATION_ROCKS_PRESETS[0].recipe;
    const seed = createSeedValue(909);
    const defResult = registry.generateAsset(pine, seed);
    expect(defResult.ok && defResult.definition).toBeTruthy();
    const def = defResult.definition!;

    const instances = generateAssetInstanceBatch(pine, seed, 520, {
      minX: -20,
      minY: -20,
      maxX: 20,
      maxY: 20,
    });

    const geomCache = new ResourceCache<THREE.BufferGeometry>();
    const matCache = new ResourceCache<THREE.Material>();

    const handle = buildInstancedAssetBatch(def, instances, geomCache, matCache);
    expect(handle.instanceCount).toBe(520);
    // 1 InstancedMesh per primitive (4 primitives for pine), NOT 520 meshes or 520 materials!
    expect(handle.meshes.length).toBe(def.primitives.length);
    expect(matCache.size()).toBeLessThanOrEqual(def.primitives.length);

    disposeInstancedBatch(handle, geomCache, matCache);
    expect(geomCache.size()).toBe(0);
    expect(matCache.size()).toBe(0);
  });
});
