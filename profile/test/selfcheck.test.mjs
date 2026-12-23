import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { deriveActivity, languageShares, yearsOnGitHub, capCertifications } from "../src/stats/derive.mjs";
import { validateProfile } from "../src/stats/validate.mjs";
import { loadFonts, width } from "../src/render/fonts.mjs";
import { LANGS, setLang, stringKeys, upper } from "../src/i18n.mjs";
import { buildProfile, clean, translateMissing } from "../src/content.mjs";
import { parseCalendar } from "../src/github/public.mjs";
import { rollNumber, sqPath, resetAnim } from "../src/render/svg.mjs";
import { sanitizeIcon } from "../src/icons.mjs";
import { renderReadme } from "../src/readme.mjs";
import { R } from "../src/render/theme.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SIZE_BUDGET = 150 * 1024;
const data = async (f) => JSON.parse(await readFile(path.join(ROOT, "data", f), "utf8"));
const profile = async (l) => buildProfile(await data("profile.json"), await data("site.json"), await data("translations.json"), l);

test("streaks: current and longest", () => {
  const mk = (counts) => counts.map((c, i) => ({ date: `2026-01-${String(i + 1).padStart(2, "0")}`, contributionCount: c, weekday: i % 7 }));
  const a = deriveActivity(mk([1, 1, 0, 1, 1, 1, 0, 2]));
  assert.equal(a.longestStreak, 3);
  assert.equal(a.currentStreak, 1);
  // today empty: streak counts from yesterday
  const b = deriveActivity(mk([1, 1, 1, 0]));
  assert.equal(b.currentStreak, 3);
  assert.equal(b.activeDays, 3);
  assert.equal(b.biggestDay.count, 1);
});

test("largest-remainder language shares sum to 100", () => {
  const edges = (pairs) => pairs.map(([name, size]) => ({ size, node: { name } }));
  const shares = languageShares([
    { weight: 3, edges: edges([["Go", 700], ["TypeScript", 300]]) },
    { weight: 1, edges: edges([["Kotlin", 500], ["Go", 500]]) },
  ]);
  assert.equal(shares.reduce((a, l) => a + l.pct, 0), 100);
  assert.equal(shares[0].name, "Go");
  assert.ok(shares.every((l) => Number.isInteger(l.pct)));
});

test("empty language input", () => {
  assert.deepEqual(languageShares([]), []);
});

test("yearsOnGitHub", () => {
  assert.equal(yearsOnGitHub("2021-03-04T00:00:00Z", new Date("2026-12-19T00:00:00Z")), 5);
});

test("merged profile validates in every language", async () => {
  for (const l of LANGS) assert.ok(validateProfile(await profile(l)));
});

test("validator rejects bad shapes", () => {
  assert.throws(() => validateProfile({ name: "x" }), /handle/);
});

