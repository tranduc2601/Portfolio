export interface AutoOrbitOptions {
  readonly radius?: number;
  readonly inclinationDeg?: number;
  readonly reducedMotion?: boolean;
  readonly reducedMotionSpacing?: number;
  readonly angleOffsetRad?: number;
}

export interface OrbitNodeLayout {
  readonly index: number;
  readonly angleRad: number;
  readonly baseAngleRad: number;
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly depthRatio: number;
  readonly isActive: boolean;
}

export interface AutoOrbitLayoutResult {
  readonly count: number;
  readonly scrollProgress: number;
  readonly angleStepRad: number;
  readonly activeIndex: number;
  readonly reducedMotion: boolean;
  readonly nodes: readonly OrbitNodeLayout[];
}

const TWO_PI = Math.PI * 2;
const DEG_TO_RAD = Math.PI / 180;
const DEFAULT_ORBIT_RADIUS = 8;
const DEFAULT_INCLINATION_DEG = 0;
const DEFAULT_REDUCED_MOTION_SPACING = 3.5;

function normalizeZero(value: number): number {
  return Object.is(value, -0) ? 0 : value;
}

function sanitizeCount(count: number): number {
  if (!Number.isFinite(count) || count <= 0) {
    return 0;
  }
  return Math.floor(count);
}

function normalizeScrollProgress(scrollProgress: number): number {
  if (!Number.isFinite(scrollProgress)) {
    return 0;
  }
  const wrapped = ((scrollProgress % 1) + 1) % 1;
  return normalizeZero(wrapped >= 1 ? 0 : wrapped);
}

function normalizeAngleRad(angleRad: number): number {
  if (!Number.isFinite(angleRad)) {
    return 0;
  }
  const wrapped = ((angleRad % TWO_PI) + TWO_PI) % TWO_PI;
  return normalizeZero(wrapped >= TWO_PI ? 0 : wrapped);
}

function resolvePositiveFinite(
  value: number | undefined,
  fallback: number
): number {
  if (value !== undefined && Number.isFinite(value) && value > 0) {
    return value;
  }
  return fallback;
}

function resolveFinite(value: number | undefined, fallback: number): number {
  if (value !== undefined && Number.isFinite(value)) {
    return value;
  }
  return fallback;
}

function buildReducedMotionLayout(
  count: number,
  normalizedProgress: number,
  angleStepRad: number,
  spacing: number
): AutoOrbitLayoutResult {
  const activeIndex = Math.round(normalizedProgress * count) % count;
  const centerOffset = (count - 1) / 2;

  const nodes: OrbitNodeLayout[] = Array.from({ length: count }, (_, index) => {
    const baseAngleRad = normalizeZero(index * angleStepRad);
    return {
      index,
      angleRad: baseAngleRad,
      baseAngleRad,
      x: normalizeZero((index - centerOffset) * spacing),
      y: 0,
      z: 0,
      depthRatio: 1,
      isActive: index === activeIndex,
    };
  });

  return {
    count,
    scrollProgress: normalizedProgress,
    angleStepRad,
    activeIndex,
    reducedMotion: true,
    nodes,
  };
}

export function computeAutoOrbitNodes(
  count: number,
  scrollProgress: number,
  options?: AutoOrbitOptions
): AutoOrbitLayoutResult {
  const safeCount = sanitizeCount(count);
  const normalizedProgress = normalizeScrollProgress(scrollProgress);
  const reducedMotion = Boolean(options?.reducedMotion);

  if (safeCount === 0) {
    return {
      count: 0,
      scrollProgress: normalizedProgress,
      angleStepRad: 0,
      activeIndex: -1,
      reducedMotion,
      nodes: [],
    };
  }

  const angleStepRad = TWO_PI / safeCount;

  if (reducedMotion) {
    const spacing = resolvePositiveFinite(
      options?.reducedMotionSpacing,
      DEFAULT_REDUCED_MOTION_SPACING
    );
    return buildReducedMotionLayout(
      safeCount,
      normalizedProgress,
      angleStepRad,
      spacing
    );
  }

  const radius = resolvePositiveFinite(options?.radius, DEFAULT_ORBIT_RADIUS);
  const inclinationRad =
    resolveFinite(options?.inclinationDeg, DEFAULT_INCLINATION_DEG) *
    DEG_TO_RAD;
  const angleOffsetRad = resolveFinite(options?.angleOffsetRad, 0);
  const cosTilt = Math.cos(inclinationRad);
  const sinTilt = Math.sin(inclinationRad);

  const rawNodes = Array.from({ length: safeCount }, (_, index) => {
    const baseAngleRad = normalizeZero(index * angleStepRad);
    const angleRad = normalizeAngleRad(
      baseAngleRad - normalizedProgress * TWO_PI + angleOffsetRad
    );
    const sinAngle = Math.sin(angleRad);
    const cosAngle = Math.cos(angleRad);

    return {
      index,
      angleRad,
      baseAngleRad,
      x: normalizeZero(radius * sinAngle * cosTilt),
      y: normalizeZero(radius * sinAngle * sinTilt),
      z: normalizeZero(radius * cosAngle),
      depthRatio: normalizeZero((cosAngle + 1) / 2),
    };
  });

  let activeIndex = 0;
  let maxZ = rawNodes[0].z;
  for (let index = 1; index < rawNodes.length; index += 1) {
    if (rawNodes[index].z > maxZ) {
      maxZ = rawNodes[index].z;
      activeIndex = index;
    }
  }

  const nodes: readonly OrbitNodeLayout[] = rawNodes.map((node) => ({
    ...node,
    isActive: node.index === activeIndex,
  }));

  return {
    count: safeCount,
    scrollProgress: normalizedProgress,
    angleStepRad,
    activeIndex,
    reducedMotion: false,
    nodes,
  };
}

export function getScrollProgressForIndex(
  index: number,
  count: number
): number {
  const safeCount = sanitizeCount(count);
  if (safeCount <= 1 || !Number.isFinite(index)) {
    return 0;
  }

  const clampedIndex = Math.min(Math.max(Math.trunc(index), 0), safeCount - 1);
  return normalizeZero(clampedIndex / safeCount);
}
