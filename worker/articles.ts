import { json } from "./utils";
import type { Env } from "./env";

const CONTENT_TYPES = ["research", "notes", "perspectives", "adr"] as const;
type ContentType = (typeof CONTENT_TYPES)[number];

const DEFAULT_REPO = "bcode73/samsec-portfolio";
const DEFAULT_BRANCH = "main";
const GITHUB_API = "https://api.github.com";
const USER_AGENT = "samsec-portfolio-worker";

interface ArticlePayload {
  type: ContentType;
  title: string;
  description: string;
  body: string;
  category?: string;
  tags?: string[];
  keyConcepts?: string[];
  difficulty?: "Beginner" | "Intermediate" | "Advanced";
  date?: string;
  slug?: string;
  // ADR-only extras.
  number?: string;
  status?: "Proposed" | "Accepted" | "Superseded" | "Deprecated";
  relatedDecisions?: string[];
}

/**
 * POST /api/articles — create a new article (MDX) from AI-generated JSON.
 *
 * The site is a static export, so there is no live content store to write to.
 * Instead this endpoint commits a new `.mdx` file to the GitHub repo via the
 * Contents API; the push triggers Cloudflare's auto-deploy and the article
 * rebuilds through the normal pipeline.
 *
 * Articles are ALWAYS created with `draft: true` — they stay hidden in
 * production until a human flips the flag. This endpoint cannot publish a
 * live article on its own, by design.
 */
