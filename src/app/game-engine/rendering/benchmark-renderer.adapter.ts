import * as THREE from 'three';
import { TerrainChunkMeshData, WorldDescriptor } from '../procedural';
import { computeOrthoFrustum } from './camera-math';
import { ChunkStreamManager, makeChunkKey } from './chunk-stream-manager';
import {
  BenchmarkRunConfig,
  BenchmarkRunMetrics,
  QUALITY_TIER_SETTINGS,
} from './chunk-stream.model';
import { ResourceCache } from './resource-cache';
import { buildThreeChunkGeometry } from './terrain-chunk.adapter';

function percentile(sorted: readonly number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor((sorted.length - 1) * p)));
  return Number(sorted[idx].toFixed(2));
}

export function estimateChunkGeometryMemoryBytes(chunks: readonly TerrainChunkMeshData[]): number {
  let bytes = 0;
  for (const c of chunks) {
    bytes +=
      c.positions.byteLength +
      c.normals.byteLength +
      c.uvs.byteLength +
      c.colors.byteLength +
      c.indices.byteLength;
  }
  return bytes;
}

/**
 * Executes a deterministic rendering benchmark using ChunkStreamManager, ResourceCache,
 * InstancedMesh decorative scaling, and real WebGL draw call / triangle / frame-time telemetry.
 */
export class BenchmarkRendererAdapter {
  private readonly canvas: HTMLCanvasElement;
  private contextLostObserved = false;

  constructor(private readonly container: HTMLElement) {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'perf-benchmark-canvas';
    this.canvas.style.display = 'block';
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.addEventListener('webglcontextlost', (ev) => {
      ev.preventDefault();
      this.contextLostObserved = true;
    });
    this.container.appendChild(this.canvas);
  }

  simulateContextLoss(): boolean {
    this.contextLostObserved = true;
    return this.contextLostObserved;
  }

  wasContextLostObserved(): boolean {
    return this.contextLostObserved;
  }

  resetContextLoss(): void {
    this.contextLostObserved = false;
  }

