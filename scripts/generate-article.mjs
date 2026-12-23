#!/usr/bin/env node
/**
 * Generate an on-brand SamSec article with Claude and publish it as a DRAFT
 * through the site's /api/articles endpoint.
 *
 * Usage:
 *   node scripts/generate-article.mjs --type research --topic "Your topic here"
 *   node scripts/generate-article.mjs --type notes --topic "..." --dry-run
 *
 * Flags:
 *   --type     research | notes | perspectives | adr   (default: research)
 *   --topic    What the article should be about          (required)
 *   --dry-run  Generate and print, but do NOT publish
 *   --site     Base URL (default: https://samsec.com.ng)
 *   --model    Claude model id (default: claude-opus-5-6)
 *   --effort   low | medium | high | xhigh | max         (default: high)
 *
 * Environment:
 *   ANTHROPIC_API_KEY     your Claude API key  (or run `ant auth login`)
 *   ARTICLES_API_TOKEN    the posting token you set on Cloudflare
 *
 * The endpoint always stores articles as draft: true, so nothing goes live
 * until you review it and flip the flag.
 */

import Anthropic from "@anthropic-ai/sdk";

const VALID_TYPES = ["research", "notes", "perspectives", "adr"];

function parseArgs(argv) {
  const args = { type: "research", site: "https://samsec.com.ng", model: "claude-opus-5-6", effort: "high", dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dry-run") args.dryRun = true;
    else if (a === "--type") args.type = argv[++i];
    else if (a === "--topic") args.topic = argv[++i];
    else if (a === "--site") args.site = argv[++i];
    else if (a === "--model") args.model = argv[++i];
    else if (a === "--effort") args.effort = argv[++i];
    else if (a === "--help" || a === "-h") args.help = true;
  }
  return args;
}

const HELP = `Generate an on-brand SamSec article with Claude and publish it as a draft.

  node scripts/generate-article.mjs --type research --topic "Your topic"

Flags: --type (research|notes|perspectives|adr)  --topic <text>  --dry-run
       --site <url>  --model <id>  --effort <low|medium|high|xhigh|max>
Env:   ANTHROPIC_API_KEY, ARTICLES_API_TOKEN`;

const SYSTEM_PROMPT = `You write technical articles for SamSec, a security-and-AI engineering practice founded by Samuel Omobusuyi. SamSec's work centers on AI security, autonomous agents with real-world tool access, attack-surface management for AI-native apps, and secure software engineering. SamSec Ops is its infrastructure-operations product.

Write in SamSec's house voice:
- Technical, precise, and grounded in concrete engineering reality. No marketing hype, no filler, no clickbait.
- Lead with a strong opening paragraph (no heading) that reframes the topic or states the stakes plainly. Then use "##" section headings, and "###" sub-headings only where they earn their place.
- Favor specifics: real command examples, architectural decisions, trade-offs, failure modes. Avoid vague generalities.
- Confident but not grandiose. State what is true, note what is unsolved.
- IMPORTANT: Never use em-dashes (—). Use commas, colons, or separate sentences instead.
- Do not include an H1 / "#" title in the body (the title lives in frontmatter).
- Markdown only. Relative links to SamSec pages are fine (e.g. [SamSec Ops](/samsec-ops)). Do not invent external URLs or citations.
- Target roughly 700 to 1100 words.

Return ONLY a single JSON object (no markdown fences, no commentary) with exactly these fields:
{
  "title": string,            // headline, no surrounding quotes
  "description": string,      // one-to-two sentence summary for the card and SEO
  "category": string,         // e.g. "AI Security", "Product Engineering", "Platform Strategy"
  "tags": string[],           // 2 to 4 concise tags
  "keyConcepts": string[],    // 2 to 4 core concepts (omit or [] if not applicable)
  "body": string              // the full article in Markdown, per the rules above
}`;

function extractJson(text) {
  // Strip accidental code fences, then grab the outermost JSON object.
  let t = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
  const start = t.indexOf("{");
  const end = t.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON object found in model output");
  return JSON.parse(t.slice(start, end + 1));
}

async function generate(client, args) {
  const response = await client.messages.create({
    model: args.model,
    max_tokens: 16000,
    thinking: { type: "adaptive" },
    output_config: { effort: args.effort },
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `Write a "${args.type}" article for SamSec about the following topic:\n\n${args.topic}`,
      },
    ],
  });

  if (response.stop_reason === "refusal") {
    const d = response.stop_details;
    throw new Error(`Claude declined to generate this article (category: ${d?.category ?? "unknown"}).`);
  }

  const text = response.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("")
    .trim();

  if (!text) throw new Error("Model returned no text output");
  return extractJson(text);
}

async function publish(args, article) {
  const token = process.env.ARTICLES_API_TOKEN;
  if (!token) throw new Error("ARTICLES_API_TOKEN is not set");

  const res = await fetch(`${args.site.replace(/\/$/, "")}/api/articles`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ type: args.type, ...article }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Publish failed (HTTP ${res.status}): ${data.error ?? "unknown error"}`);
  return data;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));

  if (args.help) { console.log(HELP); return; }
  if (!args.topic) { console.error("Error: --topic is required.\n\n" + HELP); process.exit(1); }
  if (!VALID_TYPES.includes(args.type)) {
    console.error(`Error: --type must be one of ${VALID_TYPES.join(", ")}`); process.exit(1);
  }

  // The SDK resolves credentials from ANTHROPIC_API_KEY or an `ant auth login` profile.
  const client = new Anthropic();

  console.error(`Generating a "${args.type}" article with ${args.model} (effort: ${args.effort})...`);
  const article = await generate(client, args);

  console.error(`\nTitle:       ${article.title}`);
  console.error(`Description: ${article.description}`);
  console.error(`Category:    ${article.category}`);
  console.error(`Tags:        ${(article.tags ?? []).join(", ")}`);
  console.error(`Body:        ~${article.body.split(/\s+/).length} words\n`);

  if (args.dryRun) {
    console.error("--dry-run: not publishing. Full article JSON below:\n");
    console.log(JSON.stringify({ type: args.type, ...article }, null, 2));
    return;
  }

  console.error("Publishing as a draft...");
  const result = await publish(args, article);
  console.error("\nPublished as DRAFT:");
  console.error(`  slug:   ${result.slug}`);
  console.error(`  path:   ${result.path}`);
  console.error(`  commit: ${result.commit}`);
  console.error(`\nReview it, then set draft: false to go live at ${args.site}/${args.type}/${result.slug}`);
}

main().catch((err) => {
  console.error(`\nError: ${err.message}`);
  process.exit(1);
});
