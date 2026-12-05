// Written with AI assistance (Claude Code). See AI_USE.md.
// The planner's first view fits the selected route into the open part of the map.
import { describe, expect, it } from "vitest";
import { bbox, fitView, openArea, type XY } from "../src/planner/fitView";

const screen = (p: XY, f: { target: number[]; zoom: number }, w: number, h: number): XY => {
  const s = 2 ** f.zoom;
  return [w / 2 + (p[0] - f.target[0]) * s, h / 2 - (p[1] - f.target[1]) * s];
};
const rect = (left: number, top: number, width: number, height: number) =>
  ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => ({}) }) as DOMRect;

describe("fitView", () => {
  it("puts every route point inside the open area, centred, north up", () => {
    const route: XY[] = [[1200, 900], [1900, 400], [2200, 1300], [1500, 1100]];
    const free = { left: 300, top: 60, right: 1000, bottom: 520 };
    const f = fitView(bbox(route), 1376, 848, free);
    for (const p of route) {
      const [x, y] = screen(p, f, 1376, 848);
      expect(x).toBeGreaterThanOrEqual(free.left - 1e-9);
      expect(x).toBeLessThanOrEqual(free.right + 1e-9);
      expect(y).toBeGreaterThanOrEqual(free.top - 1e-9);
      expect(y).toBeLessThanOrEqual(free.bottom + 1e-9);
    }
    const [cx, cy] = screen([1700, 850], f, 1376, 848); // the box centre lands on the area's centre
    expect(cx).toBeCloseTo(650, 6);
    expect(cy).toBeCloseTo(290, 6);
    expect(screen([1700, 1300], f, 1376, 848)[1]).toBeLessThan(cy); // north is up the screen
  });

  it("clamps the zoom", () => {
    expect(fitView([0, 0, 1, 1], 1000, 800, { left: 0, top: 0, right: 1000, bottom: 800 }).zoom).toBe(1);
    expect(fitView([0, 0, 1e7, 1e7], 1000, 800, { left: 0, top: 0, right: 1000, bottom: 800 }).zoom).toBe(-4);
  });
});

describe("openArea", () => {
  const map = rect(64, 52, 1376, 816);
  it("leaves out the side panels, the bottom panel and the top controls, with a margin", () => {
    const a = openArea(map, [
      rect(76, 64, 288, 790), // layers, left
      rect(1028, 64, 400, 790), // routes, right
      rect(376, 582, 640, 272), // timeline, bottom
      rect(612, 64, 168, 36), // view switch, top
    ]);
    expect(a).toEqual({ left: 364 - 64 + 16, top: 100 - 52 + 16, right: 1028 - 64 - 16, bottom: 582 - 52 - 16 });
  });
  it("treats bottom sheets as bottom panels on a narrow screen", () => {
    const a = openArea(rect(0, 0, 390, 760), [rect(0, 520, 390, 120), rect(0, 640, 195, 60), rect(195, 640, 195, 60)]);
    expect(a).toEqual({ left: 16, top: 16, right: 374, bottom: 504 });
  });
  it("falls back to the whole map when the panels leave too little room", () => {
    const a = openArea(rect(0, 0, 390, 700), [rect(0, 0, 300, 600)]);
    expect(a).toEqual({ left: 16, top: 16, right: 374, bottom: 684 });
  });
});
