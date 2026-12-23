// Site content from the public, read-only API of mevlutcelik.com, merged with data/profile.json into the
// shape the cards use. The API is Turkish; English comes from an `*_en` field if the API ever sends one,
// else from data/translations.json, else from a machine translation that is cached in that same file.
import { fetchWithRetry } from "./github/client.mjs";

const HEADERS = { headers: { Accept: "application/json", "User-Agent": "profile-cards" } };

export async function fetchSite(api) {
  const get = async (name) => {
    const res = await fetchWithRetry(`${api}/${name}`, HEADERS, { retries: 3 });
    if (!res.ok) throw new Error(`${api}/${name}: HTTP ${res.status}`);
    return res.json();
  };
  const [site, welcome, experiences, projects, certificates] = await Promise.all(["site", "welcome", "experiences", "projects", "certificates"].map(get));
  if (!site.title || !welcome.welcome?.title || !experiences.length || !projects.projects?.length) throw new Error("API returned incomplete content");
  // keep only what the cards need, so unrelated site settings never reach this public repo
  const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
  return {
    site: pick(site, ["title", "url"]),
    welcome: pick(welcome.welcome, ["heading", "heading_en", "title"]),
    socials: welcome.social_links.map((l) => pick(l, ["key", "label", "link", "icon"])),
    experiences: experiences.map((e) => pick(e, ["position", "position_en", "company", "start", "end", "projects", "keywords"])),
    projects: projects.projects.map((p) => pick(p, ["key", "name", "text", "text_en", "link", "keywords"])),
    certificates: certificates.map((c) => pick(c, ["name", "name_en", "issued_at", "brand_image", "signature_title"])),
  };
}

export const clean = (str) => String(str || "").replace(/\*\*/g, "").replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "").replace(/\s+/g, " ").trim();

// Every Turkish string that needs an English version.
export const translatable = (site) => [
  site.welcome.heading_en ? null : site.welcome.heading,
  ...site.experiences.flatMap((e) => [e.position_en ? null : e.position, ...(e.projects || []).map((p) => p.name)]),
  ...site.projects.map((p) => (p.text_en ? null : p.text)),
  ...site.certificates.map((c) => (c.name_en ? null : c.name)),
].filter(Boolean);

// Names without Turkish letters or words ("Lipyum", "Software Developer") are already fine in English.
const looksTurkish = (str) => /[çğıöşüÇĞİÖŞÜ]/.test(str) || str.length > 60;

export async function translateMissing(site, translations) {
  const added = [];
  for (const source of new Set(translatable(site))) {
    if (translations[source] || !looksTurkish(source)) continue;
    let q = clean(source);
    while (Buffer.byteLength(q) > 480) q = q.slice(0, -1); // service limit is 500 bytes
    try {
      const res = await fetchWithRetry(`https://api.mymemory.translated.net/get?langpair=tr%7Cen&q=${encodeURIComponent(q)}`, HEADERS, { retries: 1 });
      const body = await res.json();
      const en = clean(body.responseData?.translatedText);
      if (Number(body.responseStatus) !== 200 || !en) throw new Error(body.responseDetails || `status ${body.responseStatus}`);
      translations[source] = { en, auto: true };
      added.push(source);
    } catch (err) {
      console.error(`translation failed, showing the original: ${clean(source).slice(0, 60)} (${err.message})`);
    }
  }
  return added;
}

const SAME = { javascript: "JavaScript", nodejs: "Node.js", reactjs: "React", nextjs: "Next.js", tailwindcss: "Tailwind CSS", jquery: "jQuery", "shadcn ui": "shadcn/ui" };
export const tech = (k) => SAME[k.toLowerCase()] || k;

export function buildProfile(base, site, translations, lang) {
  const loc = (v) => (v && typeof v === "object" ? v[lang] : v);
  const say = (source, en) => clean(lang === "en" ? en || translations[source]?.en || source : translations[source]?.tr || source);
  const abs = (url) => new URL(url, site.site.url).href;
  const link = (key) => site.socials.find((l) => l.key === key)?.link;

  const website = site.site.url.replace(/\/$/, "");
  const experience = site.experiences.map((e) => ({
    role: say(e.position, e.position_en), company: e.company, start: e.start, end: e.end ?? null,
    highlights: [(e.projects || []).map((p) => say(p.name)).filter((n) => n !== e.company && !e.company.startsWith(n)), (e.keywords || []).map(tech)].filter((l) => l.length),
  }));
  const current = experience.find((e) => !e.end) || experience[0];
  const email = (link("email") || "").replace(/^mailto:/, "");
  const linkedin = link("linkedin");

  return {
    ...base,
    name: clean(site.site.title.split("|")[0]),
    headline: clean(site.welcome.title),
    tagline: say(site.welcome.heading, site.welcome.heading_en),
    location: loc(base.location),
    availability: loc(base.availability),
    website,
    email,
    current: { role: current.role, company: current.company },
    experience,
    education: base.education.map((e) => Object.fromEntries(Object.entries(e).map(([k, v]) => [k, loc(v)]))),
    certifications: site.certificates.map((c) => ({
      name: say(c.name, c.name_en),
      issuer: Object.entries(base.issuers).find(([k]) => (c.brand_image || "").includes(k))?.[1] || clean(c.signature_title),
      year: c.issued_at.slice(0, 4),
    })),
    projects: site.projects.map((p) => {
      const url = p.link ? abs(p.link) : `${website}/project/${p.key}`;
      const repo = url.match(/^https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/?$/)?.[1] || null;
      return { key: p.key, name: clean(p.name), description: say(p.text, p.text_en), stack: (p.keywords || []).map(tech), repo, url: repo ? null : url };
    }),
    socials: site.socials.filter((l) => !["email", "cv"].includes(l.key)).map((l) => ({
      label: l.label, url: abs(l.link), icon: l.icon || l.key,
      handle: l.key === "linkedin" ? `in/${l.link.split("/").filter(Boolean).at(-1)}` : `@${l.link.split("/").filter(Boolean).at(-1)}`,
    })),
    linkedin: { experience: base.linkedin?.experience || linkedin },
    certificatesUrl: `${website}/certificates`,
    projectsUrl: `${website}/projects`,
    cv: link("cv") ? abs(link("cv")) : null,
  };
}
