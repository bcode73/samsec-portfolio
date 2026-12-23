import { buildMetadata, breadcrumbSchema, faqSchema, softwareApplicationSchema } from "@/lib/seo";
import { siteConfig } from "@/lib/site.config";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageHeader } from "@/components/ui/PageHeader";
import { Section, SectionHeading } from "@/components/ui/Section";
import { Button } from "@/components/ui/Button";
import { ComparisonMatrix, type MatrixRow } from "@/components/compare/ComparisonMatrix";
import { CompareFaq, faqSchemaItems, type FaqItem } from "@/components/compare/CompareFaq";

const PATH = "/compare/samsec-ops-vs-termius-blink-shell";

export const metadata = buildMetadata({
  title: "SamSec Ops vs. Termius vs. Blink Shell (2026): Best iOS SSH & DevOps Client",
  description:
    "Comparing SamSec Ops, Termius, and Blink Shell for iOS. See how they stack up on SSH/SFTP workflows, on-device AI agents, security auditing, and pricing.",
  path: PATH,
});

const matrixColumns = ["Capability", "SamSec Ops", "Termius", "Blink Shell"];

const matrixRows: MatrixRow[] = [
  {
    label: "Core philosophy",
    cells: [
      "AI-assisted mobile DevOps and security ops",
      "Cross-platform SSH/SFTP and team sync",
      "Unix-like local shell, Mosh, and iPad Pro power tool",
    ],
  },
  {
    label: "Protocols",
    cells: ["SSH, SFTP", "SSH, SFTP, Mosh, Telnet", "Mosh, SSH, local shell"],
  },
  {
    label: "AI execution and diagnostics",
    cells: [
      "Native context-aware agent that reads terminal output and stages fixes for tap approval",
      "Basic AI autocomplete and snippet generation (cloud-routed)",
      "None built in",
    ],
  },
  {
    label: "Security and recon tooling",
    cells: [
      "Built in: port and service checks, SSL/TLS inspection, server hardening audits",
      "Standard SSH key and vault security only",
      "Standard SSH and Mosh security only",
    ],
  },
  {
    label: "Key and credential storage",
    cells: [
      "iOS Secure Enclave and Keychain (local-first, zero-knowledge)",
      "Encrypted cloud vault synced across desktop and mobile",
      "Local iOS Keychain and iCloud sync",
    ],
  },
  {
    label: "Platforms",
    cells: ["iOS (iPhone and iPad)", "iOS, Android, macOS, Windows, Linux", "iOS and iPadOS"],
  },
  {
    label: "Pricing model",
    cells: [
      "Freemium with an indie-friendly Pro tier",
      "Free basic tier; paid subscription for sync and SFTP (about $10 to $20 per month)",
      "Annual subscription (about $19.99 per year)",
    ],
  },
];

