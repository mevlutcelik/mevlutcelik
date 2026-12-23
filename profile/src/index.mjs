#!/usr/bin/env node
// CLI: fetch (site API + GitHub) -> derive -> render SVG tiles (light/dark, per language) -> README.md + README.tr.md.
// Flags: --offline (render from the saved snapshots), --only=<tile key prefix>
import { readFile, writeFile, mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadFonts } from "./render/fonts.mjs";
import { svgCard } from "./render/svg.mjs";
import { THEMES } from "./render/theme.mjs";
import { allTiles } from "./cards/index.mjs";
import { derive } from "./stats/derive.mjs";
import { validateProfile } from "./stats/validate.mjs";
import { renderReadme } from "./readme.mjs";
import { loadStackIcons } from "./icons.mjs";
import { buildProfile, fetchSite, translateMissing } from "./content.mjs";
import { LANGS, setLang } from "./i18n.mjs";
import { getToken } from "./github/client.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, "data");
const OUT = path.join(ROOT, "dist", "cards");
const README = { en: "README.md", tr: "README.tr.md" };
const SIZE_BUDGET = 150 * 1024; // per SVG

const OFFLINE = process.argv.includes("--offline");
const ONLY = process.argv.find((a) => a.startsWith("--only="))?.slice(7) || null;

const readJson = async (name) => { try { return JSON.parse(await readFile(path.join(DATA, name), "utf8")); } catch (err) { if (err.code === "ENOENT") return null; throw err; } };
const saveJson = (name, value) => writeFile(path.join(DATA, name), JSON.stringify(value, null, 2) + "\n");

// Fresh data, or the last good snapshot when the source is down.
async function load(name, fetcher) {
  const prev = await readJson(name);
  if (!OFFLINE) {
    try {
      const fresh = await fetcher(prev);
      await saveJson(name, fresh);
      return fresh;
    } catch (err) {
      console.error(`::warning::${name}: ${err.message}. Using the last good snapshot.`);
    }
  }
  if (!prev) throw new Error(`no data/${name} snapshot to fall back to`);
  return prev;
}

const base = await readJson("profile.json");
const site = await load("site.json", () => fetchSite(base.api));
const translations = await readJson("translations.json");
if (!OFFLINE) {
  const added = await translateMissing(site, translations);
  if (added.length) {
    await saveJson("translations.json", translations);
    console.log(`::notice::${added.length} new text(s) machine-translated in profile/data/translations.json`);
  }
}
const profiles = Object.fromEntries(LANGS.map((l) => [l, validateProfile(buildProfile(base, site, translations, l))]));

const snapshot = await load("stats.json", async (prev) => {
  const { collect } = getToken() ? await import("./github/collect.mjs") : { collect: (await import("./github/public.mjs")).collectPublic };
  const fresh = await collect(profiles.en);
  if (fresh.posts === null) fresh.posts = prev?.posts ?? []; // blog failed: keep cached posts
  for (const k of ["yearly", "oss", "wakatime"]) if (fresh[k] == null) fresh[k] = prev?.[k] ?? null; // non-fatal parts
  return fresh;
});

const stats = derive(snapshot);
const icons = await loadStackIcons(base, { offline: OFFLINE });
await loadFonts();

for (const lang of LANGS) {
  setLang(lang);
  const ctx = { profile: profiles[lang], stats, icons };
  const out = path.join(OUT, lang);
  await mkdir(out, { recursive: true });

  const tiles = allTiles(ctx);
  const written = new Set();
  for (const tile of tiles) {
    if (ONLY && !tile.key.startsWith(ONLY)) continue;
    const svgs = {};
    for (const t of Object.values(THEMES)) {
      const d = tile.draw(t);
      svgs[t.name] = await svgCard(d.w ?? tile.w, d.h, d.body, d.title, { bg: d.bg, stroke: d.stroke, decor: d.decor, r: d.r });
    }
    // A theme-independent (loud) tile is written once and used without <picture>.
    tile.themed = svgs.light !== svgs.dark;
    const files = tile.themed ? { [`${tile.key}-light.svg`]: svgs.light, [`${tile.key}-dark.svg`]: svgs.dark } : { [`${tile.key}.svg`]: svgs.light };
    for (const [file, svg] of Object.entries(files)) {
      const bytes = Buffer.byteLength(svg);
      if (bytes > SIZE_BUDGET) throw new Error(`${file} is ${bytes} bytes, over the ${SIZE_BUDGET} byte budget`);
      await writeFile(path.join(out, file), svg);
      written.add(file);
    }
  }

  if (!ONLY) {
    // drop tiles that no longer exist (e.g. a repo that fell off "recently shipped")
    for (const f of await readdir(out)) if (!written.has(f)) await rm(path.join(out, f));
    await writeFile(path.join(ROOT, "..", README[lang]), renderReadme(ctx, tiles));
  }
  console.log(`${lang}: ${written.size} SVG files, ${README[lang]}`);
}
