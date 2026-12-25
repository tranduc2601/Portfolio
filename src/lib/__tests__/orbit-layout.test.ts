import { describe, expect, it } from "vitest";
import {
  computeAutoOrbitNodes,
  getScrollProgressForIndex,
  type AutoOrbitOptions,
  type OrbitNodeLayout,
} from "@/lib/orbit-layout";

function assertAllFinite(nodes: readonly OrbitNodeLayout[]): void {
  for (const node of nodes) {
    expect(Number.isFinite(node.x)).toBe(true);
    expect(Number.isFinite(node.y)).toBe(true);
    expect(Number.isFinite(node.z)).toBe(true);
    expect(Number.isFinite(node.angleRad)).toBe(true);
    expect(Number.isFinite(node.baseAngleRad)).toBe(true);
    expect(Number.isFinite(node.depthRatio)).toBe(true);
  }
}

function distance3D(a: OrbitNodeLayout, b: OrbitNodeLayout): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

describe("computeAutoOrbitNodes", () => {
  it("handles count = 0 cleanly without NaN or Infinity", () => {
    const result = computeAutoOrbitNodes(0, 0);

    expect(result.count).toBe(0);
    expect(result.nodes).toEqual([]);
    expect(result.activeIndex).toBe(-1);
    expect(result.angleStepRad).toBe(0);
    expect(Number.isFinite(result.scrollProgress)).toBe(true);
  });

  it("handles count = 1, 3, and 6 cleanly without NaN or Infinity", () => {
    for (const count of [1, 3, 6]) {
      const result = computeAutoOrbitNodes(count, 0);

      expect(result.count).toBe(count);
      expect(result.nodes).toHaveLength(count);
      expect(result.angleStepRad).toBeCloseTo((2 * Math.PI) / count, 10);
      expect(result.activeIndex).toBe(0);
      assertAllFinite(result.nodes);
    }
  });

  it("distributes nodes evenly by 2*PI / count around the orbit", () => {
    const count = 6;
    const radius = 10;
    const result = computeAutoOrbitNodes(count, 0, { radius });
    const expectedStep = (2 * Math.PI) / count;

    expect(result.angleStepRad).toBeCloseTo(expectedStep, 10);

    for (let i = 0; i < count; i += 1) {
      const node = result.nodes[i];
      expect(node.index).toBe(i);
      expect(node.baseAngleRad).toBeCloseTo(i * expectedStep, 10);
      expect(Math.hypot(node.x, node.y, node.z)).toBeCloseTo(radius, 8);
    }

    for (let i = 0; i < count; i += 1) {
      const next = result.nodes[(i + 1) % count];
      const current = result.nodes[i];
      const expectedChord = 2 * radius * Math.sin(expectedStep / 2);
      expect(distance3D(current, next)).toBeCloseTo(expectedChord, 8);
    }
  });

  it("wraps out-of-range and sanitizes non-finite scrollProgress cleanly", () => {
    const base = computeAutoOrbitNodes(4, 0.25, { radius: 8 });
    const wrappedPositive = computeAutoOrbitNodes(4, 1.25, { radius: 8 });
    const wrappedNegative = computeAutoOrbitNodes(4, -0.75, { radius: 8 });

    expect(wrappedPositive.activeIndex).toBe(base.activeIndex);
    expect(wrappedNegative.activeIndex).toBe(base.activeIndex);
    expect(wrappedPositive.scrollProgress).toBeCloseTo(0.25, 10);
    expect(wrappedNegative.scrollProgress).toBeCloseTo(0.25, 10);

    for (let i = 0; i < 4; i += 1) {
      expect(wrappedPositive.nodes[i].x).toBeCloseTo(base.nodes[i].x, 8);
      expect(wrappedPositive.nodes[i].z).toBeCloseTo(base.nodes[i].z, 8);
      expect(wrappedNegative.nodes[i].x).toBeCloseTo(base.nodes[i].x, 8);
      expect(wrappedNegative.nodes[i].z).toBeCloseTo(base.nodes[i].z, 8);
    }

    for (const badProgress of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
      const safe = computeAutoOrbitNodes(3, badProgress, { radius: 8 });
      expect(safe.scrollProgress).toBe(0);
      expect(safe.activeIndex).toBe(0);
      assertAllFinite(safe.nodes);
    }
  });

  it("identifies the exact activeIndex with maximum z across scroll positions", () => {
    const count = 6;
    const probes = [0, 0.05, 0.16, 0.34, 0.51, 0.67, 0.84, 0.99];

    for (const progress of probes) {
      const result = computeAutoOrbitNodes(count, progress, {
        radius: 9,
        inclinationDeg: 12,
      });
      const maxZ = Math.max(...result.nodes.map((n) => n.z));
      const activeNode = result.nodes[result.activeIndex];

      expect(activeNode).toBeDefined();
      expect(activeNode.z).toBeCloseTo(maxZ, 10);
      expect(activeNode.isActive).toBe(true);

      for (const node of result.nodes) {
        if (node.index !== result.activeIndex) {
          expect(node.isActive).toBe(false);
        }
      }
    }
  });

  it("returns static deterministic non-overlapping coordinates when reducedMotion is true", () => {
    const count = 6;
    const atStart = computeAutoOrbitNodes(count, 0, {
      reducedMotion: true,
      reducedMotionSpacing: 4,
    });
    const atMiddle = computeAutoOrbitNodes(count, 0.5, {
      reducedMotion: true,
      reducedMotionSpacing: 4,
    });
    const atEnd = computeAutoOrbitNodes(count, 0.85, {
      reducedMotion: true,
      reducedMotionSpacing: 4,
    });

    expect(atStart.reducedMotion).toBe(true);
    assertAllFinite(atStart.nodes);
    assertAllFinite(atMiddle.nodes);
    assertAllFinite(atEnd.nodes);

    for (let i = 0; i < count; i += 1) {
      expect(atMiddle.nodes[i].x).toBe(atStart.nodes[i].x);
      expect(atMiddle.nodes[i].y).toBe(atStart.nodes[i].y);
      expect(atMiddle.nodes[i].z).toBe(atStart.nodes[i].z);
      expect(atEnd.nodes[i].x).toBe(atStart.nodes[i].x);
      expect(atEnd.nodes[i].y).toBe(atStart.nodes[i].y);
      expect(atEnd.nodes[i].z).toBe(atStart.nodes[i].z);
    }

    for (let i = 0; i < count; i += 1) {
      for (let j = i + 1; j < count; j += 1) {
        expect(distance3D(atStart.nodes[i], atStart.nodes[j])).toBeGreaterThanOrEqual(4);
      }
    }
  });

  it("sanitizes invalid count and options without mutating caller input", () => {
    const options: AutoOrbitOptions = Object.freeze({
      radius: -5,
      inclinationDeg: Number.NaN,
      reducedMotionSpacing: 0,
    });

    const negativeCount = computeAutoOrbitNodes(-3, 0.2, options);
    expect(negativeCount.count).toBe(0);
    expect(negativeCount.nodes).toEqual([]);
    expect(negativeCount.activeIndex).toBe(-1);

    const validCountWithBadOptions = computeAutoOrbitNodes(3, 0.2, options);
    expect(validCountWithBadOptions.nodes).toHaveLength(3);
    assertAllFinite(validCountWithBadOptions.nodes);
  });
});

