// Written with AI assistance (Claude Code). See AI_USE.md.
// The map palettes (UI comfort pass), checked on the packaged site: analysis layers open off at
// opacity 0.5 with area fills at or under 60% alpha (in the PNGs themselves); ramps keep their
// lightness order and classes stay apart by lightness, with normal and simulated colour vision
// (Machado et al. 2009, linear and gamma); and the route keeps 3:1 against every layer. Thresholds
// were set before the new palettes were computed.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PNG } from "pngjs";
import { describe, expect, it } from "vitest";
import {
  contrast,
  type Deficiency,
  greyOfLuminance,
  luminance,
  MACHADO_2009,
  over,
  type RGB,
  simulate,
} from "../src/hud/colors";
import { isAnalysis } from "../src/planner/LayerPanel";
import { MAP_STYLE } from "../src/planner/mapStyle";
import type { Layer, Manifest } from "../src/planner/types";

const site = resolve(__dirname, "..", "public", "sites", "boxwork");
const manifest: Manifest = JSON.parse(readFileSync(resolve(site, "manifest.json"), "utf8"));
const analysis = manifest.layers.filter(isAnalysis);
const tone = manifest.ground_tone!;
const grounds = [tone.p01, tone.p50, tone.p99].map(greyOfLuminance);
const median = greyOfLuminance(tone.p50);

const rgb = (c: number[]): RGB => [c[0] / 255, c[1] / 255, c[2] / 255];
/** What the viewer sees: a legend colour at its own alpha times the layer's opacity, over a ground. */
const seen = (c: number[], lay: Layer, ground: RGB): RGB => over(rgb(c), ground, ((c[3] ?? 255) / 255) * lay.opacity);

const visions: [string, (c: RGB) => RGB][] = [["normal", (c) => c]];
for (const space of ["linear", "gamma"] as const) {
  for (const k of Object.keys(MACHADO_2009) as Deficiency[]) visions.push([`${k} (${space})`, (c) => simulate(c, k, space)]);
}

/** Steps along a ramp, interpolated between its stops as the pipeline does. */
function rampSteps(stops: number[][], n = 9): number[][] {
  return Array.from({ length: n }, (_, i) => {
    const pos = (i / (n - 1)) * (stops.length - 1);
    const j = Math.min(stops.length - 2, Math.floor(pos));
    const f = pos - j;
    return stops[j].map((v, k) => v * (1 - f) + stops[j + 1][k] * f);
  });
}

describe("map palettes", () => {
  it("opens every analysis layer off at opacity 0.5, with area fills at or under 60% alpha", () => {
    expect(analysis.length).toBeGreaterThanOrEqual(7);
    for (const lay of analysis) {
      expect(lay.default_visible, lay.id).toBe(false);
      expect(lay.opacity, lay.id).toBe(0.5);
      for (const e of lay.legend ?? []) expect(e.color[3] ?? 255, `${lay.id} legend`).toBeLessThanOrEqual(153);
      // the pixels as shipped, not only the legend
      const png = PNG.sync.read(readFileSync(resolve(site, lay.file)));
      let maxAlpha = 0;
      for (let i = 3; i < png.data.length; i += 4) if (png.data[i] > maxAlpha) maxAlpha = png.data[i];
      expect(maxAlpha, `${lay.id} pixels`).toBeLessThanOrEqual(153);
    }
  });

  it("generates ramp legends from the ramp definitions", () => {
    for (const lay of analysis.filter((l) => l.ramp)) {
      const { stops } = lay.ramp!;
      expect(lay.legend![0].color.slice(0, 3), lay.id).toEqual(stops[0]);
      expect(lay.legend!.at(-1)!.color.slice(0, 3), lay.id).toEqual(stops.at(-1));
    }
  });

  it("keeps each ramp in lightness order over any ground, with normal and simulated colour vision", () => {
    const ramps = analysis.filter((l) => l.ramp);
    expect(ramps.length).toBeGreaterThanOrEqual(4);
    for (const lay of ramps) {
      const alpha = lay.legend![0].color[3];
      const steps = rampSteps(lay.ramp!.stops).map((c) => [...c, alpha]);
      for (const g of grounds) {
        for (const [who, see] of visions) {
          const lum = steps.map((c) => luminance(see(seen(c, lay, g))));
          for (let i = 1; i < lum.length; i++) expect(lum[i], `${lay.id} step ${i}, ${who}`).toBeGreaterThan(lum[i - 1]);
        }
      }
    }
  });

  it("keeps the classes of each class layer apart by lightness (1.2:1 over the median ground)", () => {
    const classed = analysis.filter((l) => !l.ramp && l.legend);
    expect(classed.map((l) => l.id).sort()).toEqual(["ridges", "walk_rover", "walk_walker"]);
    for (const lay of classed) {
      // cells outside every class are clear, so the bare ground is a class too
      const colours = [...lay.legend!.map((e) => e.color), [0, 0, 0, 0]];
      const unique = colours.filter((c, i) => colours.findIndex((d) => d.join() === c.join()) === i);
      for (const [who, see] of visions) {
        const lum = unique.map((c) => luminance(see(seen(c, lay, median))));
        for (let i = 0; i < lum.length; i++) {
          for (let j = i + 1; j < lum.length; j++) {
            expect(contrast(lum[i], lum[j]), `${lay.id} classes ${i} and ${j}, ${who}`).toBeGreaterThanOrEqual(1.2);
          }
        }
      }
    }
  });

  it("codes walkability by lightness alone: go clear, caution lighter, no-go darker", () => {
    for (const lay of analysis.filter((l) => l.id.startsWith("walk_"))) {
      const [go, caution, nogo] = lay.legend!.map((e) => luminance(seen(e.color, lay, median)));
      expect(lay.legend![0].color[3], `${lay.id} go`).toBe(0);
      expect(caution).toBeGreaterThan(go);
      expect(nogo).toBeLessThan(go);
    }
  });

  it("keeps the route at 3:1 or better against every layer, core or casing", () => {
    const core = rgb(MAP_STYLE.routeCore);
    const casing = rgb(MAP_STYLE.routeCasing);
    let checked = 0;
    for (const lay of manifest.layers.filter((l) => l.kind !== "vector")) {
      const colours = lay.ramp
        ? rampSteps(lay.ramp.stops).map((c) => [...c, lay.legend![0].color[3]])
        : [...(lay.legend ?? []).map((e) => e.color), [0, 0, 0, 0]];
      for (const g of grounds) {
        for (const c of colours) {
          const behind = luminance(seen(c, lay, g));
          const best = Math.max(contrast(luminance(core), behind), contrast(luminance(casing), behind));
          expect(best, `${lay.id} ${c.join(",")} on ${g[0].toFixed(2)}`).toBeGreaterThanOrEqual(3);
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(50);
  });
});
