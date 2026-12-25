import type { OrbitNodeLayout } from "@/lib/orbit-layout";

export type OrbitNode = OrbitNodeLayout;

export interface CameraTargetOffset {
  readonly x: number;
  readonly y: number;
}

export interface NodeVisualWeight {
  readonly scale: number;
  readonly opacity: number;
  readonly emissiveIntensity: number;
}

export const ORBIT_STAGE_RADIUS = 5.4;
export const ORBIT_STAGE_INCLINATION_DEG = 8;
export const ORBIT_REDUCED_MOTION_SPACING = 2.55;

const MIN_DPR = 1;
const MAX_DPR = 1.5;

const MAX_CAMERA_PARALLAX_X = 0.65;
const MAX_CAMERA_PARALLAX_Y = 0.35;

const MIN_NODE_SCALE = 0.76;
const DEPTH_SCALE_RANGE = 0.28;
const ACTIVE_SCALE_BOOST = 0.14;
const MAX_NODE_SCALE = 1.18;

const MIN_NODE_OPACITY = 0.42;
const DEPTH_OPACITY_RANGE = 0.46;
const ACTIVE_OPACITY_BOOST = 0.12;

const MIN_EMISSIVE_INTENSITY = 0.06;
const DEPTH_EMISSIVE_RANGE = 0.22;
const ACTIVE_EMISSIVE_BOOST = 0.37;
const MAX_EMISSIVE_INTENSITY = 0.65;

function normalizeZero(value: number): number {
  return Object.is(value, -0) ? 0 : value;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function clampDpr(
  devicePixelRatio: number,
  reducedMotion: boolean
): number {
  if (reducedMotion || !Number.isFinite(devicePixelRatio)) {
    return MIN_DPR;
  }

  return clamp(devicePixelRatio, MIN_DPR, MAX_DPR);
}

export function computeCameraTargetOffset(
  pointerX: number,
  pointerY: number,
  reducedMotion: boolean
): CameraTargetOffset {
  if (
    reducedMotion ||
    !Number.isFinite(pointerX) ||
    !Number.isFinite(pointerY)
  ) {
    return { x: 0, y: 0 };
  }

  const clampedX = clamp(pointerX, -1, 1);
  const clampedY = clamp(pointerY, -1, 1);

  return {
    x: normalizeZero(clampedX * MAX_CAMERA_PARALLAX_X),
    y: normalizeZero(clampedY * MAX_CAMERA_PARALLAX_Y),
  };
}

export function computeNodeVisualWeight(
  node: OrbitNodeLayout,
  isActive: boolean
): NodeVisualWeight {
  const safeDepthRatio = Number.isFinite(node.depthRatio)
    ? clamp(node.depthRatio, 0, 1)
    : 0;

  const scale = clamp(
    MIN_NODE_SCALE +
      safeDepthRatio * DEPTH_SCALE_RANGE +
      (isActive ? ACTIVE_SCALE_BOOST : 0),
    MIN_NODE_SCALE,
    MAX_NODE_SCALE
  );

  const opacity = clamp(
    MIN_NODE_OPACITY +
      safeDepthRatio * DEPTH_OPACITY_RANGE +
      (isActive ? ACTIVE_OPACITY_BOOST : 0),
    MIN_NODE_OPACITY,
    1
  );

  const emissiveIntensity = clamp(
    MIN_EMISSIVE_INTENSITY +
      safeDepthRatio * DEPTH_EMISSIVE_RANGE +
      (isActive ? ACTIVE_EMISSIVE_BOOST : 0),
    MIN_EMISSIVE_INTENSITY,
    MAX_EMISSIVE_INTENSITY
  );

  return {
    scale,
    opacity,
    emissiveIntensity,
  };
}
