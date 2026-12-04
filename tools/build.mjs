// Generates the plain HTML site from tools/content.json.
// Run once with `node tools/build.mjs`. The output (index.html, work/, about/, contact/,
// css/, js/, media/, cv/) is plain HTML, CSS and JavaScript and needs no build step to host.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";

const c = JSON.parse(readFileSync(new URL("./content.json", import.meta.url), "utf8"));
const root = new URL("../", import.meta.url).pathname;
const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const published = c.projects.filter((p) => p.status === "published").sort((a, b) => a.number - b.number);
const name = c.profile.name;

// Paths: pages live at depth 0 (index), 1 (work/, about/, contact/) or 2 (work/<slug>/).
const up = (d) => (d === 0 ? "./" : "../".repeat(d));
const asset = (src, d) => up(d) + String(src).replace(/^\//, "");

function write(path, html) {
  const full = join(root, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, html);
}

/* ---------- shared pieces ---------- */
function header(d, current) {
  const r = up(d);
  const nav = c.navigation.map((n) => {
    const href = n.href === "/" ? r : r + n.href.slice(1) + "/";
    const on = (n.href === "/" && current === "home") || (n.href !== "/" && current === n.href.slice(1));
    return `<li><a href="${href}"${on ? ' aria-current="page"' : ""}>${esc(n.label)}</a></li>`;
  }).join("");
  return `<header class="site-header">
  <a class="skip" href="#main">Skip to content</a>
  <div class="bar container">
    <a class="brand" href="${r}">${esc(name)}</a>
    <p class="status"><span class="dot" aria-hidden="true"></span>${esc(c.profile.availability.label)}</p>
    <p class="clock"><span>${esc(c.profile.location)}</span> <time data-nepal-time>--:--</time></p>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="site-menu" data-menu-toggle>
      <span class="sr-only" data-menu-label>${esc(c.header.menuLabel)}</span><span class="bars" aria-hidden="true"></span>
    </button>
  </div>
  <nav id="site-menu" class="menu" aria-label="Main" hidden>
    <div class="container menu-inner">
      <ul>${nav}</ul>
      <div class="menu-side">
        <a class="pill" href="mailto:${esc(c.profile.email)}">${esc(c.header.emailLabel)}</a>
        <ul class="socials">${c.profile.socials.map((s) => `<li><a href="${esc(s.url)}" rel="noopener noreferrer" target="_blank">${esc(s.label)}</a></li>`).join("")}</ul>
      </div>
    </div>
  </nav>
</header>`;
}

function footer(d) {
  const r = up(d);
  const menu = c.navigation.filter((n) => n.href !== "/" && n.href !== "/contact")
    .map((n) => `<li><a href="${r}${n.href.slice(1)}/">${esc(n.label)}</a></li>`).join("");
  return `<footer class="site-footer">
  <div class="container foot">
    <div class="foot-left">
      <p class="foot-tag">${esc(c.footer.tagline)}</p>
      <ul class="socials">${c.profile.socials.map((s) => `<li><a href="${esc(s.url)}" rel="noopener noreferrer" target="_blank">${esc(s.label)}</a></li>`).join("")}
        <li><a href="${r}${c.profile.cv.href.slice(1)}" download="${esc(c.profile.cv.fileName)}">${esc(c.profile.cv.label)}</a></li></ul>
      <p class="clock"><span>${esc(c.profile.location)}</span> <time data-nepal-time>--:--</time></p>
    </div>
    <div class="foot-right">
      <p class="eyebrow">${esc(c.footer.menuLabel)}</p>
      <ul>${menu}</ul>
      <a class="to-top" href="#top">${esc(c.footer.backToTopLabel)} ↑</a>
    </div>
  </div>
  <p class="container legal">© <span data-year>2026</span> ${esc(name)}</p>
</footer>`;
}

function page({ d, current, title, description, body, bodyClass = "" }) {
  const r = up(d);
  return `<!doctype html>
<html lang="en" class="no-js">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="${c.appearance.colors.paper}">
<link rel="icon" href="${r}icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${r}css/styles.css">
<script>document.documentElement.className="js"</script>
</head>
<body id="top" class="${bodyClass}">
${header(d, current)}
<main id="main">
${body}
</main>
${footer(d)}
<div class="lightbox" role="dialog" aria-modal="true" aria-label="Image viewer" hidden>
  <button class="lb-close" type="button" aria-label="${esc(c.workPage.caseStudy.lightboxLabels.close)}">×</button>
  <button class="lb-prev" type="button" aria-label="${esc(c.workPage.caseStudy.lightboxLabels.prev)}">‹</button>
  <figure><img alt=""><figcaption></figcaption></figure>
  <button class="lb-next" type="button" aria-label="${esc(c.workPage.caseStudy.lightboxLabels.next)}">›</button>
</div>
<script src="${r}js/main.js" defer></script>
</body>
</html>
`;
}

/* ---------- media ---------- */
function img(m, d, { eager = false, sizes = "100vw", cls = "" } = {}) {
  return `<img class="${cls}" src="${asset(m.src, d)}" width="${m.width}" height="${m.height}" alt="${esc(m.alt)}" ${eager ? "" : 'loading="lazy" decoding="async"'} sizes="${sizes}">`;
}
function video(m, d) {
  return `<video controls preload="none" playsinline poster="${asset(m.poster, d)}" width="${m.width}" height="${m.height}" aria-label="${esc(m.alt)}"><source src="${asset(m.src, d)}" type="video/mp4"></video>`;
}
const zoomable = (m, d, extra = "") => `<button class="zoom" type="button" data-zoom="${asset(m.src, d)}" data-alt="${esc(m.alt)}" aria-label="${esc(c.workPage.caseStudy.lightboxLabels.open)}: ${esc(m.alt)}">${img(m, d, extra)}</button>`;

/* ---------- project cards ---------- */
function card(p, d) {
  const pr = p.presentation || {};
  const fit = pr.fit === "cover" ? "cover" : "contain";
  return `<li class="card" data-categories="${esc(p.categories.join("|"))}">
  <a href="${up(d)}work/${p.slug}/">
    <span class="card-media ${pr.theme === "dark" ? "is-dark" : ""}" style="--bg:${esc(pr.background || "#e9e8e3")};--inset:${(pr.inset || 0) * 4}px;--fit:${fit}">
      <img src="${asset(p.cover.src, d)}" width="${p.cover.width}" height="${p.cover.height}" alt="${esc(p.cover.alt)}" loading="lazy" decoding="async">
    </span>
    <span class="card-meta"><span class="num">${String(p.number).padStart(2, "0")}</span>
      <span class="card-title">${esc(p.title)}</span>
      <span class="card-sub">${esc(p.categories.join(", "))} · ${p.year}</span></span>
    <span class="card-summary">${esc(p.summary)}</span>
  </a>
</li>`;
}

/* ---------- home ---------- */
function trampoline() {
  const pills = c.about.pills;
  const half = Math.ceil(pills.length / 2);
  const mats = [pills.slice(0, half), pills.slice(half)];
  let i = 0;
  const mat = (list) => `<div class="mat"><ul class="pills" aria-label="Skills">${list.map((s) => {
    const k = i++;
    return `<li><span class="pill-bounce" style="--i:${k};--tilt:${[-3, 2, -2, 3, -1, 2][k % 6]}deg;--t:${(1.5 + ((k * 37) % 6) * 0.16).toFixed(2)}s;--h:${28 + ((k * 53) % 6) * 9}px">${esc(s)}</span></li>`;
  }).join("")}</ul><svg class="spring" viewBox="0 0 600 16" preserveAspectRatio="none" aria-hidden="true"><path d="M0 3 Q300 3 600 3"/></svg></div>`;
  return `<section class="trampoline" aria-label="Skills">${mat(mats[0])}${mat(mats[1])}</section>`;
}

function home() {
  const h = c.hero;
  const featured = published.filter((p) => p.featured);
  const exp = c.expertise.map((e) => `<article class="exp reveal">
    <p class="num">${String(e.number).padStart(2, "0")}</p>
    <div><h3>${esc(e.name)}</h3><p class="sub">${esc(e.subtitle)}</p></div>
    <div><p>${esc(e.description)}</p>
      <p class="chips-label">${esc(c.expertiseSection.labels.skills)}</p><ul class="chips">${e.skills.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
      <p class="chips-label">${esc(c.expertiseSection.labels.tools)}</p><ul class="chips chips-dark">${e.tools.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>
  </article>`).join("");
  const body = `
<section class="hero" aria-labelledby="hero-title">
  <h1 id="hero-title" class="sr-only">${esc(name)} — ${esc(h.designation)}</h1>
  <div class="marquee" aria-hidden="true"><div class="marquee-track">${Array(8).fill(`<span>${esc(h.marqueeText)}</span>`).join("")}</div></div>
  <div class="container hero-copy">
    <p class="display hero-rise">${esc(h.headline)}</p>
    <p class="hero-rise" style="--d:.4s"><a class="pill pill-dark" href="work/">${esc(h.cta.label)}</a></p>
  </div>
</section>

<section class="section container" aria-labelledby="sel-title">
  <header class="section-head"><p class="eyebrow">01</p><h2 id="sel-title" class="title">${esc(c.selectedWork.title)}</h2></header>
  <ul class="cards">${featured.map((p) => card(p, 0)).join("")}</ul>
  <p class="more"><a class="pill" href="work/">${esc(c.selectedWork.cta.label)}</a></p>
</section>

<section class="section container" aria-labelledby="exp-title">
  <header class="section-head"><p class="eyebrow">02</p><h2 id="exp-title" class="title">${esc(c.expertiseSection.title)}</h2>
    <p class="lead">${esc(c.expertiseSection.intro)}</p></header>
  ${trampoline()}
  <div class="exps">${exp}</div>
</section>

<section class="section container cta-block">
  <a class="mega" href="contact/">${c.contact.headingLines.map(esc).join("<br>")} <span aria-hidden="true">→</span><span class="sr-only">${esc(c.contact.srLabel)}</span></a>
</section>`;
  return page({ d: 0, current: "home", title: c.seo.title, description: c.seo.description, body });
}

/* ---------- work index ---------- */
function work() {
  const w = c.workPage;
  const cats = [...new Set(published.flatMap((p) => p.categories))];
  const body = `
<section class="page-head container">
  <p class="eyebrow">${esc(w.label)}</p>
  <h1 class="display-sm">${esc(w.title)}</h1>
  <p class="lead">${esc(w.intro)}</p>
</section>
<section class="container section-tight">
  <div class="filters" role="group" aria-label="${esc(w.filterLabel)}">
    <button type="button" class="chip-btn" aria-pressed="true" data-filter="*">${esc(w.allLabel)}</button>
    ${cats.map((k) => `<button type="button" class="chip-btn" aria-pressed="false" data-filter="${esc(k)}">${esc(k)}</button>`).join("")}
  </div>
  <p class="count" aria-live="polite"><span data-count>${published.length}</span> <span data-count-label>${esc(w.countLabels.other)}</span></p>
  <ul class="cards cards-grid">${published.map((p) => card(p, 1)).join("")}</ul>
  <p class="empty" hidden data-empty>${esc(w.emptyText)}</p>
</section>`;
  return page({ d: 1, current: "work", title: `${w.title} — ${name}`, description: w.intro, body });
}

/* ---------- case study ---------- */
function block(b, d) {
  switch (b.type) {
    case "section": {
      const paras = (b.body || []).map((t) => `<p>${esc(t)}</p>`).join("");
      return `<section class="cs-text reveal"><p class="eyebrow">${esc(b.label || "")}</p><div>${b.title ? `<h2 class="h2">${esc(b.title)}</h2>` : ""}${paras}</div></section>`;
    }
    case "heading": return `<h2 class="cs-heading h2 reveal">${esc(b.text)}</h2>`;
    case "image": {
      const wide = b.width === "full" ? "full" : "inset";
      return `<figure class="cs-img ${wide} reveal" style="--bg:${esc(b.background || "transparent")}">${zoomable(b.media, d)}${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ""}</figure>`;
    }
    case "gallery":
      return `<ul class="cs-gallery cols-${b.columns} reveal"${b.aspect ? ` style="--aspect:${esc(b.aspect)}"` : ""}>${b.items.map((it) => `<li>${zoomable(it.media, d)}${it.caption ? `<span class="cap">${esc(it.caption)}</span>` : ""}</li>`).join("")}</ul>`;
    case "video":
      return `<figure class="cs-video reveal ${b.media.width < b.media.height ? "portrait" : ""}">${video(b.media, d)}${b.caption ? `<figcaption>${esc(b.caption)}</figcaption>` : ""}</figure>`;
    case "imageText":
      return `<section class="cs-imgtext reveal ${b.side === "left" ? "left" : "right"}"><figure>${zoomable(b.media, d)}</figure><div><p class="eyebrow">${esc(b.label || "")}</p><h3 class="h3">${esc(b.title || "")}</h3>${(b.body || []).map((t) => `<p>${esc(t)}</p>`).join("")}</div></section>`;
    case "quote": return `<blockquote class="cs-quote reveal"><p>${esc(b.text)}</p><footer>${esc(b.attribution || "")}</footer></blockquote>`;
    case "divider": return `<hr class="cs-divider">`;
    default: return "";
  }
}

function caseStudy(p, i) {
  const d = 2, L = c.workPage.caseStudy, cs = p.caseStudy;
  const prev = published[(i - 1 + published.length) % published.length];
  const next = published[(i + 1) % published.length];
  const meta = [["client", p.client], ["year", p.year], ["role", cs.meta.role], ["timeline", cs.meta.timeline], ["focus", cs.meta.focus], ["tools", (cs.meta.tools || []).join(", ")]]
    .filter(([, v]) => v).map(([k, v]) => `<div><dt>${esc(L.metaLabels[k])}</dt><dd>${esc(v)}</dd></div>`).join("");
  const pr = p.presentation || {};
  const body = `
<article>
<section class="cs-head container">
  <p class="eyebrow"><a href="../">← ${esc(L.backLabel)}</a> · ${esc(L.eyebrowPrefix)} ${String(p.number).padStart(2, "0")}</p>
  <h1 class="display-sm">${esc(p.title)}</h1>
  <p class="lead">${esc(cs.intro)}</p>
  <dl class="meta">${meta}</dl>
  ${cs.liveUrl ? `<p><a class="pill pill-dark" href="${esc(cs.liveUrl)}" target="_blank" rel="noopener noreferrer">${esc(L.liveLabel)} ↗</a></p>` : ""}
</section>
<div class="container"><figure class="cs-cover" style="--bg:${esc(pr.background || "#e9e8e3")}">${zoomable(p.cover, d, { eager: true })}</figure></div>
<div class="container cs-body">
  ${cs.blocks.map((b) => block(b, d)).join("\n  ")}
  <section class="cs-text reveal"><p class="eyebrow">${esc(L.contributionLabel)}</p><div><h2 class="h2">${esc(L.mineLabel)}</h2><ul class="bullets">${cs.contribution.mine.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
  ${cs.contribution.team.length ? `<h2 class="h2">${esc(L.teamLabel)}</h2><ul class="bullets">${cs.contribution.team.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}</div></section>
</div>
<nav class="container cs-nav" aria-label="Projects">
  <a href="../${prev.slug}/"><span class="eyebrow">${esc(L.prevLabel)}</span><span class="h3">${esc(prev.title)}</span></a>
  <a href="../${next.slug}/" class="next"><span class="eyebrow">${esc(L.nextLabel)}</span><span class="h3">${esc(next.title)}</span></a>
</nav>
</article>`;
  return page({ d, current: "work", title: `${p.title} — ${name}`, description: cs.intro, body });
}

/* ---------- about ---------- */
function about() {
  const a = c.aboutPage, L = a.labels;
  const fmt = (ym) => (ym ? new Date(ym + "-01T00:00:00Z").toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" }) : L.present);
  const body = `
<section class="page-head container">
  <p class="eyebrow">${esc(a.label)}</p>
  <h1 class="display-sm">${esc(a.title)}</h1>
</section>
<section class="container about-bio">
  <div>${a.bio.map((t) => `<p class="lead">${esc(t)}</p>`).join("")}</div>
  <p><a class="pill" href="../${c.profile.cv.href.slice(1)}" download="${esc(c.profile.cv.fileName)}">${esc(c.profile.cv.label)}</a></p>
</section>
<section class="container section-tight" aria-labelledby="jr">
  <p class="eyebrow">${esc(L.journey)}</p><h2 id="jr" class="title">${esc(L.journeyTitle)}</h2>
  <ol class="journey">${c.about.journey.map((j) => `<li class="reveal"><p class="num">${esc(j.period)}</p><div><h3 class="h3">${esc(j.label)}</h3>
    <ul class="plain">${j.roles.map((r) => `<li><strong>${esc(r.title)}</strong>, ${esc(r.org)} <span class="muted">${esc(r.period)}</span></li>`).join("")}</ul>
    <p class="chips-label">${esc(L.pickedUp)}</p><ul class="chips">${j.pickedUp.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div></li>`).join("")}</ol>
</section>
<section class="container section-tight" aria-labelledby="ex">
  <p class="eyebrow">${esc(L.experience)}</p><h2 id="ex" class="sr-only">${esc(L.experience)}</h2>
  <ul class="timeline">${c.experience.map((e) => `<li class="reveal"><p class="num">${fmt(e.start)} – ${fmt(e.end)}</p><div><h3 class="h3">${esc(e.role)}${e.remote ? ` <span class="muted">(${esc(L.remote)})</span>` : ""}</h3><p class="sub">${esc(e.company)}</p>
    <ul class="bullets">${e.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul></div></li>`).join("")}</ul>
</section>
<section class="container section-tight" aria-labelledby="ed">
  <p class="eyebrow">${esc(L.education)}</p><h2 id="ed" class="sr-only">${esc(L.education)}</h2>
  <ul class="timeline">${c.education.map((e) => `<li class="reveal"><p class="num">${fmt(e.start)} – ${fmt(e.end)}</p><div><h3 class="h3">${esc(e.qualification)}</h3><p class="sub">${esc(e.institution)}</p>
    <ul class="bullets">${e.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul></div></li>`).join("")}</ul>
</section>
<section class="container section-tight" aria-labelledby="sk">
  <p class="eyebrow">${esc(L.skills)}</p><h2 id="sk" class="sr-only">${esc(L.skills)}</h2>
  <div class="skill-groups">${a.skillGroups.map((g) => `<div><h3 class="h3">${esc(g.name)}</h3><ul class="chips">${g.skills.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>`).join("")}
  <div><h3 class="h3">${esc(L.tools)}</h3><ul class="chips chips-dark">${c.toolkit.tools.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div></div>
</section>`;
  return page({ d: 1, current: "about", title: `${a.title} — ${name}`, description: a.intro, body });
}

/* ---------- contact ---------- */
function contact() {
  const k = c.contactPage, f = k.form, F = f.fields;
  const field = (id, label, type = "text", req = true, extra = "") => `<div class="field"><label for="${id}">${esc(label)}${req ? "" : ` <span class="muted">(${esc(f.optionalLabel)})</span>`}</label><input id="${id}" name="${id}" type="${type}" ${req ? "required" : ""} ${extra}><p class="err" id="${id}-err" role="alert" hidden></p></div>`;
  const select = (id, label, list) => `<div class="field"><label for="${id}">${esc(label)} <span class="muted">(${esc(f.optionalLabel)})</span></label><select id="${id}" name="${id}"><option value="">${esc(f.selectPlaceholder)}</option>${list.map((o) => `<option>${esc(o)}</option>`).join("")}</select></div>`;
  const body = `
<section class="page-head container">
  <p class="eyebrow">${esc(k.label)}</p>
  <h1 class="display-sm">${esc(k.title)}</h1>
</section>
<section class="container contact-grid">
  <dl class="contact-side">
    <div><dt>${esc(k.labels.email)}</dt><dd><a href="mailto:${esc(c.profile.email)}">${esc(c.profile.email)}</a></dd></div>
    <div><dt>${esc(k.labels.socials)}</dt><dd>${c.profile.socials.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`).join(", ")}</dd></div>
    <div><dt>${esc(k.labels.status)}</dt><dd><span class="dot" aria-hidden="true"></span> ${esc(c.profile.availability.label)}</dd></div>
  </dl>
  <form class="form" novalidate data-mailto="${esc(c.profile.email)}" data-subject="${esc(f.mailSubject)}">
    ${field("name", F.name, "text", true, 'autocomplete="name"')}
    ${field("email", F.email, "email", true, 'autocomplete="email"')}
    ${field("company", F.company, "text", false, 'autocomplete="organization"')}
    ${select("projectType", F.projectType, f.projectTypes)}
    ${select("budget", F.budget, f.budgets)}
    <div class="field"><label for="message">${esc(F.message)}</label><textarea id="message" name="message" rows="6" required minlength="20"></textarea><p class="err" id="message-err" role="alert" hidden></p></div>
    <p class="muted small">${esc(f.privacyNote)}</p>
    <button class="pill pill-dark" type="submit">${esc(f.submitLabel)}</button>
    <p class="form-note" role="status" hidden data-note></p>
  </form>
</section>
<script type="application/json" id="form-copy">${JSON.stringify({ name: f.errors.name, email: f.errors.email, message: f.errors.message })}</script>`;
  return page({ d: 1, current: "contact", title: `${k.title} — ${name}`, description: `Get in touch with ${name} about a product, brand or motion project.`, body });
}

/* ---------- write ---------- */
write("index.html", home());
write("work/index.html", work());
published.forEach((p, i) => write(`work/${p.slug}/index.html`, caseStudy(p, i)));
write("about/index.html", about());
write("contact/index.html", contact());
write("404.html", page({ d: 0, current: "", title: `Not found — ${name}`, description: "Page not found", body: `<section class="page-head container"><p class="eyebrow">404</p><h1 class="display-sm">Page not found</h1><p><a class="pill" href="./">Home</a></p></section>` }));
write("icon.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#111"/><text x="16" y="22" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="16" fill="#f4f3ef">P</text></svg>`);
write("robots.txt", "User-agent: *\nAllow: /\n");
console.log("pages:", 5 + published.length);
