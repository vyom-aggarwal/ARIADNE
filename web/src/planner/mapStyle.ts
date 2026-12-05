// Written with AI assistance (Claude Code). See AI_USE.md.
// How the planner draws the route and its markers over the layers: a 3 px accent core on a
// 1.5 px dark casing (no glow), dark station discs with light numbers and rings, and light hollow
// diamonds for relay sites. Kept apart from MapView so the palette test can read it.
export type RGBA = [number, number, number, number];

export const MAP_STYLE = {
  routeCore: [127, 200, 214, 255] as RGBA,
  routeCasing: [10, 12, 16, 235] as RGBA,
  coreWidth: 3,
  casingWidth: 1.5,
  dark: [16, 19, 26, 255] as RGBA,
  light: [232, 236, 242, 255] as RGBA,
  plate: [10, 12, 16, 200] as RGBA, // behind map labels, as the visor's plates
};
