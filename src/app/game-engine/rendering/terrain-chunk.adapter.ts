import * as THREE from 'three';
import { TerrainChunkMeshData, WorldGrid, buildTerrainChunkMeshes } from '../procedural';
import { computeOrthoFrustum } from './camera-math';

/** Converts pure TerrainChunkMeshData into a Three.js BufferGeometry. */
export function buildThreeChunkGeometry(chunk: TerrainChunkMeshData): THREE.BufferGeometry {
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(chunk.positions, 3));
  geom.setAttribute('normal', new THREE.BufferAttribute(chunk.normals, 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(chunk.uvs, 2));
  geom.setAttribute('color', new THREE.BufferAttribute(chunk.colors, 3));
  geom.setIndex(new THREE.BufferAttribute(chunk.indices, 1));
  geom.computeVertexNormals();
  return geom;
}

/** Three.js orthographic preview renderer for Biome Editor chunked terrain. */
export class TerrainPreviewRendererAdapter {
  private readonly container: HTMLElement;
  private readonly canvas: HTMLCanvasElement;
  private readonly scene = new THREE.Scene();
  private readonly camera: THREE.OrthographicCamera;
  private readonly terrainGroup = new THREE.Group();
  private readonly material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.9,
    metalness: 0.04,
  });

  private renderer: THREE.WebGLRenderer | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private hemiLight: THREE.HemisphereLight | null = null;
  private dirLight: THREE.DirectionalLight | null = null;
  private geometries: THREE.BufferGeometry[] = [];

  private webglSupported = true;
  private disposed = false;
  private zoom = 0.25;
  private azimuthRadians = Math.PI / 4;

  constructor(container: HTMLElement) {
    this.container = container;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'biome-terrain-canvas';
    this.canvas.style.display = 'block';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const frustum = computeOrthoFrustum(width, height, 18, this.zoom);
    this.camera = new THREE.OrthographicCamera(
      frustum.left,
      frustum.right,
      frustum.top,
      frustum.bottom,
      0.1,
      300,
    );
    this.updateCameraTransform();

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
    this.hemiLight = new THREE.HemisphereLight(0xe5f6df, 0x2b241c, 0.9);
    this.dirLight = new THREE.DirectionalLight(0xfff5df, 1.35);
    this.dirLight.position.set(24, 38, 18);
    this.scene.add(this.hemiLight, this.dirLight, this.terrainGroup);

    if (typeof ResizeObserver !== 'undefined') {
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

  isWebGLSupported(): boolean {
    return this.webglSupported;
  }

  setWorldGrid(grid: WorldGrid): void {
    if (!this.webglSupported || this.disposed) {
      return;
    }

    this.clearTerrainMeshes();
    this.scene.background = new THREE.Color(grid.config.lighting.skyColorHex);
    if (this.dirLight) {
      this.dirLight.color.set(grid.config.lighting.sunColorHex);
      this.dirLight.intensity = grid.config.lighting.sunIntensity;
    }

    const chunks = buildTerrainChunkMeshes(grid);
    for (const chunk of chunks) {
      const geom = buildThreeChunkGeometry(chunk);
      this.geometries.push(geom);
      const mesh = new THREE.Mesh(geom, this.material);
      this.terrainGroup.add(mesh);
    }

    this.renderOnce();
  }

  rotateAzimuth(deltaRadians: number): void {
    this.azimuthRadians += deltaRadians;
    this.updateCameraTransform();
    this.renderOnce();
  }

  setZoom(nextZoom: number): void {
    this.zoom = Math.max(0.15, Math.min(1.5, nextZoom));
    this.resize(this.container.clientWidth, this.container.clientHeight);
    this.renderOnce();
  }

  getZoom(): number {
    return this.zoom;
  }

  resize(width: number, height: number): void {
    if (this.disposed || !this.renderer) {
      return;
    }
    const safeW = Math.max(1, Math.floor(width));
    const safeH = Math.max(1, Math.floor(height));
    const frustum = computeOrthoFrustum(safeW, safeH, 18, this.zoom);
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

  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.clearTerrainMeshes();
    this.material.dispose();
    this.renderer?.dispose();
    this.renderer = null;
    if (this.canvas.parentElement === this.container) {
      this.container.removeChild(this.canvas);
    }
  }

  private clearTerrainMeshes(): void {
    this.terrainGroup.clear();
    for (const g of this.geometries) {
      g.dispose();
    }
    this.geometries = [];
  }

  private updateCameraTransform(): void {
    const dist = 58;
    this.camera.position.set(
      Math.cos(this.azimuthRadians) * dist,
      46,
      Math.sin(this.azimuthRadians) * dist,
    );
    this.camera.lookAt(0, 0, 0);
  }
}
