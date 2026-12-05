// Written with AI assistance (Claude Code). See AI_USE.md.
// The comfort test: every surface, in the dark and the light theme, at 1440 x 900.
//   - No visible text under 12 px, and every font size from the type scale (12, 14, 16, 20, 24,
//     32). The Visor HUD and the printed cuff card keep their own fixed styles (the HUD is drawn
//     on a 1920 x 1080 frame scaled to fit, the card at print size), so their insides are left
//     out of the type checks and nothing else.
//   - No text-shadow or coloured box-shadow outside the HUD plates, and no CSS gradient anywhere
//     in the app (the ARIADNE mark's gradient is SVG, not CSS).
//   - Dark theme: primary text between 10:1 and 14:1 against what it sits on, and axe (WCAG 2.1
//     A and AA, which holds the 4.5:1 floor) passes on every surface in both themes.
//   - At most 15 visible label marks per surface, and the visor's plates never overlap.
//   - Saturation: with the map and 3D canvases masked, pixels with OKLCH chroma above 0.12 cover
//     at most 1.5% of the screenshot; with any one analysis layer on at its default opacity, at
//     most 15% of the map.
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";
import { PNG } from "pngjs";

test.use({ viewport: { width: 1440, height: 900 } });

const SCALE = [12, 14, 16, 20, 24, 32];
const FIXED = ".visor-frame, .cuff-card"; // the HUD frame and the printed card keep their own styles
const THEMES = ["dark", "light"] as const;

// sRGB 0-255 to OKLCH chroma (Björn Ottosson's OKLab)
const LIN = Array.from({ length: 256 }, (_, i) => {
  const c = i / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
});
function chroma(r: number, g: number, b: number): number {
  const [R, G, B] = [LIN[r], LIN[g], LIN[b]];
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const Bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return Math.hypot(A, Bb);
}
// pixels that differ by more than 8 levels in any channel: proof that a layer was drawn
function changedPixels(a: Buffer, b: Buffer): number {
  const [x, y] = [PNG.sync.read(a).data, PNG.sync.read(b).data];
  let n = 0;
  for (let i = 0; i < x.length; i += 4)
    if (Math.abs(x[i] - y[i]) > 8 || Math.abs(x[i + 1] - y[i + 1]) > 8 || Math.abs(x[i + 2] - y[i + 2]) > 8) n++;
  return n;
}
function saturatedShare(png: Buffer, limit = 0.12): number {
  const { data, width, height } = PNG.sync.read(png);
  const memo = new Map<number, boolean>();
  let hot = 0;
  for (let i = 0; i < data.length; i += 4) {
    const key = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2];
    let v = memo.get(key);
    if (v === undefined) memo.set(key, (v = chroma(data[i], data[i + 1], data[i + 2]) > limit));
    if (v) hot++;
  }
  return hot / (width * height);
}

interface Surface {
  name: string;
  open: (page: Page) => Promise<void>;
}

async function openTab(page: Page, name: string) {
  await page.getByRole("tab", { name }).click();
  await expect(page.getByRole("tab", { name })).toHaveAttribute("aria-selected", "true");
}

const SURFACES: Surface[] = [
  {
    name: "Habitat Planner",
    open: async (page) => {
      await expect(page.locator("[data-map-ready='true']")).toBeAttached({ timeout: 20_000 });
      await expect(page.getByRole("img", { name: /^Timeline:/ })).toBeVisible();
    },
  },
  {
    name: "Visor HUD",
    open: async (page) => {
      await openTab(page, "Visor HUD");
      await page.getByRole("tabpanel", { name: "Visor HUD" }).getByLabel(/Mission time/).fill("60");
      await expect(page.locator(".rehearsal-canvas.embedded canvas")).toBeAttached({ timeout: 60_000 });
    },
  },
  {
    name: "Visor HUD, storm replay mid-alert",
    open: async (page) => {
      const replay = await (await page.request.get("./sites/boxwork/replay.json")).json();
      await openTab(page, "Visor HUD");
      const hud = page.getByRole("tabpanel", { name: "Visor HUD" });
      await hud.getByRole("button", { name: "Replay the May 20, 2024 storm" }).click();
      await hud.getByRole("button", { name: "Pause" }).click();
      await hud.getByLabel(/Mission time/).fill(String(Math.ceil(replay.alignment.start_min.balanced + 2)));
      await expect(hud.locator(".replay-panel")).toHaveAttribute("data-replay-phase", "after");
      await expect(page.locator(".rehearsal-canvas.embedded canvas")).toBeAttached({ timeout: 60_000 });
    },
  },
  {
    name: "Cuff Tablet",
    open: async (page) => {
      await openTab(page, "Cuff Tablet");
      await page.getByRole("tabpanel", { name: "Cuff Tablet" }).getByLabel(/Mission time/).fill("40");
    },
  },
  { name: "Cuff card", open: (page) => openTab(page, "Cuff card") },
  { name: "Validation", open: (page) => openTab(page, "Validation") },
  { name: "About", open: (page) => openTab(page, "About") },
];

