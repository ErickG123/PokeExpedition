import * as THREE from 'three';
import { createSeedValue } from '../domain';
import { TEXTURE_PRESETS, generateTextureBuffer } from '../procedural';
import { acquireThreeDataTexture } from './procedural-texture.adapter';
import { ResourceCache } from './resource-cache';

describe('Procedural DataTexture Adapter', () => {
  it('caches and disposes Three.js DataTexture via ResourceCache', () => {
    const cache = new ResourceCache<THREE.DataTexture>();
    const buffer = generateTextureBuffer(TEXTURE_PRESETS[0].recipe, createSeedValue(1));

    const tex1 = acquireThreeDataTexture(cache, 'tex-grass:1', buffer, {
      repeatX: 3,
      repeatY: 3,
    });
    const tex2 = acquireThreeDataTexture(cache, 'tex-grass:1', buffer);
    expect(tex1).toBe(tex2);
    expect(tex1.wrapS).toBe(THREE.RepeatWrapping);
    expect(tex1.colorSpace).toBe(THREE.SRGBColorSpace);

    cache.release('tex-grass:1');
    expect(cache.getRefCount('tex-grass:1')).toBe(1);
    cache.release('tex-grass:1');
    expect(cache.size()).toBe(0);
  });
});
