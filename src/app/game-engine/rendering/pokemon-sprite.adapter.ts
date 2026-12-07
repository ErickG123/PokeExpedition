import * as THREE from 'three';
import { PmdDirectionIndex, SpriteAnimationSpec } from '../domain';
import { SpriteBillboardOptions } from './rendering.model';
import { ResourceCache } from './resource-cache';
import { computeSpritePlacement, resolveSpriteAnchorOverride } from './sprite-anchoring';
import { SpriteAnchorOverride } from './sprite-anchoring.model';

/**
 * Three.js billboard adapter for PMD SpriteCollab spritesheets.
 * Preserves aspect ratio, NearestFilter pixel art crispness, transparency, and foot pivot (y = 0).
 */
export class PokemonSpriteBillboardAdapter {
  private readonly textureLoader = new THREE.TextureLoader();
  private readonly group = new THREE.Group();
  private readonly mesh: THREE.Mesh;
  private readonly shadowMesh: THREE.Mesh;
  private readonly geometry: THREE.PlaneGeometry;
  private readonly material: THREE.MeshStandardMaterial;
  private readonly shadowGeometry: THREE.CircleGeometry;
  private readonly shadowMaterial: THREE.MeshBasicMaterial;
  private readonly shadowTexture: THREE.CanvasTexture;
  private readonly baseHeightUnits: number;
  private anchorOverride: SpriteAnchorOverride;

  private activeTextureKey: string | null = null;
  private activeTexture: THREE.Texture | null = null;

  constructor(
    private readonly textureCache: ResourceCache<THREE.Texture>,
    options: SpriteBillboardOptions = {},
  ) {
    this.baseHeightUnits = options.baseHeightUnits ?? 1.3;
    this.anchorOverride = resolveSpriteAnchorOverride(undefined, {
      baseHeightUnits: this.baseHeightUnits,
    });
    this.geometry = new THREE.PlaneGeometry(1, 1);
    this.material = new THREE.MeshStandardMaterial({
      transparent: true,
      alphaTest: 0.1,
      roughness: 0.9,
      metalness: 0,
      side: THREE.DoubleSide,
    });

    this.mesh = new THREE.Mesh(this.geometry, this.material);
    // Avoid double shadow: use single grounded soft contact shadow disc instead of rectangular plane shadow
    this.mesh.castShadow = options.castShadow ?? false;
    this.mesh.position.y = this.baseHeightUnits * 0.36;
    this.group.add(this.mesh);

    // Procedural radial soft contact shadow disc grounded at y = 0.015
    this.shadowTexture = this.createContactShadowTexture();
    this.shadowGeometry = new THREE.CircleGeometry(0.44, 20);
    this.shadowMaterial = new THREE.MeshBasicMaterial({
      map: this.shadowTexture,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    });
    this.shadowMesh = new THREE.Mesh(this.shadowGeometry, this.shadowMaterial);
    this.shadowMesh.rotation.x = -Math.PI / 2;
    this.shadowMesh.position.y = 0.015;
    this.group.add(this.shadowMesh);
  }

  private createContactShadowTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
      grad.addColorStop(0, 'rgba(15, 24, 18, 0.9)');
      grad.addColorStop(0.55, 'rgba(15, 24, 18, 0.45)');
      grad.addColorStop(1, 'rgba(15, 24, 18, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  getObject3D(): THREE.Group {
    return this.group;
  }

  setSpeciesAnchor(speciesId?: number, custom?: Partial<SpriteAnchorOverride>): void {
    this.anchorOverride = resolveSpriteAnchorOverride(speciesId, {
      baseHeightUnits: this.baseHeightUnits,
      ...custom,
    });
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

    // Proportional scaling preserving native sprite aspect ratio with grounded foot pivot
    const placement = computeSpritePlacement(spec, this.anchorOverride);
    this.mesh.scale.set(placement.visualWidth, placement.visualHeight, 1);
    this.mesh.position.y = placement.meshCenterY;
    this.shadowMesh.position.y = placement.shadowY;
    const shadowScale = placement.shadowRadius / 0.44;
    this.shadowMesh.scale.set(shadowScale, shadowScale, 1);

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
    this.shadowGeometry.dispose();
    this.shadowMaterial.dispose();
    this.shadowTexture.dispose();
  }
}
