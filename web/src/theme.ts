// Written with AI assistance (Claude Code). See AI_USE.md.
// The colour theme: follow the system setting, or pin light or dark. The choice is kept in
// localStorage (inside try/catch: private windows and blocked storage simply follow the system)
// and applied as html[data-theme], which tokens.css reads.
import { useEffect, useState } from "react";

export type ThemePref = "system" | "light" | "dark";
export const THEME_KEY = "ariadne-theme";

export function readTheme(): ThemePref {
  try {
    const v = window.localStorage.getItem(THEME_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

export function applyTheme(pref: ThemePref) {
  const el = document.documentElement;
  if (pref === "system") delete el.dataset.theme;
  else el.dataset.theme = pref;
}

export function saveTheme(pref: ThemePref) {
  try {
    if (pref === "system") window.localStorage.removeItem(THEME_KEY);
    else window.localStorage.setItem(THEME_KEY, pref);
  } catch {
    // storage blocked: the choice lasts for this page only
  }
}

/** The theme preference, applied and remembered whenever it changes. */
export function useTheme(): [ThemePref, (p: ThemePref) => void] {
  const [pref, setPref] = useState<ThemePref>(readTheme);
  useEffect(() => {
    applyTheme(pref);
  }, [pref]);
  return [
    pref,
    (p: ThemePref) => {
      saveTheme(p);
      setPref(p);
    },
  ];
}