export async function handleArticles(request: Request, env: Env): Promise<Response> {
  // --- Auth -----------------------------------------------------------------
  if (!env.ARTICLES_API_TOKEN) {
    return json({ error: "Article publishing is not configured" }, 501);
  }
  if (!env.GITHUB_TOKEN) {
    return json({ error: "Article publishing is not configured (missing GitHub token)" }, 501);
  }
  if (!isAuthorized(request, env.ARTICLES_API_TOKEN)) {
    return json({ error: "Unauthorized" }, 401);
  }

  // --- Parse + validate -----------------------------------------------------
  let payload: Record<string, unknown>;
  try {
    payload = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  const parsed = validate(payload);
  if ("error" in parsed) {
    return json({ error: parsed.error }, 400);
  }
  const article = parsed.value;

  // --- Resolve repo target --------------------------------------------------
  const repo = env.GITHUB_REPO || DEFAULT_REPO;
  const branch = env.GITHUB_BRANCH || DEFAULT_BRANCH;

  const baseSlug = article.slug || slugify(article.title);
  if (!baseSlug) {
    return json({ error: "Could not derive a valid slug from title/slug" }, 400);
  }

  // --- Find a free slug (avoid overwriting an existing file) ---------------
  let slug = baseSlug;
  let path = filePath(article.type, slug);
  for (let i = 2; i <= 6; i++) {
    const exists = await fileExists(repo, branch, path, env.GITHUB_TOKEN);
    if (exists === null) {
      return json({ error: "Could not reach GitHub to check for an existing file" }, 502);
    }
    if (!exists) break;
    slug = `${baseSlug}-${i}`;
    path = filePath(article.type, slug);
    if (i === 6) {
      return json({ error: "A file with this slug already exists" }, 409);
    }
  }

  // --- Build the MDX file + commit -----------------------------------------
  const mdx = buildMdx(article, slug);
  const commit = await commitFile(repo, branch, path, mdx, article.title, env.GITHUB_TOKEN);
  if (!commit.ok) {
    return json({ error: "Failed to commit article", detail: commit.detail }, 502);
  }

  return json(
    {
      ok: true,
      slug,
      type: article.type,
      path,
      draft: true,
      commit: commit.sha,
      message:
        "Article committed as a draft. It will build on the next deploy and stays hidden in production until you set draft: false.",
    },
    201,
  );
}

// --- Helpers ----------------------------------------------------------------

function isAuthorized(request: Request, expected: string): boolean {
  const header = request.headers.get("Authorization") || "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  const presented = match?.[1]?.trim();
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

type Validated = { value: ArticlePayload } | { error: string };

function validate(p: Record<string, unknown>): Validated {
  if (!isType(p.type)) {
    return { error: `type must be one of: ${CONTENT_TYPES.join(", ")}` };
  }
  if (!nonEmptyString(p.title)) return { error: "title is required" };
  if (!nonEmptyString(p.description)) return { error: "description is required" };
  if (!nonEmptyString(p.body)) return { error: "body is required" };

  if (p.tags !== undefined && !isStringArray(p.tags)) {
    return { error: "tags must be an array of strings" };
  }
  if (p.keyConcepts !== undefined && !isStringArray(p.keyConcepts)) {
    return { error: "keyConcepts must be an array of strings" };
  }
  if (p.relatedDecisions !== undefined && !isStringArray(p.relatedDecisions)) {
    return { error: "relatedDecisions must be an array of strings" };
  }
  if (p.date !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(String(p.date))) {
    return { error: "date must be in YYYY-MM-DD format" };
  }
  if (p.slug !== undefined) {
    if (!nonEmptyString(p.slug) || slugify(p.slug) !== p.slug) {
      return { error: "slug must be lowercase, hyphen-separated (a-z, 0-9, -)" };
    }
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
      difficulty: isDifficulty(p.difficulty) ? p.difficulty : undefined,
      date: nonEmptyString(p.date) ? p.date : undefined,
      slug: nonEmptyString(p.slug) ? p.slug : undefined,
      number: nonEmptyString(p.number) ? p.number.trim() : undefined,
      status: isStatus(p.status) ? p.status : undefined,
      relatedDecisions: isStringArray(p.relatedDecisions) ? p.relatedDecisions : undefined,
    },
  };
}

function isType(v: unknown): v is ContentType {
  return typeof v === "string" && (CONTENT_TYPES as readonly string[]).includes(v);
}
function isDifficulty(v: unknown): v is ArticlePayload["difficulty"] {
  return v === "Beginner" || v === "Intermediate" || v === "Advanced";
}
function isStatus(v: unknown): v is ArticlePayload["status"] {
  return v === "Proposed" || v === "Accepted" || v === "Superseded" || v === "Deprecated";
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

function filePath(type: ContentType, slug: string): string {
  return `src/content/${type}/${slug}.mdx`;
}

function yamlString(value: string): string {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

function yamlArray(values: string[]): string {
  return `[${values.map(yamlString).join(", ")}]`;
}

function buildMdx(a: ArticlePayload, _slug: string): string {
  const date = a.date || new Date().toISOString().slice(0, 10);
  const lines: string[] = ["---"];
  lines.push(`title: ${yamlString(a.title)}`);
  lines.push(`description: ${yamlString(a.description)}`);
  lines.push(`date: ${yamlString(date)}`);
  lines.push(`category: ${yamlString(a.category || "General")}`);
  lines.push(`tags: ${yamlArray(a.tags ?? [])}`);
  if (a.keyConcepts && a.keyConcepts.length > 0) {
    lines.push(`keyConcepts: ${yamlArray(a.keyConcepts)}`);
  }
  if (a.difficulty) {
    lines.push(`difficulty: ${yamlString(a.difficulty)}`);
  }
  if (a.type === "adr") {
    if (a.number) lines.push(`number: ${yamlString(a.number)}`);
    lines.push(`status: ${yamlString(a.status || "Proposed")}`);
    if (a.relatedDecisions && a.relatedDecisions.length > 0) {
      lines.push(`relatedDecisions: ${yamlArray(a.relatedDecisions)}`);
    }
  }
  // Always a draft — this endpoint cannot publish a live article.
  lines.push("draft: true");
  lines.push("---");
  lines.push("");
  lines.push(a.body.trim());
  lines.push("");
  return lines.join("\n");
}

function base64(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function ghHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "User-Agent": USER_AGENT,
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

/** Returns true/false, or null if the check itself failed. */
async function fileExists(
  repo: string,
  branch: string,
  path: string,
  token: string,
): Promise<boolean | null> {
  const url = `${GITHUB_API}/repos/${repo}/contents/${encodePath(path)}?ref=${encodeURIComponent(branch)}`;
  const res = await fetch(url, { headers: ghHeaders(token) });
  if (res.status === 404) return false;
  if (res.ok) return true;
  return null;
}

async function commitFile(
  repo: string,
  branch: string,
  path: string,
  contents: string,
  title: string,
  token: string,
): Promise<{ ok: true; sha?: string } | { ok: false; detail: string }> {
  const url = `${GITHUB_API}/repos/${repo}/contents/${encodePath(path)}`;
  const res = await fetch(url, {
    method: "PUT",
    headers: { ...ghHeaders(token), "Content-Type": "application/json" },
    body: JSON.stringify({
      message: `content: add draft "${title}" via API`,
      content: base64(contents),
      branch,
    }),
  });
  if (!res.ok) {
    let detail = `GitHub responded ${res.status}`;
    try {
      const body = (await res.json()) as { message?: string };
      if (body?.message) detail = body.message;
    } catch {
      /* ignore */
    }
    return { ok: false, detail };
  }
  const body = (await res.json()) as { commit?: { sha?: string } };
  return { ok: true, sha: body.commit?.sha };
}

function encodePath(path: string): string {
  return path
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}
