import { describe, expect, it } from "vitest";
import {
  computeAutoOrbitNodes,
  getScrollProgressForIndex,
} from "@/lib/orbit-layout";
import {
  calculateScrollRunwayVh,
  computeTargetScrollY,
  formatStationCounter,
  resolveActiveIndexFromScroll,
} from "@/components/orbital/scroll-craft.helpers";

describe("calculateScrollRunwayVh", () => {
  it("returns >= 180vh for a single project", () => {
    const singleRunway = calculateScrollRunwayVh(1);

    expect(Number.isFinite(singleRunway)).toBe(true);
    expect(singleRunway).toBeGreaterThanOrEqual(180);
  });

  it("scales proportionally for N projects", () => {
    const one = calculateScrollRunwayVh(1);
    const three = calculateScrollRunwayVh(3);
    const five = calculateScrollRunwayVh(5);

    expect(three).toBeGreaterThan(one);
    expect(five).toBeGreaterThan(three);
    expect(three - one).toBe(five - three);
  });

  it("bounds cleanly for zero, negative, non-finite, and very large counts", () => {
    const empty = calculateScrollRunwayVh(0);
    const negative = calculateScrollRunwayVh(-4);
    const nanCount = calculateScrollRunwayVh(Number.NaN);
    const huge = calculateScrollRunwayVh(1000);
    const veryHuge = calculateScrollRunwayVh(5000);

    expect(empty).toBe(100);
    expect(negative).toBe(100);
    expect(nanCount).toBe(100);
    expect(Number.isFinite(huge)).toBe(true);
    expect(huge).toBeGreaterThan(calculateScrollRunwayVh(3));
    expect(huge).toBeLessThanOrEqual(2000);
    expect(huge).toBe(veryHuge);
  });
});

describe("resolveActiveIndexFromScroll", () => {
  it("returns -1 when projectCount <= 0 or non-finite", () => {
    expect(resolveActiveIndexFromScroll(0, 0)).toBe(-1);
    expect(resolveActiveIndexFromScroll(0.5, -3)).toBe(-1);
    expect(resolveActiveIndexFromScroll(0.25, Number.NaN)).toBe(-1);
  });

  it("matches computeAutoOrbitNodes activeIndex across 0..1 scroll progress", () => {
    const counts = [1, 3, 5, 6];
    const probes = [0, 0.08, 0.2, 0.33, 0.5, 0.67, 0.85, 0.99, 1, -0.25, 1.33];

    for (const count of counts) {
      for (const progress of probes) {
        const expected = computeAutoOrbitNodes(count, progress).activeIndex;
        expect(resolveActiveIndexFromScroll(progress, count)).toBe(expected);
      }
    }
  });

  it("sanitizes non-finite scrollProgress to station 0 when projects exist", () => {
    expect(resolveActiveIndexFromScroll(Number.NaN, 3)).toBe(0);
    expect(resolveActiveIndexFromScroll(Number.POSITIVE_INFINITY, 3)).toBe(0);
    expect(resolveActiveIndexFromScroll(Number.NEGATIVE_INFINITY, 3)).toBe(0);
  });
});

describe("formatStationCounter", () => {
  it("outputs zero-padded 1-based HUD counter for valid stations", () => {
    expect(formatStationCounter(0, 3)).toBe("01 / 03");
    expect(formatStationCounter(1, 3)).toBe("02 / 03");
    expect(formatStationCounter(2, 3)).toBe("03 / 03");
    expect(formatStationCounter(9, 12)).toBe("10 / 12");
  });

  it("outputs 00 / 00 when total is zero, negative, or non-finite", () => {
    expect(formatStationCounter(-1, 0)).toBe("00 / 00");
    expect(formatStationCounter(0, 0)).toBe("00 / 00");
    expect(formatStationCounter(2, -5)).toBe("00 / 00");
    expect(formatStationCounter(0, Number.NaN)).toBe("00 / 00");
  });

  it("clamps out-of-range activeIndex safely when total > 0", () => {
    expect(formatStationCounter(-2, 3)).toBe("01 / 03");
    expect(formatStationCounter(10, 3)).toBe("03 / 03");
    expect(formatStationCounter(Number.NaN, 3)).toBe("01 / 03");
  });
});

describe("computeTargetScrollY", () => {
  it("maps each station index to exact scroll Y matching getScrollProgressForIndex", () => {
    const maxScrollablePx = 3600;

    for (const count of [2, 3, 6]) {
      for (let index = 0; index < count; index += 1) {
        const expectedY =
          getScrollProgressForIndex(index, count) * maxScrollablePx;
        const targetY = computeTargetScrollY(index, count, maxScrollablePx);

        expect(targetY).toBeCloseTo(expectedY, 6);
        expect(
          resolveActiveIndexFromScroll(targetY / maxScrollablePx, count)
        ).toBe(index);
      }
    }
  });

  it("handles edge counts, bounds, and invalid inputs safely", () => {
    expect(computeTargetScrollY(0, 0, 2400)).toBe(0);
    expect(computeTargetScrollY(0, 1, 2400)).toBe(0);
    expect(computeTargetScrollY(1, 3, 0)).toBe(0);
    expect(computeTargetScrollY(1, 3, -500)).toBe(0);
    expect(computeTargetScrollY(1, 3, Number.NaN)).toBe(0);
    expect(computeTargetScrollY(-1, 4, 2000)).toBe(0);
    expect(computeTargetScrollY(99, 4, 2000)).toBeCloseTo(1500, 6);
  });
});
