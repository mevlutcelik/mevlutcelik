// Language switch: two linked pills. GitHub strips scripts, so each language is its own README file.
import { text, anim, sq } from "../render/svg.mjs";
import { width } from "../render/fonts.mjs";
import { accentText } from "../render/theme.mjs";
import { getLang } from "../i18n.mjs";
import { W } from "./kit.mjs";

const NAMES = { en: "English", tr: "Türkçe" };

export function tiles({ profile }) {
  const repo = `https://github.com/${profile.handle}/${profile.handle}`;
  const href = { en: `https://github.com/${profile.handle}`, tr: `${repo}/blob/main/README.tr.md` };
  return Object.keys(NAMES).map((l) => ({ key: `lang-${l}`, slot: "quarter", group: "lang", href: href[l], alt: NAMES[l], draw: (t) => draw(l, l === getLang(), t) }));
}

function draw(l, active, t) {
  const w = W.quarter, h = 48, code = l.toUpperCase();
  const tw = width(NAMES[l], "semibold", 15), x = (w - tw - 40) / 2;
  const fg = active ? t.surface : t.text;
  let b = anim(sq(x, 13, 30, 22, { r: "pill", fill: active ? t.surface : accentText("connect", t) }) +
    text(x + 15.5, 28, code, { f: "mono", size: 10, fill: active ? t.text : t.surface, anchor: "middle" }), "pop");
  b += anim(text(x + 40, 29, NAMES[l], { f: "semibold", size: 15, fill: fg }), "rise");
  return { w, h, body: b, bg: active ? t.text : t.surface, stroke: t.stroke, r: h / 2, title: NAMES[l] };
}
