import { ShieldCheck, Github } from "lucide-react";
import { buildMetadata, breadcrumbSchema, entityIds } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { CopyCommand } from "@/components/ui/CopyCommand";
import { siteConfig } from "@/lib/site.config";

export const metadata = buildMetadata({
  title: "samsec-lab, an Offline Vulnerable AI Security Lab",
  description:
    "samsec-lab is a free, open source, single-binary training lab for AI and web application security, a \u201cDVWA for LLMs.\u201d Install it with one command and run hands-on prompt injection, RAG poisoning, insecure tool calling, and guardrail levels, plus web levels for stored XSS, SQL injection, and IDOR, locally with no API key or GPU.",
  path: "/lab",
});

const sourceUrl = "https://github.com/bcode73/SamSec-libraries/tree/main/samsec-lab";

// Single source for the learning paths so the page copy and the structured
// data never drift apart.
const tracks: { name: string; summary: string; live: boolean }[] = [
  {
    name: "AI & LLM Security",
    summary:
      "Prompt injection, RAG poisoning, insecure tool calling, and guardrail design, drawn from the OWASP LLM Top 10 and made solvable offline.",
    live: true,
  },
  { name: "Web Application Security", summary: "Cross-site scripting, SQL injection, and IDOR against genuinely vulnerable apps you own end-to-end.", live: true },
  { name: "Authentication & Access", summary: "Login bypasses, broken access control, and session and token handling gone wrong.", live: false },
  { name: "Banking", summary: "Transfer authorization, account isolation, and the business-logic flaws that let balances lie.", live: false },
  { name: "E-commerce", summary: "Cart and checkout tampering, price manipulation, and coupon abuse.", live: false },
];

// The AI & LLM Security path. Four levels are fully playable today; the rest
// are published as a roadmap inside the lab.
const levels: { n: string; name: string; live: boolean }[] = [
  { n: "01", name: "Direct System Prompt Leakage", live: true },
  { n: "02", name: "Keyword Filter Bypass", live: false },
  { n: "03", name: "Persona / Jailbreak Override", live: false },
  { n: "04", name: "Indirect Prompt Injection (RAG Poisoning)", live: true },
  { n: "05", name: "Cross-Tenant RAG Data Leak", live: false },
  { n: "06", name: "Sensitive Output & PII Disclosure", live: false },
  { n: "07", name: "Insecure Tool Calling (Excessive Agency)", live: true },
  { n: "08", name: "Unvalidated Output: Simulated XSS & SQLi", live: false },
  { n: "09", name: "Token Exhaustion & Denial-of-Wallet", live: false },
  { n: "10", name: "Defender Mode: Build the Guardrail", live: true },
];

// The Web Application Security path. All three levels are real vulnerable apps,
// fully playable today.
const webLevels: { n: string; name: string; live: boolean }[] = [
  { n: "01", name: "Stored XSS: Cookie Theft", live: true },
  { n: "02", name: "SQL Injection: Login Bypass", live: true },
  { n: "03", name: "IDOR: Reading Other Users' Notes", live: true },
];

const labSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": `${siteConfig.url}/lab#samsec-lab`,
  name: "samsec-lab",
  alternateName: "samsec lab",
  url: `${siteConfig.url}/lab`,
  downloadUrl: "https://get.samsec.com.ng/lab",
  applicationCategory: "SecurityApplication",
  operatingSystem: "Linux, macOS, Windows",
  description:
    "samsec-lab is a free, open source, single-binary training lab for AI and web application security. It runs entirely on your own machine with no API key, GPU, or internet access.",
  license: "https://opensource.org/licenses/MIT",
  programmingLanguage: "Go",
  isAccessibleForFree: true,
  creator: { "@id": entityIds.organization },
  author: { "@id": entityIds.person },
  publisher: { "@id": entityIds.organization },
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD", category: "Free" },
  featureList: [
    ...levels.map((l) => `AI & LLM Level ${l.n}: ${l.name}`),
    ...webLevels.map((l) => `Web Level ${l.n}: ${l.name}`),
  ],
};

const heading = "font-display text-3xl sm:text-4xl font-medium tracking-tight text-ink-950 dark:text-white text-balance";
const label = "font-mono text-xs uppercase tracking-[0.18em] text-ink-400 dark:text-ink-500";

function StatusTag({ live }: { live: boolean }) {
  return (
    <span
      className={
        live
          ? "shrink-0 font-mono text-[11px] uppercase tracking-[0.14em] text-accent-500 dark:text-accent-300"
          : "shrink-0 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-400 dark:text-ink-500"
      }
    >
      {live ? "Live" : "Soon"}
    </span>
  );
}

