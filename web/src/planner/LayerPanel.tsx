// Written with AI assistance (Claude Code). See AI_USE.md.
// Layer panel: one line per layer (toggle, name, label mark), with its description, source,
// resolution, date, label and opacity in a disclosure. Layers are MODELED unless marked; only one
// analysis layer shows at a time (Planner.exclusiveChange).
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import LabelMark, { LabelKey, LabelNote } from "./LabelMark";
import type { Layer } from "./types";

export interface LayerState {
  visible?: boolean;
  opacity?: number;
}

interface Props {
  layers: Layer[];
  state: Record<string, LayerState>;
  onChange: (id: string, change: LayerState) => void;
}

const GROUPS: [string, string][] = [
  ["base", "Base maps"],
  ["safety", "Safety"],
  ["science", "Science"],
  ["uncertainty", "Uncertainty"],
  ["context", "Context"],
];

/** The panel's shared label: rows with another label get their own mark. */
export const PANEL_LABEL = "MODELED";

/** An analysis raster: an overlay that reads the terrain, not a base map or a marker pattern. */
export function isAnalysis(lay: Layer): boolean {
  return lay.kind !== "vector" && lay.group !== "base" && lay.pattern !== "hatch";
}

/** A legend swatch as a small vector, so hatching is a pattern too (never a CSS gradient). */
export function Swatch({ color, pattern }: { color: number[]; pattern?: string }) {
  const [r, g, b, a = 255] = color;
  const fill = `rgba(${r}, ${g}, ${b}, ${a / 255})`;
  return (
    <svg className="swatch" viewBox="0 0 16 12" width={16} height={12} aria-hidden="true" focusable="false">
      <rect x={0.5} y={0.5} width={15} height={11} rx={2} className="swatch-ground" />
      {pattern === "hatch" ? (
        <path d="M-2 10 L6 -2 M2 14 L14 -2 M10 14 L18 2" stroke={fill} strokeWidth={2} />
      ) : (
        <rect x={0.5} y={0.5} width={15} height={11} rx={2} fill={fill} />
      )}
      <rect x={0.5} y={0.5} width={15} height={11} rx={2} className="swatch-edge" />
    </svg>
  );
}

/** What the planner draws on top of the layers: the selected route and its markers. */
export function MapKey() {
  return (
    <ul className="map-key" aria-label="Map key">
      <li>
        <svg viewBox="0 0 24 12" width={24} height={12} aria-hidden="true" focusable="false">
          <path d="M2 6 H22" className="key-route-casing" />
          <path d="M2 6 H22" className="key-route" />
        </svg>
        Selected route
      </li>
      <li>
        <svg viewBox="0 0 16 16" width={16} height={16} aria-hidden="true" focusable="false">
          <circle cx={8} cy={8} r={7} className="key-station" />
        </svg>
        Station; numbered disc: transect
      </li>
      <li>
        <svg viewBox="0 0 16 16" width={16} height={16} aria-hidden="true" focusable="false">
          <path d="M8 1.5 L14.5 8 L8 14.5 L1.5 8 Z" className="key-relay" />
        </svg>
        <svg viewBox="0 0 16 16" width={16} height={16} aria-hidden="true" focusable="false">
          <circle cx={8} cy={8} r={6} className="key-staging" />
        </svg>
        Rover relay sites and staging point{" "}
        <LabelMark label="PLACEHOLDER" source="Relay sites chosen for comms coverage on PLACEHOLDER rover settings; the staging point is a team placeholder" />
      </li>
    </ul>
  );
}

function LayerRow({ lay, s, onChange }: { lay: Layer; s: LayerState; onChange: Props["onChange"] }) {
  const [open, setOpen] = useState(false);
  const visible = s.visible ?? lay.default_visible;
  const opacity = s.opacity ?? lay.opacity;
  const id = `layer-toggle-${lay.id}`;
  const sources = `Sources: ${lay.sources.join(", ")}`;
  return (
    <div className="layer" data-testid={`layer-${lay.id}`} data-label={lay.label}>
      <div className="layer-row">
        <input type="checkbox" id={id} checked={visible} onChange={(e) => onChange(lay.id, { visible: e.target.checked })} />
        <label htmlFor={id}>{lay.title}</label>
        {lay.label !== PANEL_LABEL && <LabelMark label={lay.label} source={sources} />}
        <button type="button" className="ghost icon disclose" aria-expanded={open} aria-controls={`${id}-details`}
          aria-label={`Details for ${lay.title}`} onClick={() => setOpen((o) => !o)}>
          <ChevronDown size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="layer-details" id={`${id}-details`} hidden={!open}>
        <p>{lay.description}</p>
        <p className="layer-meta" title={sources}>
          {lay.resolution_m ? `${lay.resolution_m} m · ` : ""}
          {lay.date} · {lay.label}
        </p>
        <p className="layer-meta">{sources}</p>
        {lay.legend && (
          <ul className="legend">
            {lay.legend.map((e) => (
              <li key={e.label}>
                <Swatch color={e.color} pattern={lay.pattern} />
                {e.label}
              </li>
            ))}
          </ul>
        )}
        {lay.kind !== "vector" && (
          <label className="opacity">
            <span aria-hidden="true">Opacity</span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={Math.round(opacity * 100)}
              aria-label={`Opacity of ${lay.title}`}
              onChange={(e) => onChange(lay.id, { opacity: Number(e.target.value) / 100 })}
            />
          </label>
        )}
      </div>
    </div>
  );
}

export default function LayerPanel({ layers, state, onChange }: Props) {
  return (
    <section className="layer-panel" aria-labelledby="layers-heading" data-label={PANEL_LABEL}>
      <h2 id="layers-heading" className="visually-hidden">Layers</h2>
      <fieldset>
        <legend>On the map</legend>
        <MapKey />
      </fieldset>
      <p className="panel-note">
        <LabelNote label={PANEL_LABEL}>Unmarked layers</LabelNote>
      </p>
      {GROUPS.map(([group, title]) => {
        const items = layers.filter((l) => l.group === group);
        if (items.length === 0) return null;
        return (
          <fieldset key={group}>
            <legend>{title}</legend>
            {items.map((lay) => (
              <LayerRow key={lay.id} lay={lay} s={state[lay.id] ?? {}} onChange={onChange} />
            ))}
          </fieldset>
        );
      })}
      <p className="note">Only one analysis layer shows at a time, so the map stays readable.</p>
      <LabelKey />
    </section>
  );
}
