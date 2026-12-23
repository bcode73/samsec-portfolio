import { Marked } from "marked";
import type { Article } from "./articles";

const SITE = "https://samsec.com.ng";
const AUTHOR = "Samuel Omobusuyi";

const SECTION_LABELS: Record<string, string> = {
  research: "Research",
  notes: "Notes",
  perspectives: "Perspectives",
  adr: "Decision Record",
};

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function readingTime(body: string): number {
  return Math.max(1, Math.ceil(body.split(/\s+/).filter(Boolean).length / 200));
}

function formatDate(iso: string): string {
  const d = new Date(iso + (iso.length === 10 ? "T00:00:00Z" : ""));
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

// Render Markdown to HTML, adding ids to headings for anchor links.
function renderMarkdown(body: string): string {
  const md = new Marked({ gfm: true, breaks: false });
  md.use({
    renderer: {
      heading(token) {
        const inner = this.parser.parseInline(token.tokens);
        const id = slugifyHeading(token.text);
        return `<h${token.depth} id="${id}">${inner}</h${token.depth}>\n`;
      },
    },
  });
  return md.parse(body, { async: false }) as string;
}

export function renderArticlePage(article: Article): string {
  const label = SECTION_LABELS[article.type] ?? "Article";
  const url = `${SITE}/${article.type}/${article.slug}`;
  const minutes = readingTime(article.body);
  const date = article.date;
  const bodyHtml = renderMarkdown(article.body);

  const tagsHtml = (article.tags ?? [])
    .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
    .join("");

  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.description,
    datePublished: date,
    dateModified: date,
    author: { "@type": "Person", name: AUTHOR, url: SITE },
    publisher: { "@type": "Organization", name: "SamSec", url: SITE },
    mainEntityOfPage: url,
    keywords: (article.tags ?? []).join(", "),
  }).replace(/</g, "\\u003c");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(article.title)} — SamSec</title>
<meta name="description" content="${escapeHtml(article.description)}" />
<link rel="canonical" href="${url}" />
<meta property="og:type" content="article" />
<meta property="og:title" content="${escapeHtml(article.title)}" />
<meta property="og:description" content="${escapeHtml(article.description)}" />
<meta property="og:url" content="${url}" />
<meta property="article:published_time" content="${date}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="robots" content="index, follow" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Geist:wght@400;500;600&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet" />
<script type="application/ld+json">${jsonLd}</script>
<style>
:root{
  --paper:#fcfcfb;--ink-950:#0a0a0b;--ink-900:#111113;--ink-700:#26262b;--ink-500:#56565f;
  --ink-400:#7a7a84;--ink-200:#c9c9d0;--ink-100:#e7e7ea;--ink-50:#f5f5f7;
  --accent:#1e3a8a;--accent-light:#3f63b8;
  --bg:var(--paper);--fg:var(--ink-900);--muted:var(--ink-500);--border:var(--ink-100);--link:var(--accent);--code-bg:var(--ink-50);
  --font-sans:"Geist",ui-sans-serif,system-ui,-apple-system,sans-serif;
  --font-mono:"Geist Mono",ui-monospace,SFMono-Regular,monospace;
  --font-display:"Fraunces",ui-serif,Georgia,serif;
}
@media (prefers-color-scheme: dark){
  :root{--bg:var(--ink-950);--fg:var(--ink-50);--muted:var(--ink-400);--border:var(--ink-700);--link:var(--accent-light);--code-bg:var(--ink-900);}
}
*{box-sizing:border-box}
html{-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--fg);font-family:var(--font-sans);line-height:1.7;font-size:18px}
a{color:var(--link);text-decoration:none}
a:hover{text-decoration:underline}
.wrap{max-width:720px;margin:0 auto;padding:0 24px}
header.site{border-bottom:1px solid var(--border)}
header.site .wrap{display:flex;align-items:center;justify-content:space-between;height:64px}
.brand{font-family:var(--font-display);font-weight:600;font-size:20px;color:var(--fg)}
nav.site a{color:var(--muted);font-size:14px;margin-left:20px}
nav.site a:hover{color:var(--fg);text-decoration:none}
main{padding:56px 0 72px}
.eyebrow{font-size:13px;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);margin:0 0 16px}
.eyebrow a{color:var(--muted)}
h1.title{font-family:var(--font-display);font-weight:600;font-size:40px;line-height:1.15;letter-spacing:-.01em;margin:0 0 20px}
.lede{font-size:21px;line-height:1.5;color:var(--muted);margin:0 0 24px}
.tags{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 40px}
.tag{font-size:12px;color:var(--muted);border:1px solid var(--border);border-radius:999px;padding:3px 11px}
.prose{font-size:18px}
.prose h2{font-family:var(--font-display);font-weight:600;font-size:27px;line-height:1.25;margin:48px 0 16px;scroll-margin-top:80px}
.prose h3{font-weight:600;font-size:20px;margin:36px 0 12px;scroll-margin-top:80px}
.prose p{margin:0 0 20px}
.prose ul,.prose ol{margin:0 0 20px;padding-left:24px}
.prose li{margin:0 0 8px}
.prose a{text-decoration:underline;text-underline-offset:2px}
.prose blockquote{margin:24px 0;padding:4px 0 4px 20px;border-left:3px solid var(--accent);color:var(--muted);font-style:italic}
.prose code{font-family:var(--font-mono);font-size:.88em;background:var(--code-bg);border:1px solid var(--border);border-radius:4px;padding:2px 6px}
.prose pre{background:var(--code-bg);border:1px solid var(--border);border-radius:8px;padding:16px 18px;overflow:auto;margin:0 0 24px}
.prose pre code{background:none;border:none;padding:0;font-size:14px;line-height:1.6}
.prose hr{border:none;border-top:1px solid var(--border);margin:40px 0}
.prose img{max-width:100%;height:auto;border-radius:8px}
footer.site{border-top:1px solid var(--border);margin-top:64px}
footer.site .wrap{padding-top:28px;padding-bottom:40px;color:var(--muted);font-size:14px}
footer.site a{color:var(--muted)}
.backlink{display:inline-block;margin-top:40px;font-size:15px}
@media (max-width:640px){h1.title{font-size:31px}body{font-size:17px}main{padding:40px 0 56px}}
</style>
</head>
<body>
<header class="site">
  <div class="wrap">
    <a class="brand" href="${SITE}">SamSec</a>
    <nav class="site">
      <a href="${SITE}/research">Research</a>
      <a href="${SITE}/notes">Notes</a>
      <a href="${SITE}/perspectives">Perspectives</a>
      <a href="${SITE}/open-source">Open Source</a>
    </nav>
  </div>
</header>
<main>
  <div class="wrap">
    <article>
      <p class="eyebrow"><a href="${SITE}/${article.type}">${label}</a> &middot; ${formatDate(date)} &middot; ${minutes} min read</p>
      <h1 class="title">${escapeHtml(article.title)}</h1>
      <p class="lede">${escapeHtml(article.description)}</p>
      ${tagsHtml ? `<div class="tags">${tagsHtml}</div>` : ""}
      <div class="prose">${bodyHtml}</div>
      <a class="backlink" href="${SITE}/${article.type}">&larr; All ${label}</a>
    </article>
  </div>
</main>
<footer class="site">
  <div class="wrap">
    &copy; ${new Date().getUTCFullYear()} ${AUTHOR} &middot; <a href="${SITE}">samsec.com.ng</a>
  </div>
</footer>
</body>
</html>`;
}
