import * as THREE from 'three';
import { vec3 } from '../domain';
import { AssetDefinition, AssetInstance } from '../procedural';
import { computeOrthoFrustum } from './camera-math';
import { buildInstancedAssetBatch, disposeInstancedBatch } from './instanced-asset.adapter';
import { AssetPreviewMetrics, InstancedBatchHandle } from './rendering.model';
import { ResourceCache } from './resource-cache';

/** Lightweight Three.js orthographic preview renderer for the Asset Generator UI. */
export class AssetPreviewRendererAdapter {
  private readonly container: HTMLElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.OrthographicCamera;
  private readonly geometryCache = new ResourceCache<THREE.BufferGeometry>();
  private readonly materialCache = new ResourceCache<THREE.Material>();
  private readonly contentGroup = new THREE.Group();
  private readonly helperGroup = new THREE.Group();

  private renderer: THREE.WebGLRenderer | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private currentBatches: InstancedBatchHandle[] = [];

  private webglSupported = true;
  private disposed = false;
  private zoom = 1.4;
  private azimuthRadians = Math.PI / 4;
  private showHelpers = true;

  constructor(container: HTMLElement) {
    this.container = container;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'asset-preview-canvas';
    this.canvas.style.display = 'block';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const frustum = computeOrthoFrustum(width, height, 6, this.zoom);
    this.camera = new THREE.OrthographicCamera(
      frustum.left,
      frustum.right,
      frustum.top,
      frustum.bottom,
      0.1,
      150,
    );
    this.updateCameraPosition();

    try {
      const renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true });
      renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height, false);
      this.renderer = renderer;
    } catch {
      this.webglSupported = false;
      return;
    }

    this.container.appendChild(this.canvas);
    this.buildStage();
    this.attachResizeObserver();
  }

  isWebGLSupported(): boolean {
    return this.webglSupported;
  }

  setZoom(nextZoom: number): void {
    this.zoom = Math.max(0.25, Math.min(3.5, nextZoom));
    this.resize(this.container.clientWidth, this.container.clientHeight);
    this.renderOnce();
  }

  getZoom(): number {
    return this.zoom;
  }

  rotateAzimuth(deltaRadians: number): void {
    this.azimuthRadians += deltaRadians;
    this.updateCameraPosition();
    this.renderOnce();
  }

  setHelpersVisible(visible: boolean): void {
    this.showHelpers = visible;
    this.helperGroup.visible = visible;
    this.renderOnce();
  }

  setPreview(definition: AssetDefinition, instances?: readonly AssetInstance[]): void {
    if (!this.webglSupported || this.disposed) {
      return;
    }

    for (const batch of this.currentBatches) {
      this.contentGroup.remove(batch.group);
      disposeInstancedBatch(batch, this.geometryCache, this.materialCache);
    }
    this.currentBatches = [];

    const batchInstances: readonly AssetInstance[] =
      instances && instances.length > 0
        ? instances
        : [
            {
              instanceId: 'preview-single',
              assetId: definition.id,
              seed: definition.recipe.params['height'] ? (1 as never) : (1 as never),
              position: vec3(0, 0, 0),
              rotationYRadians: 0,
              scale: vec3(1, 1, 1),
            },
          ];

    const handle = buildInstancedAssetBatch(
      definition,
      batchInstances,
      this.geometryCache,
      this.materialCache,
    );
    this.currentBatches.push(handle);
    this.contentGroup.add(handle.group);

    this.rebuildHelpers(definition);
    this.zoom = batchInstances.length > 10 ? 0.35 : 1.1;
    this.resize(this.container.clientWidth, this.container.clientHeight);
    this.renderOnce();
  }

  /** Renders multiple distinct AssetDefinitions/Instances (e.g. procedural Village Demo). */
  setMultiAssetPreview(
    items: readonly { readonly definition: AssetDefinition; readonly instance: AssetInstance }[],
  ): void {
    if (!this.webglSupported || this.disposed) {
      return;
    }

    for (const batch of this.currentBatches) {
      this.contentGroup.remove(batch.group);
      disposeInstancedBatch(batch, this.geometryCache, this.materialCache);
    }
    this.currentBatches = [];

    for (const item of items) {
      const handle = buildInstancedAssetBatch(
        item.definition,
        [item.instance],
        this.geometryCache,
        this.materialCache,
      );
      this.currentBatches.push(handle);
      this.contentGroup.add(handle.group);
    }

    this.helperGroup.clear();
    this.zoom = 0.42;
    this.resize(this.container.clientWidth, this.container.clientHeight);
    this.renderOnce();
  }

  resize(width: number, height: number): void {
    if (this.disposed || !this.renderer) {
      return;
    }
    const safeW = Math.max(1, Math.floor(width));
    const safeH = Math.max(1, Math.floor(height));
    const frustum = computeOrthoFrustum(safeW, safeH, 6, this.zoom);

    this.camera.left = frustum.left;
    this.camera.right = frustum.right;
    this.camera.top = frustum.top;
    this.camera.bottom = frustum.bottom;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(safeW, safeH, false);
  }

  renderOnce(): void {
    if (this.disposed || !this.renderer) {
      return;
    }
    this.renderer.render(this.scene, this.camera);
  }

  getMetrics(): AssetPreviewMetrics {
    const info = this.renderer?.info.render;
    const totalInstances = this.currentBatches.reduce((sum, b) => sum + b.instanceCount, 0);
    return {
      drawCalls: info?.calls ?? 0,
      triangles: info?.triangles ?? 0,
      instances: totalInstances,
      webglSupported: this.webglSupported,
    };
  }

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;

    for (const batch of this.currentBatches) {
      disposeInstancedBatch(batch, this.geometryCache, this.materialCache);
    }
    this.currentBatches = [];

    this.helperGroup.clear();
    this.geometryCache.disposeAll();
    this.materialCache.disposeAll();
    this.renderer?.dispose();
    this.renderer = null;

    if (this.canvas.parentElement === this.container) {
      this.container.removeChild(this.canvas);
    }
  }

  private buildStage(): void {
    this.scene.background = new THREE.Color(0x162019);
    const hemi = new THREE.HemisphereLight(0xe5f6df, 0x382c1f, 1.0);
    const dir = new THREE.DirectionalLight(0xfff4df, 1.25);
    dir.position.set(10, 18, 8);
    this.scene.add(hemi, dir);

    const grid = new THREE.GridHelper(24, 24, 0x5cb874, 0x2b3b2f);
    this.scene.add(grid, this.contentGroup, this.helperGroup);
  }

  private rebuildHelpers(definition: AssetDefinition): void {
    this.helperGroup.clear();

    // Foot pivot axes at origin
    this.helperGroup.add(new THREE.AxesHelper(0.75));

    // Bounds box helper
    const box = new THREE.Box3(
      new THREE.Vector3(definition.bounds.min.x, definition.bounds.min.y, definition.bounds.min.z),
      new THREE.Vector3(definition.bounds.max.x, definition.bounds.max.y, definition.bounds.max.z),
    );
    this.helperGroup.add(new THREE.Box3Helper(box, 0xe09f45));

    // Ground collider ring/box at y = 0.02
    if (definition.collider.kind === 'circle') {
      const ringGeom = new THREE.RingGeometry(
        Math.max(0.05, definition.collider.radius - 0.04),
        definition.collider.radius,
        24,
      );
      const ringMat = new THREE.MeshBasicMaterial({ color: 0x7be098, side: THREE.DoubleSide });
      const ring = new THREE.Mesh(ringGeom, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.02;
      this.helperGroup.add(ring);
    }

    this.helperGroup.visible = this.showHelpers;
  }

  private updateCameraPosition(): void {
    const dist = 16;
    this.camera.position.set(
      Math.cos(this.azimuthRadians) * dist,
      12,
      Math.sin(this.azimuthRadians) * dist,
    );
    this.camera.lookAt(0, 0.8, 0);
  }

  private attachResizeObserver(): void {
    if (typeof ResizeObserver === 'undefined') {
      return;
    }
    this.resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) {
        this.resize(entry.contentRect.width, entry.contentRect.height);
        this.renderOnce();
      }
    });
    this.resizeObserver.observe(this.container);
  }
}
