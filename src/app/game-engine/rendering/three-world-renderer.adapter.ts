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
  AssetInstance,
  TEXTURE_PRESETS,
  VEGETATION_ROCKS_PRESETS,
  WorldDescriptor,
  WorldSnapshot,
  buildTerrainChunkMeshes,
  createExtendedProceduralRegistry,
  generateAssetInstanceBatch,
  generateTextureBuffer,
  worldPositionToGrid,
} from '../procedural';
import {
  advanceSpritePlayback,
  buildWorldCircleColliders,
  createInitialPlaybackState,
  resolveSpriteAnimation,
  vectorToPmdDirection,
} from '../simulation';
import { VisualArtProfile } from './art-direction.model';
import { getVisualArtProfile } from './art-direction-presets';
import {
  clampCameraTarget,
  clientToNdc,
  computeOrthoFrustum,
  dampFollow,
  worldToGrid,
} from './camera-math';
import { QUALITY_TIER_SETTINGS } from './chunk-stream.model';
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
import { buildThreeChunkGeometry } from './terrain-chunk.adapter';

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
  private readonly terrainGroup = new THREE.Group();
  private readonly debugGroup = new THREE.Group();
  private fallbackGroundMesh: THREE.Mesh | null = null;
  private waterMesh: THREE.Mesh | null = null;
  private waterTexture: THREE.Texture | null = null;
  private waterBaseY = 0.14;
  private ambientPoints: THREE.Points | null = null;
  private ambientPositions: Float32Array | null = null;
  private reducedMotion = false;
  private elapsedVisualSeconds = 0;

  private playerSpriteForm: PokemonSpriteFormManifest | null = null;
  private playerSpriteAdapter: PokemonSpriteBillboardAdapter | null = null;
  private playerPlayback: SpritePlaybackState | null = null;
  private readonly wildSpriteAdapters = new Map<
    string,
    {
      adapter: PokemonSpriteBillboardAdapter;
      form: PokemonSpriteFormManifest;
      playback: SpritePlaybackState;
    }
  >();
  private selectedTargetEntityId: string | null = null;
  private targetRingMesh: THREE.Mesh | null = null;

  private renderer: THREE.WebGLRenderer | null = null;
  private hemiLight: THREE.HemisphereLight | null = null;
  private dirLight: THREE.DirectionalLight | null = null;
  private activeVisualProfile: VisualArtProfile = getVisualArtProfile('forest');
  private activeWorldDescriptor: WorldDescriptor | null = null;

  private resizeObserver: ResizeObserver | null = null;

  private qualityPreset: QualityPreset;
  private readonly baseViewSize: number;
  private readonly minZoom: number;
  private readonly maxZoom: number;
  private worldBounds: Bounds2D;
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
    this.baseViewSize = options.baseViewSize ?? 11.5;
    this.minZoom = options.minZoom ?? 0.65;
    this.maxZoom = options.maxZoom ?? 2.2;
    this.zoom = options.initialZoom ?? 1.05;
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
    const profile = QUALITY_PROFILES[preset];
    if (this.renderer) {
      this.renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, profile.maxDpr));
      this.renderer.shadowMap.enabled = profile.shadowsEnabled;
    }
    if (this.dirLight) {
      this.dirLight.castShadow = profile.shadowsEnabled;
      this.dirLight.shadow.mapSize.set(profile.shadowMapSize, profile.shadowMapSize);
    }
    if (this.activeWorldDescriptor) {
      this.mountWorldDescriptor(this.activeWorldDescriptor);
    }
  }

  setDebugHelpersVisible(visible: boolean): void {
    this.debugHelpersVisible = visible;
    this.debugGroup.visible = visible;
  }

  /** Attaches the real imported PMD sprite form to the player entity (replacing geometric placeholder). */
  setPlayerSpriteForm(form: PokemonSpriteFormManifest, speciesId?: number): void {
    this.playerSpriteForm = form;
    this.playerPlayback = createInitialPlaybackState(form, 'idle');

    if (!this.playerSpriteAdapter) {
      this.playerSpriteAdapter = new PokemonSpriteBillboardAdapter(this.textureCache, {
        baseHeightUnits: 1.3,
        castShadow: false,
      });
    }
    this.playerSpriteAdapter.setSpeciesAnchor(speciesId);

    const playerVisual = this.entityVisuals.get('player-1');
    if (playerVisual) {
      playerVisual.group.clear();
      playerVisual.group.add(this.playerSpriteAdapter.getObject3D());
    }
  }

  /** Attaches a real imported PMD sprite form to a wild Pokémon entity. */
  setWildSpriteForm(entityId: string, form: PokemonSpriteFormManifest, speciesId?: number): void {
    let entry = this.wildSpriteAdapters.get(entityId);
    if (!entry) {
      const adapter = new PokemonSpriteBillboardAdapter(this.textureCache, {
        baseHeightUnits: 1.25,
        castShadow: false,
      });
      entry = {
        adapter,
        form,
        playback: createInitialPlaybackState(form, 'idle'),
      };
      this.wildSpriteAdapters.set(entityId, entry);
    } else {
      entry.form = form;
      entry.playback = createInitialPlaybackState(form, 'idle');
    }
    entry.adapter.setSpeciesAnchor(speciesId);

    const visual = this.entityVisuals.get(entityId);
    if (visual) {
      visual.group.clear();
      visual.group.add(entry.adapter.getObject3D());
    }
  }

  /** Highlights the currently targeted wild Pokémon with a ground selection ring. */
  setSelectedTargetEntityId(entityId: string | null): void {
    this.selectedTargetEntityId = entityId;
    if (!this.targetRingMesh) {
      const ringGeom = new THREE.RingGeometry(0.55, 0.72, 24);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xffd166,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      });
      this.targetRingMesh = new THREE.Mesh(ringGeom, ringMat);
      this.targetRingMesh.rotation.x = -Math.PI / 2;
      this.targetRingMesh.visible = false;
      this.scene.add(this.targetRingMesh);
    }
    if (!entityId) {
      this.targetRingMesh.visible = false;
    }
  }

  setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
    if (this.ambientPoints) {
      this.ambientPoints.visible = !reduced && this.qualityPreset !== 'low';
    }
  }

  /** Mounts an immutable, versioned WorldSnapshot directly into the renderer. */
  mountWorldSnapshot(snapshot: WorldSnapshot): void {
    this.mountWorldDescriptor(snapshot.descriptor);
  }

  /** Applies a typed VisualArtProfile (lighting, tone mapping, fog, sky) at runtime or from Visual Lab. */
  applyVisualProfile(partial: Partial<VisualArtProfile>): void {
    this.activeVisualProfile = { ...this.activeVisualProfile, ...partial };
    const p = this.activeVisualProfile;
    this.scene.background = new THREE.Color(p.skyColorHex);
    this.scene.fog = new THREE.Fog(p.fogColorHex, p.fogNear, p.fogFar);

    if (this.hemiLight) {
      this.hemiLight.color.set(p.hemiSkyHex);
      this.hemiLight.groundColor.set(p.hemiGroundHex);
      this.hemiLight.intensity = p.hemiIntensity;
    }
    if (this.dirLight) {
      this.dirLight.color.set(p.sunColorHex);
      this.dirLight.intensity = p.sunIntensity;
    }
    if (this.renderer) {
      this.renderer.toneMappingExposure = p.exposure;
    }
  }

  /**
   * Mounts a complete composed WorldDescriptor (chunked organic terrain, paths, water,
   * natural perimeter forest, and instanced props scaled by qualityPreset).
   */
  mountWorldDescriptor(world: WorldDescriptor): void {
    if (!this.webglSupported || this.disposed) {
      return;
    }

    this.activeWorldDescriptor = world;
    this.applyVisualProfile(getVisualArtProfile(world.grid.config.kind));
    this.ensureAmbientParticles(world.grid.config.kind);

    // Remove legacy flat fallback ground plane
    if (this.fallbackGroundMesh) {
      this.scene.remove(this.fallbackGroundMesh);
      this.fallbackGroundMesh = null;
    }

    // Clear previous chunked terrain
    for (const child of [...this.terrainGroup.children]) {
      const mesh = child as THREE.Mesh;
      mesh.geometry?.dispose();
      this.terrainGroup.remove(mesh);
    }

    const chunks = buildTerrainChunkMeshes(world.grid);
    const detailTexKey = `terrain-detail-${world.grid.config.kind}`;
    const detailTex = this.textureCache.acquire(detailTexKey, () => {
      const preset = TEXTURE_PRESETS[0];
      const buf = generateTextureBuffer(
        { ...preset.recipe, resolution: 128 },
        createSeedValue(2026),
      );
      const tex = new THREE.DataTexture(buf.rgba, buf.width, buf.height, THREE.RGBAFormat);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(14, 14);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      return tex;
    });
    const terrainMat = this.materialCache.acquire(
      `terrain-mat-${world.grid.config.kind}`,
      () =>
        new THREE.MeshStandardMaterial({
          vertexColors: true,
          map: detailTex,
          roughness: 0.92,
          metalness: 0.02,
        }),
    );

    for (const chunk of chunks) {
      const geom = buildThreeChunkGeometry(chunk);
      const mesh = new THREE.Mesh(geom, terrainMat);
      mesh.receiveShadow = true;
      this.terrainGroup.add(mesh);
    }

    // Stylized water plane: static Y & static horizontal footprint (no shoreline pulsing), continuous UV scroll
    if (this.waterMesh) {
      this.scene.remove(this.waterMesh);
      this.waterMesh.geometry.dispose();
      this.waterMesh = null;
    }
    this.waterBaseY = Math.max(0.04, world.grid.config.waterLevel - 0.06);
    const waterPreset = TEXTURE_PRESETS.find((p) => p.kind === 'water') ?? TEXTURE_PRESETS[0];
    this.waterTexture = this.textureCache.acquire(`water-tex-${world.grid.config.kind}`, () => {
      const buf = generateTextureBuffer(
        { ...waterPreset.recipe, resolution: 128 },
        createSeedValue(2026),
      );
      const tex = new THREE.DataTexture(buf.rgba, buf.width, buf.height, THREE.RGBAFormat);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(16, 16);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      return tex;
    });
    const waterGeom = new THREE.PlaneGeometry(world.grid.width, world.grid.height);
    const waterMat = this.materialCache.acquire(
      `water-mat-${world.grid.config.kind}`,
      () =>
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(world.grid.config.palette.waterColorHex),
          map: this.waterTexture,
          roughness: 0.25,
          metalness: 0.1,
          transparent: true,
          opacity: 0.84,
        }),
    );
    const water = new THREE.Mesh(waterGeom, waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.y = this.waterBaseY;
    water.receiveShadow = true;
    this.waterMesh = water;
    this.scene.add(water);

    // Collision Inspector rings inside debugGroup (visible only when ?debug=1 & Grade Debug enabled)
    this.rebuildColliderDebugRings(world);

    // Constrain camera bounds inside map perimeter so outer void is avoided
    const halfW = world.grid.width / 2;
    const halfH = world.grid.height / 2;
    this.worldBounds = {
      minX: -halfW + 10,
      minY: -halfH + 10,
      maxX: halfW - 10,
      maxY: halfH - 10,
    };

    const spawn = world.pois[0]?.position;
    if (spawn) {
      this.cameraTarget = clampCameraTarget(spawn, this.worldBounds);
      this.updateCameraTransform();
    }

    // Populate instanced flora/minerals from composed world placements + natural perimeter border
    this.clearForestBatches();
    const densityScale = QUALITY_TIER_SETTINGS[this.qualityPreset].decorativeDensityScale;
    const registry = createExtendedProceduralRegistry();
    const grouped = new Map<string, AssetInstance[]>();

    const placements = world.placements.filter((p) => p.category !== 'interactive');
    const keptCount = Math.max(1, Math.floor(placements.length * densityScale));

    for (let i = 0; i < keptCount; i++) {
      const p = placements[i];
      if (!p) continue;
      const list = grouped.get(p.presetId) ?? [];
      const s = p.presetId.startsWith('tree')
        ? 0.92 + ((i * 17) % 10) * 0.03
        : 0.88 + ((i * 13) % 7) * 0.03;
      list.push({
        instanceId: p.id,
        assetId: p.presetId,
        seed: createSeedValue(world.seed + i + 1),
        position: vec3(p.position.x, p.position.y, p.position.z),
        rotationYRadians: p.rotationYRadians,
        scale: vec3(s, s, s),
      });
      grouped.set(p.presetId, list);
    }

    // Add natural perimeter forest ring so map edges blend into dense woodland
    const perimeterTrees: AssetInstance[] = grouped.get('tree-pine') ?? [];
    for (let edge = -halfW + 1; edge <= halfW - 1; edge += 2.6) {
      const sides: readonly [number, number][] = [
        [edge, -halfH + 1.2],
        [edge, halfH - 1.2],
        [-halfW + 1.2, edge],
        [halfW - 1.2, edge],
      ];
      for (const [px, pz] of sides) {
        perimeterTrees.push({
          instanceId: `edge-${px.toFixed(1)}-${pz.toFixed(1)}`,
          assetId: 'tree-pine',
          seed: world.seed,
          position: vec3(px, 0.25, pz),
          rotationYRadians: Math.abs(px + pz) % (Math.PI * 2),
          scale: vec3(1.15, 1.15, 1.15),
        });
      }
    }
    grouped.set('tree-pine', perimeterTrees);

    for (const [presetId, batchList] of grouped.entries()) {
      const preset = VEGETATION_ROCKS_PRESETS.find((p) => p.id === presetId);
      if (!preset || batchList.length === 0) continue;
      const defRes = registry.generateAsset(preset.recipe, world.seed);
      if (!defRes.ok || !defRes.definition) continue;
      const handle = buildInstancedAssetBatch(
        defRes.definition,
        batchList,
        this.geometryCache,
        this.materialCache,
      );
      this.forestBatches.push(handle);
      this.scene.add(handle.group);
    }
  }

  /** Populates procedural forest flora, rocks, and grass ground texture deterministically. */
  mountProceduralForest(seed: SeedValue): void {
    if (!this.webglSupported || this.disposed) {
      return;
    }

    this.clearForestBatches();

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
    const gridCoord = this.activeWorldDescriptor
      ? worldPositionToGrid(worldPoint.x, worldPoint.z, this.activeWorldDescriptor.grid)
      : worldToGrid(worldPoint);
    return {
      worldPoint,
      gridCoord,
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

    this.elapsedVisualSeconds += dtSeconds;
    if (this.waterTexture && !this.reducedMotion && this.qualityPreset !== 'low') {
      this.waterTexture.offset.x = (this.waterTexture.offset.x + dtSeconds * 0.025) % 1;
      this.waterTexture.offset.y = (this.waterTexture.offset.y + dtSeconds * 0.015) % 1;
    }
    this.updateAmbientParticles(dtSeconds);

    this.syncEntities(snapshot);
    this.updatePlayerSpriteAnimation(snapshot, dtSeconds);
    this.updateWildSpriteAnimations(snapshot, dtSeconds);
    this.updateTargetRing(snapshot);

    // Follow player entity smoothly without mutating domain
    const player = snapshot.entities.find((e) => e.tag === 'player') ?? snapshot.entities[0];
    if (player) {
      const clampedTarget = clampCameraTarget(player.transform.position, this.worldBounds);
      this.cameraTarget = dampFollow(this.cameraTarget, clampedTarget, 8, dtSeconds);
      this.updateCameraTransform();
      if (this.dirLight) {
        this.dirLight.position.set(this.cameraTarget.x + 14, 24, this.cameraTarget.z + 12);
        this.dirLight.target.position.set(this.cameraTarget.x, 0, this.cameraTarget.z);
        this.dirLight.target.updateMatrixWorld();
      }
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

    if (this.ambientPoints) {
      this.scene.remove(this.ambientPoints);
      this.ambientPoints.geometry.dispose();
      (this.ambientPoints.material as THREE.Material).dispose();
      this.ambientPoints = null;
      this.ambientPositions = null;
    }

    if (this.targetRingMesh) {
      this.scene.remove(this.targetRingMesh);
      this.targetRingMesh.geometry.dispose();
      (this.targetRingMesh.material as THREE.Material).dispose();
      this.targetRingMesh = null;
    }
    for (const entry of this.wildSpriteAdapters.values()) {
      entry.adapter.dispose();
    }
    this.wildSpriteAdapters.clear();

    for (const entry of this.entityVisuals.values()) {
      this.scene.remove(entry.group);
      for (const key of entry.keys) {
        this.geometryCache.release(key);
        this.materialCache.release(key);
      }
    }
    this.entityVisuals.clear();

    this.clearForestBatches();
    for (const child of [...this.terrainGroup.children]) {
      const mesh = child as THREE.Mesh;
      mesh.geometry?.dispose();
      this.terrainGroup.remove(mesh);
    }
    if (this.waterMesh) {
      this.scene.remove(this.waterMesh);
      this.waterMesh.geometry.dispose();
      this.waterMesh = null;
    }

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
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = this.activeVisualProfile.exposure;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer = renderer;
      this.webglSupported = true;
    } catch {
      this.webglSupported = false;
      this.renderer = null;
    }
  }

  private clearForestBatches(): void {
    for (const batch of this.forestBatches) {
      this.scene.remove(batch.group);
      disposeInstancedBatch(batch, this.geometryCache, this.materialCache);
    }
    this.forestBatches.length = 0;
  }

  private buildBaseScene(): void {
    const art = this.activeVisualProfile;
    this.scene.background = new THREE.Color(art.skyColorHex);
    this.scene.fog = new THREE.Fog(art.fogColorHex, art.fogNear, art.fogFar);

    const hemiLight = new THREE.HemisphereLight(
      art.hemiSkyHex,
      art.hemiGroundHex,
      art.hemiIntensity,
    );
    this.hemiLight = hemiLight;
    this.scene.add(hemiLight);

    const profile = QUALITY_PROFILES[this.qualityPreset];
    const dirLight = new THREE.DirectionalLight(art.sunColorHex, art.sunIntensity);
    dirLight.position.set(14, 24, 12);
    dirLight.castShadow = profile.shadowsEnabled;
    dirLight.shadow.mapSize.set(profile.shadowMapSize, profile.shadowMapSize);
    dirLight.shadow.camera.near = 1;
    dirLight.shadow.camera.far = 70;
    dirLight.shadow.camera.left = -24;
    dirLight.shadow.camera.right = 24;
    dirLight.shadow.camera.top = 24;
    dirLight.shadow.camera.bottom = -24;
    dirLight.shadow.bias = -0.0005;
    this.dirLight = dirLight;
    this.scene.add(dirLight);
    this.scene.add(dirLight.target);
    this.scene.add(this.terrainGroup);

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
        repeatX: 6,
        repeatY: 6,
        pixelArtFilter: false,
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
    this.fallbackGroundMesh = groundMesh;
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

  private ensureAmbientParticles(biomeKind: string): void {
    if (this.ambientPoints) {
      this.scene.remove(this.ambientPoints);
      this.ambientPoints.geometry.dispose();
      (this.ambientPoints.material as THREE.Material).dispose();
      this.ambientPoints = null;
    }
    const count = 48;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (((i * 37) % 40) - 20) * 1.2;
      positions[i * 3 + 1] = 0.6 + ((i * 19) % 24) * 0.14;
      positions[i * 3 + 2] = (((i * 53) % 40) - 20) * 1.2;
    }
    this.ambientPositions = positions;
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const color = biomeKind === 'cave' ? '#8ec5ff' : biomeKind === 'coast' ? '#e6f7ff' : '#d8f5a2';
    const mat = new THREE.PointsMaterial({
      color,
      size: 0.18,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });
    this.ambientPoints = new THREE.Points(geom, mat);
    this.ambientPoints.visible = !this.reducedMotion && this.qualityPreset !== 'low';
    this.scene.add(this.ambientPoints);
  }

  private updateAmbientParticles(dtSeconds: number): void {
    if (!this.ambientPoints || !this.ambientPositions || !this.ambientPoints.visible) {
      return;
    }
    const attr = this.ambientPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = this.ambientPositions;
    const count = arr.length / 3;
    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      arr[idx] += Math.sin(this.elapsedVisualSeconds + i) * dtSeconds * 0.35;
      arr[idx + 1] -= dtSeconds * 0.25;
      if (arr[idx + 1] < 0.2) {
        arr[idx + 1] = 4.2;
        arr[idx] = this.cameraTarget.x + (((i * 37) % 36) - 18);
        arr[idx + 2] = this.cameraTarget.z + (((i * 53) % 36) - 18);
      }
    }
    attr.needsUpdate = true;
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
      const isSpriteEntity =
        (entity.id === 'player-1' && this.playerSpriteAdapter !== null) ||
        this.wildSpriteAdapters.has(entity.id);
      if (!isSpriteEntity) {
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
        const wildEntry = this.wildSpriteAdapters.get(id);
        if (wildEntry) {
          wildEntry.adapter.dispose();
          this.wildSpriteAdapters.delete(id);
        }
      }
    }
  }

  private updateWildSpriteAnimations(snapshot: SimulationSnapshot, dtSeconds: number): void {
    for (const entity of snapshot.entities) {
      if (entity.id === 'player-1') continue;
      const wild = this.wildSpriteAdapters.get(entity.id);
      if (!wild) continue;

      const speedSq = entity.velocity.x * entity.velocity.x + entity.velocity.z * entity.velocity.z;
      const desiredState: LogicalAnimationState = speedSq > 0.01 ? 'walk' : 'idle';
      let playback = wild.playback;
      if (playback.logicalState !== desiredState) {
        const resolved = resolveSpriteAnimation(wild.form, desiredState);
        playback = {
          ...playback,
          logicalState: desiredState,
          resolvedAnimationName: resolved?.spec.name ?? playback.resolvedAnimationName,
          usedFallback: resolved?.usedFallback ?? true,
          frameIndex: 0,
          tickAccumulator: 0,
        };
      }
      const nextDir =
        speedSq > 0.01
          ? vectorToPmdDirection(entity.velocity.x, entity.velocity.z, 8)
          : playback.direction;
      playback = advanceSpritePlayback({ ...playback, direction: nextDir }, wild.form, dtSeconds);
      wild.playback = playback;

      const resolved = resolveSpriteAnimation(wild.form, playback.logicalState);
      if (resolved) {
        wild.adapter.applyFrame(resolved.spec, playback.direction, playback.frameIndex);
      }
      wild.adapter.orientTowardCamera(this.camera);
    }
  }

  private updateTargetRing(snapshot: SimulationSnapshot): void {
    if (!this.targetRingMesh) return;
    if (!this.selectedTargetEntityId) {
      this.targetRingMesh.visible = false;
      return;
    }
    const target = snapshot.entities.find((e) => e.id === this.selectedTargetEntityId);
    if (!target) {
      this.targetRingMesh.visible = false;
      return;
    }
    this.targetRingMesh.visible = true;
    this.targetRingMesh.position.set(
      target.transform.position.x,
      target.transform.position.y + 0.04,
      target.transform.position.z,
    );
  }

  private rebuildColliderDebugRings(world: WorldDescriptor): void {
    for (const child of [...this.debugGroup.children]) {
      if (child.name === 'collider-ring') {
        const mesh = child as THREE.Mesh;
        mesh.geometry.dispose();
        (mesh.material as THREE.Material).dispose();
        this.debugGroup.remove(mesh);
      }
    }
    const colliders = buildWorldCircleColliders(world);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xff6b6b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.78,
    });
    for (const c of colliders) {
      const geom = new THREE.RingGeometry(Math.max(0.05, c.radius - 0.06), c.radius, 18);
      const mesh = new THREE.Mesh(geom, ringMat);
      mesh.name = 'collider-ring';
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(c.x, 0.06, c.z);
      this.debugGroup.add(mesh);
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
      const wildEntry = this.wildSpriteAdapters.get(entity.id);
      if (wildEntry) {
        group.add(wildEntry.adapter.getObject3D());
        return {
          group,
          tag: entity.tag,
          keys,
          prevPosition: entity.transform.position,
          currPosition: entity.transform.position,
        };
      }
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
