export interface Env {
  ASSETS: Fetcher;
  RESEND_API_KEY?: string;
  CONTACT_TO_EMAIL?: string;
  RESEND_AUDIENCE_ID?: string;
  TURNSTILE_SECRET_KEY?: string;

  // AI / instant article publishing (see worker/articles.ts, worker/render.ts).
  ARTICLES_API_TOKEN?: string; // Bearer token callers must present to POST /api/articles.
  ARTICLES_KV?: KVNamespace; // Key-value store the articles live in (instant publish).
}
