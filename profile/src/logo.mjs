// The personal logo (assets/logo.svg for light or lime backgrounds, assets/logo-dark.svg for dark ones).
// Replace those files to change it everywhere; any single-document SVG with a viewBox works.
import { readFileSync } from "node:fs";
import { sanitizeIcon } from "./icons.mjs";

const read = (name) => {
  const raw = readFileSync(new URL(`../assets/${name}.svg`, import.meta.url), "utf8");
  const box = raw.match(/viewBox="([^"]+)"/)?.[1].trim().split(/[\s,]+/).map(Number);
  if (box?.length !== 4 || box.some(Number.isNaN)) throw new Error(`assets/${name}.svg needs a viewBox`);
  return { box, body: sanitizeIcon(raw, name) };
};
const LOGOS = { light: read("logo"), dark: read("logo-dark") };

// Centred at (cx, cy), scaled to `w` wide.
export function logo(cx, cy, w, on = "light") {
  const { box: [x, y, bw, bh], body } = LOGOS[on];
  const k = w / bw;
  return `<g transform="translate(${(cx - w / 2).toFixed(2)} ${(cy - (bh * k) / 2).toFixed(2)}) scale(${k.toFixed(4)}) translate(${-x} ${-y})">${body}</g>`;
}
