// Written with AI assistance (Claude Code). See AI_USE.md.
// Habitat Planner: the map (or the 3D rehearsal) is the hero and fills the canvas; Layers float
// on the left, the route comparison on the right, and the timeline docks at the bottom. Each
// panel collapses; on narrow screens they become bottom sheets, one open at a time.
import { Activity, ChevronDown, ChevronUp, Layers as LayersIcon, Route } from "lucide-react";
import { lazy, type ReactNode, Suspense, useEffect, useState } from "react";
import { useSite } from "../core/site";
import AssumptionsPanel from "./AssumptionsPanel";
import LayerPanel, { isAnalysis, type LayerState } from "./LayerPanel";
import RouteOptions from "./RouteOptions";
import Timeline from "./Timeline";
import type { Layer } from "./types";

// start fetching the map code at once, in parallel with the site package
const mapModule = typeof window !== "undefined" && "WebGL2RenderingContext" in window
  ? import("./MapView")
  : null;
const MapView = lazy(() => mapModule ?? import("./MapView"));
const Rehearsal = lazy(() => import("../rehearsal/Rehearsal"));

const NARROW = "(max-width: 900px)";

function useNarrow(): boolean {
  const query = () => typeof window !== "undefined" && typeof window.matchMedia === "function"
    && window.matchMedia(NARROW).matches;
  const [narrow, setNarrow] = useState(query);
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia(NARROW);
    const on = () => setNarrow(mq.matches);
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  return narrow;
}

function FloatPanel({ id, title, icon, side, open, onToggle, children }: {
  id: string;
  title: string;
  icon: ReactNode;
  side: "left" | "right" | "bottom";
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <section className={`float-panel ${side}${open ? "" : " collapsed"}`} aria-labelledby={`${id}-title`}>
      <div className="panel-head">
        {icon}
        <h2 id={`${id}-title`}>{title}</h2>
        <button type="button" className="ghost icon collapse" aria-expanded={open} aria-controls={`${id}-body`}
          aria-label={`${open ? "Collapse" : "Expand"} ${title}`} onClick={onToggle}>
          {open ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
        </button>
      </div>
      <div className="panel-body" id={`${id}-body`} hidden={!open}>
        {children}
      </div>
    </section>
  );
}

/** Turning one analysis layer on turns the others off: the map shows one at a time. */
export function exclusiveChange(layers: Layer[], state: Record<string, LayerState>, id: string,
  change: LayerState): Record<string, LayerState> {
  const next = { ...state, [id]: { ...state[id], ...change } };
  const lay = layers.find((l) => l.id === id);
  if (change.visible && lay && isAnalysis(lay)) {
    for (const other of layers) {
      if (other.id !== id && isAnalysis(other)) next[other.id] = { ...next[other.id], visible: false };
    }
  }
  return next;
}

type PanelId = "layers" | "routes" | "timeline";

export default function Planner({ site = "boxwork" }: { site?: string }) {
  const { site: data, error } = useSite(site);
  const [layerState, setLayerState] = useState<Record<string, LayerState>>({});
  const [preset, setPreset] = useState("balanced");
  const [view, setView] = useState<"map" | "3d">("map");
  const [mapReady, setMapReady] = useState(false);
  const narrow = useNarrow();
  const [open, setOpen] = useState<Record<PanelId, boolean>>(() =>
    narrow ? { layers: false, routes: false, timeline: false } : { layers: true, routes: true, timeline: true });
  useEffect(() => {
    setOpen(narrow ? { layers: false, routes: false, timeline: false } : { layers: true, routes: true, timeline: true });
  }, [narrow]);
  // on a narrow screen the panels are bottom sheets: opening one closes the others
  const toggle = (id: PanelId) =>
    setOpen((o) => (narrow
      ? { layers: false, routes: false, timeline: false, [id]: !o[id] }
      : { ...o, [id]: !o[id] }));

  useEffect(() => {
    const on = (e: Event) => setView((e as CustomEvent<"map" | "3d">).detail);
    window.addEventListener("ariadne:planner-view", on);
    return () => window.removeEventListener("ariadne:planner-view", on);
  }, []);

  const manifest = data?.manifest ?? null;
  const plans = data?.plans ?? {};
  const plan = plans[preset] ?? null;
  return (
    <section className={`planner view-${view}`} aria-labelledby="planner-heading" data-map-ready={mapReady}>
      <h2 id="planner-heading" className="visually-hidden">
        Habitat Planner{manifest ? `: ${manifest.title}` : ""}
      </h2>
      {error && <p role="alert">{error}</p>}
      {!manifest && !error && <p role="status" className="page">Loading the site package…</p>}
      {manifest && data && (
        <>
          <div className="planner-stage">
            <div className="segmented view-switch" role="group" aria-label="View">
              <button type="button" aria-pressed={view === "map"} onClick={() => setView("map")}>
                Map
              </button>
              <button type="button" aria-pressed={view === "3d"} onClick={() => setView("3d")}>
                3D rehearsal
              </button>
            </div>
            <Suspense fallback={<p role="status" className="page">Loading the view…</p>}>
              {view === "map" ? (
                <MapView manifest={manifest} base={data.base} layerState={layerState} plan={plan}
                  onReady={() => setMapReady(true)} />
              ) : (
                <Rehearsal manifest={manifest} base={data.base} plan={plan} />
              )}
            </Suspense>
          </div>
          <div className="sheets">
            <FloatPanel id="layers" title="Layers" side="left" open={open.layers} onToggle={() => toggle("layers")}
              icon={<LayersIcon size={16} aria-hidden="true" />}>
              <LayerPanel
                layers={manifest.layers}
                state={layerState}
                onChange={(id, change) => setLayerState((s) => exclusiveChange(manifest.layers, s, id, change))}
              />
            </FloatPanel>
            <FloatPanel id="routes" title="Routes" side="right" open={open.routes} onToggle={() => toggle("routes")}
              icon={<Route size={16} aria-hidden="true" />}>
              {Object.keys(plans).length > 0 && <RouteOptions plans={plans} selected={preset} onSelect={setPreset} />}
              <AssumptionsPanel items={manifest.assumptions ?? []} notes={manifest.site_notes ?? []} />
            </FloatPanel>
            {plan && (
              <FloatPanel id="timeline" title="Timeline" side="bottom" open={open.timeline}
                onToggle={() => toggle("timeline")} icon={<Activity size={16} aria-hidden="true" />}>
                <Timeline plan={plan} />
              </FloatPanel>
            )}
          </div>
        </>
      )}
    </section>
  );
}
