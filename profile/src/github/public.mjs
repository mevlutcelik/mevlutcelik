// Token-free snapshot from public pages and the REST API, for running the generator locally.
// GitHub Actions always has a token and uses collect.mjs, which is more precise.
import { fetchWithRetry } from "./client.mjs";

const HEADERS = { headers: { "User-Agent": "profile-cards" } };
async function ok(url) {
  const res = await fetchWithRetry(url, HEADERS, { retries: 2 });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res;
}
const api = async (path) => (await ok(`https://api.github.com${path}`)).json();
const total = async (kind, q) => (await api(`/search/${kind}?q=${encodeURIComponent(q)}&per_page=1`)).total_count;

export function parseCalendar(html) {
  const counts = new Map();
  for (const [, id, text] of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]*)</g)) {
    const m = text.match(/^\s*(No|[\d,]+) contribution/);
    if (m) counts.set(id, m[1] === "No" ? 0 : Number(m[1].replaceAll(",", "")));
  }
  const days = [];
  for (const [tag] of html.matchAll(/<td[^>]*data-date=[^>]*>/g)) {
    const date = tag.match(/data-date="([^"]+)"/)[1], id = tag.match(/\bid="([^"]+)"/)?.[1];
    if (counts.has(id)) days.push({ date, contributionCount: counts.get(id), weekday: new Date(`${date}T00:00:00Z`).getUTCDay() });
  }
  return days.sort((a, b) => a.date.localeCompare(b.date));
}

export async function collectPublic(profile) {
  const login = profile.handle, today = new Date().toISOString().slice(0, 10);
  const user = await api(`/users/${login}`);
  const first = Number(user.created_at.slice(0, 4));
  const years = Array.from({ length: Number(today.slice(0, 4)) - first + 1 }, (_, i) => first + i);
  const [calendars, list, commits, prs, issues, reviews, external] = await Promise.all([
    Promise.all(years.map(async (y) => parseCalendar(await (await ok(`https://github.com/users/${login}/contributions?from=${y}-01-01&to=${y}-12-31`)).text()))),
    api(`/users/${login}/repos?per_page=100&sort=pushed`),
    total("commits", `author:${login}`), total("issues", `author:${login} type:pr`), total("issues", `author:${login} type:issue`), total("issues", `reviewed-by:${login} -author:${login} type:pr`),
    api(`/search/issues?q=${encodeURIComponent(`is:pr author:${login} -user:${login} is:public`)}&per_page=100`),
  ]);
  const days = [...new Map(calendars.flat().filter((d) => d.date <= today).map((d) => [d.date, d])).values()];
  if (days.length < 300) throw new Error(`contribution calendar incomplete (${days.length} days)`);
  const sum = (a) => a.reduce((n, d) => n + d.contributionCount, 0);
  const recentDays = days.slice(-366);

  const own = list.filter((r) => !r.fork);
  const publicLanguages = await Promise.all(own.map(async (r) => ({
    weight: 1, edges: Object.entries(await api(`/repos/${login}/${r.name}/languages`)).map(([name, size]) => ({ size, node: { name } })),
  })));
  const featured = new Set(profile.projects.map((p) => p.repo?.split("/")[1]).filter(Boolean));
  const exclude = new Set(profile.projects_auto?.exclude || []);
  const shape = (r) => ({ name: r.name, url: r.html_url, description: r.description, language: r.language, stars: r.stargazers_count, pushedAt: r.pushed_at.slice(0, 10) });
  const visible = own.filter((r) => !exclude.has(r.name));

  const by = new Map();
  for (const it of external.items) {
    const name = it.repository_url.split("/repos/")[1];
    const r = by.get(name) || { name, url: `https://github.com/${name}`, owner: name.split("/")[0], prs: 0, merged: 0 };
    r.prs++; if (it.pull_request?.merged_at) r.merged++;
    by.set(name, r);
  }
  const top = [...by.values()].sort((a, b) => b.prs - a.prs || a.name.localeCompare(b.name));
  return {
    login,
    yearly: years.map((year) => ({ year, count: sum(days.filter((d) => d.date.startsWith(`${year}`))) })),
    oss: { opened: external.items.length, merged: top.reduce((n, r) => n + r.merged, 0), repoCount: top.length, top: top.slice(0, 8), orgs: [...new Set(top.map((r) => r.owner))].slice(0, 6) },
    wakatime: null,
    latestRepo: visible[0] ? shape(visible[0]) : null,
    createdAt: user.created_at, followers: user.followers, following: user.following,
    allTime: { contributions: sum(days), commits, prs, issues, reviews, restricted: 0 },
    recent: { contributions: sum(recentDays), days: recentDays, languageWeights: [] },
    repos: { total: list.length, public: list.length, private: 0, stars: list.reduce((n, r) => n + r.stargazers_count, 0), forks: list.reduce((n, r) => n + r.forks_count, 0), publicLanguages },
    recentRepos: visible.filter((r) => !featured.has(r.name)).slice(0, profile.projects_auto?.limit || 6).map(shape),
    projects: Object.fromEntries(list.filter((r) => featured.has(r.name)).map((r) => [`${login}/${r.name}`, { stars: r.stargazers_count, forks: r.forks_count, language: r.language, pushedAt: r.pushed_at }])),
    posts: [],
  };
}
