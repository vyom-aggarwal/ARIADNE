// Written with AI assistance (Claude Code). See AI_USE.md.
// The planner's 2D map: deck.gl OrthographicView in site metres (east, north), shifted to the
// site's south-west corner so float32 keeps centimetre precision.
import { OrthographicView } from "@deck.gl/core";
import { BitmapLayer, GeoJsonLayer, IconLayer, PathLayer, ScatterplotLayer, TextLayer } from "@deck.gl/layers";
import DeckGL from "@deck.gl/react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import LabelMark from "./LabelMark";
import { isAnalysis, type LayerState, Swatch } from "./LayerPanel";
import type { Layer, Manifest, Plan } from "./types";
import { bbox, type Fit, fitView, openArea } from "./fitView";
import { MAP_STYLE } from "./mapStyle";

export { MAP_STYLE };

interface Props {
  manifest: Manifest;
  base: string;
  layerState: Record<string, LayerState>;
  plan: Plan | null;
  onReady?: () => void;
}

type XY = [number, number];

// map symbols (mapStyle.ts) are the same in both themes because they sit on the imagery;
// a relay site is drawn as a hollow diamond (a vector glyph, not an image)
const DIAMOND =
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><path d="M20 5 L35 20 L20 35 L5 20 Z" fill="none" stroke="#10131a" stroke-width="8" stroke-linejoin="round"/><path d="M20 5 L35 20 L20 35 L5 20 Z" fill="none" stroke="#e8ecf2" stroke-width="4" stroke-linejoin="round"/></svg>',
  );

/** Stepped swatches for a ramp layer's legend (discrete steps, so no CSS gradient). */
function RampSteps({ stops, alpha }: { stops: number[][]; alpha: number }) {
  const n = 8;
  const at = (f: number) => {
    const pos = f * (stops.length - 1);
    const i = Math.min(stops.length - 2, Math.floor(pos));
    const k = pos - i;
    return stops[i].map((v, j) => Math.round(v * (1 - k) + stops[i + 1][j] * k));
  };
  return (
    <svg className="ramp" viewBox={`0 0 ${n * 16} 12`} width={n * 16} height={12} aria-hidden="true" focusable="false">
      <rect width={n * 16} height={12} className="swatch-ground" />
      {Array.from({ length: n }, (_, i) => {
        const [r, g, b] = at(i / (n - 1));
        return <rect key={i} x={i * 16} width={16} height={12} fill={`rgba(${r}, ${g}, ${b}, ${alpha})`} />;
      })}
      <rect x={0.5} y={0.5} width={n * 16 - 1} height={11} className="swatch-edge" />
    </svg>
  );
}

