import { text, label, anim, shapes, deco } from "../render/svg.mjs";
import { fit } from "../render/fonts.mjs";
import { LOUD, PAL, R } from "../render/theme.mjs";
import { W, arrow } from "./kit.mjs";
import { readFileSync } from "node:fs";
import { icon } from "./kit.mjs";
import { sq } from "../render/svg.mjs";
import { logo } from "../logo.mjs";
import { s } from "../i18n.mjs";

const C = LOUD.footer;
const SOCIAL = JSON.parse(readFileSync(new URL("../../assets/icons/socials.json", import.meta.url), "utf8"));

// Closing CTA card + a row of linked CTA buttons (each its own SVG so each links).
export function tiles({ profile }) {
  const li = profile.socials.find((s) => s.icon === "linkedin")?.url;
  const buttons = [
    ["email", s("emailMe"), `mailto:${profile.email}`, true],
    ["website", s("website"), profile.website],
    ["linkedin", "LinkedIn", li],
    profile.cv && ["cv", s("cv"), profile.cv],
  ].filter((b) => b && b[2]);
  const slot = buttons.length === 4 ? "quarter" : "third";
  return [
    { key: "footer", slot: "full", href: `mailto:${profile.email}`, alt: `${s("build1")} ${s("build2")}`, draw: () => draw(profile) },
    ...buttons.map(([ic, lab, href, primary]) => ({ key: `cta-${ic}`, slot, group: "cta", href, alt: lab, draw: () => button(ic, lab, primary, slot) })),
  ];
}

function draw(profile) {
  const w = W.full, h = 300, P = R.pad + 20;
  let b = anim(label(P, P + 12, s("talk"), { fill: C.accent }), "rise");
  const z = fit(s("build1"), "display", 76, 560);
  b += anim(text(P - 4, P + 30 + z * 0.8, s("build1"), { f: "display", size: z, fill: C.fg }), "rise");
  b += anim(text(P - 4, P + 30 + z * 0.8 + z * 0.95, s("build2"), { f: "display", size: z, fill: C.accent }), "rise");
  b += anim(text(P, h - P + 4, `${profile.email}  ·  ${profile.website.replace(/^https?:\/\//, "")}`, { f: "mono", size: 12.5, fill: C.sub }), "fade");
  b += anim(text(w - P, h - P + 4, s("updated"), { f: "mono", size: 10.5, fill: "#8C8A84", anchor: "end" }), "fade");
  const decor =
    deco(shapes.blob(w - 130, 110, 160, PAL.blue, 0.65), "fade", 0) +
    deco(shapes.circle(w - 130, 126, 98, PAL.lime) + logo(w - 130, 126, 156), "pop", 0.2, true) +
    deco(shapes.capsule(w - 244, 196, 140, 44, 28, PAL.pink), "spin", 0.35) +
    deco(shapes.sparkle(w - 34, 34, 18, PAL.paper), "spin", 0.5, true) +
    deco(shapes.squiggle(w - 300, 60, 120, 7, PAL.orange, 4, 5), "fade", 0.45) +
    shapes.grain(w, h, 0.06);
  return { w, h, body: b, decor, bg: C.bg, title: `${s("build1")} ${s("build2")}` };
}

// Pill button. Primary = lime on ink; others = ink outline. Theme-independent (sits under the ink card).
function button(ic, lab, primary, slot) {
  const w = W[slot], h = 60;
  const fill = primary ? PAL.lime : PAL.ink, fg = primary ? PAL.ink : PAL.paper;
  let b = anim(icon(SOCIAL[ic] || SOCIAL.website, 24, 18, 24, fg), "pop");
  b += anim(text(58, 36.5, lab, { f: "display", size: 17, fill: fg }), "rise");
  b += anim(arrow(w - 16 - 30, 15, { fill: primary ? PAL.ink : PAL.lime, color: primary ? PAL.lime : PAL.ink, s: 30 }), "pop");
  return { w, h, body: b, bg: fill, r: h / 2, title: lab };
}
