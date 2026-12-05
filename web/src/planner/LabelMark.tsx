// Written with AI assistance (Claude Code). See AI_USE.md.
// Every number the app shows carries its label (CLAUDE.md rule 2), drawn as a small shape rather
// than a pill: filled dot = MEASURED, half dot = DERIVED, ring = MODELED, dashed ring =
// PLACEHOLDER. A mark has its label as text for screen readers and the label and source as a
// tooltip. Where values share a label, their container carries it once (data-label, with a
// LabelNote saying so) and only the exceptions get their own mark.
import type { Label } from "./types";

const WORD: Record<string, string> = {
  MEASURED: "measured",
  DERIVED: "derived",
  MODELED: "modeled",
  PLACEHOLDER: "placeholder",
};

/** The shape alone, decorative: always next to the label as text or inside a LabelMark. */
export function LabelShape({ label }: { label: Label | string }) {
  const common = { cx: 6, cy: 6, r: 4.25 };
  let body;
  switch (label) {
    case "MEASURED":
      body = <circle {...common} fill="currentColor" stroke="currentColor" strokeWidth={1.5} />;
      break;
    case "DERIVED":
      body = (
        <>
          <circle {...common} fill="none" stroke="currentColor" strokeWidth={1.5} />
          <path d="M6 1.75 A4.25 4.25 0 0 0 6 10.25 Z" fill="currentColor" />
        </>
      );
      break;
    case "PLACEHOLDER":
      body = <circle {...common} fill="none" stroke="currentColor" strokeWidth={1.5} strokeDasharray="2.2 1.8" />;
      break;
    case "MODELED":
      body = <circle {...common} fill="none" stroke="currentColor" strokeWidth={1.5} />;
      break;
    default:
      body = <rect x={2} y={2} width={8} height={8} fill="none" stroke="currentColor" strokeWidth={1.5} />;
  }
  return (
    <svg className="label-shape" viewBox="0 0 12 12" width={12} height={12} aria-hidden="true" focusable="false">
      {body}
    </svg>
  );
}

export default function LabelMark({ label, source }: { label: Label | string; source?: string }) {
  return (
    <span className="label-mark" data-label={label} title={source ? `${label}: ${source}` : String(label)}>
      <LabelShape label={label} />
      <span className="visually-hidden">{label}</span>
    </span>
  );
}

/** "All values: MODELED", for a panel or table whose numbers share one label. */
export function LabelNote({ label, source, children }: { label: Label; source?: string; children?: string }) {
  return (
    <span className="label-note" data-label-note={label} title={source ? `${label}: ${source}` : undefined}>
      <LabelShape label={label} />
      {children ?? "All values"}: {label}
    </span>
  );
}

/** The one-line key to the shapes, at the foot of each panel that uses them. */
export function LabelKey() {
  return (
    <p className="label-key" data-nolabel="key">
      {(["MEASURED", "DERIVED", "MODELED", "PLACEHOLDER"] as const).map((l) => (
        <span key={l}>
          <LabelShape label={l} /> {WORD[l]}
        </span>
      ))}
    </p>
  );
}
