import { ShieldCheck } from "lucide-react";
import { buildMetadata, breadcrumbSchema, entityIds } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { Section } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { CopyCommand } from "@/components/ui/CopyCommand";
import { siteConfig } from "@/lib/site.config";

export const metadata = buildMetadata({
  title: "SamSec CLI, Open Source Security Tools",
  description:
    "SamSec is a free, open source command line toolkit for authorized external reconnaissance and web and API security testing. Install it on Linux, macOS, or Windows with one command.",
  path: "/tools",
});

// Single source for the command list so the page copy and the structured data
// never drift apart.
const commands: { name: string; summary: string }[] = [
  { name: "report", summary: "Graded A to F external posture report as HTML or PDF" },
  { name: "recon", summary: "DNS records, subdomains, and open ports in one sweep" },
  { name: "enum", summary: "Resolve a subdomain wordlist against DNS" },
  { name: "probe", summary: "HTTP probe with technology fingerprinting" },
  { name: "fuzz", summary: "Content and endpoint discovery against a web root" },
  { name: "perms", summary: "DNS permutation with wildcard filtering" },
  { name: "api", summary: "API weakness scan with gated, audited exploitation" },
  { name: "proxy", summary: "Intercepting HTTP/HTTPS proxy with history, live edit, and AI request rewrite" },
  { name: "repeat", summary: "Replay and modify a request captured by the proxy" },
  { name: "ai", summary: "Choose from ten AI providers and save your key for proxy and repeat" },
  { name: "scan", summary: "Port scan with service fingerprinting and banner grabbing" },
  { name: "tlsscan", summary: "TLS versions, ciphers, and certificate review" },
  { name: "audit", summary: "HTTP security headers and TLS configuration" },
  { name: "takeover", summary: "Find dangling CNAMEs open to subdomain takeover" },
  { name: "secrets", summary: "Search a directory for leaked credentials" },
  { name: "scope", summary: "Check targets against an engagement scope file" },
];

const cliSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": `${siteConfig.url}/tools#samsec-cli`,
  name: "SamSec CLI",
  alternateName: "samsec",
  url: `${siteConfig.url}/tools`,
  downloadUrl: "https://get.samsec.com.ng",
  applicationCategory: "SecurityApplication",
  operatingSystem: "Linux, macOS, Windows",
  description:
    "SamSec is a free, open source command line toolkit for authorized external reconnaissance and web and API security testing.",
  license: "https://opensource.org/licenses/MIT",
  programmingLanguage: "Go",
  isAccessibleForFree: true,
  creator: { "@id": entityIds.organization },
  author: { "@id": entityIds.person },
  publisher: { "@id": entityIds.organization },
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD", category: "Free" },
  featureList: commands.map((c) => `samsec ${c.name}: ${c.summary}`),
};

const heading = "font-display text-3xl sm:text-4xl font-medium tracking-tight text-ink-950 dark:text-white text-balance";
const label = "font-mono text-xs uppercase tracking-[0.18em] text-ink-400 dark:text-ink-500";

export default function ToolsPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Tools", path: "/tools" }])} />
      <JsonLd data={cliSchema} />

      <PageHeader
        eyebrow="Open Source"
        title="The SamSec CLI is now open source."
        description="A free command line toolkit for authorized external reconnaissance and web and API security testing. One command installs it on Linux, macOS, or Windows, and every scan runs on your own machine."
      >
        <div className="mt-2 flex flex-wrap gap-3">
          <Button href="#install">Install</Button>
          <Button href="/open-source" variant="secondary">
            All open source
          </Button>
        </div>
      </PageHeader>

      <Section id="install" border={false} className="pt-0">
        <h2 className={heading}>Install</h2>
        <div className="mt-8 space-y-7 max-w-2xl">
          <div>
            <p className={label}>Debian, Ubuntu, Kali (APT)</p>
            <CopyCommand
              command={`curl -fsSL https://get.samsec.com.ng/apt/key.asc | sudo gpg --dearmor -o /usr/share/keyrings/samsec.gpg
echo "deb [signed-by=/usr/share/keyrings/samsec.gpg] https://get.samsec.com.ng/apt stable main" | sudo tee /etc/apt/sources.list.d/samsec.list
sudo apt update && sudo apt install samsec`}
            />
            <p className="mt-2 text-xs text-ink-400 dark:text-ink-500">
              After this one-time setup, <code className="font-mono">apt upgrade</code> keeps samsec current.
            </p>
          </div>
          <div>
            <p className={label}>macOS and Linux (Homebrew)</p>
            <CopyCommand command="brew install https://get.samsec.com.ng/brew/samsec.rb" />
          </div>
          <div>
            <p className={label}>Windows (Scoop)</p>
            <CopyCommand command="scoop install https://get.samsec.com.ng/scoop/samsec.json" />
          </div>
          <div>
            <p className={label}>Any Linux or macOS (script)</p>
            <CopyCommand command="curl -fsSL https://get.samsec.com.ng | sh" />
          </div>
          <div>
            <p className={label}>Windows (PowerShell script)</p>
            <CopyCommand command="irm https://get.samsec.com.ng/install.ps1 | iex" />
          </div>
        </div>
        <p className="mt-6 text-sm leading-relaxed text-ink-500 dark:text-ink-400 max-w-2xl">
          Every method installs a single <code className="font-mono">samsec</code> binary onto your PATH. Run{" "}
          <code className="font-mono">samsec --help</code> afterwards to see every command and flag.
        </p>
      </Section>

      <Section>
        <h2 className={heading}>What it does</h2>
        <p className="mt-4 max-w-2xl text-ink-500 dark:text-ink-400 leading-relaxed">
          Sixteen commands for external reconnaissance and web and API assessment, all built on one engine with shared
          operational security controls: proxy support, rate limiting, jitter, and scope enforcement.
        </p>
        <div className="mt-10 grid grid-cols-1 gap-x-10 gap-y-5 sm:grid-cols-2">
          {commands.map((c) => (
            <div key={c.name} className="flex gap-4">
              <code className="font-mono text-sm font-medium text-accent-500 dark:text-accent-300 shrink-0 w-20">
                {c.name}
              </code>
              <p className="text-sm leading-relaxed text-ink-500 dark:text-ink-400">{c.summary}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <div className="flex gap-4 rounded-2xl border border-ink-100 dark:border-ink-700 p-7">
          <ShieldCheck className="size-5 shrink-0 text-accent-500 dark:text-accent-300" />
          <div>
            <h3 className="font-display text-lg font-medium text-ink-950 dark:text-white">Authorized use only</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-500 dark:text-ink-400 max-w-2xl">
              SamSec actively probes the targets you give it. Run it only against domains and hosts you own or have
              written permission to test. Unauthorized scanning is illegal in most places, and how you use it is your
              responsibility.
            </p>
          </div>
        </div>
      </Section>
    </>
  );
}
