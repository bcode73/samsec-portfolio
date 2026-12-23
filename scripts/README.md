# Scripts

## `generate-article.mjs` — AI article publisher

Generates an on-brand SamSec article with Claude and publishes it as a **draft**
through the site's `/api/articles` endpoint. Drafts are hidden on the live site
until you review one and set `draft: false`.

### Setup

Two credentials are needed:

- **`ANTHROPIC_API_KEY`** — your Claude API key. Get one at
  <https://platform.claude.com>, or run `ant auth login` (the Anthropic CLI:
  <https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart>) and the
  SDK picks it up automatically.
- **`ARTICLES_API_TOKEN`** — the same posting token set as a secret on the
  Cloudflare worker.

```bash
export ANTHROPIC_API_KEY=sk-ant-...   # or: ant auth login
export ARTICLES_API_TOKEN=...
```

### Usage

```bash
# Generate and publish a draft
node scripts/generate-article.mjs --type research --topic "Prompt injection in CI/CD pipelines"

# Or via the npm script
npm run article -- --type notes --topic "Hardening SSH for autonomous agents"

# Preview without publishing
node scripts/generate-article.mjs --type perspectives --topic "..." --dry-run
```

| Flag | Default | Notes |
|------|---------|-------|
| `--type` | `research` | `research` \| `notes` \| `perspectives` \| `adr` |
| `--topic` | *(required)* | What the article is about |
| `--dry-run` | off | Generate and print, do not publish |
| `--site` | `https://samsec.com.ng` | Target site base URL |
| `--model` | `claude-opus-5-6` | Claude model id |
| `--effort` | `high` | `low` \| `medium` \| `high` \| `xhigh` \| `max` |

### After publishing

The draft lands in `src/content/<type>/<slug>.mdx` on `main`. Review it, set
`draft: false`, commit, and it goes live at `https://samsec.com.ng/<type>/<slug>`
on the next build.
