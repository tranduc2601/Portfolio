import { describe, expect, it } from "vitest";
import { computeAutoOrbitNodes, type OrbitNodeLayout } from "@/lib/orbit-layout";
import {
  ORBIT_STAGE_INCLINATION_DEG,
  ORBIT_STAGE_RADIUS,
  clampDpr,
  computeCameraTargetOffset,
  computeNodeVisualWeight,
  computeSculptureRotation,
  getOrbitalRingSpecs,
  getStudioLightformerSpecs,
  normalizeWindowPointer,
} from "@/components/orbital/orbital-scene.helpers";

describe("orbital-scene.helpers", () => {
  describe("clampDpr", () => {
    it("caps DPR to [1, 1.5] when reducedMotion is false", () => {
      expect(clampDpr(1, false)).toBe(1);
      expect(clampDpr(1.25, false)).toBe(1.25);
      expect(clampDpr(1.5, false)).toBe(1.5);
      expect(clampDpr(2, false)).toBe(1.5);
      expect(clampDpr(3.5, false)).toBe(1.5);
      expect(clampDpr(0.5, false)).toBe(1);
      expect(clampDpr(0, false)).toBe(1);
      expect(clampDpr(-2, false)).toBe(1);
    });

    it("falls back to 1 for non-finite DPR values", () => {
      expect(clampDpr(Number.NaN, false)).toBe(1);
      expect(clampDpr(Number.POSITIVE_INFINITY, false)).toBe(1);
      expect(clampDpr(Number.NEGATIVE_INFINITY, false)).toBe(1);
    });

    it("always returns 1 when reducedMotion is true", () => {
      expect(clampDpr(1, true)).toBe(1);
      expect(clampDpr(1.5, true)).toBe(1);
      expect(clampDpr(2, true)).toBe(1);
      expect(clampDpr(3, true)).toBe(1);
      expect(clampDpr(Number.NaN, true)).toBe(1);
    });
  });

  describe("computeCameraTargetOffset", () => {
    it("produces subtle bounded parallax for normalized pointer input", () => {
      const center = computeCameraTargetOffset(0, 0, false);
      expect(center).toEqual({ x: 0, y: 0 });

      const rightUp = computeCameraTargetOffset(1, 1, false);
      const leftDown = computeCameraTargetOffset(-1, -1, false);

      expect(rightUp.x).toBeGreaterThan(0);
      expect(rightUp.y).toBeGreaterThan(0);
      expect(rightUp.x).toBeLessThanOrEqual(1);
      expect(rightUp.y).toBeLessThanOrEqual(1);
      expect(leftDown.x).toBe(-rightUp.x);
      expect(leftDown.y).toBe(-rightUp.y);

      const extreme = computeCameraTargetOffset(100, -50, false);
      expect(extreme.x).toBe(rightUp.x);
      expect(extreme.y).toBe(leftDown.y);
    });

    it("returns { x: 0, y: 0 } when reducedMotion is true", () => {
      expect(computeCameraTargetOffset(0.8, -0.6, true)).toEqual({ x: 0, y: 0 });
      expect(computeCameraTargetOffset(1, 1, true)).toEqual({ x: 0, y: 0 });
    });

    it("returns { x: 0, y: 0 } for non-finite pointer inputs", () => {
      expect(computeCameraTargetOffset(Number.NaN, 0.5, false)).toEqual({
        x: 0,
        y: 0,
      });
      expect(computeCameraTargetOffset(0.5, Number.POSITIVE_INFINITY, false)).toEqual({
        x: 0,
        y: 0,
      });
      expect(
        computeCameraTargetOffset(
          Number.NEGATIVE_INFINITY,
          Number.NaN,
          false
        )
      ).toEqual({ x: 0, y: 0 });
    });
  });

  describe("computeNodeVisualWeight", () => {
    it("gives the highest scale, opacity, and emissiveIntensity to the front active node", () => {
      const layout = computeAutoOrbitNodes(4, 0);
      const frontNode = layout.nodes[0]; // cos(0) = 1 -> depthRatio = 1
      const sideNode = layout.nodes[1]; // cos(pi/2) = 0 -> depthRatio = 0.5
      const backNode = layout.nodes[2]; // cos(pi) = -1 -> depthRatio = 0

      const frontActive = computeNodeVisualWeight(frontNode, true);
      const frontInactive = computeNodeVisualWeight(frontNode, false);
      const sideInactive = computeNodeVisualWeight(sideNode, false);
      const backInactive = computeNodeVisualWeight(backNode, false);

      expect(frontActive.scale).toBeGreaterThan(frontInactive.scale);
      expect(frontInactive.scale).toBeGreaterThan(sideInactive.scale);
      expect(sideInactive.scale).toBeGreaterThan(backInactive.scale);

      expect(frontActive.opacity).toBeGreaterThan(frontInactive.opacity);
      expect(frontInactive.opacity).toBeGreaterThan(sideInactive.opacity);
      expect(sideInactive.opacity).toBeGreaterThan(backInactive.opacity);

      expect(frontActive.emissiveIntensity).toBeGreaterThan(
        frontInactive.emissiveIntensity
      );
      expect(frontInactive.emissiveIntensity).toBeGreaterThan(
        sideInactive.emissiveIntensity
      );
      expect(sideInactive.emissiveIntensity).toBeGreaterThan(
        backInactive.emissiveIntensity
      );
    });

    it("keeps scale, opacity, and emissiveIntensity bounded even for out-of-range or non-finite depthRatio", () => {
      const invalidNodes: readonly OrbitNodeLayout[] = [
        {
          index: 0,
          angleRad: 0,
          baseAngleRad: 0,
          x: 0,
          y: 0,
          z: 8,
          depthRatio: Number.NaN,
          isActive: false,
        },
        {
          index: 1,
          angleRad: 0,
          baseAngleRad: 0,
          x: 0,
          y: 0,
          z: -8,
          depthRatio: -5,
          isActive: false,
        },
        {
          index: 2,
          angleRad: 0,
          baseAngleRad: 0,
          x: 0,
          y: 0,
          z: 8,
          depthRatio: 10,
          isActive: true,
        },
      ];

      for (const node of invalidNodes) {
        const weight = computeNodeVisualWeight(node, node.isActive);
        expect(Number.isFinite(weight.scale)).toBe(true);
        expect(Number.isFinite(weight.opacity)).toBe(true);
        expect(Number.isFinite(weight.emissiveIntensity)).toBe(true);

        expect(weight.scale).toBeGreaterThanOrEqual(0.5);
        expect(weight.scale).toBeLessThanOrEqual(1.5);
        expect(weight.opacity).toBeGreaterThan(0);
        expect(weight.opacity).toBeLessThanOrEqual(1);
        expect(weight.emissiveIntensity).toBeGreaterThanOrEqual(0);
        expect(weight.emissiveIntensity).toBeLessThanOrEqual(1);
      }
    });
  });

  describe("normalizeWindowPointer", () => {
    it("maps window coordinates to normalized [-1, 1] device coordinates with +Y up", () => {
      expect(normalizeWindowPointer(500, 300, 1000, 600)).toEqual({
        x: 0,
        y: 0,
      });
      expect(normalizeWindowPointer(0, 0, 1000, 600)).toEqual({
        x: -1,
        y: 1,
      });
      expect(normalizeWindowPointer(1000, 600, 1000, 600)).toEqual({
        x: 1,
        y: -1,
      });
    });

    it("clamps out-of-viewport coordinates and handles invalid inputs safely", () => {
      expect(normalizeWindowPointer(-250, 900, 1000, 600)).toEqual({
        x: -1,
        y: -1,
      });
      expect(normalizeWindowPointer(1500, -100, 1000, 600)).toEqual({
        x: 1,
        y: 1,
      });
      expect(normalizeWindowPointer(500, 300, 0, 600)).toEqual({ x: 0, y: 0 });
      expect(normalizeWindowPointer(500, 300, 1000, -10)).toEqual({
        x: 0,
        y: 0,
      });
      expect(normalizeWindowPointer(Number.NaN, 300, 1000, 600)).toEqual({
        x: 0,
        y: 0,
      });
      expect(
        normalizeWindowPointer(500, Number.POSITIVE_INFINITY, 1000, 600)
      ).toEqual({ x: 0, y: 0 });
    });
  });

  describe("getOrbitalRingSpecs", () => {
    it("returns dual high-segment precision hairline rings matching stage inclination", () => {
      const rings = getOrbitalRingSpecs();

      expect(rings).toHaveLength(2);
      expect(rings[0].radius).toBe(ORBIT_STAGE_RADIUS);
      expect(rings[1].radius).toBeGreaterThan(rings[0].radius);

      const expectedInclinationRad = (ORBIT_STAGE_INCLINATION_DEG * Math.PI) / 180;
      for (const ring of rings) {
        expect(ring.inclinationRad).toBeCloseTo(expectedInclinationRad, 6);
        expect(ring.tube).toBeGreaterThan(0);
        expect(ring.tube).toBeLessThanOrEqual(0.015);
        expect(ring.tubularSegments).toBeGreaterThanOrEqual(192);
        expect(ring.radialSegments).toBeGreaterThanOrEqual(16);
        expect(ring.opacity).toBeGreaterThan(0);
        expect(ring.opacity).toBeLessThanOrEqual(1);
      }
    });

    it("falls back to default stage radius and inclination for invalid inputs", () => {
      const rings = getOrbitalRingSpecs(-5, Number.NaN);

      expect(rings).toHaveLength(2);
      expect(rings[0].radius).toBe(ORBIT_STAGE_RADIUS);
      expect(rings[0].inclinationRad).toBeCloseTo(
        (ORBIT_STAGE_INCLINATION_DEG * Math.PI) / 180,
        6
      );
    });
  });

  describe("getStudioLightformerSpecs", () => {
    it("provides a local procedural studio strip rig with bounded positive intensities", () => {
      const strips = getStudioLightformerSpecs();

      expect(strips.length).toBeGreaterThanOrEqual(4);
      for (const strip of strips) {
        expect(["rect", "ring", "circle"]).toContain(strip.form);
        expect(strip.intensity).toBeGreaterThan(0);
        expect(strip.intensity).toBeLessThanOrEqual(5);
        expect(strip.color).toMatch(/^#[0-9a-f]{6}$/i);
        expect(strip.position).toHaveLength(3);
        expect(strip.rotation).toHaveLength(3);
        expect(strip.scale).toHaveLength(3);
      }
    });

    it("returns fresh cloned specifications to avoid shared mutation", () => {
      const first = getStudioLightformerSpecs();
      const second = getStudioLightformerSpecs();

      expect(first).not.toBe(second);
      expect(first[0]).not.toBe(second[0]);
      expect(first[0].position).not.toBe(second[0].position);
    });
  });

  describe("computeSculptureRotation", () => {
    it("returns a deterministic static resting pose when reducedMotion is true", () => {
      const poseA = computeSculptureRotation(0, 0, true);
      const poseB = computeSculptureRotation(18.5, 0.72, true);

      expect(poseA).toEqual(poseB);
      expect(Number.isFinite(poseA.outerX)).toBe(true);
      expect(Number.isFinite(poseA.outerY)).toBe(true);
      expect(Number.isFinite(poseA.outerZ)).toBe(true);
      expect(Number.isFinite(poseA.innerY)).toBe(true);
    });

    it("advances sculpture rotation smoothly with elapsed time and scroll progress", () => {
      const initial = computeSculptureRotation(0, 0, false);
      const later = computeSculptureRotation(4, 0, false);
      const scrolled = computeSculptureRotation(4, 0.5, false);

      expect(later.outerY).toBeGreaterThan(initial.outerY);
      expect(scrolled.outerY).not.toBe(later.outerY);
      expect(later.innerY).toBeLessThan(initial.innerY);
    });

    it("guards against non-finite time and scroll inputs", () => {
      const safe = computeSculptureRotation(
        Number.NaN,
        Number.POSITIVE_INFINITY,
        false
      );

      expect(Number.isFinite(safe.outerX)).toBe(true);
      expect(Number.isFinite(safe.outerY)).toBe(true);
      expect(Number.isFinite(safe.outerZ)).toBe(true);
      expect(Number.isFinite(safe.innerY)).toBe(true);
      expect(Number.isFinite(safe.collarZ)).toBe(true);
    });
  });
});
