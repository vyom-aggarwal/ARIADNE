// Written with AI assistance (Claude Code). See AI_USE.md.
// Builds docs/ui/compare.png: the 1440 x 900 screenshots side by side, before the UI comfort pass
// (main at c360e1d, which had only a dark theme) and after it in the dark and light themes.
// Run from web/: node scripts/ui-compare.mjs (after the screens spec has written docs/ui/after).
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";

const UI = resolve(import.meta.dirname, "../../docs/ui");
const ROWS = [
  ["Habitat Planner (default view)", "habitat-planner"],
  ["Planner with walkability on (on by default before)", "planner-walkability", "habitat-planner"],
  ["Visor HUD", "visor-hud"],
  ["Storm replay, mid-alert", "storm-replay"],
  ["Cuff Tablet", "cuff-tablet"],
  ["Cuff card", "cuff-card"],
  ["Validation", "validation"],
  ["About", "about"],
];
const img = (path) =>
  existsSync(path) ? `<img src="data:image/png;base64,${readFileSync(path).toString("base64")}" alt="">` : `<div class="none">not captured</div>`;

const rows = ROWS.map(([title, after, before = after]) => `
  <h2>${title}</h2>
  <div class="row">
    <figure>${img(`${UI}/before/1440x900-${before}.png`)}</figure>
    <figure>${img(`${UI}/after/dark/1440x900-${after}.png`)}</figure>
    <figure>${img(`${UI}/after/light/1440x900-${after}.png`)}</figure>
  </div>`).join("");

const html = `<!doctype html><html><head><style>
  body { margin: 0; padding: 24px 32px 32px; background: #e9eaed; color: #1d2433;
    font: 16px/1.4 system-ui, "Segoe UI", sans-serif; width: 1776px; }
  h1 { font-size: 24px; margin: 0 0 4px; }
  p { margin: 0 0 16px; color: #4a5568; }
  .heads, .row { display: grid; grid-template-columns: repeat(3, 576px); gap: 24px; }
  .heads div { font-weight: 600; font-size: 16px; }
  h2 { font-size: 16px; font-weight: 600; margin: 20px 0 8px; }
  figure { margin: 0; }
  img { width: 576px; height: 360px; display: block; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,.25); }
  .none { width: 576px; height: 360px; display: grid; place-items: center; color: #5d6b80; border: 1px dashed #9aa3b2; border-radius: 6px; }
</style></head><body>
  <h1>ARIADNE UI comfort pass: before and after, 1440 x 900</h1>
  <p>Same data, numbers, labels and checks; styling and layout only.</p>
  <div class="heads"><div>Before (main at c360e1d; dark only)</div><div>After, dark theme</div><div>After, light theme</div></div>
  ${rows}
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1840, height: 1000 } });
await page.setContent(html, { waitUntil: "load" });
await page.screenshot({ path: `${UI}/compare.png`, fullPage: true });
await browser.close();
console.log(`wrote ${UI}/compare.png`);
