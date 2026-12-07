import * as THREE from 'three';
import { TextureBuffer } from '../procedural';
import { TextureAdapterOptions } from './rendering.model';
import { ResourceCache } from './resource-cache';

/**
 * Converts a pure RGBA TextureBuffer into a Three.js DataTexture with shared caching,
 * RepeatWrapping, and appropriate color space & filtering.
 */
export function acquireThreeDataTexture(
  cache: ResourceCache<THREE.DataTexture>,
  cacheKey: string,
  buffer: TextureBuffer,
  options: TextureAdapterOptions = {},
): THREE.DataTexture {
  return cache.acquire(cacheKey, () => {
    const texture = new THREE.DataTexture(
      buffer.rgba,
      buffer.width,
      buffer.height,
      THREE.RGBAFormat,
      THREE.UnsignedByteType,
    );

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(options.repeatX ?? 1, options.repeatY ?? 1);

    const pixelArt = options.pixelArtFilter ?? true;
    texture.magFilter = pixelArt ? THREE.NearestFilter : THREE.LinearFilter;
    texture.minFilter = pixelArt ? THREE.NearestFilter : THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps = !pixelArt;

    texture.colorSpace =
      options.isColorMap === false ? THREE.LinearSRGBColorSpace : THREE.SRGBColorSpace;
    texture.needsUpdate = true;

    return texture;
  });
}
