// Written with AI assistance (Claude Code). See AI_USE.md.
// The app shell: a slim mission bar (wordmark, site, scenario clock, Earth light-time, theme,
// storm replay, judge tour, and the project links in one overflow menu), an icon rail for the
// surfaces, the main canvas and a one-line footer. A short intro overlays the live map on the
// first visit; the judge tour walks the surfaces in eight steps.
import {
  ClipboardCheck,
  Ellipsis,
  ExternalLink,
  Info,
  Map as MapIcon,
  Monitor,
  Moon,
  PlayCircle,
  Printer,
  ScanEye,
  Sun,
  Tablet,
  Zap,
} from "lucide-react";
import { type KeyboardEvent, lazy, Suspense, useEffect, useRef, useState } from "react";
import Mark from "./brand/Mark";
import { endTime } from "./core/eva/sim";
import { getEva, runClock, useEva } from "./core/eva/store";
import { LIGHT_TIME_SOURCE, lightTimeAt, solClock } from "./core/lighttime";
import { loadSite, useSite } from "./core/site";
import { startReplay } from "./eva/replay";
import { AI_USE_URL, CREDITS_URL, REPO_URL } from "./links";
import LabelMark from "./planner/LabelMark";
import Planner from "./planner/Planner";
import type { Plan } from "./planner/types";
import { type ThemePref, useTheme } from "./theme";
import ValidationView from "./validation/ValidationView";

const VisorHud = lazy(() => import("./hud/VisorHud"));
const CuffTablet = lazy(() => import("./tablet/CuffTablet"));
const CuffCard = lazy(() => import("./card/CuffCard"));
const About = lazy(() => import("./about/About"));

const TABS = [
  { id: "planner", title: "Habitat Planner", Icon: MapIcon },
  { id: "hud", title: "Visor HUD", Icon: ScanEye },
  { id: "tablet", title: "Cuff Tablet", Icon: Tablet },
  { id: "card", title: "Cuff card", Icon: Printer },
  { id: "validation", title: "Validation", Icon: ClipboardCheck },
  { id: "about", title: "About", Icon: Info },
] as const;
export type TabId = (typeof TABS)[number]["id"];

const INTRO_KEY = "ariadne-intro-dismissed";

function readDismissed(): boolean {
  try {
    return window.localStorage.getItem(INTRO_KEY) === "1";
  } catch {
    return false;
  }
}

function writeDismissed() {
  try {
    window.localStorage.setItem(INTRO_KEY, "1");
  } catch {
    // private windows and blocked storage: the intro simply shows again next time
  }
}

function panel(id: TabId) {
  switch (id) {
    case "planner":
      return <Planner />;
    case "hud":
      return <VisorHud />;
    case "tablet":
      return <CuffTablet />;
    case "card":
      return <CuffCard />;
    case "about":
      return <About />;
    default:
      return <ValidationView />;
  }
}

/** The one clock for the simulated EVA, whichever surface is showing. */
function EvaClock() {
  useEffect(() => {
    let plans: Record<string, Plan> | null = null;
    loadSite("boxwork").then((s) => (plans = s.plans)).catch(() => {});
    return runClock(() => {
      const p = plans?.[getEva().preset];
      return p ? endTime(p) : 0;
    });
  }, []);
  return null;
}

const THEMES: { id: ThemePref; name: string; Icon: typeof Sun }[] = [
  { id: "system", name: "System theme", Icon: Monitor },
  { id: "light", name: "Light theme", Icon: Sun },
  { id: "dark", name: "Dark theme", Icon: Moon },
];

