export interface Env {
  ASSETS: Fetcher;
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  RESEND_AUDIENCE_ID?: string;
  TURNSTILE_SECRET_KEY?: string;

  // AI article publishing (POST /api/articles). See worker/articles.ts.
  ARTICLES_API_TOKEN?: string; // Bearer token callers must present.
  GITHUB_TOKEN?: string; // Fine-grained PAT with Contents: Read & Write on the repo.
  GITHUB_REPO?: string; // "owner/name". Defaults to bcode73/samsec-portfolio.
  GITHUB_BRANCH?: string; // Branch to commit to. Defaults to main.
}