const deepDives: { heading: string; blocks: { label: string; text: string }[] }[] = [
  {
    heading: "1. Terminal speed, Mosh, and connection reliability",
    blocks: [
      {
        label: "Where Blink Shell and Termius shine",
        text: "Blink Shell sets the bar for unstable cellular connections thanks to its rock-solid Mosh implementation and tight iPadOS stage-manager and external-display support. Termius excels when you start a session on macOS or Linux and want your hosts, snippets, and known keys waiting on your phone automatically.",
      },
      {
        label: "Where SamSec Ops wins",
        text: "SamSec Ops is engineered specifically for rapid, one-handed iPhone incident response. There is no heavy Electron wrapper or mandatory account onboarding standing between you and your host, just instant native rendering, persistent session state, and quick-access keys designed for moments when an alert fires while you are away from your laptop.",
      },
    ],
  },
  {
    heading: "2. AI-assisted troubleshooting vs. manual typing on glass",
    blocks: [
      {
        label: "The mobile pain point",
        text: "Typing multi-pipe journalctl, docker logs, awk, or ss commands on a touch keyboard during a 2:00 AM outage is slow and error-prone.",
      },
      {
        label: "How Termius and Blink handle it",
        text: "Traditional clients expect you to memorize exact flags or maintain static snippet libraries ahead of time. Even basic AI snippet generators still leave you copying, pasting, and guessing why a service failed.",
      },
      {
        label: "How SamSec Ops handles it",
        text: "SamSec Ops embeds a context-aware AI agent directly into your operational workflow. Instead of blindly generating generic shell scripts, the agent inspects live terminal output, identifies root causes such as a misconfigured Nginx upstream, exhausted disk inodes, or a crashing systemd unit, and stages the exact remediation command. Nothing executes automatically: every command requires explicit human-in-the-loop tap approval before touching your server.",
      },
    ],
  },
  {
    heading: "3. Built-in security and reconnaissance utilities",
    blocks: [
      {
        label: "The gap in standard clients",
        text: "Termius and Blink Shell are strictly transport layers. If you need to verify a TLS certificate chain, check exposed ports from outside your VPC, or audit an sshd_config file for weak ciphers, you have to install extra packages on the target host or jump between separate network utility apps.",
      },
      {
        label: "The SamSec Ops wedge",
        text: "SamSec Ops pairs your SSH/SFTP workspace with native security and reconnaissance checks. You can run external TLS/DNS inspections, port posture checks, and host-level hardening audits inside the same app, turning your phone into a self-contained triage console.",
      },
    ],
  },
  {
    heading: "4. Privacy, key management, and zero-trust architecture",
    blocks: [
      {
        label: "Termius",
        text: "Relies on an encrypted cloud vault to power its cross-platform sync, which requires trusting a third-party cloud sync layer with your infrastructure metadata.",
      },
      {
        label: "Blink Shell",
        text: "Keeps keys local to your device or iCloud Keychain, giving privacy-conscious users strong local control.",
      },
      {
        label: "SamSec Ops",
        text: "Follows a strict local-first, zero-knowledge design. Private keys are generated and stored inside the iOS Secure Enclave and Keychain, never uploaded to SamSec servers. When using AI diagnostics, context stays scoped to your active session with transparent redaction controls and full command audit logs.",
      },
    ],
  },
];

const choices = [
  {
    product: "Choose Termius if",
    text: "You work across Windows, Linux, macOS, and mobile daily and need real-time cloud vault sync shared across a multi-person DevOps team.",
  },
  {
    product: "Choose Blink Shell if",
    text: "Your mobile setup revolves around an iPad Pro with a physical keyboard, heavy Mosh usage on trains or flights, and tight VS Code integration.",
  },
  {
    product: "Choose SamSec Ops if",
    text: "You want an iPhone-first incident response and DevOps companion that pairs SSH/SFTP with an auditable AI troubleshooting agent and built-in security diagnostics, without paying for a bloated desktop suite.",
  },
];

const faqs: FaqItem[] = [
  {
    question: "Does SamSec Ops send my private SSH keys to external servers?",
    answer:
      "No. Private SSH keys (Ed25519, RSA, ECDSA) are stored locally in the iOS Keychain and hardware-backed Secure Enclave. SamSec never transmits or stores your private keys on external servers.",
  },
  {
    question: "Can I import existing SSH keys and hosts from Termius or Blink Shell?",
    answer:
      "Yes. You can import standard PEM/OpenSSH private keys, paste public/private key pairs directly, or import host definitions from standard ~/.ssh/config files so you can migrate in under two minutes.",
    schemaAnswer:
      "Yes. You can import standard PEM and OpenSSH private keys, paste key pairs directly, or import host definitions from standard ~/.ssh/config files to migrate in under two minutes.",
  },
  {
    question: "How does the AI agent prevent destructive commands on production servers?",
    answer:
      "SamSec Ops enforces a strict human-in-the-loop execution model. The AI agent can read session output and propose commands, but it cannot execute anything on your host without your explicit review and tap confirmation. High-risk flags (such as recursive deletes or firewall flushes) are flagged clearly before execution.",
    schemaAnswer:
      "SamSec Ops enforces a strict human-in-the-loop execution model. The AI agent can read session output and propose commands, but it cannot execute anything on your host without explicit review and tap confirmation.",
  },
  {
    question: "Does SamSec Ops support SFTP file transfers and config editing?",
    answer:
      "Yes. SamSec Ops includes built-in SFTP browsing so you can inspect directories, download logs, upload files, and edit server configuration files directly over your existing SSH connection.",
  },
];