interface StyleReport {
  sizes: { text: string; px: number }[];
  shadows: string[];
  gradients: string[];
  marks: number;
  primary: { text: string; ratio: number }[];
}

// runs in the page; self-contained
function inspect(fixed: string): StyleReport {
  const shown = (el: Element) => {
    if (el.closest("[hidden], details:not([open]) > :not(summary)")) return false;
    const r = el.getBoundingClientRect();
    if (r.width <= 1 || r.height <= 1) return false;
    return (el as Element & { checkVisibility: (o: object) => boolean }).checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
  };
  const rgba = (s: string): number[] | null => {
    const m = s.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
    return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
  };
  const lum = ([r, g, b]: number[]) => {
    const f = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const background = (el: Element): number[] => {
    const layers: number[][] = [];
    for (let a: Element | null = el; a; a = a.parentElement) {
      const c = rgba(getComputedStyle(a).backgroundColor);
      if (c && c[3] > 0) {
        layers.push(c);
        if (c[3] >= 1) break;
      }
    }
    let out = [255, 255, 255];
    for (const c of layers.reverse()) out = out.map((v, i) => c[i] * c[3] + v * (1 - c[3]));
    return out;
  };
  const textOf = (el: Element) =>
    [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent ?? "").join("").trim();
  const primaryRgb = (() => {
    const probe = document.createElement("span");
    probe.style.color = "var(--text)";
    document.body.append(probe);
    const c = rgba(getComputedStyle(probe).color)!;
    probe.remove();
    return c;
  })();
  const report: StyleReport = { sizes: [], shadows: [], gradients: [], marks: 0, primary: [] };
  for (const el of document.querySelectorAll("body *")) {
    const cs = getComputedStyle(el);
    const where = `${el.tagName.toLowerCase()}.${[...el.classList].join(".")}`;
    for (const pseudo of [null, "::before", "::after"] as const) {
      const ps = pseudo ? getComputedStyle(el, pseudo) : cs;
      if (pseudo && (ps.content === "none" || ps.content === "normal")) continue;
      if (!shown(el)) break;
      const inPlate = !!el.closest(".hud-el");
      if (ps.textShadow !== "none" && !inPlate) report.shadows.push(`${where}${pseudo ?? ""} text-shadow ${ps.textShadow}`);
      if (ps.boxShadow !== "none" && !inPlate) {
        for (const m of ps.boxShadow.matchAll(/rgba?\([^)]+\)/g)) {
          const [r, g, b, a] = rgba(m[0])!;
          if (a > 0 && !(r === g && g === b)) report.shadows.push(`${where}${pseudo ?? ""} box-shadow ${ps.boxShadow}`);
        }
      }
      if (/gradient/.test(ps.backgroundImage) || /gradient/.test(ps.borderImageSource))
        report.gradients.push(`${where}${pseudo ?? ""} ${ps.backgroundImage}`);
    }
    if (el.matches(".label-mark") && shown(el)) report.marks++;
    const text = textOf(el);
    const control = el.matches("input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]), select, textarea");
    if ((!text && !control) || el.closest(fixed) || !shown(el)) continue;
    let px = parseFloat(cs.fontSize);
    if (el instanceof SVGElement) {
      const ctm = (el as SVGGraphicsElement).getScreenCTM?.();
      if (ctm) px *= Math.hypot(ctm.a, ctm.b);
      px = Math.round(px * 100) / 100;
    }
    report.sizes.push({ text: `${where}: ${(text || "(control)").slice(0, 40)}`, px });
    const color = rgba(cs.color);
    if (color && color.slice(0, 3).every((v, i) => Math.abs(v - primaryRgb[i]) < 1) && !(el instanceof SVGElement)) {
      const bg = background(el);
      const [L1, L2] = [lum(color), lum(bg)].sort((x, y) => y - x);
      report.primary.push({ text: `${where}: ${text.slice(0, 30)}`, ratio: Math.round(((L1 + 0.05) / (L2 + 0.05)) * 100) / 100 });
    }
  }
  return report;
}

