import {
  computeAutoOrbitNodes,
  getScrollProgressForIndex,
} from "@/lib/orbit-layout";

const EMPTY_RUNWAY_VH = 100;
const BASE_RUNWAY_VH = 100;
const PER_PROJECT_RUNWAY_VH = 120;
const MAX_RUNWAY_VH = 1600;

function normalizeZero(value: number): number {
  return Object.is(value, -0) ? 0 : value;
}

function sanitizeCount(count: number): number {
  if (!Number.isFinite(count) || count <= 0) {
    return 0;
  }
  return Math.floor(count);
}

/**
 * Computes the vertical scroll runway height (in vh) for the orbital stage.
 * - 0 or invalid counts return 100vh (single viewport, no extra scroll travel).
 * - 1 project returns 220vh (>= 180vh) and scales proportionally by +120vh per project.
 * - Large project counts are capped cleanly at 1600vh.
 */
export function calculateScrollRunwayVh(projectCount: number): number {
  const safeCount = sanitizeCount(projectCount);
  if (safeCount === 0) {
    return EMPTY_RUNWAY_VH;
  }

  const scaled = BASE_RUNWAY_VH + safeCount * PER_PROJECT_RUNWAY_VH;
  return Math.min(scaled, MAX_RUNWAY_VH);
}

/**
 * Resolves the front-most active station index from normalized scroll progress (0..1),
 * matching `computeAutoOrbitNodes` exactly. Returns -1 when `projectCount <= 0`.
 */
export function resolveActiveIndexFromScroll(
  scrollProgress: number,
  projectCount: number
): number {
  const safeCount = sanitizeCount(projectCount);
  if (safeCount === 0) {
    return -1;
  }

  return computeAutoOrbitNodes(safeCount, scrollProgress).activeIndex;
}

/**
 * Formats a zero-padded 1-based station counter for the studio HUD
 * (e.g., "01 / 03", or "00 / 00" when total <= 0).
 */
export function formatStationCounter(
  activeIndex: number,
  total: number
): string {
  const safeTotal = sanitizeCount(total);
  if (safeTotal === 0) {
    return "00 / 00";
  }

  const rawIndex = Number.isFinite(activeIndex) ? Math.trunc(activeIndex) : 0;
  const clampedIndex = Math.min(Math.max(rawIndex, 0), safeTotal - 1);
  const padWidth = Math.max(2, String(safeTotal).length);
  const currentLabel = String(clampedIndex + 1).padStart(padWidth, "0");
  const totalLabel = String(safeTotal).padStart(padWidth, "0");

  return `${currentLabel} / ${totalLabel}`;
}

/**
 * Calculates the exact target vertical scroll position (in px) for a station index
 * using `getScrollProgressForIndex` so clicking a pill or HUD arrow snaps accurately.
 */
export function computeTargetScrollY(
  targetIndex: number,
  projectCount: number,
  maxScrollablePx: number
): number {
  if (!Number.isFinite(maxScrollablePx) || maxScrollablePx <= 0) {
    return 0;
  }

  const safeCount = sanitizeCount(projectCount);
  if (safeCount <= 1) {
    return 0;
  }

  const progress = getScrollProgressForIndex(targetIndex, safeCount);
  const targetY = progress * maxScrollablePx;
  return normalizeZero(Math.min(Math.max(targetY, 0), maxScrollablePx));
}
