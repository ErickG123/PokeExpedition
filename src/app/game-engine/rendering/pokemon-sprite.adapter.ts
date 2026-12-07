import * as THREE from 'three';
import { PmdDirectionIndex, SpriteAnimationSpec } from '../domain';
import { SpriteBillboardOptions } from './rendering.model';
import { ResourceCache } from './resource-cache';

/**
 * Three.js billboard adapter for PMD SpriteCollab spritesheets.
 * Preserves aspect ratio, NearestFilter pixel art crispness, transparency, and foot pivot (y = 0).
 */
export class PokemonSpriteBillboardAdapter {
  private readonly textureLoader = new THREE.TextureLoader();
  private readonly group = new THREE.Group();
  private readonly mesh: THREE.Mesh;
  private readonly geometry: THREE.PlaneGeometry;
  private readonly material: THREE.MeshStandardMaterial;
  private readonly baseHeightUnits: number;

  private activeTextureKey: string | null = null;
  private activeTexture: THREE.Texture | null = null;

  constructor(
    private readonly textureCache: ResourceCache<THREE.Texture>,
    options: SpriteBillboardOptions = {},
  ) {
    this.baseHeightUnits = options.baseHeightUnits ?? 1.25;
    this.geometry = new THREE.PlaneGeometry(1, 1);
    this.material = new THREE.MeshStandardMaterial({
      transparent: true,
      alphaTest: 0.1,
      roughness: 0.9,
      metalness: 0,
      side: THREE.DoubleSide,
    });

    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.castShadow = options.castShadow ?? false;
    this.mesh.position.y = this.baseHeightUnits * 0.5;
    this.group.add(this.mesh);
  }

  getObject3D(): THREE.Group {
    return this.group;
  }

  /** Faces the orthographic camera cleanly without distorting vertical axis. */
  orientTowardCamera(camera: THREE.Camera): void {
    this.mesh.quaternion.copy(camera.quaternion);
  }

  applyFrame(spec: SpriteAnimationSpec, direction: PmdDirectionIndex, frameIndex: number): void {
    const texKey = spec.spriteSheetPath;
    if (this.activeTextureKey !== texKey) {
      if (this.activeTextureKey) {
        this.textureCache.release(this.activeTextureKey);
      }
      this.activeTextureKey = texKey;
      this.activeTexture = this.textureCache.acquire(texKey, () => {
        const tex = this.textureLoader.load(texKey);
        tex.magFilter = THREE.NearestFilter;
        tex.minFilter = THREE.NearestFilter;
        tex.generateMipmaps = false;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        return tex;
      });
      this.material.map = this.activeTexture;
      this.material.needsUpdate = true;
    }

    const cols = Math.max(1, spec.durations.length);
    const rows = Math.max(1, spec.directionCount);
    const col = ((frameIndex % cols) + cols) % cols;
    const row = ((direction % rows) + rows) % rows;

    // Proportional scaling preserving native sprite aspect ratio with foot pivot at y = 0
    const aspect = spec.frameHeight > 0 ? spec.frameWidth / spec.frameHeight : 1;
    const heightScale = this.baseHeightUnits * (spec.frameHeight / 32);
    const clampedHeight = Math.max(0.85, Math.min(2.4, heightScale));
    this.mesh.scale.set(clampedHeight * aspect, clampedHeight, 1);
    this.mesh.position.y = clampedHeight * 0.5;

    if (this.activeTexture) {
      this.activeTexture.repeat.set(1 / cols, 1 / rows);
      this.activeTexture.offset.set(col / cols, 1 - (row + 1) / rows);
    }
  }

  dispose(): void {
    if (this.activeTextureKey) {
      this.textureCache.release(this.activeTextureKey);
      this.activeTextureKey = null;
    }
    this.activeTexture = null;
    this.geometry.dispose();
    this.material.dispose();
  }
}
