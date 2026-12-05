// Written with AI assistance (Claude Code). See AI_USE.md.
// The three route options compared (PROMPT.md section 6): a table with metrics as rows and presets
// as columns, whose headers choose the route on the map. The table carries the plans' shared label
// once; the price of safety is one sentence below it.
import { CircleAlert, CircleCheck } from "lucide-react";
import LabelMark, { LabelNote } from "./LabelMark";
import { type Plan, PRESET_TITLES, type Totals } from "./types";

interface Props {
  plans: Record<string, Plan>;
  selected: string;
  onSelect: (preset: string) => void;
}

const ORDER = ["safest", "balanced", "most_science"];
const SOURCE =
  "Modeled by ariadne plan: walker model (Minetti et al. 2002 with PLACEHOLDER suit settings), " +
  "PLACEHOLDER presets and scenario (config/presets.json).";

export const ROWS: { name: string; unit: string; value: (t: Totals) => string }[] = [
  { name: "Science value", unit: "sum of station scores", value: (t) => t.science_value.toFixed(2) },
  { name: "Stations (transects)", unit: "", value: (t) => `${t.stations} (${t.transects})` },
  { name: "Duration", unit: "min", value: (t) => t.minutes.toFixed(0) },
  { name: "Distance", unit: "m", value: (t) => Math.round(t.distance_m).toLocaleString("en-US") },
  { name: "Consumables used", unit: "min at nominal rate", value: (t) => t.consumables_min.toFixed(0) },
  { name: "Least margin above reserve", unit: "min", value: (t) => t.min_thread_margin_min.toFixed(1) },
  { name: "Worst walk to the rover", unit: "min", value: (t) => t.worst_minutes_to_shelter.toFixed(1) },
  { name: "Relative dose", unit: "open-sky minutes", value: (t) => t.relative_dose_min.toFixed(0) },
];
const ROVER_SOURCE =
  "The rover is a mobile comms relay and the shelter: it parks at a relay site for each transect " +
  "and moves during the last station of a transect or the first leg; the walk ends where the " +
  "rover is (PLACEHOLDER rover settings).";

export interface PriceOfSafety {
  valueGivenUp: number;
  shareGivenUp: number;
  transectsGivenUp: number;
  marginGained: number;
  sameTransects: boolean;
}

/** What Safest gives up in science value, and gains in least thread margin, against Most science. */
export function priceOfSafety(plans: Record<string, Plan>): PriceOfSafety | null {
  const a = plans.safest;
  const b = plans.most_science;
  if (!a || !b) return null;
  const ids = (p: Plan) => new Set(p.stations.map((s) => s.transect_source_id ?? s.transect));
  const ta = ids(a);
  const tb = ids(b);
  const same = ta.size === tb.size && [...ta].every((x) => tb.has(x));
  const given = b.totals.science_value - a.totals.science_value;
  return {
    valueGivenUp: given,
    shareGivenUp: b.totals.science_value > 0 ? given / b.totals.science_value : 0,
    transectsGivenUp: b.totals.transects - a.totals.transects,
    marginGained: a.totals.min_thread_margin_min - b.totals.min_thread_margin_min,
    sameTransects: same,
  };
}

export default function RouteOptions({ plans, selected, onSelect }: Props) {
  const presets = ORDER.filter((p) => plans[p]);
  const price = priceOfSafety(plans);
  const label = plans[presets[0]]?.totals.label ?? "MODELED";
  const cell = (p: string) => (p === selected ? "selected" : undefined);
  const own = (p: string) => plans[p].totals.label !== label && (
    <LabelMark label={plans[p].totals.label} source={SOURCE} />
  );
  return (
    <section className="route-options" aria-label="Route options" data-label={label}>
      <table className="route-table">
        <caption className="visually-hidden">The three route options; choose one in the column headers to show it on the map</caption>
        <thead>
          <tr>
            <th scope="col" className="corner">
              <LabelNote label={label} source={SOURCE} />
            </th>
            {presets.map((p) => (
              <th key={p} scope="col" className={cell(p)} data-preset={p}>
                <button type="button" aria-pressed={p === selected} aria-label={`Show ${PRESET_TITLES[p]} on the map`}
                  onClick={() => onSelect(p)} className="preset-button">
                  {PRESET_TITLES[p]}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.name} data-row={row.name}>
              <th scope="row">
                {row.name}
                {row.unit && <span className="unit"><span className="visually-hidden">, </span>{row.unit}</span>}
              </th>
              {presets.map((p) => (
                <td key={p} className={cell(p)} data-preset={p}>
                  {row.value(plans[p].totals)}
                  {own(p)}
                </td>
              ))}
            </tr>
          ))}
          <tr data-row="Rover moves">
            <th scope="row">Rover moves<span className="unit"><span className="visually-hidden">, </span>where the walk ends</span></th>
            {presets.map((p) => (
              <td key={p} className={cell(p)} data-preset={p} title={ROVER_SOURCE}>
                {plans[p].rover ? `${plans[p].rover!.moves.length} (${plans[p].rover!.ends_at})` : "0"}
              </td>
            ))}
          </tr>
          <tr data-row="Checks">
            <th scope="row">Checks<span className="unit"><span className="visually-hidden">, </span>thread, buddy, shelter, comms, rover</span></th>
            {presets.map((p) => {
              const failed = Object.entries(plans[p].checks).filter(([, v]) => v !== "pass").map(([k]) => k);
              return (
                <td key={p} className={cell(p)} data-preset={p}>
                  {failed.length === 0 ? (
                    <span className="route-check ok"><CircleCheck size={14} aria-hidden="true" /> All pass</span>
                  ) : (
                    <span className="route-check fail"><CircleAlert size={14} aria-hidden="true" /> {failed.join(", ")}</span>
                  )}
                </td>
              );
            })}
          </tr>
        </tbody>
      </table>
      {price && (
        <p className="price-of-safety" data-testid="price-of-safety">
          <strong>Price of safety:</strong> Safest gives up <span className="num">{price.valueGivenUp.toFixed(2)}</span> of
          science value (<span className="num">{(100 * price.shareGivenUp).toFixed(0)}%</span> of Most science
          {price.transectsGivenUp > 0
            ? `, ${price.transectsGivenUp} transect${price.transectsGivenUp === 1 ? "" : "s"}`
            : ""}
          ) and gains <span className="num">{price.marginGained.toFixed(1)}</span> min of least margin above its reserve.{" "}
          {price.sameTransects
            ? "The two visit the same transects; they differ in paths and margins only."
            : "The two visit different transects."}
        </p>
      )}
      <p className="note" data-label="PLACEHOLDER">
        Reserve and walking limits to the rover differ by preset (Safest: 45 min reserve, the rover
        within 10 min on foot; the others 30 and 20). The rover is the shelter: terrain blocks a few
        percent of the dose at most. The walker model is EXTRAPOLATED to Mars gravity. All settings
        are PLACEHOLDER <LabelMark label="PLACEHOLDER" source="config/presets.json" />.
      </p>
    </section>
  );
}