export default function Page() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "SamSec Ops vs. Termius vs. Blink Shell", path: PATH },
        ])}
      />
      <JsonLd data={faqSchema(faqSchemaItems(faqs))} />
      <JsonLd data={softwareApplicationSchema()} />

      <PageHeader
        eyebrow="Comparison"
        title="SamSec Ops vs. Termius vs. Blink Shell: Which Mobile DevOps Terminal Fits Your Workflow?"
        description="If you manage production infrastructure from your phone or iPad, you have probably hit the same wall: desktop SSH workflows do not translate cleanly to mobile glass."
      >
        <ul className="mt-8 space-y-3 text-base leading-relaxed text-ink-600 dark:text-ink-300">
          <li>
            <strong className="font-medium text-ink-900 dark:text-ink-100">Termius</strong> is the
            gold standard for cross-device team vault sync and traditional SSH/SFTP management across
            desktop and mobile.
          </li>
          <li>
            <strong className="font-medium text-ink-900 dark:text-ink-100">Blink Shell</strong> is the
            purist&apos;s local-first Mosh and SSH terminal built for iPad power users and hardware
            keyboards.
          </li>
          <li>
            <strong className="font-medium text-ink-900 dark:text-ink-100">SamSec Ops</strong> is built
            for engineers who want more than a raw terminal pipe, combining a fast iOS SSH/SFTP client
            with an auditable, context-aware AI agent and built-in security diagnostics.
          </li>
        </ul>
        <div className="mt-9 flex flex-wrap gap-3">
          <Button href={siteConfig.product.appStoreUrl} external>
            Download on the App Store
          </Button>
          <Button href="/trust/security" variant="secondary">
            View the security model
          </Button>
        </div>
      </PageHeader>

      <Section>
        <SectionHeading
          eyebrow="At a glance"
          title="Quick-scan comparison"
          description="The short version of how the three clients differ across the capabilities that matter on mobile."
        />
        <div className="mt-10">
          <ComparisonMatrix
            columns={matrixColumns}
            rows={matrixRows}
            note="Competitor pricing and features are approximate and change over time. Check each vendor's site for current details."
          />
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="Deep dive" title="How they compare, by use case" />
        <div className="mt-12 space-y-14">
          {deepDives.map((section) => (
            <div key={section.heading} className="max-w-3xl">
              <h2 className="font-display text-2xl font-medium tracking-tight text-ink-950 dark:text-ink-50 text-balance">
                {section.heading}
              </h2>
              <div className="mt-5 space-y-5">
                {section.blocks.map((block) => (
                  <p
                    key={block.label}
                    className="text-base leading-relaxed text-ink-500 dark:text-ink-300"
                  >
                    <strong className="font-medium text-ink-900 dark:text-ink-100">
                      {block.label}:
                    </strong>{" "}
                    {block.text}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading
          eyebrow="Decision guide"
          title="Which one should you choose?"
          description="There is no single winner. Pick the tool that matches how and where you actually work."
        />
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {choices.map((choice) => (
            <div
              key={choice.product}
              className="rounded-2xl border border-ink-100 p-6 dark:border-ink-700"
            >
              <h3 className="font-display text-lg font-medium text-ink-950 dark:text-white">
                {choice.product}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-500 dark:text-ink-400">
                {choice.text}
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section>
        <SectionHeading eyebrow="FAQ" title="Frequently asked questions" />
        <div className="mt-10 max-w-3xl">
          <CompareFaq items={faqs} />
        </div>
      </Section>

      <Section className="text-center">
        <SectionHeading
          align="center"
          title="Run your next incident from your phone."
          description="SamSec Ops pairs a fast iOS SSH/SFTP terminal with an auditable AI agent and built-in security diagnostics."
          className="mx-auto"
        />
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button href={siteConfig.product.appStoreUrl} external>
            Download on the App Store
          </Button>
          <Button href="/samsec-ops" variant="secondary">
            Explore SamSec Ops
          </Button>
        </div>
      </Section>
    </>
  );
}