for (const theme of THEMES) {
  test.describe(`${theme} theme`, () => {
    test.use({ colorScheme: theme });

    for (const surface of SURFACES) {
      test(`${surface.name}: type, shadows, gradients, contrast, axe, marks and saturation`, async ({ page }) => {
        test.setTimeout(120_000);
        await page.goto("./");
        // the system setting picks the theme: the page background is the theme's
        const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
        expect(bg).toBe(theme === "dark" ? "rgb(18, 22, 31)" : "rgb(244, 245, 247)");
        await surface.open(page);
        await page.mouse.move(1438, 898); // resting state: no hover on whatever was clicked last
        await page.waitForTimeout(300);
        const r = await page.evaluate(inspect, FIXED);

        expect(r.sizes.length, "text was found").toBeGreaterThan(10);
        expect(r.sizes.filter((s) => s.px < 12), "text under 12 px").toEqual([]);
        expect(r.sizes.filter((s) => !SCALE.includes(s.px)), "font sizes off the scale").toEqual([]);
        expect(r.shadows, "text-shadow or coloured box-shadow").toEqual([]);
        expect(r.gradients, "CSS gradients").toEqual([]);
        expect(r.marks, "visible label marks").toBeLessThanOrEqual(15);
        if (theme === "dark") {
          expect(r.primary.length, "primary text was found").toBeGreaterThan(0);
          expect(r.primary.filter((p) => p.ratio < 10 || p.ratio > 14), "primary text outside 10:1 to 14:1").toEqual([]);
        }

        const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
        expect(axe.violations.map((v) => `${v.id} (${v.impact}): ${v.help}`), "axe").toEqual([]);

        // the visor's plates never overlap one another
        const plates = await page.locator(".hud-el").evaluateAll((els) =>
          els.map((e) => { const r = e.getBoundingClientRect(); return { kind: e.getAttribute("data-hud-element"), l: r.left, t: r.top, r: r.right, b: r.bottom }; }));
        for (const [i, a] of plates.entries())
          for (const b of plates.slice(i + 1))
            expect(a.l >= b.r || b.l >= a.r || a.t >= b.b || b.t >= a.b, `${a.kind} and ${b.kind} plates overlap`).toBe(true);

        const shot = await page.screenshot({ mask: [page.locator("canvas")], maskColor: "#808080" });
        const share = saturatedShare(shot);
        console.log(`${theme} ${surface.name}: ${r.sizes.length} text elements, ${r.marks} marks, chroma > 0.12 on ${(share * 100).toFixed(2)}%`);
        expect(share, "saturated share with canvases masked").toBeLessThanOrEqual(0.015);
      });
    }

    test("each analysis layer at its default opacity keeps the map calm", async ({ page }) => {
      test.setTimeout(180_000);
      await page.goto("./");
      await SURFACES[0].open(page);
      const map = page.locator(".map");
      const boxes = page.locator(".layer[data-testid] input[type=checkbox]");
      const ids = await boxes.evaluateAll((els) => els.map((e) => e.id));
      const analysis: string[] = [];
      const hide = ".float-panel, .map-dock, .sheets, .view-switch { visibility: hidden !important; }";
      await page.mouse.move(1438, 898);
      await page.addStyleTag({ content: hide });
      const base = await map.screenshot();
      await page.evaluate(() => document.head.lastElementChild?.remove());
      for (const id of ids) {
        const box = page.locator(`[id="${id}"]`);
        const was = await box.isChecked();
        if (was) continue; // the layers on by default (imagery and the hatched cells) are the base map
        analysis.push(id);
        await box.check();
        await page.waitForLoadState("networkidle");
        await page.waitForTimeout(400); // deck.gl draws the loaded bitmap on the next frame
        await page.addStyleTag({ content: hide });
        const shot = await map.screenshot();
        await page.evaluate(() => document.head.lastElementChild?.remove());
        const share = saturatedShare(shot);
        const drawn = changedPixels(base, shot);
        console.log(`${theme} ${id}: drawn on ${drawn} px; chroma > 0.12 on ${(share * 100).toFixed(2)}% of the map`);
        expect(drawn, `${id} was drawn`).toBeGreaterThan(20);
        expect(share, `${id} saturated share of the map`).toBeLessThanOrEqual(0.15);
        await box.uncheck();
      }
      expect(analysis.length, "analysis layers tested").toBeGreaterThanOrEqual(6);
    });
  });
}

test("the chroma function matches known OKLCH values", () => {
  expect(chroma(0x3d, 0xe0, 0xff)).toBeCloseTo(0.135, 2); // the old accent
  expect(chroma(0x7f, 0xc8, 0xd6)).toBeCloseTo(0.075, 2); // the new dark accent
  expect(chroma(128, 128, 128)).toBeLessThan(1e-6);
});
