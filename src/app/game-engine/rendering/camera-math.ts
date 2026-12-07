import { Bounds2D, Vec2, Vec3, vec2, vec3 } from '../domain';
import { GridCoord, OrthoFrustum } from './rendering.model';

/**
 * Computes an orthographic frustum preserving aspect ratio without distortion.
 * 1 tile = 1 world unit; zoom > 1 zooms in (smaller frustum).
 */
export function computeOrthoFrustum(
  viewportWidth: number,
  viewportHeight: number,
  baseViewSize: number,
  zoom: number,
): OrthoFrustum {
  const safeWidth = Math.max(1, viewportWidth);
  const safeHeight = Math.max(1, viewportHeight);
  const safeZoom = Math.max(0.25, zoom);
  const aspect = safeWidth / safeHeight;
  const halfHeight = baseViewSize / (2 * safeZoom);
  const halfWidth = halfHeight * aspect;

  return {
    left: -halfWidth,
    right: halfWidth,
    top: halfHeight,
    bottom: -halfHeight,
  };
}

/** Converts world XZ coordinates (1 tile = 1 unit) into integer grid tile indices. */
export function worldToGrid(position: Vec3): GridCoord {
  return {
    tileX: Math.round(position.x),
    tileZ: Math.round(position.z),
  };
}

/** Converts integer grid coordinates back to world space at ground pivot y = 0. */
export function gridToWorld(tileX: number, tileZ: number): Vec3 {
  return vec3(tileX, 0, tileZ);
}

/** Converts client pointer coordinates to Normalized Device Coordinates ([-1, 1]). */
export function clientToNdc(
  clientX: number,
  clientY: number,
  rectLeft: number,
  rectTop: number,
  rectWidth: number,
  rectHeight: number,
): Vec2 {
  const safeW = Math.max(1, rectWidth);
  const safeH = Math.max(1, rectHeight);
  const ndcX = ((clientX - rectLeft) / safeW) * 2 - 1;
  const ndcY = -((clientY - rectTop) / safeH) * 2 + 1;
  return vec2(ndcX, ndcY);
}

export function clampCameraTarget(target: Vec3, bounds: Bounds2D): Vec3 {
  return vec3(
    Math.max(bounds.minX, Math.min(bounds.maxX, target.x)),
    target.y,
    Math.max(bounds.minY, Math.min(bounds.maxY, target.z)),
  );
}

/** Frame-rate independent exponential damping for smooth camera follow. */
export function dampFollow(
  current: Vec3,
  target: Vec3,
  smoothing: number,
  deltaSeconds: number,
): Vec3 {
  if (deltaSeconds <= 0) {
    return current;
  }
  const factor = 1 - Math.exp(-Math.max(0, smoothing) * deltaSeconds);
  return vec3(
    current.x + (target.x - current.x) * factor,
    current.y + (target.y - current.y) * factor,
    current.z + (target.z - current.z) * factor,
  );
}
