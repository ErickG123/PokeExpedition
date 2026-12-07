import * as THREE from 'three';
import { QualityPreset } from '../../core/models/app-settings.model';
import {
  Bounds2D,
  EntityRecord,
  LogicalAnimationState,
  PokemonSpriteFormManifest,
  RendererPort,
  SeedValue,
  SimulationSnapshot,
  SpritePlaybackState,
  Vec3,
  createSeedValue,
  vec3,
} from '../domain';
import {
  TEXTURE_PRESETS,
  VEGETATION_ROCKS_PRESETS,
  createExtendedProceduralRegistry,
  generateAssetInstanceBatch,
  generateTextureBuffer,
} from '../procedural';
import {
  advanceSpritePlayback,
  createInitialPlaybackState,
  resolveSpriteAnimation,
  vectorToPmdDirection,
} from '../simulation';
import {
  clampCameraTarget,
  clientToNdc,
  computeOrthoFrustum,
  dampFollow,
  worldToGrid,
} from './camera-math';
import { buildInstancedAssetBatch, disposeInstancedBatch } from './instanced-asset.adapter';
import { PokemonSpriteBillboardAdapter } from './pokemon-sprite.adapter';
import { acquireThreeDataTexture } from './procedural-texture.adapter';
import {
  GroundPickResult,
  InstancedBatchHandle,
  QUALITY_PROFILES,
  RenderMetrics,
  RenderedEntityEntry,
  RendererOptions,
} from './rendering.model';
import { ResourceCache } from './resource-cache';

const DEFAULT_BOUNDS: Bounds2D = { minX: -20, minY: -20, maxX: 20, maxY: 20 };
const CAMERA_OFFSET = new THREE.Vector3(14, 16, 14);

export class ThreeWorldRendererAdapter implements RendererPort {
  private readonly container: HTMLElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.OrthographicCamera;
  private readonly raycaster = new THREE.Raycaster();
  private readonly groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  private readonly geometryCache = new ResourceCache<THREE.BufferGeometry>();
  private readonly materialCache = new ResourceCache<THREE.Material>();
  private readonly textureCache = new ResourceCache<THREE.Texture>();
  private readonly dataTextureCache = new ResourceCache<THREE.DataTexture>();
  private readonly entityVisuals = new Map<string, RenderedEntityEntry>();
  private readonly forestBatches: InstancedBatchHandle[] = [];
  private readonly debugGroup = new THREE.Group();

  private playerSpriteForm: PokemonSpriteFormManifest | null = null;
  private playerSpriteAdapter: PokemonSpriteBillboardAdapter | null = null;
  private playerPlayback: SpritePlaybackState | null = null;

  private renderer: THREE.WebGLRenderer | null = null;
  private dirLight: THREE.DirectionalLight | null = null;
  private resizeObserver: ResizeObserver | null = null;

  private qualityPreset: QualityPreset;
  private readonly baseViewSize: number;
  private readonly minZoom: number;
  private readonly maxZoom: number;
  private readonly worldBounds: Bounds2D;
  private zoom: number;
  private cameraTarget: Vec3 = vec3(0, 0, 0);
  private debugHelpersVisible: boolean;

  private webglSupported = true;
  private contextLost = false;
  private disposed = false;

  private lastRenderTimeMs = 0;
  private smoothedFps = 0;

  private readonly onContextLost = (event: Event): void => {
    event.preventDefault();
    this.contextLost = true;
  };

  private readonly onContextRestored = (): void => {
    this.contextLost = false;
  };

  private readonly onWheel = (event: WheelEvent): void => {
    event.preventDefault();
    const factor = event.deltaY > 0 ? 0.9 : 1.1;
    this.setZoom(this.zoom * factor);
  };

  constructor(container: HTMLElement, options: RendererOptions = {}) {
    this.container = container;
    this.qualityPreset = options.qualityPreset ?? 'medium';
    this.baseViewSize = options.baseViewSize ?? 14;
    this.minZoom = options.minZoom ?? 0.6;
    this.maxZoom = options.maxZoom ?? 2.4;
    this.zoom = options.initialZoom ?? 1.15;
    this.worldBounds = options.worldBounds ?? DEFAULT_BOUNDS;
    this.debugHelpersVisible = options.debugHelpers ?? false;

    this.canvas = document.createElement('canvas');
    this.canvas.className = 'three-viewport-canvas';
    this.canvas.style.display = 'block';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const frustum = computeOrthoFrustum(width, height, this.baseViewSize, this.zoom);
    this.camera = new THREE.OrthographicCamera(
      frustum.left,
      frustum.right,
      frustum.top,
      frustum.bottom,
      0.1,
      200,
    );
    this.updateCameraTransform();

    this.initWebGLRenderer(width, height);
    if (!this.webglSupported) {
      return;
    }

    this.container.appendChild(this.canvas);
    this.buildBaseScene();
    this.attachObservers();
  }

