// Written with AI assistance (Claude Code). See AI_USE.md.
// The label audit in Chromium (CLAUDE.md rule 2): on every surface, every visible number carries
// its label, on the number or on a labelled container that shows the label to the reader (see
// tests/support/labelAudit.ts). Disclosures are opened first, so the numbers inside them count
// too. Two planted cases prove the audit can fail: a bare number and a label that is not shown.
import { expect, type Page, test } from "@playwright/test";
import { auditLabels } from "../tests/support/labelAudit";

test.use({ viewport: { width: 1440, height: 900 } });

async function openTab(page: Page, name: string) {
  await page.getByRole("tab", { name }).click();
  await expect(page.getByRole("tab", { name })).toHaveAttribute("aria-selected", "true");
}

async function openDisclosures(page: Page) {
  await page.locator("details:visible").evaluateAll((all) => all.forEach((d) => d.setAttribute("open", "")));
  // re-query after each click: opening one disclosure can move or hide the others
  const closed = page.locator("[role=tabpanel]:visible button[aria-expanded='false']:visible");
  for (let i = 0; i < 40 && (await closed.count()) > 0; i++) await closed.first().click({ timeout: 5000 });
  expect(await closed.count(), "disclosures left closed").toBe(0);
}

const audit = (page: Page) => page.locator("body").evaluate(auditLabels);

test("every number on every surface carries its label", async ({ page }) => {
  test.setTimeout(240_000);
  await page.goto("./");
  await expect(page.locator("[data-map-ready='true']")).toBeAttached({ timeout: 20_000 });
  await expect(page.getByRole("img", { name: /^Timeline:/ })).toBeVisible();
  await openDisclosures(page);
  expect(await audit(page), "planner").toEqual([]);

  // each analysis layer on in turn (one at a time), with its docked legend
  const layers = page.locator(".layer-row input[type=checkbox]");
  const n = await layers.count();
  expect(n).toBeGreaterThan(5);
  for (let i = 0; i < n; i++) {
    const box = layers.nth(i);
    if (!(await box.isChecked())) await box.check();
    const name = await box.getAttribute("id");
    expect(await audit(page), `planner with ${name}`).toEqual([]);
  }
  for (const preset of ["Safest", "Most science", "Balanced"]) {
    await page.getByRole("button", { name: new RegExp(`Show ${preset} on the map`) }).click();
    expect(await audit(page), `planner, ${preset}`).toEqual([]);
  }

  await openTab(page, "Visor HUD");
  const hud = page.getByRole("tabpanel", { name: "Visor HUD" });
  await hud.getByLabel(/Mission time/).fill("60");
  await openDisclosures(page);
  expect(await audit(page), "Visor HUD").toEqual([]);
  // the storm replay, mid-alert
  const replay = await (await page.request.get("./sites/boxwork/replay.json")).json();
  await hud.getByRole("button", { name: "Replay the May 20, 2024 storm" }).click();
  await hud.getByRole("button", { name: "Pause" }).click();
  await hud.getByLabel(/Mission time/).fill(String(Math.ceil(replay.alignment.start_min.balanced + 2)));
  await expect(hud.locator(".replay-panel")).toHaveAttribute("data-replay-phase", "after");
  expect(await audit(page), "storm replay").toEqual([]);
  await hud.getByRole("button", { name: "End the storm replay" }).click();

  await openTab(page, "Cuff Tablet");
  await page.getByRole("tabpanel", { name: "Cuff Tablet" }).getByLabel(/Mission time/).fill("40");
  await openDisclosures(page);
  expect(await audit(page), "Cuff Tablet").toEqual([]);

  for (const tab of ["Cuff card", "Validation", "About"]) {
    await openTab(page, tab);
    await openDisclosures(page);
    expect(await audit(page), tab).toEqual([]);
  }
});

test("the first-visit intro passes the label audit", async ({ browser }) => {
  const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  const page = await context.newPage();
  await page.goto("./");
  await expect(page.getByRole("dialog", { name: "A thread home on Mars" })).toBeVisible();
  expect(await page.getByRole("dialog").evaluate(auditLabels)).toEqual([]);
  await context.close();
});

test("the audit fails on a planted bare number and on a label that is not shown", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("img", { name: /^Timeline:/ })).toBeVisible();
  const planted = await page.evaluate(() => {
    const host = document.querySelector("main") ?? document.body;
    const bare = document.createElement("p");
    bare.textContent = "Dose 412 µGy";
    const hidden = document.createElement("p");
    hidden.setAttribute("data-label", "MEASURED");
    hidden.textContent = "Distance 7 m";
    host.prepend(bare, hidden);
    return true;
  });
  expect(planted).toBe(true);
  const problems = await audit(page);
  expect(problems).toEqual([
    { text: "Dose 412 µGy", reason: "no label on the number or any container" },
    { text: "Distance 7 m", reason: expect.stringMatching(/MEASURED is not shown/) },
  ]);
});
