import type * as THREE from 'three';
import { QualityPreset } from '../../core/models/app-settings.model';
import { Bounds2D, EntityRecord, Vec2, Vec3 } from '../domain';

export interface QualityProfile {
  readonly maxDpr: number;
  readonly shadowsEnabled: boolean;
  readonly shadowMapSize: number;
  readonly antialias: boolean;
}

export interface OrthoFrustum {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

export interface GridCoord {
  readonly tileX: number;
  readonly tileZ: number;
}

export interface RenderMetrics {
  readonly fps: number;
  readonly drawCalls: number;
  readonly triangles: number;
  readonly activeEntities: number;
  readonly webglSupported: boolean;
  readonly contextLost: boolean;
}

export interface RendererOptions {
  readonly qualityPreset?: QualityPreset;
  readonly baseViewSize?: number;
  readonly initialZoom?: number;
  readonly minZoom?: number;
  readonly maxZoom?: number;
  readonly worldBounds?: Bounds2D;
  readonly debugHelpers?: boolean;
}

export type GroundPickResult = {
  readonly worldPoint: Vec3;
  readonly gridCoord: GridCoord;
  readonly ndc: Vec2;
};

export const QUALITY_PROFILES: Readonly<Record<QualityPreset, QualityProfile>> = {
  low: {
    maxDpr: 1,
    shadowsEnabled: false,
    shadowMapSize: 512,
    antialias: false,
  },
  medium: {
    maxDpr: 1.5,
    shadowsEnabled: true,
    shadowMapSize: 1024,
    antialias: true,
  },
  high: {
    maxDpr: 2,
    shadowsEnabled: true,
    shadowMapSize: 2048,
    antialias: true,
  },
};

export interface FrameLoopHost {
  requestAnimationFrame(cb: (timestampMs: number) => void): number;
  cancelAnimationFrame(handle: number): void;
  addVisibilityListener?(listener: () => void): void;
  removeVisibilityListener?(listener: () => void): void;
  isHidden?(): boolean;
}

export interface BuiltProceduralMesh {
  readonly group: THREE.Group;
  readonly geometryKeys: readonly string[];
  readonly materialKeys: readonly string[];
}

export interface DisposableResource {
  dispose(): void;
}

export interface CacheEntry<T extends DisposableResource> {
  readonly resource: T;
  refCount: number;
}

export interface RenderedEntityEntry {
  readonly group: THREE.Group;
  readonly tag: EntityRecord['tag'];
  readonly keys: readonly string[];
  prevPosition: Vec3;
  currPosition: Vec3;
}

export interface TextureAdapterOptions {
  readonly isColorMap?: boolean;
  readonly repeatX?: number;
  readonly repeatY?: number;
  readonly pixelArtFilter?: boolean;
}

export interface InstancedBatchHandle {
  readonly group: THREE.Group;
  readonly meshes: readonly THREE.InstancedMesh[];
  readonly geometryKeys: readonly string[];
  readonly materialKeys: readonly string[];
  readonly instanceCount: number;
}

export interface AssetPreviewMetrics {
  readonly drawCalls: number;
  readonly triangles: number;
  readonly instances: number;
  readonly webglSupported: boolean;
}

export interface SpriteBillboardOptions {
  readonly baseHeightUnits?: number;
  readonly castShadow?: boolean;
}
