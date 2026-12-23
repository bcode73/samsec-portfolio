import { handleContact } from "./contact";
import { handleSubscribe } from "./subscribe";
import { handleArticles, getArticle, listArticles, CONTENT_TYPES } from "./articles";
import { renderArticlePage } from "./render";
import { json } from "./utils";
import type { Env } from "./env";

const SITE = "https://samsec.com.ng";
const ARTICLE_PATH = new RegExp(`^/(${CONTENT_TYPES.join("|")})/([^/]+)/?$`);

function escapeXml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "POST" && url.pathname === "/api/contact") {
      return handleContact(request, env);
    }

    if (request.method === "POST" && url.pathname === "/api/subscribe") {
      return handleSubscribe(request, env);
    }

    if (request.method === "POST" && url.pathname === "/api/articles") {
      return handleArticles(request, env);
    }

    // Read API: list published KV articles (optionally ?type=research). Used
    // by the section pages to show instantly-published posts.
    if (request.method === "GET" && url.pathname === "/api/articles") {
      const type = url.searchParams.get("type") ?? undefined;
      const items = await listArticles(env, type ?? undefined);
      return new Response(JSON.stringify({ items }), {
        headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
      });
    }

    if (url.pathname.startsWith("/api/")) {
      return json({ error: "Not found" }, 404);
    }

    // Sitemap: merge instantly-published KV articles into the static sitemap
    // so search engines can discover them.
    if (request.method === "GET" && url.pathname === "/sitemap.xml") {
      const assetRes = await env.ASSETS.fetch(request);
      const xml = await assetRes.text();
      const items = await listArticles(env);
      if (!items.length || !xml.includes("</urlset>")) {
        return new Response(xml, { headers: { "Content-Type": "application/xml" } });
      }
      const entries = items
        .map(
          (a) =>
            `<url><loc>${SITE}/${a.type}/${escapeXml(a.slug)}</loc><lastmod>${a.date}</lastmod><changefreq>monthly</changefreq><priority>0.6</priority></url>`,
        )
        .join("");
      return new Response(xml.replace("</urlset>", `${entries}</urlset>`), {
        headers: { "Content-Type": "application/xml" },
      });
    }

    // Instant articles: a /<type>/<slug> path that lives in KV is rendered
    // dynamically. Slugs not in KV fall through to the static site.
    if (request.method === "GET" || request.method === "HEAD") {
      const match = url.pathname.match(ARTICLE_PATH);
      if (match) {
        const [, type, rawSlug] = match;
        const slug = decodeURIComponent(rawSlug);
        const article = await getArticle(env, type, slug);
        if (article && !article.draft) {
          return new Response(renderArticlePage(article), {
            headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" },
          });
        }
      }
    }

    return env.ASSETS.fetch(request);
  },
};