/** The legend of the one analysis layer that is on, docked with the scale bar and north arrow. */
function DockLegend({ lay }: { lay: Layer }) {
  const alpha = (lay.legend?.[0]?.color[3] ?? 255) / 255;
  return (
    <div className="dock-legend" data-label={lay.label}>
      <p className="dock-title">
        {lay.title} <LabelMark label={lay.label} source={`Sources: ${lay.sources.join(", ")}`} />
      </p>
      {lay.ramp ? (
        <>
          <RampSteps stops={lay.ramp.stops} alpha={alpha} />
          <p className="dock-range">
            <span>{lay.legend?.[0]?.label}</span>
            <span>{lay.legend?.at(-1)?.label}</span>
          </p>
        </>
      ) : (
        <ul className="legend">
          {(lay.legend ?? []).map((e) => (
            <li key={e.label}>
              <Swatch color={e.color} pattern={lay.pattern} />
              {e.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** A scale-bar length (metres) near 110 px at this zoom: 1, 2 or 5 times a power of ten. */
export function scaleBar(zoom: number): { metres: number; px: number } {
  const pxPerM = 2 ** zoom;
  const target = 110 / pxPerM;
  const p = 10 ** Math.floor(Math.log10(target));
  const metres = [1, 2, 5, 10].map((k) => k * p).filter((m) => m <= target).pop() ?? p;
  return { metres, px: metres * pxPerM };
}

function shiftGeo(gj: any, ox: number, oy: number): any {
  const shift = (c: any): any =>
    typeof c[0] === "number" ? [c[0] - ox, c[1] - oy] : c.map((x: any) => shift(x));
  return {
    ...gj,
    features: gj.features.map((f: any) => ({
      ...f,
      geometry: f.geometry && { ...f.geometry, coordinates: shift(f.geometry.coordinates) },
    })),
  };
}

export default function MapView({ manifest, base, layerState, plan, onReady }: Props) {
  const [ox, oy] = [manifest.bounds_m[0], manifest.bounds_m[1]];
  const [vectors, setVectors] = useState<Record<string, any>>({});
  // overlays are fetched only once shown; the 1 m imagery replaces the 2 m overview after load
  const [shown, setShown] = useState<Set<string>>(new Set());
  const [detail, setDetail] = useState(false);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!loaded) return;
    const img = manifest.layers.find((l) => l.id === "imagery");
    if (!img?.file_detail) return;
    const pre = new Image();
    pre.onload = () => setDetail(true);
    pre.src = base + img.file_detail;
  }, [loaded, manifest, base]);
  useEffect(() => {
    const now = manifest.layers
      .filter((l) => layerState[l.id]?.visible ?? l.default_visible)
      .map((l) => l.id);
    setShown((s) => (now.every((id) => s.has(id)) ? s : new Set([...s, ...now])));
  }, [manifest, layerState]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!ready) return; // context vectors load after the first map is drawn
    let alive = true;
    for (const lay of manifest.layers.filter((l) => l.kind === "vector")) {
      fetch(base + lay.file)
        .then((r) => r.json())
        .then((gj) => alive && setVectors((v) => ({ ...v, [lay.id]: shiftGeo(gj, ox, oy) })))
        .catch(() => {});
    }
    return () => {
      alive = false;
    };
  }, [manifest, base, ox, oy, ready]);

  const local = (p: XY): XY => [p[0] - ox, p[1] - oy];
  const [zoom, setZoom] = useState(-1.2);
  const stage = local(manifest.staging_xy_m);
  // the first view fits the selected route and its relay sites into the part of the map the
  // panels leave open; it is set once, so choosing another route or opening a panel later does
  // not move the map
  const mapRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<Fit | null>(null);
  useLayoutEffect(() => {
    const el = mapRef.current;
    if (fit || !plan || !el) return;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return;
    const scope = el.closest(".planner") ?? document;
    const rects = [...scope.querySelectorAll(".float-panel, .view-switch, .map-dock")].map((p) => p.getBoundingClientRect());
    // the route, the staging point and the relay sites the rover parks at during this route
    const points = plan.legs.flatMap((l) => l.path_xy_m.map((p: XY) => local(p)));
    const used = new Set(plan.stations.map((st) => st.relay));
    const relays = (plan.rover?.relays ?? []).filter((rl) => used.has(rl.id)).map((rl) => local(rl.xy_m));
    const f = fitView(bbox([...points, ...relays, stage]), r.width, r.height, openArea(r, rects));
    setFit(f);
    setZoom(f.zoom);
  }, [plan, fit]);
  const initialViewState = useMemo(() => ({
    target: fit?.target ?? ([stage[0], stage[1], 0] as [number, number, number]),
    zoom: fit?.zoom ?? -1.2, minZoom: -4, maxZoom: 4,
  }), [fit]);

  const layers = useMemo(() => {
    const out: any[] = [];
    for (const lay of manifest.layers) {
      const s = layerState[lay.id] ?? {};
      const visible = s.visible ?? lay.default_visible;
      const opacity = s.opacity ?? lay.opacity;
      if (lay.kind === "raster" && lay.bounds_m && shown.has(lay.id)) {
        const useDetail = detail && !!lay.file_detail;
        const [w, so, e, n] = useDetail && lay.bounds_detail_m ? lay.bounds_detail_m : lay.bounds_m;
        out.push(
          new BitmapLayer({
            id: lay.id,
            image: base + (useDetail ? lay.file_detail : lay.file),
            bounds: [w - ox, so - oy, e - ox, n - oy],
            visible,
            opacity,
            textureParameters: { minFilter: "linear", magFilter: lay.id === "imagery" ? "linear" : "nearest" },
          }),
        );
      } else if (lay.kind === "vector" && vectors[lay.id]) {
        out.push(
          new GeoJsonLayer({
            id: lay.id,
            data: vectors[lay.id],
            visible,
            opacity,
            stroked: true,
            filled: true,
            pointType: "circle",
            getLineColor: lay.id === "seams" ? [240, 228, 66, 220] : lay.id === "rover_path"
              ? [255, 255, 255, 230] : [0, 114, 178, 200],
            getFillColor: [255, 255, 255, 230],
            getPointRadius: 4,
            pointRadiusUnits: "pixels",
            lineWidthUnits: "pixels",
            getLineWidth: lay.id === "rover_path" ? 2 : 1.5,
          }),
        );
      }
    }
    if (plan) {
      // the thread: a 3 px accent core on a 1.5 px dark casing, no glow
      const path = (l: any) => l.path_xy_m.map((p: XY) => local(p));
      const transects = [...new Map(plan.stations.map((s) => [s.transect, s])).values()];
      out.push(
        new PathLayer({ id: "route-casing", data: plan.legs, getPath: path, getColor: MAP_STYLE.routeCasing,
          getWidth: MAP_STYLE.coreWidth + 2 * MAP_STYLE.casingWidth, widthUnits: "pixels", capRounded: true,
          jointRounded: true }),
        new PathLayer({ id: "route", data: plan.legs, getPath: path, getColor: MAP_STYLE.routeCore,
          getWidth: MAP_STYLE.coreWidth, widthUnits: "pixels", capRounded: true, jointRounded: true }),
        new ScatterplotLayer({
          id: "stations",
          data: plan.stations,
          getPosition: (s: any) => local(s.xy_m),
          getFillColor: MAP_STYLE.dark,
          getLineColor: MAP_STYLE.light,
          stroked: true,
          lineWidthMinPixels: 1.5,
          getRadius: 4,
          radiusUnits: "pixels",
          pickable: true,
        }),
        new ScatterplotLayer({
          id: "transect-markers",
          data: transects,
          getPosition: (s: any) => local(s.xy_m),
          getFillColor: MAP_STYLE.dark,
          getLineColor: MAP_STYLE.light,
          stroked: true,
          lineWidthMinPixels: 1.5,
          getRadius: 10,
          radiusUnits: "pixels",
          pickable: true,
        }),
        new TextLayer({
          id: "transect-numbers",
          data: transects,
          getPosition: (s: any) => local(s.xy_m),
          getText: (s: any) => s.transect.replace(/^T0?/, ""),
          getSize: 12,
          getColor: MAP_STYLE.light,
          fontWeight: 600,
          fontFamily: "Inter, system-ui, sans-serif",
        }),
      );
    }
    if (plan?.rover) {
      const relays = plan.rover.relays.filter((r) => r.id !== "STAGING");
      out.push(
        new IconLayer({
          id: "relays",
          data: relays,
          getPosition: (r: any) => local(r.xy_m),
          getIcon: () => ({ url: DIAMOND, width: 40, height: 40, anchorY: 20, mask: false }),
          getSize: 20,
          sizeUnits: "pixels",
          pickable: true,
        }),
        new TextLayer({
          id: "relay-labels",
          data: relays,
          getPosition: (r: any) => local(r.xy_m),
          getText: (r: any) => r.id.replace("RELAY", "R"),
          getColor: MAP_STYLE.light,
          getSize: 13,
          getPixelOffset: [0, -22],
          fontWeight: 600,
          fontFamily: "Inter, system-ui, sans-serif",
          // a dark plate behind each label, so it reads on bright and dark ground alike
          background: true,
          getBackgroundColor: MAP_STYLE.plate,
          backgroundPadding: [4, 2],
        }),
      );
    }
    out.push(
      new ScatterplotLayer({
        id: "staging",
        data: [stage],
        getPosition: (p: XY) => p,
        getFillColor: MAP_STYLE.light,
        getLineColor: MAP_STYLE.dark,
        stroked: true,
        lineWidthMinPixels: 2.5,
        getRadius: 8,
        radiusUnits: "pixels",
        pickable: true,
      }),
    );
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manifest, base, layerState, plan, vectors, ox, oy, shown, detail]);

  const bar = scaleBar(zoom);
  const active = manifest.layers.find((l) => isAnalysis(l) && (layerState[l.id]?.visible ?? l.default_visible)) ?? null;
  const tooltip = ({ object, layer }: any) => {
    if (!object || !layer) return null;
    const style = { background: "var(--raised)", color: "var(--text)", border: "1px solid var(--border-strong)",
      borderRadius: "8px", fontFamily: "Inter, system-ui, sans-serif", fontSize: "14px", padding: "8px 12px",
      boxShadow: "0 1px 2px rgba(0,0,0,0.25), 0 8px 24px rgba(0,0,0,0.2)" };
    if (layer.id === "stations" || layer.id === "transect-markers") {
      return { text: `${object.id} · ${object.role} station · transect ${object.transect}`, style };
    }
    if (layer.id === "relays") return { text: `${object.id.replace("RELAY", "Relay site R")} (PLACEHOLDER)`, style };
    if (layer.id === "staging") return { text: "Staging point: the rover starts here (PLACEHOLDER)", style };
    return null;
  };
  return (
    <div className="map-wrap">
      <div className="map" ref={mapRef} role="region" aria-label="Map of the site in metres; drag to pan, scroll or use the keyboard to zoom" tabIndex={0}>
        <DeckGL
          views={new OrthographicView({ id: "ortho", flipY: false, controller: true })}
          initialViewState={initialViewState}
          controller={{ keyboard: true, scrollZoom: true, dragPan: true }}
          layers={layers}
          useDevicePixels={1}
          onLoad={() => {
            setLoaded(true);
            setReady(true);
            onReady?.();
          }}
          getCursor={() => "crosshair"}
          getTooltip={tooltip}
          onViewStateChange={({ viewState }: any) => setZoom(viewState.zoom)}
        />
      </div>
      <div className="map-dock">
        <div className="dock-row" data-nolabel="map scale">
          <div className="map-north" aria-hidden="true">
            <svg width="12" height="16" viewBox="0 0 12 16"><path d="M6 1 L11 15 L6 11 L1 15 Z" fill="currentColor" /></svg>
            <span>N</span>
          </div>
          <div className="map-scale" aria-hidden="true">
            <span className="bar" style={{ width: `${bar.px.toFixed(0)}px` }} />
            <span>{bar.metres >= 1000 ? `${bar.metres / 1000} km` : `${bar.metres} m`}</span>
          </div>
        </div>
        {active && <DockLegend lay={active} />}
      </div>
    </div>
  );
}
