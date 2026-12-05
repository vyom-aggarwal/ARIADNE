// Written with AI assistance (Claude Code). See AI_USE.md.
// The planner's first view: fit the selected route into the part of the map the floating panels
// leave open, so the route is not drawn under them. Pure, for the OrthographicView with flipY
// false (world y points up the screen) and 2^zoom pixels per metre.
export type XY = [number, number];
export interface Box { left: number; top: number; right: number; bottom: number }

export interface Fit { target: [number, number, number]; zoom: number }

/** Bounding box of points in world metres: [minX, minY, maxX, maxY]. */
export function bbox(points: XY[]): [number, number, number, number] {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of points) {
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }
  return [x0, y0, x1, y1];
}

/**
 * The view that shows `box` (world metres) inside `free` (pixels, relative to a map of
 * `width` x `height`), filling at most `fill` of it, with the zoom clamped to [minZoom, maxZoom].
 */
export function fitView(box: [number, number, number, number], width: number, height: number, free: Box,
  { fill = 0.85, minZoom = -4, maxZoom = 1 } = {}): Fit {
  const fw = Math.max(1, free.right - free.left);
  const fh = Math.max(1, free.bottom - free.top);
  const bw = Math.max(1, box[2] - box[0]);
  const bh = Math.max(1, box[3] - box[1]);
  const zoom = Math.min(maxZoom, Math.max(minZoom, Math.log2(fill * Math.min(fw / bw, fh / bh))));
  const s = 2 ** zoom;
  const [cx, cy] = [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2];
  const [fx, fy] = [(free.left + free.right) / 2, (free.top + free.bottom) / 2];
  // the world point at screen p is target + ((p.x - w/2) / s, -(p.y - h/2) / s)
  return { target: [cx - (fx - width / 2) / s, cy + (fy - height / 2) / s, 0], zoom };
}

/**
 * The open part of the map (pixels, relative to it): beside the tall panels at its sides, above
 * the panels along its bottom and below the small controls along its top, with a margin. Panels
 * are placed by where they sit, so bottom sheets on narrow screens count as bottom panels.
 */
export function openArea(map: DOMRect, rects: DOMRect[], margin = 16): Box {
  const box: Box = { left: 0, top: 0, right: map.width, bottom: map.height };
  for (const r of rects) {
    if (r.width <= 0 || r.height <= 0) continue;
    const [x, y] = [r.left - map.left, r.top - map.top];
    if (r.height > 0.5 * map.height) {
      if (x + r.width / 2 < map.width / 2) box.left = Math.max(box.left, x + r.width);
      else box.right = Math.min(box.right, x);
    } else if (y + r.height / 2 > map.height / 2) box.bottom = Math.min(box.bottom, y);
    else box.top = Math.max(box.top, y + r.height);
  }
  const out = { left: box.left + margin, top: box.top + margin, right: box.right - margin, bottom: box.bottom - margin };
  // too little room left: use the whole map
  return out.right - out.left < 200 || out.bottom - out.top < 160
    ? { left: margin, top: margin, right: map.width - margin, bottom: map.height - margin }
    : out;
}