test("generated SVGs are safe, sized and titled", async () => {
  const dir = path.join(ROOT, "dist", "cards");
  const files = (await readdir(dir, { recursive: true })).filter((f) => f.endsWith(".svg"));
  assert.ok(files.length >= 2, "expected generated SVGs in dist/cards (run `npm run generate` first)");
  for (const f of files) {
    const svg = await readFile(path.join(dir, f), "utf8");
    assert.ok(Buffer.byteLength(svg) <= SIZE_BUDGET, `${f} over size budget`);
    assert.match(svg, /^<svg [^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, `${f} missing svg root`);
    assert.match(svg, /<title>[^<]+<\/title>/, `${f} missing <title>`);
    assert.doesNotMatch(svg.replace(/base64,[^)]+/g, ""), /NaN|undefined|Infinity|\[object/, `${f} has a broken value`);
    assert.doesNotMatch(svg, /<script|<foreignObject|<image/i, `${f} has forbidden element`);
    // no external http(s) refs except the xmlns namespace
    const external = svg.replace(/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, "").match(/https?:\/\//);
    assert.equal(external, null, `${f} references external URL`);
    // balanced tags: parses as XML-ish (every <g> closed, quotes balanced per tag)
    const opens = (svg.match(/<g[\s>]/g) || []).length;
    const closes = (svg.match(/<\/g>/g) || []).length;
    assert.equal(opens, closes, `${f} unbalanced <g> tags`);
    assert.doesNotMatch(svg, /&(?!amp;|lt;|gt;|quot;|#)/, `${f} has unescaped ampersand`);
    // deterministic: no timestamps
    assert.doesNotMatch(svg, /\d{4}-\d{2}-\d{2}T\d{2}:/, `${f} contains a timestamp`);
  }
});

test("digit-roll: one 0-9 strip per digit, final value at rest, separators static", async () => {
  await loadFonts();
  resetAnim();
  const out = rollNumber(0, 100, "10,086", { size: 40, fill: "#000" });
  const strips = out.match(/<g class="roll" style="--from:([\d.]+)px/g);
  assert.equal(strips.length, 5, "five digits, comma is not rolled");
  // every strip holds 0..9 and the final digit sits on the baseline (y=100)
  for (const [i, d] of [..."10086"].entries()) {
    const strip = out.split('<g class="roll"')[i + 1].split("</g>")[0];
    assert.equal((strip.match(/<text /g) || []).length, 10);
    assert.match(strip, new RegExp(`y="100"[^>]*>${d}<`));
  }
  assert.match(out, />,</);
  assert.match(out, /clip-path="url\(#dr\d+\)"/);
});

test("certifications: max 2 per issuer, newest first, overflow counted", () => {
  const certs = [
    ...Array.from({ length: 6 }, (_, i) => ({ name: `A${i}`, issuer: "Anthropic", year: "2026" })),
    { name: "B0", issuer: "Dicoding", year: "2024" }, { name: "B1", issuer: "Dicoding", year: "2025" }, { name: "B2", issuer: "Dicoding", year: "2023" },
    { name: "C0", issuer: "Sololearn", year: "" },
  ];
  const { shown, more } = capCertifications(certs, 2, 8);
  assert.deepEqual(shown.map((c) => c.name), ["A0", "A1", "B1", "B0", "C0"]);
  assert.equal(more, certs.length - shown.length);
  assert.equal(capCertifications(certs, 2, 3).shown.length, 3);
});

test("squircle: concentric radius tokens and a closed continuous path", () => {
  assert.equal(R.tile, R.card - R.pad);
  assert.equal(R.chip, R.tile - R.inset);
  const d = sqPath(0, 0, 100, 60, 16);
  assert.match(d, /^M20 0H80C98.2 0 100 1.8 100 20/); // 1.25·r ramp, 0.09·a control
  assert.ok(d.endsWith("Z"));
  assert.match(sqPath(0, 0, 100, 20, 10), /A10 10/); // r = h/2 -> capsule
});

test("cards never set corner radii by hand (all go through sq()/R tokens)", async () => {
  const dir = path.join(ROOT, "src", "cards");
  for (const f of await readdir(dir)) {
    const src = await readFile(path.join(dir, f), "utf8");
    assert.doesNotMatch(src, /\brx=|\bry=/, `${f} uses a raw rx/ry`);
  }
});

test("icon sanitizer strips images, scripts, external refs and namespaces ids", () => {
  const raw = `<svg width="48" viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg"><g transform="translate(0,0)"><svg viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg">
    <script>alert(1)</script><image href="https://evil.test/x.png"/><a href="https://x"><path d="M0"/></a>
    <defs><linearGradient id="g1"/></defs><rect fill="url(#g1)" onload="x()" style="a" width="9"/></svg></g></svg>`;
  const s = sanitizeIcon(raw, "i-test");
  assert.doesNotMatch(s, /<image|<script|<a\b|https?:|onload|style=|<svg/i);
  assert.match(s, /id="i-test-g1"/);
  assert.match(s, /url\(#i-test-g1\)/);
  assert.equal((s.match(/<g[\s>]/g) || []).length, (s.match(/<\/g>/g) || []).length);
  assert.throws(() => sanitizeIcon('<svg><path d="x" fill="url(http://a)"/></svg>', "n"), /external/);
});

test("README generator: every tile linked or intentionally unlinked, no emoji, no target=", () => {
  const tiles = [
    { key: "a", slot: "full", href: "https://x.test/?a=1&b=2", alt: "A <b>", themed: true },
    { key: "b", slot: "third", group: "g", href: "https://y.test", alt: "B" },
    { key: "c", slot: "third", group: "g", href: "mailto:me@x.test", alt: "C" },
  ];
  const md = renderReadme({ profile: { handle: "me" } }, tiles, "<!-- tiles: a -->\n<div><!-- tiles: g --></div> {{handle}}");
  assert.match(md, /<a href="https:\/\/x.test\/\?a=1&amp;b=2"><picture><source media="\(prefers-color-scheme: dark\)" srcset="profile\/dist\/cards\/en\/a-dark.svg"><img src="profile\/dist\/cards\/en\/a-light.svg" width="100%" alt="A &lt;b>"><\/picture><\/a>/);
  assert.match(md, /<\/a><a href="mailto:/, "no whitespace between inline tiles");
  assert.match(md, /width="33.33%"/);
  assert.match(md, / me$/);
  assert.throws(() => renderReadme({ profile: { handle: "me" } }, tiles, "<!-- tiles: a -->"), /not placed/);
});

test("both READMEs: tiles exist, are linked, no emoji, no target=", async () => {
  for (const [l, name] of [["en", "README.md"], ["tr", "README.tr.md"]]) {
    const md = await readFile(path.join(ROOT, "..", name), "utf8");
    const files = new Set(await readdir(path.join(ROOT, "dist", "cards", l)));
    const used = [...md.matchAll(/profile\/dist\/cards\/(\w+)\/([^"]+\.svg)/g)];
    assert.ok(used.length > 40);
    for (const [, dir, f] of used) { assert.equal(dir, l); assert.ok(files.has(f), `${name} references missing ${f}`); }
    assert.doesNotMatch(md, /target=|\sstyle=|\sclass=|\{\{/);
    assert.doesNotMatch(md, /\p{Extended_Pictographic}/u, `${name} contains an emoji`);
    for (const k of ["lang-", "project-", "repo-", "social-", "more-certs", "cta-"]) {
      const imgs = [...md.matchAll(new RegExp(`(<a href="[^"]+">)?(<picture>[^]*?)?<img src="profile/dist/cards/${l}/${k}[^"]*"`, "g"))];
      assert.ok(imgs.length, `no ${k} tiles`);
      for (const m of imgs) assert.ok(m[0].includes("<a href="), `${k} tile not linked`);
    }
  }
});

test("languages: same string keys, Turkish casing keeps brand names", () => {
  assert.deepEqual(stringKeys("en").sort(), stringKeys("tr").sort());
  setLang("tr");
  assert.equal(upper("Eğitim github.com GitHub · seri"), "EĞİTİM GITHUB.COM GITHUB · SERİ");
  setLang("en");
  assert.equal(upper("Tip"), "TIP");
});

test("fonts contain the Turkish letters", async () => {
  const fonts = await loadFonts();
  for (const [k, { font }] of Object.entries(fonts)) for (const c of "çğıöşüÇĞİÖŞÜ") assert.ok(font.charToGlyphIndex(c) > 0, `${k} lacks ${c}`);
  assert.ok(width("Şğİ", "display", 20) > 0);
});

test("content: English by translation, API field wins, unknown text falls back", async () => {
  const site = await data("site.json"), tr = await data("translations.json"), base = await data("profile.json");
  const en = buildProfile(base, site, tr, "en");
  en.projects.forEach((p, i) => assert.equal(p.description, tr[site.projects[i].text].en));
  const src = structuredClone(site);
  src.projects[0].text = "Yepyeni bir açıklama";
  assert.equal(buildProfile(base, src, tr, "en").projects[0].description, "Yepyeni bir açıklama");
  src.projects[0].text_en = "Brand new";
  assert.equal(buildProfile(base, src, tr, "en").projects[0].description, "Brand new");
  assert.equal(clean("**Yapay** zekâ 🥳 ile"), "Yapay zekâ ile");
});

test("only untranslated Turkish text is sent to the translator, results are cached", async (t) => {
  const site = await data("site.json"), tr = await data("translations.json");
  const src = structuredClone(site);
  src.certificates.push({ name: "Yeni Eğitim", issued_at: "2026-01-01" });
  const urls = [];
  t.mock.method(globalThis, "fetch", async (u) => { urls.push(String(u)); return Response.json({ responseStatus: 200, responseData: { translatedText: "New Training" } }); });
  assert.deepEqual(await translateMissing(src, tr), ["Yeni Eğitim"]);
  assert.deepEqual(await translateMissing(src, tr), []);
  assert.equal(urls.length, 1);
  assert.deepEqual(tr["Yeni Eğitim"], { en: "New Training", auto: true });
});

test("public contribution calendar is parsed", () => {
  const html = '<td data-date="2026-01-02" id="b"></td><td data-date="2026-01-01" id="a"></td><tool-tip id="t" for="a">No contributions on January 1st.</tool-tip><tool-tip for="b">1,204 contributions on January 2nd.</tool-tip>';
  assert.deepEqual(parseCalendar(html), [{ date: "2026-01-01", contributionCount: 0, weekday: 4 }, { date: "2026-01-02", contributionCount: 1204, weekday: 5 }]);
});
