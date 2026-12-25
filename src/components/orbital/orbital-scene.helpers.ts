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

export interface NormalizedPointer {
  readonly x: number;
  readonly y: number;
}

export interface OrbitalRingSpec {
  readonly id: string;
  readonly radius: number;
  readonly tube: number;
  readonly radialSegments: number;
  readonly tubularSegments: number;
  readonly inclinationRad: number;
  readonly color: string;
  readonly metalness: number;
  readonly roughness: number;
  readonly opacity: number;
}

export interface StudioLightformerSpec {
  readonly id: string;
  readonly form: "rect" | "ring" | "circle";
  readonly intensity: number;
  readonly color: string;
  readonly position: [number, number, number];
  readonly rotation: [number, number, number];
  readonly scale: [number, number, number];
}

export interface SculptureRotation {
  readonly outerX: number;
  readonly outerY: number;
  readonly outerZ: number;
  readonly innerY: number;
  readonly collarZ: number;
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

const DEG_TO_RAD = Math.PI / 180;
const OUTER_RING_RADIUS_OFFSET = 0.36;

const STATIC_SCULPTURE_POSE: SculptureRotation = {
  outerX: 0.14,
  outerY: 0.48,
  outerZ: -0.06,
  innerY: Math.PI / 4,
  collarZ: 0.22,
};

const STUDIO_LIGHTFORMER_RIG: readonly StudioLightformerSpec[] = [
  {
    id: "overhead-key-strip",
    form: "rect",
    intensity: 2.8,
    color: "#fff8ec",
    position: [0, 6.2, 3.4],
    rotation: [Math.PI / 2.6, 0, 0],
    scale: [12, 2.4, 1],
  },
  {
    id: "champagne-rim-strip",
    form: "rect",
    intensity: 2.4,
    color: "#ebd9b8",
    position: [7.5, 1.8, -2.5],
    rotation: [0, -Math.PI / 2.2, 0],
    scale: [2.2, 9.5, 1],
  },
  {
    id: "titanium-rim-strip",
    form: "rect",
    intensity: 2.1,
    color: "#b8cdf0",
    position: [-7.5, 2.2, -3.2],
    rotation: [0, Math.PI / 2.2, 0],
    scale: [2.4, 9, 1],
  },
  {
    id: "under-bounce-strip",
    form: "rect",
    intensity: 0.75,
    color: "#5c6478",
    position: [0, -5.5, 2.5],
    rotation: [-Math.PI / 2.4, 0, 0],
    scale: [10, 2.2, 1],
  },
  {
    id: "back-halo-ring",
    form: "ring",
    intensity: 1.15,
    color: "#dce5f7",
    position: [0, 0.8, -8],
    rotation: [0, 0, 0],
    scale: [6.5, 6.5, 1],
  },
];

export function normalizeWindowPointer(
  clientX: number,
  clientY: number,
  viewportWidth: number,
  viewportHeight: number
): NormalizedPointer {
  if (
    !Number.isFinite(clientX) ||
    !Number.isFinite(clientY) ||
    !Number.isFinite(viewportWidth) ||
    !Number.isFinite(viewportHeight) ||
    viewportWidth <= 0 ||
    viewportHeight <= 0
  ) {
    return { x: 0, y: 0 };
  }

  const normalizedX = clamp((clientX / viewportWidth) * 2 - 1, -1, 1);
  const normalizedY = clamp(1 - (clientY / viewportHeight) * 2, -1, 1);

  return {
    x: normalizeZero(normalizedX),
    y: normalizeZero(normalizedY),
  };
}

export function getOrbitalRingSpecs(
  baseRadius: number = ORBIT_STAGE_RADIUS,
  inclinationDeg: number = ORBIT_STAGE_INCLINATION_DEG
): readonly OrbitalRingSpec[] {
  const safeRadius =
    Number.isFinite(baseRadius) && baseRadius > 0
      ? baseRadius
      : ORBIT_STAGE_RADIUS;
  const safeInclinationDeg = Number.isFinite(inclinationDeg)
    ? inclinationDeg
    : ORBIT_STAGE_INCLINATION_DEG;
  const inclinationRad = normalizeZero(safeInclinationDeg * DEG_TO_RAD);

  return [
    {
      id: "primary-orbital-hairline",
      radius: safeRadius,
      tube: 0.0085,
      radialSegments: 20,
      tubularSegments: 220,
      inclinationRad,
      color: "#939db5",
      metalness: 0.82,
      roughness: 0.22,
      opacity: 0.46,
    },
    {
      id: "secondary-champagne-hairline",
      radius: safeRadius + OUTER_RING_RADIUS_OFFSET,
      tube: 0.0045,
      radialSegments: 16,
      tubularSegments: 220,
      inclinationRad,
      color: "#d6c7a9",
      metalness: 0.78,
      roughness: 0.28,
      opacity: 0.22,
    },
  ];
}

export function getStudioLightformerSpecs(): readonly StudioLightformerSpec[] {
  return STUDIO_LIGHTFORMER_RIG.map((spec) => ({
    ...spec,
    position: [spec.position[0], spec.position[1], spec.position[2]],
    rotation: [spec.rotation[0], spec.rotation[1], spec.rotation[2]],
    scale: [spec.scale[0], spec.scale[1], spec.scale[2]],
  }));
}

export function computeSculptureRotation(
  elapsedSeconds: number,
  scrollProgress: number,
  reducedMotion: boolean
): SculptureRotation {
  if (reducedMotion) {
    return { ...STATIC_SCULPTURE_POSE };
  }

  const safeElapsed = Number.isFinite(elapsedSeconds)
    ? Math.max(0, elapsedSeconds)
    : 0;
  const safeScroll = Number.isFinite(scrollProgress) ? scrollProgress : 0;

  return {
    outerX: normalizeZero(
      STATIC_SCULPTURE_POSE.outerX + Math.sin(safeElapsed * 0.28) * 0.085
    ),
    outerY: normalizeZero(
      STATIC_SCULPTURE_POSE.outerY +
        safeElapsed * 0.16 +
        safeScroll * Math.PI * 0.85
    ),
    outerZ: normalizeZero(
      STATIC_SCULPTURE_POSE.outerZ + Math.cos(safeElapsed * 0.21) * 0.045
    ),
    innerY: normalizeZero(
      STATIC_SCULPTURE_POSE.innerY -
        safeElapsed * 0.24 -
        safeScroll * Math.PI * 0.45
    ),
    collarZ: normalizeZero(
      STATIC_SCULPTURE_POSE.collarZ + safeElapsed * 0.09
    ),
  };
}
