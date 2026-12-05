// Written with AI assistance (Claude Code). See AI_USE.md.
// The label audit (CLAUDE.md rule 2): every number the page shows must carry its label, either on
// the number itself or on a labelled container. A number is a run of digits that does not touch a
// letter (so "4718", "8,100 µGy" and "09:00" count; "3D", "S06" and "T01" do not). Each visible
// number needs, on its nearest ancestor with [data-label] or [data-nolabel]:
//   - data-nolabel="reason": an explicit exemption (titles, citations, step counts), or
//   - data-label="X", with X shown to the reader: a visible .label-mark[data-label=X] or
//     [data-label-note=X] inside that container or an ancestor carrying the same label, or a
//     tooltip (title) containing X on one of them.
// The function is self-contained (no imports, no outer names) so Playwright can run it in the
// page with page.evaluate, and Vitest can run it on a jsdom tree.

export interface LabelProblem {
  text: string;
  reason: string;
}

export function auditLabels(root: Element): LabelProblem[] {
  const NUMBER = /(^|[^\p{L}\p{N}])\d[\d,.:]*(?![\p{L}\p{N}])/u;
  const isShown = (el: Element): boolean => {
    // hidden attributes and closed <details> hide content in every engine (jsdom has no layout)
    if (el.closest("[hidden]")) return false;
    const closed = el.closest("details:not([open])");
    if (closed && !el.closest("summary")) return false;
    const e = el as Element & { checkVisibility?: (o?: object) => boolean };
    return typeof e.checkVisibility === "function"
      ? e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
      : true;
  };
  const problems: LabelProblem[] = [];
  const doc = root.ownerDocument;
  const walker = doc.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const text = n.textContent ?? "";
    if (!NUMBER.test(text)) continue;
    const el = n.parentElement;
    if (!el || el.closest("script, style, title, noscript")) continue;
    if (!isShown(el)) continue;
    const box = el.closest("[data-label], [data-nolabel]");
    const snippet = text.trim().slice(0, 60);
    if (!box) {
      problems.push({ text: snippet, reason: "no label on the number or any container" });
      continue;
    }
    if (box.hasAttribute("data-nolabel")) {
      if (!(box.getAttribute("data-nolabel") ?? "").trim()) problems.push({ text: snippet, reason: "exemption without a reason" });
      continue;
    }
    const label = box.getAttribute("data-label") ?? "";
    if (!label.trim()) {
      problems.push({ text: snippet, reason: "empty data-label" });
      continue;
    }
    let shown = false;
    for (let a: Element | null = box; a && !shown; ) {
      if ((a.getAttribute("title") ?? "").includes(label)) shown = true;
      const marks: Element[] = Array.from(a.querySelectorAll(".label-mark[data-label], [data-label-note]"));
      for (const m of marks) {
        const says: string | null = m.classList.contains("label-mark") ? m.getAttribute("data-label") : m.getAttribute("data-label-note");
        if (says === label && isShown(m)) {
          shown = true;
          break;
        }
      }
      const up: Element | null = a.parentElement?.closest("[data-label], [data-nolabel]") ?? null;
      a = up && up.getAttribute("data-label") === label ? up : null;
    }
    if (!shown) problems.push({ text: snippet, reason: `label ${label} is not shown (no visible mark, note or tooltip)` });
  }
  return problems;
}
