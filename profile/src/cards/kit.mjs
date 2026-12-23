// Shared bits for cards: slot sizes, the link arrow, date formatting.
import { GUTTER } from "../render/theme.mjs";
import { sq } from "../render/svg.mjs";
import { month, s } from "../i18n.mjs";

// README slots on a 900-unit row. Card content width = slot − 2·GUTTER.
export const SLOT = { full: 900, half: 450, third: 300, quarter: 225 };
export const W = Object.fromEntries(Object.entries(SLOT).map(([k, v]) => [k, v - GUTTER * 2]));

export const fmtDate = (iso) => (iso ? `${Number(iso.slice(8, 10))} ${month(Number(iso.slice(5, 7)) - 1)} ${iso.slice(0, 4)}` : "");
export const fmtYM = (ym) => (ym ? `${month(Number(ym.slice(5, 7)) - 1)} ${ym.slice(0, 4)}` : s("present"));

// "↗" in a small capsule: the visual cue that a tile is a link.
export function arrow(x, y, { fill, color, s: d = 28 }) {
  const c = d / 2, a = d * 0.18;
  return sq(x, y, d, d, { r: "pill", fill }) +
    `<path d="M${x + c - a} ${y + c + a}L${x + c + a} ${y + c - a}M${x + c - a * 0.6} ${y + c - a}H${x + c + a}V${y + c + a * 0.6}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;
}

export const star = (x, y, fill, s = 11) =>
  `<path transform="translate(${x} ${y}) scale(${s / 1024})" d="M512 72l132 268 296 43-214 209 51 295-265-139-265 139 51-295L84 383l296-43z" fill="${fill}"/>`;

// 24x24 icon path placed at (x,y) with size s.
export const icon = (d, x, y, s, fill) => `<path transform="translate(${x} ${y}) scale(${s / 24})" d="${d}" fill="${fill}"/>`;