function ThemeSwitch() {
  const [pref, setPref] = useTheme();
  return (
    <div className="segmented theme-switch" role="group" aria-label="Colour theme">
      {THEMES.map(({ id, name, Icon }) => (
        <button key={id} type="button" className="icon" aria-pressed={pref === id} aria-label={name} title={name}
          onClick={() => setPref(id)}>
          <Icon size={16} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

/** Source code, the SI disclosure and the credits, in one menu that opens on demand. */
function ProjectLinks() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <nav className="project-links" aria-label="Project links" ref={box}>
      <button type="button" className="icon quiet" aria-expanded={open} aria-controls="project-links-menu"
        aria-label="Project links" title="Project links" onClick={() => setOpen((o) => !o)}>
        <Ellipsis size={18} aria-hidden="true" />
      </button>
      <ul className="links-menu" id="project-links-menu" hidden={!open}>
        <li>
          <a href={REPO_URL}>Source code <ExternalLink size={14} aria-hidden="true" /></a>
        </li>
        <li>
          <a href={AI_USE_URL}>How we use SI <ExternalLink size={14} aria-hidden="true" /></a>
        </li>
        <li>
          <a href={CREDITS_URL}>Credits <ExternalLink size={14} aria-hidden="true" /></a>
        </li>
      </ul>
    </nav>
  );
}

function MissionBar({ onTab, onTour }: { onTab: (id: TabId) => void; onTour: () => void }) {
  const { site } = useSite();
  const eva = useEva();
  const plan = site?.plans[eva.preset];
  const clock = plan ? solClock(plan.scenario.start_note, eva.t) : null;
  const start = plan?.scenario.start_utc ? Date.parse(plan.scenario.start_utc) : NaN;
  const lt = eva.replay && site?.replay
    ? site.replay.light_time_min.value
    : Number.isFinite(start) ? lightTimeAt(new Date(start + eva.t * 60e3)) : null;
  const clockSource = `${(plan?.scenario.start_note ?? "").replace(/^PLACEHOLDER:\s*/, "")}; advanced at the mean solar rate`;
  const ltSource = eva.replay ? "JPL Horizons at the May 20, 2024 onset" : LIGHT_TIME_SOURCE;
  return (
    <header className="mission-bar">
      <div className="wordmark">
        <Mark size={22} variant="glyph" className="wordmark-mark" />
        <h1 className="wordmark-name">ARIADNE</h1>
      </div>
      <div className="bar-meta">
        <span className="site-name">{site?.manifest.title ?? "Mount Sharp boxwork, Gale crater"}</span>
        {clock && (
          <span className="bar-fact" data-label="PLACEHOLDER" title={`PLACEHOLDER: ${clockSource}`}>
            Sol <span className="num">{clock.sol}</span> · <span className="num">{clock.hhmm}</span> LTST
          </span>
        )}
        {lt !== null && (
          <span className="bar-fact" data-label="DERIVED" title={`DERIVED: ${ltSource}`}>
            Earth <span className="num">{lt.toFixed(1)}</span> light-min
          </span>
        )}
      </div>
      <div className="bar-actions">
        <ThemeSwitch />
        {site?.replay && (
          <button
            type="button"
            className="quiet"
            onClick={() => {
              onTab("hud");
              startReplay(site.replay!, getEva().preset);
            }}
          >
            <Zap size={16} aria-hidden="true" /> <span className="btn-text">Storm replay</span>
          </button>
        )}
        <button type="button" className="quiet" onClick={onTour}>
          <PlayCircle size={16} aria-hidden="true" /> <span className="btn-text">Judge tour</span>
        </button>
        <ProjectLinks />
      </div>
    </header>
  );
}

function Intro({ onTour, onClose }: { onTour: () => void; onClose: () => void }) {
  const { site } = useSite();
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => first.current?.focus(), []);
  const r = site?.replay;
  const bal = site?.plans.balanced;
  return (
    <div className="intro" role="dialog" aria-modal="true" aria-labelledby="intro-title"
      onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <div className="intro-card">
        <Mark size={56} className="intro-mark" />
        <p className="kicker" data-nolabel="title">NASA Space Apps 2026 · Interplanetary Survival Guide: Martian Map</p>
        <h2 id="intro-title">A thread home on Mars</h2>
        <p>
          ARIADNE plans, rehearses and guards a two-astronaut Marswalk through the boxwork ridges of
          Mount Sharp in Gale crater, keeping a safe way back to the rover at every step. It is built
          from openly published NASA and USGS data, and every number it shows is labeled as measured,
          derived, modeled or placeholder.
        </p>
        {r && bal && (
          <ul className="intro-facts">
            <li data-label="MODELED">
              <span className="num">{bal.totals.transects} transects</span>
              in {Math.round(bal.totals.minutes)} min, Balanced route <LabelMark label="MODELED" source="ariadne plan" />
            </li>
            <li data-label={r.rad_dose_uGy.label}>
              <span className="num">{r.rad_dose_uGy.value.toLocaleString("en-US")} µGy</span>
              RAD, May 20, 2024 storm <LabelMark label={r.rad_dose_uGy.label} source={`${r.rad_dose_uGy.meaning}. ${r.rad_dose_uGy.source}`} />
            </li>
            <li data-label={r.light_time_min.label}>
              <span className="num">{r.light_time_min.value.toFixed(1)} min</span>
              to Earth at light speed <LabelMark label={r.light_time_min.label} source={r.light_time_min.source} />
            </li>
          </ul>
        )}
        <div className="intro-actions">
          <button ref={first} type="button" className="primary" onClick={onTour} data-nolabel="ui">
            <PlayCircle size={16} aria-hidden="true" /> Start the 3-minute judge tour
          </button>
          <button type="button" onClick={onClose}>
            Explore
          </button>
        </div>
      </div>
    </div>
  );
}

interface TourStep {
  tab: TabId;
  title: string;
  text: string;
  view?: "map" | "3d";
  replay?: boolean;
}

const TOUR: TourStep[] = [
  { tab: "planner", view: "map", title: "The story", text: "In 1971 Apollo 14's moonwalkers turned back short of Cone Crater's rim. ARIADNE plans a Mars walk that always keeps a way home: the thread." },
  { tab: "planner", view: "map", title: "Layers from NASA data", text: "Each layer on the left shows its source, resolution, date and label. Turn on walkability or shielding to see what the planner sees." },
  { tab: "planner", view: "map", title: "Three plans", text: "Safest, Balanced and Most science, side by side on the right, with the price of safety. Every point keeps enough air to walk back to the rover." },
  { tab: "planner", view: "3d", title: "Rehearse in 3D", text: "Walk the route at eye height past Curiosity's own photos, placed where they were taken." },
  { tab: "hud", title: "The visor", text: "Never more than four things at once, in white and cyan, each with its own shape, checked against colour blindness." },
  { tab: "hud", replay: true, title: "May 20, 2024: storm replay", text: "A real solar storm starts mid-walk. The alert comes on cue and both walkers head for the rover; Curiosity's measured dose sits beside the modeled ones." },
  { tab: "validation", title: "Validation", text: "Every check, including the one that failed: slope from orbit is too cautious in the boxwork, so the planner stays conservative and says so." },
  { tab: "about", title: "Site 2 and the data", text: "The same pipeline built the Murray Buttes site, where the radiation shielding is calibrated. Every source is listed with its credit." },
];

function Tour({ step, onStep, onClose }: { step: number; onStep: (n: number) => void; onClose: () => void }) {
  const s = TOUR[step];
  return (
    <section className="tour" aria-label="Judge tour" aria-live="polite" data-nolabel="story and step count">
      <p className="step">Judge tour · step {step + 1} of {TOUR.length}</p>
      <h2>{s.title}</h2>
      <p>{s.text}</p>
      <div className="tour-actions">
        <button type="button" onClick={onClose}>End tour</button>
        <button type="button" disabled={step === 0} onClick={() => onStep(step - 1)}>Back</button>
        {step < TOUR.length - 1 ? (
          <button type="button" className="primary" onClick={() => onStep(step + 1)}>Next</button>
        ) : (
          <button type="button" className="primary" onClick={onClose}>Finish</button>
        )}
      </div>
    </section>
  );
}

export default function App() {
  const [active, setActive] = useState<TabId>("planner");
  const [seen, setSeen] = useState<Set<TabId>>(new Set(["planner"]));
  const [intro, setIntro] = useState(() => !readDismissed());
  const [tour, setTour] = useState<number | null>(null);
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const open = (id: TabId) => {
    setActive(id);
    setSeen((s) => new Set(s).add(id));
  };
  const goStep = (n: number) => {
    const s = TOUR[n];
    setTour(n);
    open(s.tab);
    if (s.view) window.dispatchEvent(new CustomEvent("ariadne:planner-view", { detail: s.view }));
    if (s.replay) loadSite("boxwork").then((site) => site.replay && startReplay(site.replay, getEva().preset)).catch(() => {});
  };
  const closeIntro = () => {
    writeDismissed();
    setIntro(false);
  };
  const startTour = () => {
    closeIntro();
    goStep(0);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = TABS.findIndex((t) => t.id === active);
    const next =
      e.key === "ArrowDown" || e.key === "ArrowRight" ? (i + 1) % TABS.length
      : e.key === "ArrowUp" || e.key === "ArrowLeft" ? (i - 1 + TABS.length) % TABS.length
      : e.key === "Home" ? 0
      : e.key === "End" ? TABS.length - 1
      : -1;
    if (next < 0) return;
    e.preventDefault();
    open(TABS[next].id);
    refs.current[TABS[next].id]?.focus();
  };
  return (
    <div className="shell">
      <MissionBar onTab={open} onTour={startTour} />
      <div className="rail" role="tablist" aria-label="ARIADNE views" aria-orientation="vertical" onKeyDown={onKey}>
        {TABS.map(({ id, title, Icon }) => (
          <button
            key={id}
            ref={(el) => {
              refs.current[id] = el;
            }}
            type="button"
            role="tab"
            className="rail-tab"
            id={`tab-${id}`}
            aria-selected={active === id}
            aria-controls={`panel-${id}`}
            tabIndex={active === id ? 0 : -1}
            onClick={() => open(id)}
          >
            <Icon size={20} aria-hidden="true" />
            <span className="rail-tip">{title}</span>
          </button>
        ))}
      </div>
      <main className="canvas">
        <EvaClock />
        {TABS.map(({ id }) => (
          <div key={id} role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`} hidden={active !== id}>
            {seen.has(id) && <Suspense fallback={<p role="status">Loading…</p>}>{panel(id)}</Suspense>}
          </div>
        ))}
        {intro && <Intro onTour={startTour} onClose={closeIntro} />}
        {tour !== null && <Tour step={tour} onStep={goStep} onClose={() => setTour(null)} />}
      </main>
      <footer className="footer">
        <p>
          Data: NASA/JPL-Caltech, USGS, ESA · SI-assisted (Claude, Claude Code) · <a href={CREDITS_URL}>Credits</a>
        </p>
      </footer>
    </div>
  );
}
