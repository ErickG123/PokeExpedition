import * as THREE from 'three';
import { AssetDefinition, GeometricPrimitiveDescriptor } from '../procedural';
import { BuiltProceduralMesh } from './rendering.model';
import { ResourceCache } from './resource-cache';

function createGeometryForDescriptor(desc: GeometricPrimitiveDescriptor): THREE.BufferGeometry {
  const [a = 1, b = 1, c = 1, d = 8] = desc.dimensions;
  switch (desc.kind) {
    case 'box':
      return new THREE.BoxGeometry(a, b, c);
    case 'cylinder':
      return new THREE.CylinderGeometry(a, b, c, Math.max(4, Math.round(d)));
    case 'cone':
      return new THREE.ConeGeometry(a, b, Math.max(4, Math.round(c)));
    case 'sphere':
      return new THREE.SphereGeometry(a, 12, 8);
    case 'octahedron':
      return new THREE.OctahedronGeometry(a, Math.max(0, Math.round(b)));
    case 'dodecahedron':
      return new THREE.DodecahedronGeometry(a, Math.max(0, Math.round(b)));
  }
}

/**
 * Converts a pure procedural AssetDefinition into a Three.js Group using shared ResourceCaches.
 */
export function buildProceduralThreeGroup(
  definition: AssetDefinition,
  geometryCache: ResourceCache<THREE.BufferGeometry>,
  materialCache: ResourceCache<THREE.Material>,
): BuiltProceduralMesh {
  const group = new THREE.Group();
  group.name = definition.id;

  const geometryKeys: string[] = [];
  const materialKeys: string[] = [];

  for (let i = 0; i < definition.primitives.length; i++) {
    const prim = definition.primitives[i];
    const geomKey = `proc-geom:${definition.descriptorHash}:${i}`;
    const matKey = `proc-mat:${prim.colorHex}:${prim.roughness}:${prim.metalness}`;

    geometryKeys.push(geomKey);
    materialKeys.push(matKey);

    const geometry = geometryCache.acquire(geomKey, () => createGeometryForDescriptor(prim));
    const isEmissiveCrystal =
      prim.colorHex === '#47c4ff' ||
      prim.colorHex === '#55d0ff' ||
      prim.colorHex === '#7ae0ff' ||
      prim.colorHex === '#6be3ff';
    const material = materialCache.acquire(
      matKey,
      () =>
        new THREE.MeshStandardMaterial({
          color: prim.colorHex,
          roughness: prim.roughness,
          metalness: prim.metalness,
          emissive: isEmissiveCrystal ? prim.colorHex : '#000000',
          emissiveIntensity: isEmissiveCrystal ? 0.42 : 0,
        }),
    );

    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(prim.position.x, prim.position.y, prim.position.z);
    mesh.rotation.set(prim.rotationRadians.x, prim.rotationRadians.y, prim.rotationRadians.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  return { group, geometryKeys, materialKeys };
}
