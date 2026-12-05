// Written with AI assistance (Claude Code). See AI_USE.md.
// The 3D view's sky: a dull, dusty gradient that still reads as Mars without glaring beside the
// dark interface (OKLCH lightness 0.56 at the zenith to 0.63 at the horizon, chroma 0.035, hue
// about 62 degrees). The fog takes the horizon colour. The HUD contrast checks read these values.
export const SKY = {
  zenith: "#847060",
  horizon: "#998574",
} as const;

/** A tall, thin canvas with the sky gradient, for a screen-space scene background. */
export function skyCanvas(doc: Document = document): HTMLCanvasElement {
  const c = doc.createElement("canvas");
  c.width = 2;
  c.height = 256;
  const g = c.getContext("2d");
  if (g) {
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, SKY.zenith);
    grad.addColorStop(1, SKY.horizon);
    g.fillStyle = grad;
    g.fillRect(0, 0, 2, 256);
  }
  return c;
}
