import * as THREE from 'three';
import { AssetDefinition, AssetInstance, GeometricPrimitiveDescriptor } from '../procedural';
import { InstancedBatchHandle } from './rendering.model';
import { ResourceCache } from './resource-cache';

function createPrimitiveGeometry(desc: GeometricPrimitiveDescriptor): THREE.BufferGeometry {
  const [a = 1, b = 1, c = 1, d = 8] = desc.dimensions;
  switch (desc.kind) {
    case 'box':
      return new THREE.BoxGeometry(a, b, c);
    case 'cylinder':
      return new THREE.CylinderGeometry(a, b, c, Math.max(4, Math.round(d)));
    case 'cone':
      return new THREE.ConeGeometry(a, b, Math.max(4, Math.round(c)));
    case 'sphere':
      return new THREE.SphereGeometry(a, 10, 8);
    case 'octahedron':
      return new THREE.OctahedronGeometry(a, Math.max(0, Math.round(b)));
    case 'dodecahedron':
      return new THREE.DodecahedronGeometry(a, Math.max(0, Math.round(b)));
  }
}

/**
 * Groups repeated AssetInstances into shared THREE.InstancedMesh objects (1 per primitive),
 * avoiding per-instance materials and supporting clean ref-counted disposal.
 */
export function buildInstancedAssetBatch(
  definition: AssetDefinition,
  instances: readonly AssetInstance[],
  geometryCache: ResourceCache<THREE.BufferGeometry>,
  materialCache: ResourceCache<THREE.Material>,
): InstancedBatchHandle {
  const group = new THREE.Group();
  group.name = `instanced:${definition.id}`;

  const meshes: THREE.InstancedMesh[] = [];
  const geometryKeys: string[] = [];
  const materialKeys: string[] = [];

  if (instances.length === 0) {
    return { group, meshes, geometryKeys, materialKeys, instanceCount: 0 };
  }

  const instMatrix = new THREE.Matrix4();
  const instQuat = new THREE.Quaternion();
  const instPos = new THREE.Vector3();
  const instScale = new THREE.Vector3();
  const primMatrix = new THREE.Matrix4();
  const primQuat = new THREE.Quaternion();
  const primEuler = new THREE.Euler();
  const primPos = new THREE.Vector3();
  const unitScale = new THREE.Vector3(1, 1, 1);
  const finalMatrix = new THREE.Matrix4();

  for (let pIdx = 0; pIdx < definition.primitives.length; pIdx++) {
    const prim = definition.primitives[pIdx];
    const geomKey = `inst-geom:${definition.descriptorHash}:${pIdx}`;
    const matKey = `inst-mat:${prim.colorHex}:${prim.roughness}:${prim.metalness}`;

    geometryKeys.push(geomKey);
    materialKeys.push(matKey);

    const geometry = geometryCache.acquire(geomKey, () => createPrimitiveGeometry(prim));
    const material = materialCache.acquire(
      matKey,
      () =>
        new THREE.MeshStandardMaterial({
          color: prim.colorHex,
          roughness: prim.roughness,
          metalness: prim.metalness,
        }),
    );

    const instMesh = new THREE.InstancedMesh(geometry, material, instances.length);
    instMesh.castShadow = true;
    instMesh.receiveShadow = true;

    primEuler.set(prim.rotationRadians.x, prim.rotationRadians.y, prim.rotationRadians.z);
    primQuat.setFromEuler(primEuler);
    primPos.set(prim.position.x, prim.position.y, prim.position.z);
    primMatrix.compose(primPos, primQuat, unitScale);

    for (let i = 0; i < instances.length; i++) {
      const inst = instances[i];
      instPos.set(inst.position.x, inst.position.y, inst.position.z);
      instQuat.setFromAxisAngle(new THREE.Vector3(0, 1, 0), inst.rotationYRadians);
      instScale.set(inst.scale.x, inst.scale.y, inst.scale.z);
      instMatrix.compose(instPos, instQuat, instScale);

      finalMatrix.multiplyMatrices(instMatrix, primMatrix);
      instMesh.setMatrixAt(i, finalMatrix);
    }

    instMesh.instanceMatrix.needsUpdate = true;
    instMesh.computeBoundingSphere();
    meshes.push(instMesh);
    group.add(instMesh);
  }

  return {
    group,
    meshes,
    geometryKeys,
    materialKeys,
    instanceCount: instances.length,
  };
}

export function disposeInstancedBatch(
  handle: InstancedBatchHandle,
  geometryCache: ResourceCache<THREE.BufferGeometry>,
  materialCache: ResourceCache<THREE.Material>,
): void {
  for (const mesh of handle.meshes) {
    mesh.dispose();
  }
  for (const key of handle.geometryKeys) {
    geometryCache.release(key);
  }
  for (const key of handle.materialKeys) {
    materialCache.release(key);
  }
  handle.group.clear();
}
