import { json } from "./utils";
import type { Env } from "./env";

export const CONTENT_TYPES = ["research", "notes", "perspectives", "adr"] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];

export interface Article {
  type: ContentType;
  slug: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  keyConcepts?: string[];
  body: string;
  date: string;
  draft: boolean;
  readingMinutes: number;
  createdAt: string;
}

// Metadata stored alongside each KV entry, so list() can build index pages
// without reading every value.
interface ArticleMeta {
  title: string;
  description: string;
  date: string;
  category: string;
  tags: string[];
  readingMinutes: number;
  draft: boolean;
}

function readingMinutes(body: string): number {
  return Math.max(1, Math.ceil(body.split(/\s+/).filter(Boolean).length / 200));
}

const SITE = "https://samsec.com.ng";

function kvKey(type: string, slug: string): string {
  return `post:${type}:${slug}`;
}

/**
 * POST /api/articles — publish an article to the KV store.
 *
 * The article goes live immediately: no git commit, no rebuild. The worker
 * serves it dynamically at /<type>/<slug>. Pass "draft": true to stage it
 * hidden instead (it still lives in KV but is not served publicly).
 */
export async function handleArticles(request: Request, env: Env): Promise<Response> {
  if (!env.ARTICLES_API_TOKEN) return json({ error: "Article publishing is not configured" }, 501);
  if (!env.ARTICLES_KV) return json({ error: "Article store (KV) is not bound" }, 501);
  if (!isAuthorized(request, env.ARTICLES_API_TOKEN)) return json({ error: "Unauthorized" }, 401);

  let payload: Record<string, unknown>;
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  const parsed = validate(payload);
  if ("error" in parsed) return json({ error: parsed.error }, 400);
  const input = parsed.value;

  const baseSlug = input.slug || slugify(input.title);
  if (!baseSlug) return json({ error: "Could not derive a valid slug from title/slug" }, 400);

  // Find a free slug within this type (avoid overwriting an existing article).
  let slug = baseSlug;
  for (let i = 2; i <= 6; i++) {
    const existing = await env.ARTICLES_KV.get(kvKey(input.type, slug));
    if (existing === null) break;
    if (i === 6) return json({ error: "A post with this slug already exists" }, 409);
    slug = `${baseSlug}-${i}`;
  }

  const now = new Date().toISOString();
  const article: Article = {
    type: input.type,
    slug,
    title: input.title,
    description: input.description,
    category: input.category || "General",
    tags: input.tags ?? [],
    keyConcepts: input.keyConcepts,
    body: input.body,
    date: input.date || now.slice(0, 10),
    draft: input.draft ?? false,
    readingMinutes: readingMinutes(input.body),
    createdAt: now,
  };

  const meta: ArticleMeta = {
    title: article.title,
    description: article.description,
    date: article.date,
    category: article.category,
    tags: article.tags,
    readingMinutes: article.readingMinutes,
    draft: article.draft,
  };

  await env.ARTICLES_KV.put(kvKey(article.type, slug), JSON.stringify(article), { metadata: meta });

  return json(
    {
      ok: true,
      slug,
      type: article.type,
      draft: article.draft,
      url: `${SITE}/${article.type}/${slug}`,
      message: article.draft
        ? "Saved as a hidden draft in KV. It is not served publicly until you set draft: false."
        : "Published live. It is viewable now at the url below.",
    },
    201,
  );
}

/** Read one article from KV. Returns null when missing. */
export async function getArticle(env: Env, type: string, slug: string): Promise<Article | null> {
  if (!env.ARTICLES_KV) return null;
  const raw = await env.ARTICLES_KV.get(kvKey(type, slug));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Article;
  } catch {
    return null;
  }
}

/** List published (non-draft) articles, newest first; optionally one type. */
export async function listArticles(env: Env, type?: string): Promise<Array<ArticleMeta & { type: string; slug: string }>> {
  if (!env.ARTICLES_KV) return [];
  const prefix = type ? `post:${type}:` : "post:";
  const out: Array<ArticleMeta & { type: string; slug: string }> = [];
  let cursor: string | undefined;
  do {
    const list = await env.ARTICLES_KV.list<ArticleMeta>({ prefix, cursor });
    for (const k of list.keys) {
      const m = k.metadata;
      if (!m || m.draft) continue;
      const [, t, s] = k.name.split(":");
      out.push({ ...m, type: t, slug: s });
    }
    cursor = list.list_complete ? undefined : list.cursor;
  } while (cursor);
  out.sort((a, b) => (a.date < b.date ? 1 : -1));
  return out;
}

// --- validation / auth helpers ---------------------------------------------

interface ValidInput {
  type: ContentType;
  title: string;
  description: string;
  body: string;
  category?: string;
  tags?: string[];
  keyConcepts?: string[];
  date?: string;
  slug?: string;
  draft?: boolean;
}

function validate(p: Record<string, unknown>): { value: ValidInput } | { error: string } {
  if (!isType(p.type)) return { error: `type must be one of: ${CONTENT_TYPES.join(", ")}` };
  if (!nonEmptyString(p.title)) return { error: "title is required" };
  if (!nonEmptyString(p.description)) return { error: "description is required" };
  if (!nonEmptyString(p.body)) return { error: "body is required" };
  if (p.tags !== undefined && !isStringArray(p.tags)) return { error: "tags must be an array of strings" };
  if (p.keyConcepts !== undefined && !isStringArray(p.keyConcepts)) return { error: "keyConcepts must be an array of strings" };
  if (p.date !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(String(p.date))) return { error: "date must be YYYY-MM-DD" };
  if (p.draft !== undefined && typeof p.draft !== "boolean") return { error: "draft must be a boolean" };
  if (p.slug !== undefined && (!nonEmptyString(p.slug) || slugify(p.slug) !== p.slug)) {
    return { error: "slug must be lowercase, hyphen-separated (a-z, 0-9, -)" };
  }
  return {
    value: {
      type: p.type,
      title: p.title.trim(),
      description: p.description.trim(),
      body: p.body,
      category: nonEmptyString(p.category) ? p.category.trim() : undefined,
      tags: isStringArray(p.tags) ? p.tags : undefined,
      keyConcepts: isStringArray(p.keyConcepts) ? p.keyConcepts : undefined,
      date: nonEmptyString(p.date) ? p.date : undefined,
      slug: nonEmptyString(p.slug) ? p.slug : undefined,
      draft: typeof p.draft === "boolean" ? p.draft : undefined,
    },
  };
}

function isAuthorized(request: Request, expected: string): boolean {
  const m = (request.headers.get("Authorization") || "").match(/^Bearer\s+(.+)$/i);
  const presented = m?.[1]?.trim();
  if (!presented) return false;
  return timingSafeEqual(presented, expected);
}

function timingSafeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const ab = enc.encode(a);
  const bb = enc.encode(b);
  if (ab.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ab.length; i++) diff |= ab[i]! ^ bb[i]!;
  return diff === 0;
}

function isType(v: unknown): v is ContentType {
  return typeof v === "string" && (CONTENT_TYPES as readonly string[]).includes(v);
}
function nonEmptyString(v: unknown): v is string {
  return typeof v === "string" && v.trim().length > 0;
}
function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === "string");
}
function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}
