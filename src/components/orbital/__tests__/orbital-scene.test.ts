import { describe, expect, it } from "vitest";
import { computeAutoOrbitNodes, type OrbitNodeLayout } from "@/lib/orbit-layout";
import {
  clampDpr,
  computeCameraTargetOffset,
  computeNodeVisualWeight,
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
});