  isWebGLSupported(): boolean {
    return this.webglSupported;
  }

  setZoom(nextZoom: number): void {
    this.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, nextZoom));
    this.resize(this.container.clientWidth, this.container.clientHeight);
  }

  getZoom(): number {
    return this.zoom;
  }

  setQualityPreset(preset: QualityPreset): void {
    this.qualityPreset = preset;
    if (!this.renderer || !this.dirLight) {
      return;
    }
    const profile = QUALITY_PROFILES[preset];
    const dpr = Math.min(globalThis.devicePixelRatio || 1, profile.maxDpr);
    this.renderer.setPixelRatio(dpr);
    this.renderer.shadowMap.enabled = profile.shadowsEnabled;
    this.dirLight.castShadow = profile.shadowsEnabled;
    this.dirLight.shadow.mapSize.set(profile.shadowMapSize, profile.shadowMapSize);
  }

  setDebugHelpersVisible(visible: boolean): void {
    this.debugHelpersVisible = visible;
    this.debugGroup.visible = visible;
  }

  /** Attaches the real imported PMD sprite form to the player entity (replacing geometric placeholder). */
  setPlayerSpriteForm(form: PokemonSpriteFormManifest): void {
    this.playerSpriteForm = form;
    this.playerPlayback = createInitialPlaybackState(form, 'idle');

    if (!this.playerSpriteAdapter) {
      this.playerSpriteAdapter = new PokemonSpriteBillboardAdapter(this.textureCache, {
        baseHeightUnits: 1.3,
        castShadow: true,
      });
    }

    const playerVisual = this.entityVisuals.get('player-1');
    if (playerVisual) {
      playerVisual.group.clear();
      playerVisual.group.add(this.playerSpriteAdapter.getObject3D());
    }
  }

  /** Populates procedural forest flora, rocks, and grass ground texture deterministically. */
  mountProceduralForest(seed: SeedValue): void {
    if (!this.webglSupported || this.disposed) {
      return;
    }

    for (const batch of this.forestBatches) {
      this.scene.remove(batch.group);
      disposeInstancedBatch(batch, this.geometryCache, this.materialCache);
    }
    this.forestBatches.length = 0;

    const registry = createExtendedProceduralRegistry();
    const targets: readonly { id: string; count: number; offset: number }[] = [
      { id: 'tree-pine', count: 28, offset: 1 },
      { id: 'tree-round', count: 20, offset: 2 },
      { id: 'rock', count: 16, offset: 3 },
      { id: 'bush', count: 24, offset: 4 },
      { id: 'grass-tuft', count: 60, offset: 5 },
    ];

    for (const target of targets) {
      const preset = VEGETATION_ROCKS_PRESETS.find((p) => p.id === target.id);
      if (!preset) {
        continue;
      }
      const defRes = registry.generateAsset(preset.recipe, createSeedValue(seed + target.offset));
      if (!defRes.ok || !defRes.definition) {
        continue;
      }
      const instances = generateAssetInstanceBatch(
        preset.recipe,
        createSeedValue(seed + target.offset),
        target.count,
        { minX: -18, minY: -18, maxX: 18, maxY: 18 },
      ).filter((inst) => Math.hypot(inst.position.x, inst.position.z) > 2.8);

      if (instances.length === 0) {
        continue;
      }
      const handle = buildInstancedAssetBatch(
        defRes.definition,
        instances,
        this.geometryCache,
        this.materialCache,
      );
      this.forestBatches.push(handle);
      this.scene.add(handle.group);
    }
  }

  resize(width: number, height: number): void {
    if (this.disposed || !this.renderer) {
      return;
    }
    const safeW = Math.max(1, Math.floor(width));
    const safeH = Math.max(1, Math.floor(height));
    const frustum = computeOrthoFrustum(safeW, safeH, this.baseViewSize, this.zoom);

    this.camera.left = frustum.left;
    this.camera.right = frustum.right;
    this.camera.top = frustum.top;
    this.camera.bottom = frustum.bottom;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(safeW, safeH, false);
  }

  pickGroundPoint(clientX: number, clientY: number): GroundPickResult | null {
    if (!this.webglSupported || this.disposed) {
      return null;
    }
    const rect = this.canvas.getBoundingClientRect();
    const ndc = clientToNdc(clientX, clientY, rect.left, rect.top, rect.width, rect.height);
    this.raycaster.setFromCamera(new THREE.Vector2(ndc.x, ndc.y), this.camera);

    const hit = new THREE.Vector3();
    const intersected = this.raycaster.ray.intersectPlane(this.groundPlane, hit);
    if (!intersected) {
      return null;
    }

    const worldPoint = vec3(hit.x, 0, hit.z);
    return {
      worldPoint,
      gridCoord: worldToGrid(worldPoint),
      ndc,
    };
  }

  render(snapshot: SimulationSnapshot): void {
    if (this.disposed || !this.renderer || this.contextLost) {
      return;
    }

    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const dtSeconds =
      this.lastRenderTimeMs > 0 ? Math.max(0, (nowMs - this.lastRenderTimeMs) / 1000) : 0.016;
    if (dtSeconds > 0) {
      const instantFps = 1 / dtSeconds;
      this.smoothedFps =
        this.smoothedFps === 0 ? instantFps : this.smoothedFps * 0.9 + instantFps * 0.1;
    }
    this.lastRenderTimeMs = nowMs;

    this.syncEntities(snapshot);
    this.updatePlayerSpriteAnimation(snapshot, dtSeconds);

    // Follow player entity smoothly without mutating domain
    const player = snapshot.entities.find((e) => e.tag === 'player') ?? snapshot.entities[0];
    if (player) {
      const clampedTarget = clampCameraTarget(player.transform.position, this.worldBounds);
      this.cameraTarget = dampFollow(this.cameraTarget, clampedTarget, 8, dtSeconds);
      this.updateCameraTransform();
    }

    this.renderer.render(this.scene, this.camera);
  }

  getMetrics(): RenderMetrics {
    const info = this.renderer?.info.render;
    return {
      fps: Math.round(this.smoothedFps),
      drawCalls: info?.calls ?? 0,
      triangles: info?.triangles ?? 0,
      activeEntities: this.entityVisuals.size,
      webglSupported: this.webglSupported,
      contextLost: this.contextLost,
    };
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;

    this.resizeObserver?.disconnect();
    this.resizeObserver = null;

    this.canvas.removeEventListener('wheel', this.onWheel);
    this.canvas.removeEventListener('webglcontextlost', this.onContextLost);
    this.canvas.removeEventListener('webglcontextrestored', this.onContextRestored);

    for (const entry of this.entityVisuals.values()) {
      this.scene.remove(entry.group);
      for (const key of entry.keys) {
        this.geometryCache.release(key);
        this.materialCache.release(key);
      }
    }
    this.entityVisuals.clear();

    for (const batch of this.forestBatches) {
      this.scene.remove(batch.group);
      disposeInstancedBatch(batch, this.geometryCache, this.materialCache);
    }
    this.forestBatches.length = 0;

    this.playerSpriteAdapter?.dispose();
    this.playerSpriteAdapter = null;
    this.playerSpriteForm = null;
    this.playerPlayback = null;

    this.geometryCache.disposeAll();
    this.materialCache.disposeAll();
    this.textureCache.disposeAll();
    this.dataTextureCache.disposeAll();
    this.renderer?.dispose();
    this.renderer = null;

    if (this.canvas.parentElement === this.container) {
      this.container.removeChild(this.canvas);
    }
  }

  private initWebGLRenderer(width: number, height: number): void {
    try {
      const profile = QUALITY_PROFILES[this.qualityPreset];
      const renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: profile.antialias,
        powerPreference: 'high-performance',
      });
      const dpr = Math.min(globalThis.devicePixelRatio || 1, profile.maxDpr);
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      renderer.shadowMap.enabled = profile.shadowsEnabled;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer = renderer;
      this.webglSupported = true;
    } catch {
      this.webglSupported = false;
      this.renderer = null;
    }
  }

  private buildBaseScene(): void {
    this.scene.background = new THREE.Color(0x162218);

    const hemiLight = new THREE.HemisphereLight(0xe2f5dc, 0x3b2f21, 0.95);
    this.scene.add(hemiLight);

    const profile = QUALITY_PROFILES[this.qualityPreset];
    const dirLight = new THREE.DirectionalLight(0xfff5df, 1.35);
    dirLight.position.set(12, 20, 10);
    dirLight.castShadow = profile.shadowsEnabled;
    dirLight.shadow.mapSize.set(profile.shadowMapSize, profile.shadowMapSize);
    dirLight.shadow.camera.near = 1;
    dirLight.shadow.camera.far = 60;
    dirLight.shadow.camera.left = -20;
    dirLight.shadow.camera.right = 20;
    dirLight.shadow.camera.top = 20;
    dirLight.shadow.camera.bottom = -20;
    this.dirLight = dirLight;
    this.scene.add(dirLight);

    const groundGeom = this.geometryCache.acquire(
      'ground-plane',
      () => new THREE.PlaneGeometry(40, 40),
    );
    const grassBuf = generateTextureBuffer(TEXTURE_PRESETS[0].recipe, createSeedValue(2026));
    const grassTex = acquireThreeDataTexture(
      this.dataTextureCache,
      'forest-grass-ground',
      grassBuf,
      {
        repeatX: 20,
        repeatY: 20,
        pixelArtFilter: true,
      },
    );
    const groundMat = this.materialCache.acquire(
      'ground-mat',
      () =>
        new THREE.MeshStandardMaterial({
          map: grassTex,
          roughness: 0.94,
          metalness: 0.02,
        }),
    );
    const groundMesh = new THREE.Mesh(groundGeom, groundMat);
    groundMesh.rotation.x = -Math.PI / 2;
    groundMesh.receiveShadow = true;
    this.scene.add(groundMesh);

    this.buildDebugHelpers();
  }

  private buildDebugHelpers(): void {
    const grid = new THREE.GridHelper(40, 40, 0x7be098, 0x2f4534);
    grid.position.y = 0.01;
    this.debugGroup.add(grid);

    const axes = new THREE.AxesHelper(3);
    axes.position.y = 0.03;
    this.debugGroup.add(axes);

    this.debugGroup.visible = this.debugHelpersVisible;
    this.scene.add(this.debugGroup);
  }

  private attachObservers(): void {
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (entry) {
          this.resize(entry.contentRect.width, entry.contentRect.height);
        }
      });
      this.resizeObserver.observe(this.container);
    }

    this.canvas.addEventListener('wheel', this.onWheel, { passive: false });
    this.canvas.addEventListener('webglcontextlost', this.onContextLost);
    this.canvas.addEventListener('webglcontextrestored', this.onContextRestored);
  }

  private updateCameraTransform(): void {
    this.camera.position.set(
      this.cameraTarget.x + CAMERA_OFFSET.x,
      this.cameraTarget.y + CAMERA_OFFSET.y,
      this.cameraTarget.z + CAMERA_OFFSET.z,
    );
    this.camera.lookAt(this.cameraTarget.x, this.cameraTarget.y, this.cameraTarget.z);
  }

  private syncEntities(snapshot: SimulationSnapshot): void {
    const activeIds = new Set<string>();
    const alpha = snapshot.interpolationAlpha;

    for (const entity of snapshot.entities) {
      activeIds.add(entity.id);
      let entry = this.entityVisuals.get(entity.id);

      if (!entry) {
        entry = this.createEntityVisual(entity);
        this.entityVisuals.set(entity.id, entry);
        this.scene.add(entry.group);
      }

      if (
        entry.currPosition.x !== entity.transform.position.x ||
        entry.currPosition.y !== entity.transform.position.y ||
        entry.currPosition.z !== entity.transform.position.z
      ) {
        entry.prevPosition = entry.currPosition;
        entry.currPosition = entity.transform.position;
      }

      const ix = entry.prevPosition.x + (entry.currPosition.x - entry.prevPosition.x) * alpha;
      const iy = entry.prevPosition.y + (entry.currPosition.y - entry.prevPosition.y) * alpha;
      const iz = entry.prevPosition.z + (entry.currPosition.z - entry.prevPosition.z) * alpha;

      entry.group.position.set(ix, iy, iz);
      if (entity.id !== 'player-1' || !this.playerSpriteAdapter) {
        entry.group.rotation.y = entity.transform.rotationYRadians;
      } else {
        entry.group.rotation.y = 0;
      }
    }

    for (const [id, entry] of this.entityVisuals.entries()) {
      if (!activeIds.has(id)) {
        this.scene.remove(entry.group);
        for (const key of entry.keys) {
          this.geometryCache.release(key);
          this.materialCache.release(key);
        }
        this.entityVisuals.delete(id);
      }
    }
  }

  private updatePlayerSpriteAnimation(snapshot: SimulationSnapshot, dtSeconds: number): void {
    if (!this.playerSpriteForm || !this.playerSpriteAdapter || !this.playerPlayback) {
      return;
    }
    const player = snapshot.entities.find((e) => e.id === 'player-1');
    if (!player) {
      return;
    }

    const speedSq = player.velocity.x * player.velocity.x + player.velocity.z * player.velocity.z;
    const desiredState: LogicalAnimationState = speedSq > 0.01 ? 'walk' : 'idle';
    let playback = this.playerPlayback;

    if (playback.logicalState !== desiredState) {
      playback = {
        ...createInitialPlaybackState(this.playerSpriteForm, desiredState),
        direction: playback.direction,
      };
    }

    const resolved = resolveSpriteAnimation(this.playerSpriteForm, desiredState);
    if (!resolved) {
      return;
    }

    if (speedSq > 0.01) {
      playback = {
        ...playback,
        direction: vectorToPmdDirection(
          player.velocity.x,
          player.velocity.z,
          resolved.spec.directionCount,
        ),
      };
    }

    playback = advanceSpritePlayback(playback, this.playerSpriteForm, dtSeconds);
    this.playerPlayback = playback;

    this.playerSpriteAdapter.applyFrame(resolved.spec, playback.direction, playback.frameIndex);
    this.playerSpriteAdapter.orientTowardCamera(this.camera);
  }

  private createEntityVisual(entity: EntityRecord): RenderedEntityEntry {
    const group = new THREE.Group();
    const keys: string[] = [];

    if (entity.tag === 'player') {
      if (this.playerSpriteAdapter) {
        group.add(this.playerSpriteAdapter.getObject3D());
        return {
          group,
          tag: entity.tag,
          keys,
          prevPosition: entity.transform.position,
          currPosition: entity.transform.position,
        };
      }
      const baseKey = 'player-base';
      const bodyKey = 'player-body';
      keys.push(baseKey, bodyKey);

      const baseGeom = this.geometryCache.acquire(
        baseKey,
        () => new THREE.CylinderGeometry(0.42, 0.48, 0.14, 8),
      );
      const baseMat = this.materialCache.acquire(
        baseKey,
        () => new THREE.MeshStandardMaterial({ color: 0x3b2f21, roughness: 0.8 }),
      );
      const baseMesh = new THREE.Mesh(baseGeom, baseMat);
      baseMesh.position.y = 0.07;
      baseMesh.castShadow = true;

      const bodyGeom = this.geometryCache.acquire(
        bodyKey,
        () => new THREE.OctahedronGeometry(0.4, 0),
      );
      const bodyMat = this.materialCache.acquire(
        bodyKey,
        () => new THREE.MeshStandardMaterial({ color: 0x5cb874, roughness: 0.35, metalness: 0.2 }),
      );
      const bodyMesh = new THREE.Mesh(bodyGeom, bodyMat);
      bodyMesh.position.y = 0.62;
      bodyMesh.castShadow = true;

      group.add(baseMesh, bodyMesh);
    } else if (entity.tag === 'creature') {
      const key = 'creature-prism';
      keys.push(key);

      const geom = this.geometryCache.acquire(key, () => new THREE.DodecahedronGeometry(0.38, 0));
      const mat = this.materialCache.acquire(
        key,
        () => new THREE.MeshStandardMaterial({ color: 0xe09f45, roughness: 0.45 }),
      );
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.y = 0.38;
      mesh.castShadow = true;
      group.add(mesh);
    } else {
      const key = 'prop-pillar';
      keys.push(key);

      const geom = this.geometryCache.acquire(key, () => new THREE.ConeGeometry(0.46, 1.1, 6));
      const mat = this.materialCache.acquire(
        key,
        () => new THREE.MeshStandardMaterial({ color: 0x6f7d72, roughness: 0.85 }),
      );
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.y = 0.55;
      mesh.castShadow = true;
      group.add(mesh);
    }

    return {
      group,
      tag: entity.tag,
      keys,
      prevPosition: entity.transform.position,
      currPosition: entity.transform.position,
    };
  }
}
