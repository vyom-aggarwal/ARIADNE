// Written with AI assistance (Claude Code). See AI_USE.md.
// Timeline of the selected plan: margin above the reserve, station blocks, sun elevation and
// comm-shadow segments, with a text summary for screen readers. The drawing is laid out at the
// panel's own width (one SVG unit per CSS pixel), so its text keeps the type scale.
import { useEffect, useRef, useState } from "react";
import LabelMark, { LabelNote } from "./LabelMark";
import type { Plan } from "./types";

const H = 132;
const PAD = { l: 40, r: 40, t: 10, b: 30 };
const SOURCE = "ariadne plan and Mars24 (sun elevation)";

export default function Timeline({ plan }: { plan: Plan }) {
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(720);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setW(Math.max(320, Math.round(el.clientWidth || 720)));
    measure();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  const tl = plan.timeline;
  const tMax = Math.max(plan.scenario.eva_max_min, ...tl.margin.map((m) => m.t_min), 1);
  const mMax = Math.max(...tl.margin.map((m) => m.margin_min), 1);
  const x = (t: number) => PAD.l + (t / tMax) * (W - PAD.l - PAD.r);
  const yM = (m: number) => PAD.t + (1 - Math.max(m, 0) / mMax) * (H - PAD.t - PAD.b);
  const sun = tl.sun_elevation_deg ?? [];
  const yS = (d: number) => PAD.t + (1 - (d + 10) / 100) * (H - PAD.t - PAD.b);
  const least = Math.min(...tl.margin.map((m) => m.margin_min));
  const blockY = H - PAD.b + 4;
  const summary =
    `Timeline: ${tl.stations.length} station visits over ${tMax.toFixed(0)} minutes; ` +
    `least margin above the reserve ${least.toFixed(0)} minutes; ` +
    `${tl.comm_shadows.length} comm shadows`;
  return (
    <section className="timeline" aria-labelledby="timeline-heading" data-label="MODELED">
      <h2 id="timeline-heading" className="visually-hidden">Timeline</h2>
      <div className="timeline-head">
        <ul className="timeline-key" data-nolabel="key">
          <li><span className="key key-margin" aria-hidden="true" /> Margin above reserve, min (left)</li>
          <li><span className="key key-sun" aria-hidden="true" /> Sun elevation (right)</li>
          <li><span className="key key-station" aria-hidden="true" /> Station work</li>
          <li>
            <svg className="key key-shadow" viewBox="0 0 16 8" width={16} height={8} aria-hidden="true" focusable="false">
              <path d="M-2 10 L8 -2 M4 10 L14 -2 M10 10 L20 -2" />
            </svg>{" "}
            Out of the rover's sight
          </li>
        </ul>
        <LabelNote label="MODELED" source={SOURCE} />
      </div>
      <div ref={box} className="timeline-box">
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={summary} className="timeline-svg">
          <defs>
            <pattern id="shadow-hatch" width="6" height="6" patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)">
              <rect width="1.5" height="6" className="shadow-fill" />
            </pattern>
          </defs>
          {tl.comm_shadows.map((s, i) => (
            <rect key={`shadow-${i}`} data-shadow={i} x={x(s.start_min)} y={PAD.t}
              width={Math.max(1, x(s.end_min) - x(s.start_min))} height={H - PAD.t - PAD.b}
              fill="url(#shadow-hatch)" />
          ))}
          <line x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} className="axis" />
          {sun.length > 0 && (
            <polyline data-series="sun" className="sun-line" fill="none"
              points={sun.map((s) => `${x(s.t_min)},${yS(s.deg)}`).join(" ")} />
          )}
          <polyline data-series="margin" className="margin-line" fill="none"
            points={tl.margin.map((m) => `${x(m.t_min)},${yM(m.margin_min)}`).join(" ")} />
          {tl.stations.map((s) => (
            <rect key={s.id} data-station={s.id} x={x(s.start_min)} y={blockY}
              width={Math.max(1, x(s.end_min) - x(s.start_min))} height={6} rx={1} className="station-block">
              <title>{`${s.id}: ${s.start_min.toFixed(0)} to ${s.end_min.toFixed(0)} min`}</title>
            </rect>
          ))}
          <text x={PAD.l - 8} y={PAD.t + 9} textAnchor="end" className="tick">{mMax.toFixed(0)}</text>
          <text x={PAD.l - 8} y={H - PAD.b} textAnchor="end" className="tick">0</text>
          <text x={W - PAD.r + 8} y={yS(90) + 9} className="tick">90°</text>
          <text x={W - PAD.r + 8} y={yS(0)} className="tick">0°</text>
          <text x={x(tMax)} y={H - 4} textAnchor="end" className="tick">{tMax.toFixed(0)} min</text>
          <text x={PAD.l} y={H - 4} className="tick">0 min</text>
        </svg>
      </div>
      <p className="visually-hidden">{summary}.</p>
      <p className="note">
        Least margin {least.toFixed(0)} min. Start time{" "}
        <span data-label="PLACEHOLDER">
          {plan.scenario.start_utc ?? "not set"} <LabelMark label="PLACEHOLDER" source={plan.scenario.start_note} />
        </span>
        .
      </p>
    </section>
  );
}
