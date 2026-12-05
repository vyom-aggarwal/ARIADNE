// Written with AI assistance (Claude Code). See AI_USE.md.
// The label audit (tests/support/labelAudit.ts) on the planner's panels, and the negative tests
// that prove it can fail: a planted unlabelled number, a label that is never shown, an exemption
// without a reason and a mark hidden in closed details are all reported. The same audit runs on
// every surface in Chromium (e2e/labels.spec.ts).
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import AssumptionsPanel from "../src/planner/AssumptionsPanel";
import LayerPanel from "../src/planner/LayerPanel";
import RouteOptions from "../src/planner/RouteOptions";
import Timeline from "../src/planner/Timeline";
import type { Manifest, Plan } from "../src/planner/types";
import { auditLabels } from "./support/labelAudit";

const site = resolve(__dirname, "..", "public", "sites", "boxwork");
const manifest: Manifest = JSON.parse(readFileSync(resolve(site, "manifest.json"), "utf8"));
const plans: Record<string, Plan> = Object.fromEntries(
  manifest.plans.map((p) => [p.preset, JSON.parse(readFileSync(resolve(site, p.file), "utf8"))]),
);

afterEach(cleanup);

function planner() {
  return render(
    <main>
      <LayerPanel layers={manifest.layers} state={{}} onChange={() => {}} />
      <RouteOptions plans={plans} selected="balanced" onSelect={() => {}} />
      <AssumptionsPanel items={manifest.assumptions ?? []} notes={manifest.site_notes ?? []} />
      <Timeline plan={plans.balanced} />
    </main>,
  );
}

describe("label audit", () => {
  it("finds every number on the planner's panels labelled", () => {
    const { container } = planner();
    expect(container.textContent).toMatch(/\d/);
    expect(auditLabels(container)).toEqual([]);
  });

  it("reports a planted number with no label", () => {
    const { container } = planner();
    const routes = container.querySelector(".route-options")!;
    const planted = document.createElement("div");
    planted.setAttribute("data-nolabel", ""); // an exemption needs a reason, so this fails too
    planted.innerHTML = "<p>exempt without a reason: 12 min</p>";
    container.querySelector("main")!.append(planted);
    const bare = document.createElement("p");
    bare.textContent = "Planted: 42 min";
    routes.parentElement!.append(bare);
    const problems = auditLabels(container);
    expect(problems.map((p) => p.text)).toEqual(["exempt without a reason: 12 min", "Planted: 42 min"]);
    expect(problems[1].reason).toMatch(/no label/);
  });

  it("reports a labelled container whose label is never shown", () => {
    const { container } = planner();
    const routes = container.querySelector(".route-options")!;
    const inner = document.createElement("p");
    inner.setAttribute("data-label", "MEASURED"); // the route table shows MODELED, not MEASURED
    inner.textContent = "7 m";
    routes.append(inner);
    expect(auditLabels(container)).toEqual([{ text: "7 m", reason: expect.stringMatching(/MEASURED is not shown/) }]);
    // the same number passes once its label is shown
    const mark = document.createElement("span");
    mark.className = "label-mark";
    mark.setAttribute("data-label", "MEASURED");
    inner.append(mark);
    expect(auditLabels(container)).toEqual([]);
  });

  it("does not count a mark that is hidden", () => {
    const { container } = render(
      <div data-label="DERIVED">
        <p>12.5 m</p>
        <details>
          <summary>More</summary>
          <span className="label-mark" data-label="DERIVED">DERIVED</span>
        </details>
      </div>,
    );
    expect(auditLabels(container).map((p) => p.text)).toEqual(["12.5 m"]);
  });

  it("counts numbers, not identifiers or words with digits", () => {
    const { container } = render(<p>3D rehearsal, station S06, transect T01, relay R2</p>);
    expect(auditLabels(container)).toEqual([]);
    // one report per run of text holding a number
    for (const t of ["Sol 4718", "09:00 LTST", "8,100 µGy", "15°", "10×"]) {
      const { container: c } = render(<p>{t}</p>);
      expect(auditLabels(c).map((p) => p.text), t).toEqual([t]);
    }
  });
});