describe("getScrollProgressForIndex", () => {
  it("round-trips back to activeIndex === index for counts 1, 3, and 6", () => {
    for (const count of [1, 3, 6]) {
      for (let index = 0; index < count; index += 1) {
        const progress = getScrollProgressForIndex(index, count);
        const orbitLayout = computeAutoOrbitNodes(count, progress, {
          radius: 8,
        });
        const staticLayout = computeAutoOrbitNodes(count, progress, {
          reducedMotion: true,
        });

        expect(progress).toBeGreaterThanOrEqual(0);
        expect(progress).toBeLessThan(1);
        expect(orbitLayout.activeIndex).toBe(index);
        expect(orbitLayout.nodes[index].z).toBeCloseTo(8, 8);
        expect(staticLayout.activeIndex).toBe(index);
      }
    }
  });

  it("handles edge counts and out-of-range indices safely", () => {
    expect(getScrollProgressForIndex(0, 0)).toBe(0);
    expect(getScrollProgressForIndex(0, 1)).toBe(0);
    expect(getScrollProgressForIndex(-2, 4)).toBe(0);
    expect(getScrollProgressForIndex(10, 4)).toBeCloseTo(3 / 4, 10);
    expect(getScrollProgressForIndex(Number.NaN, 4)).toBe(0);
    expect(getScrollProgressForIndex(1, Number.NaN)).toBe(0);
  });
});
