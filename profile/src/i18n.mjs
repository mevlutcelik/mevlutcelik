// UI strings and locale-aware formatting. The active language is module state, set once per rendered README.
const STRINGS = {
  en: {
    since: "GitHub · since {y}", allTime: "contributions, all time", last12: "+{n} in the last 12 months",
    commits: "Commits", prs: "Pull requests", reviews: "Code reviews", issues: "Issues", starsShort: "stars", stars: "Stars earned", followers: "Followers", publicRepos: "Public repos", activeDays: "Active days",
    statsAlt: "GitHub stats: {n} contributions all time",
    streak: "Streak · last 12 months", days: "days", inARow: "in a row.", daysActive: "days active", personality: "coding personality", streakAlt: "{n}-day longest streak. {p}.",
    p_weekend: "Weekend Warrior", w_weekend: "{n}% of contributions land on weekends",
    p_shipping: "Always Shipping", w_shipping: "active on {n} of the last 365 days",
    p_marathon: "The Marathoner", w_marathon: "{n} days in a row at best",
    p_polyglot: "The Polyglot", w_polyglot: "{n} languages, none above 45%",
    p_steady: "The Steady Builder", w_steady: "active on {n} days this year",
    langCommits: "Top language · weighted by commits · 12 months", langRepos: "Top language · across my public repos", langAlt: "Top languages: {l}",
    wkHours: "hours in the editor", wkAvg: "{n} a day on average", wkLanguages: "Languages", wkEditors: "Editors", wkOs: "OS", wkAlt: "{n} hours of coding tracked on WakaTime",
    techLabel: "Projects · live from {site}", techTitle: "projects shipped", techSub: "built with {n} technologies", techFront: "Frontend", techBack: "Backend", techData: "Data & AI", techAlt: "{n} projects shipped with {m} technologies",
    perYear: "Contributions per year · since {y}", bigOne: "was the big one: {n}", growth: "{n}x more than {y}", perYearAlt: "Contributions per year since {y}",
    ossLabel: "Open source & collaboration · public repos I don't own", merged: "merged", prsMerged: "pull requests merged", ossSub: "{n} opened · {m} repos", topRepos: "Top repos", ossAlt: "{a} of {b} pull requests merged in {c} public repos",
    now: "Now", currently: "currently", focus: "Focus", latestPush: "Latest push", latestPost: "Latest post", featured: "Top project", nowAlt: "What I'm doing now", at: "{r} at {c}",
    experience: "Experience", yearsBuilding: "years building", present: "now", earlier: "+{n} earlier, see LinkedIn", experienceAlt: "Experience: {r} at {c}",
    education: "Education", certifications: "Certifications", educationAlt: "Education and {n} certifications",
    moreCerts: "+{n} more certifications", allCerts: "All certifications", fullExperience: "Full experience on LinkedIn",
    projects: "Featured projects", projectsNote: "click a card to open it", live: "Live", allProjects: "All projects", allProjectsText: "Details, screenshots and the story behind each project on my website.",
    shipped: "Recently shipped", shippedNote: "latest pushes · public repos", repository: "repository", writing: "Latest writing", post: "post",
    connect: "Connect", connectNote: "say hi anywhere", website: "Website", email: "Email",
    stack: "Tech stack", stackNote: "{n} tools I work with", g_dev: "Build", g_infra: "Ship & run", g_ai: "AI & data", g_tools: "Daily tools",
    talk: "Let's talk", build1: "Let's build something", build2: "together.", updated: "Auto-updated via GitHub Actions", emailMe: "Email me", cv: "CV (Turkish)",
    views: "PROFILE VIEWS",
  },
  tr: {
    since: "GitHub · {y}'den beri", allTime: "katkı, toplamda", last12: "Son 12 ayda +{n}",
    commits: "Commit", prs: "Pull request", reviews: "Kod inceleme", issues: "Issue", starsShort: "yıldız", stars: "Yıldız", followers: "Takipçi", publicRepos: "Açık repo", activeDays: "Aktif gün",
    statsAlt: "GitHub istatistikleri: toplam {n} katkı",
    streak: "Seri · son 12 ay", days: "gün", inARow: "üst üste.", daysActive: "aktif gün", personality: "kodlama karakteri", streakAlt: "En uzun seri {n} gün. {p}.",
    p_weekend: "Hafta Sonu Savaşçısı", w_weekend: "katkıların %{n} kadarı hafta sonu",
    p_shipping: "Durmadan Üretiyor", w_shipping: "son 365 günün {n} gününde aktif",
    p_marathon: "Maratoncu", w_marathon: "en iyi seri {n} gün",
    p_polyglot: "Poliglot", w_polyglot: "{n} dil, hiçbiri %45 üstünde değil",
    p_steady: "İstikrarlı", w_steady: "bu yıl {n} gün aktif",
    langCommits: "En çok kullandığım dil · commit ağırlıklı · 12 ay", langRepos: "En çok kullandığım dil · açık repolarımda", langAlt: "En çok kullandığım diller: {l}",
    wkHours: "saat editör başında", wkAvg: "günde ortalama {n}", wkLanguages: "Diller", wkEditors: "Editörler", wkOs: "Sistem", wkAlt: "WakaTime ile ölçülen {n} saat kodlama",
    techLabel: "Projeler · {site}", techTitle: "proje yayında", techSub: "{n} farklı teknolojiyle", techFront: "Arayüz", techBack: "Backend", techData: "Veri ve AI", techAlt: "{m} teknolojiyle {n} proje",
    perYear: "Yıllara göre katkı · {y}'den beri", bigOne: "en yoğun yılım: {n}", growth: "{y} yılının {n} katı", perYearAlt: "{y} yılından beri yıllık katkılar",
    ossLabel: "Açık kaynak ve iş birliği · bana ait olmayan repolar", merged: "birleşti", prsMerged: "pull request birleşti", ossSub: "{n} açıldı · {m} repo", topRepos: "Repolar", ossAlt: "{c} açık repoda {b} pull request'in {a} tanesi birleşti",
    now: "Şu an", currently: "neler yapıyorum", focus: "Odak", latestPush: "Son push", latestPost: "Son yazı", featured: "Öne çıkan", nowAlt: "Şu an ne yapıyorum", at: "{c}, {r}",
    experience: "Deneyim", yearsBuilding: "yıldır üretiyorum", present: "devam ediyor", earlier: "+{n} önceki rol, LinkedIn'de", experienceAlt: "Deneyim: {c}, {r}",
    education: "Eğitim", certifications: "Sertifikalar", educationAlt: "Eğitim ve {n} sertifika",
    moreCerts: "+{n} sertifika daha", allCerts: "Tüm sertifikalar", fullExperience: "Tüm deneyimim LinkedIn'de",
    projects: "Öne çıkan projeler", projectsNote: "açmak için karta tıkla", live: "Yayında", allProjects: "Tüm projeler", allProjectsText: "Projelerin detayları, ekran görüntüleri ve hikâyeleri web sitemde.",
    shipped: "Son güncellenenler", shippedNote: "son push'lar · açık repolar", repository: "repo", writing: "Son yazılar", post: "yazı",
    connect: "İletişim", connectNote: "bir merhaba de", website: "Web sitesi", email: "E-posta",
    stack: "Teknolojiler", stackNote: "birlikte çalıştığım {n} araç", g_dev: "Geliştirme", g_infra: "Altyapı", g_ai: "AI ve veri", g_tools: "Araçlar",
    talk: "Konuşalım", build1: "Birlikte bir şeyler", build2: "geliştirelim.", updated: "GitHub Actions ile otomatik güncellenir", emailMe: "E-posta gönder", cv: "CV'mi görüntüle",
    views: "GÖRÜNTÜLENME",
  },
};
const MONTHS = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  tr: ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"],
};
const DAYS = { en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], tr: ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"] };
const LOCALE = { en: "en-US", tr: "tr-TR" };

export const LANGS = Object.keys(STRINGS);
let lang = "en";
export const setLang = (l) => { if (!STRINGS[l]) throw new Error(`unknown language ${l}`); lang = l; };
export const getLang = () => lang;

export function s(key, vars = {}) {
  const str = STRINGS[lang][key];
  if (str == null) throw new Error(`missing ${lang} string: ${key}`);
  return str.replace(/\{(\w+)\}/g, (_, k) => vars[k]);
}
export const stringKeys = (l) => Object.keys(STRINGS[l]);
export const month = (i) => MONTHS[lang][i];
export const days = () => DAYS[lang];
export const fmt = (n) => Number(n).toLocaleString(LOCALE[lang]);
export const pct = (n) => (lang === "tr" ? `%${n}` : `${n}%`);

// Turkish needs i -> İ, but brand names, handles and domains must keep a plain I.
const LATIN = /github|wikipedia|linkedin|pull|issue|commit|[./@]/i;
export const upper = (str) => (lang === "tr"
  ? String(str).split(/(\s+)/).map((w) => (LATIN.test(w) ? w.toUpperCase() : w.toLocaleUpperCase("tr"))).join("")
  : String(str).toUpperCase());