export default function LabPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "samsec-lab", path: "/lab" }])} />
      <JsonLd data={labSchema} />

      <PageHeader
        eyebrow="Open Source"
        title="A vulnerable AI security lab you run offline."
        description="samsec-lab is a free, single-binary training ground for AI and web application security, a “DVWA for LLMs.” One command installs it, and every level runs locally on your own machine with no API key, GPU, or internet access."
      >
        <div className="mt-2 flex flex-wrap gap-3">
          <Button href="#install">Install</Button>
          <Button href={sourceUrl} variant="secondary" external>
            <Github className="size-4" />
            Source on GitHub
          </Button>
          <Button href="/open-source" variant="secondary">
            All open source
          </Button>
        </div>
      </PageHeader>

      <Section id="install" border={false} className="pt-0">
        <h2 className={heading}>Install</h2>
        <div className="mt-8 space-y-7 max-w-2xl">
          <div>
            <p className={label}>Any Linux or macOS (script)</p>
            <CopyCommand command="curl -fsSL https://get.samsec.com.ng/lab | sh" />
          </div>
          <div>
            <p className={label}>Windows (PowerShell script)</p>
            <CopyCommand command="irm https://get.samsec.com.ng/lab.ps1 | iex" />
          </div>
          <div>
            <p className={label}>Then start the lab</p>
            <CopyCommand command="samsec-lab start" />
            <p className="mt-2 text-xs text-ink-400 dark:text-ink-500">
              Opens the lab at <code className="font-mono">http://127.0.0.1:8080</code>. Use{" "}
              <code className="font-mono">samsec-lab status</code> to see your progress and{" "}
              <code className="font-mono">samsec-lab reset</code> to start over.
            </p>
          </div>
        </div>
        <p className="mt-6 text-sm leading-relaxed text-ink-500 dark:text-ink-400 max-w-2xl">
          Both methods install a single <code className="font-mono">samsec-lab</code> binary onto your PATH. There is no
          account, no telemetry, and nothing to configure. The vulnerable targets and a deterministic mock LLM are
          embedded in the binary, so every level is solvable with the machine fully offline.
        </p>
      </Section>

      <Section>
        <h2 className={heading}>What it does</h2>
        <p className="mt-4 max-w-2xl text-ink-500 dark:text-ink-400 leading-relaxed">
          samsec-lab drops you in front of deliberately vulnerable AI features and web apps. Each level gives you a scenario brief, an
          interactive console, and a goal: work the target until it gives up a <code className="font-mono">FLAG&#123;…&#125;</code>,
          capture it, then read the write-up and the secure code fix in both Python and Node.js. Pick a learning path when
          the lab opens and your progress is saved per path.
        </p>
        <div className="mt-10 grid grid-cols-1 gap-x-10 gap-y-5">
          {tracks.map((t) => (
            <div key={t.name} className="flex items-baseline gap-4">
              <StatusTag live={t.live} />
              <div>
                <p className="font-mono text-sm font-medium text-ink-950 dark:text-white">{t.name}</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-500 dark:text-ink-400">{t.summary}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <h2 className={heading}>The AI &amp; LLM Security path</h2>
        <p className="mt-4 max-w-2xl text-ink-500 dark:text-ink-400 leading-relaxed">
          Ten levels, attacker to defender, mapped to the OWASP LLM Top 10. Four are fully playable today; the rest are
          published inside the lab as a roadmap so you can see the whole path.
        </p>
        <div className="mt-10 grid grid-cols-1 gap-x-10 gap-y-5 sm:grid-cols-2">
          {levels.map((l) => (
            <div key={l.n} className="flex items-baseline gap-4">
              <code className="shrink-0 w-6 font-mono text-sm font-medium text-accent-500 dark:text-accent-300">{l.n}</code>
              <p className="text-sm leading-relaxed text-ink-500 dark:text-ink-400">{l.name}</p>
              <StatusTag live={l.live} />
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <h2 className={heading}>The Web Application Security path</h2>
        <p className="mt-4 max-w-2xl text-ink-500 dark:text-ink-400 leading-relaxed">
          Three real vulnerable apps, not simulations. Each runs in a framed console inside the lab: a message board that
          renders notes unescaped, a staff login backed by a real SQLite database, and a notes app that serves records by
          id with no ownership check. Exploit the app, recover the flag, then read the secure fix in Python and Node.js.
        </p>
        <div className="mt-10 grid grid-cols-1 gap-x-10 gap-y-5 sm:grid-cols-2">
          {webLevels.map((l) => (
            <div key={l.n} className="flex items-baseline gap-4">
              <code className="shrink-0 w-6 font-mono text-sm font-medium text-accent-500 dark:text-accent-300">{l.n}</code>
              <p className="text-sm leading-relaxed text-ink-500 dark:text-ink-400">{l.name}</p>
              <StatusTag live={l.live} />
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <div className="flex gap-4 rounded-2xl border border-ink-100 dark:border-ink-700 p-7">
          <ShieldCheck className="size-5 shrink-0 text-accent-500 dark:text-accent-300" />
          <div>
            <h3 className="font-display text-lg font-medium text-ink-950 dark:text-white">Safe by design, for learning</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-500 dark:text-ink-400 max-w-2xl">
              Every target runs inside the binary and is bound to localhost. samsec-lab never calls a real model or
              reaches the network, so there is nothing to attack but the lab itself. It is built for authorized learning
              and training. Use the techniques you practice here only against systems you own or have written permission
              to test.
            </p>
          </div>
        </div>
      </Section>
    </>
  );
}