  runBenchmark(
    config: BenchmarkRunConfig,
    world: WorldDescriptor,
    chunks: readonly TerrainChunkMeshData[],
    generationTimeMs: number,
    workerUsed: boolean,
  ): BenchmarkRunMetrics {
    const quality = QUALITY_TIER_SETTINGS[config.qualityPreset];
    const width = Math.max(320, this.container.clientWidth || 640);
    const height = Math.max(200, this.container.clientHeight || 320);

    const estimatedGeometryMemoryMb = Number(
      (estimateChunkGeometryMemoryBytes(chunks) / (1024 * 1024)).toFixed(3),
    );

    const resourceCache = new ResourceCache<THREE.BufferGeometry>();
    const streamManager = new ChunkStreamManager<THREE.BufferGeometry>(chunks, resourceCache, {
      mapWidth: world.grid.width,
      mapHeight: world.grid.height,
      chunkSize: 16,
      viewDistanceChunks: quality.viewDistanceChunks,
      evictDistanceChunks: quality.evictDistanceChunks,
      maxChunksPerFrame: quality.maxChunksPerFrame,
      maxCachedChunks: 64,
    });

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: quality.antialias,
      });
      renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, quality.maxDpr));
      renderer.setSize(width, height, false);
      renderer.shadowMap.enabled = quality.shadowsEnabled;
    } catch {
      // Fallback headless/no-WebGL metrics
      streamManager.updateFrame(0, 0, (c) => buildThreeChunkGeometry(c));
      const stats = streamManager.getStats();
      streamManager.dispose();
      resourceCache.disposeAll();
      return {
        schemaVersion: '1.0.0',
        biomeId: config.biomeId,
        seed: config.seed,
        mapSize: config.mapSize,
        qualityPreset: config.qualityPreset,
        worldHash: world.worldHash,
        workerUsed,
        generationTimeMs,
        totalChunks: stats.totalChunks,
        loadedChunks: stats.loadedChunks,
        evictedChunks: stats.evictedCount,
        estimatedGeometryMemoryMb,
        avgFps: 0,
        p50FrameMs: 0,
        p95FrameMs: 0,
        drawCalls: 0,
        triangles: 0,
        instanceCount: 0,
        webglSupported: false,
        contextLostObserved: this.contextLostObserved,
        hardwareConcurrency:
          typeof navigator !== 'undefined' ? (navigator.hardwareConcurrency ?? 1) : 1,
        devicePixelRatio: globalThis.devicePixelRatio || 1,
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'node',
      };
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x141d17);
    const frustum = computeOrthoFrustum(width, height, 20, 0.55);
    const camera = new THREE.OrthographicCamera(
      frustum.left,
      frustum.right,
      frustum.top,
      frustum.bottom,
      0.1,
      250,
    );
    camera.position.set(20, 26, 20);
    camera.lookAt(0, 0, 0);

    const hemi = new THREE.HemisphereLight(0xe5f6df, 0x2b241c, 0.9);
    const dir = new THREE.DirectionalLight(0xfff5df, 1.25);
    dir.position.set(22, 34, 16);
    dir.castShadow = quality.shadowsEnabled;
    scene.add(hemi, dir);

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.9,
      metalness: 0.04,
    });
    const chunkMeshes = new Map<string, THREE.Mesh>();

    // Instanced decorative props scaled by quality.decorativeDensityScale (gameplay collision untouched)
    const decorativePlacements = world.placements.filter((p) => p.category !== 'interactive');
    const maxInstances = Math.max(
      1,
      Math.floor(decorativePlacements.length * quality.decorativeDensityScale),
    );
    const propGeom = new THREE.CylinderGeometry(0.28, 0.36, 1.1, 6);
    const propMat = new THREE.MeshStandardMaterial({ color: 0x3f7b4c, roughness: 0.85 });
    const instancedProps = new THREE.InstancedMesh(propGeom, propMat, maxInstances);
    const dummy = new THREE.Object3D();

    for (let i = 0; i < maxInstances; i++) {
      const p = decorativePlacements[i];
      if (!p) break;
      dummy.position.set(p.position.x, p.position.y + 0.55, p.position.z);
      dummy.rotation.y = p.rotationYRadians;
      dummy.updateMatrix();
      instancedProps.setMatrixAt(i, dummy.matrix);
    }
    instancedProps.count = Math.min(maxInstances, decorativePlacements.length);
    instancedProps.instanceMatrix.needsUpdate = true;
    scene.add(instancedProps);

    const frameTimes: number[] = [];
    const frames = Math.max(6, config.frameCount);

    for (let f = 0; f < frames; f++) {
      const t0 = performance.now();
      const pan = Math.sin((f / frames) * Math.PI * 2) * (world.grid.width * 0.25);
      camera.position.set(20 + pan, 26, 20 + pan * 0.5);
      camera.lookAt(pan, 0, pan * 0.5);

      const plan = streamManager.updateFrame(pan, pan * 0.5, (chunk) =>
        buildThreeChunkGeometry(chunk),
      );

      for (const loaded of plan.chunksToLoad) {
        const key = makeChunkKey(loaded.chunkX, loaded.chunkZ);
        if (!chunkMeshes.has(key)) {
          const geom = resourceCache.acquire(key, () => buildThreeChunkGeometry(loaded));
          const mesh = new THREE.Mesh(geom, terrainMat);
          mesh.receiveShadow = quality.shadowsEnabled;
          scene.add(mesh);
          chunkMeshes.set(key, mesh);
        }
      }

      for (const evictKey of plan.chunkKeysToEvict) {
        const mesh = chunkMeshes.get(evictKey);
        if (mesh) {
          scene.remove(mesh);
          chunkMeshes.delete(evictKey);
          resourceCache.release(evictKey);
        }
      }

      renderer.render(scene, camera);
      const t1 = performance.now();
      frameTimes.push(Math.max(0.05, t1 - t0));
    }

    const sorted = [...frameTimes].sort((a, b) => a - b);
    const avgFrameMs = frameTimes.reduce((acc, v) => acc + v, 0) / frameTimes.length;
    const avgFps = Number(Math.min(240, 1000 / Math.max(0.1, avgFrameMs)).toFixed(1));
    const drawCalls = renderer.info.render.calls;
    const triangles = renderer.info.render.triangles;
    const stats = streamManager.getStats();

    for (const key of Array.from(chunkMeshes.keys())) {
      const mesh = chunkMeshes.get(key);
      if (mesh) scene.remove(mesh);
      resourceCache.release(key);
    }
    chunkMeshes.clear();
    streamManager.dispose();
    resourceCache.disposeAll();
    terrainMat.dispose();
    propGeom.dispose();
    propMat.dispose();
    renderer.dispose();

    return {
      schemaVersion: '1.0.0',
      biomeId: config.biomeId,
      seed: config.seed,
      mapSize: config.mapSize,
      qualityPreset: config.qualityPreset,
      worldHash: world.worldHash,
      workerUsed,
      generationTimeMs,
      totalChunks: stats.totalChunks,
      loadedChunks: stats.loadedChunks,
      evictedChunks: stats.evictedCount,
      estimatedGeometryMemoryMb,
      avgFps,
      p50FrameMs: percentile(sorted, 0.5),
      p95FrameMs: percentile(sorted, 0.95),
      drawCalls,
      triangles,
      instanceCount: instancedProps.count,
      webglSupported: true,
      contextLostObserved: this.contextLostObserved,
      hardwareConcurrency:
        typeof navigator !== 'undefined' ? (navigator.hardwareConcurrency ?? 1) : 1,
      devicePixelRatio: globalThis.devicePixelRatio || 1,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'browser',
    };
  }

  dispose(): void {
    this.canvas.remove();
  }
}
