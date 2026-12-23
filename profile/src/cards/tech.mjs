// Shipped projects and the technologies behind them, counted from the site API.
// Sits beside "history" when no WakaTime account is configured.
import { text, label, anim, sq, rollNumber, delayed, shapes, deco } from "../render/svg.mjs";
import { truncate } from "../render/fonts.mjs";
import { LOUD, PAL, R } from "../render/theme.mjs";
import { s, fmt } from "../i18n.mjs";
import { W } from "./kit.mjs";
import { ROW_H } from "./wakatime.mjs";

const C = LOUD.wakatime;
const GROUPS = {
  techFront: ["React", "React Native", "Next.js", "Vue.js", "TypeScript", "JavaScript", "Tailwind CSS", "Bootstrap", "shadcn/ui", "jQuery", "Vite"],
  techBack: ["Laravel", "PHP", "Node.js", "Express", "RESTful API", "Composer", "Laravel Reverb", "Laravel Sanctum", ".NET", "Python"],
  techData: ["MySQL", "PostgreSQL", "MongoDB", "Redis", "Ollama", "CUDA", "PyTorch", "TensorFlow"],
};

export function tiles({ stats, profile }) {
  if (stats.wakatime || !profile.projects.length) return [];
  const counts = new Map();
  for (const p of profile.projects) for (const k of new Set(p.stack)) counts.set(k, (counts.get(k) || 0) + 1);
  const n = profile.projects.length;
  return [{ key: "tech", slot: "half", group: "time", href: profile.projectsUrl, alt: s("techAlt", { n, m: counts.size }), draw: () => draw(n, counts, profile) }];
}

function draw(n, counts, profile) {
  const w = W.half, h = ROW_H, P = R.pad + 8;
  let b = anim(label(P, P + 14, s("techLabel", { site: profile.website.replace(/^https?:\/\//, "") }), { fill: C.sub }), "rise");
  b += anim(rollNumber(P - 5, P + 30 + 96, fmt(n), { size: 120, fill: C.fg, delay: 0.25 }), "rise");
  b += anim(text(P, P + 30 + 96 + 32, s("techTitle"), { f: "display", size: 26, fill: C.fg }), "rise");
  b += anim(text(P, P + 30 + 96 + 56, s("techSub", { n: counts.size }), { f: "mono", size: 12, fill: C.sub }), "rise");

  const top = P + 30 + 96 + 86, iw = w - R.pad * 2, ih = h - R.pad - top;
  let c = sq(0, 0, iw, ih, { fill: PAL.ink, opacity: 0.1 });
  const pad = 16, gap = 14, colW = (iw - pad * 2 - gap * 2) / 3;
  Object.entries(GROUPS).forEach(([key, names], gi) => {
    const x0 = pad + gi * (colW + gap);
    let yy = 38;
    c += label(x0, 28, s(key), { fill: C.sub, size: 9.5 });
    names.filter((k) => counts.has(k)).sort((a, z) => counts.get(z) - counts.get(a)).slice(0, 3).forEach((k, i) => {
      const v = counts.get(k);
      c += text(x0, yy + 16, truncate(k, "semibold", 12, colW - 22), { f: "semibold", size: 12, fill: C.fg });
      c += text(x0 + colW, yy + 16, v, { f: "mono", size: 10, fill: C.sub, anchor: "end" });
      c += sq(x0, yy + 23, colW, 6, { r: "pill", fill: PAL.ink, opacity: 0.12 });
      c += delayed(sq(x0, yy + 23, Math.max(6, (colW * v) / n), 6, { r: "pill", fill: PAL.ink }), "sweep", 0.6 + gi * 0.15 + i * 0.06);
      yy += 42;
    });
  });
  b += anim(c, "rise", R.pad, top);

  const decor =
    deco(shapes.blob(w - 50, 80, 110, PAL.pink, 0.75), "fade", 0) +
    deco(shapes.wedge(w, 0, 120, PAL.paper, 90, 180), "drift", 0.2) +
    deco(shapes.rings(w - 60, 150, 26, PAL.ink, 3, 12, 1.5, 0.25), "spin", 0.4, true) +
    shapes.grain(w, h, 0.07);
  return { w, h, body: b, decor, bg: C.bg, title: s("techAlt", { n, m: counts.size }) };
}
