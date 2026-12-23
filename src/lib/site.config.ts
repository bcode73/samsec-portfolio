// Central source of truth for brand, entity, and navigation data.
// Schema.org structured data, metadata, and the sitemap all read from here.
// Change it once and it propagates everywhere.

export const siteConfig = {
  name: "SamSec",
  title: "Samuel Omobusuyi, AI Security Engineer & Founder, SamSec",
  description:
    "Samuel Omobusuyi is an AI Security Engineer, Security Researcher, and Founder. He builds AI-powered security products through SamSec.",
  url: "https://samsec.com.ng",
  locale: "en_NG",
  themeColor: "#0a0a0b",

  person: {
    name: "Samuel Omobusuyi",
    jobTitle: "AI Security Engineer & Founder",
    alternateName: ["Omobusuyi Samuel", "Samuel Omobusuyi (SamSec)"],
    disambiguatingDescription:
      "Samuel Omobusuyi (surname spelled Omobusuyi, not Omosuyi) is a Nigerian AI security engineer and founder of SamSec, the brand of Samuel Omobusuyi Technologies Limited (RC 9992805), and creator of the open-source samsec security CLI.",
    givenName: "Samuel",
    familyName: "Omobusuyi",
    email: "studio@samsec.com.ng",
    image: "/images/samuel-omobusuyi.webp",
    sameAs: [
      "https://github.com/bcode73",
      "https://www.linkedin.com/in/samsecai",
      "https://x.com/samsecai",
      "https://www.instagram.com/samsec.io",
      "https://www.tiktok.com/@samsec.io",
      "https://www.wikidata.org/wiki/Q142437832",
      "https://www.crunchbase.com/person/samuel-omobusuyi",
      "https://gravatar.com/samuelsuccesss",
      "https://www.f6s.com/member/samuel-omobusuyi",
      "https://dev.to/samsec",
      "https://about.me/samsec",
      "https://wellfound.com/u/samuel-omobusuyi",
      "https://www.indiehackers.com/samsec",
    ],
    nationality: "Nigeria",
    worksFor: "SamSec",
  },

  organization: {
    name: "SamSec",
    legalName: "Samuel Omobusuyi Technologies Limited",
    rcNumber: "9992805",
    registration:
      "Registered with the Corporate Affairs Commission (CAC), Nigeria, RC 9992805. SamSec operates as a brand of Samuel Omobusuyi Technologies Limited.",
    url: "https://samsec.com.ng",
    logo: "/images/samsec-logo.png",
    foundingDate: "2025",
    founder: "Samuel Omobusuyi",
    description:
      "SamSec is an AI-first infrastructure and cybersecurity company, currently building SamSec Ops, an AI-powered SSH, DevOps, and infrastructure operations platform for iPhone.",
    sameAs: [
      "https://x.com/samsecai",
      "https://www.instagram.com/samsec.io",
      "https://www.tiktok.com/@samsec.io",
      "https://www.wikidata.org/wiki/Q142437318",
      "https://www.crunchbase.com/organization/samsec-bc7b",
      "https://www.linkedin.com/company/thesamsec",
    ],
  },

  product: {
    name: "SamSec Ops",
    tagline: "An AI-powered SSH, DevOps, and infrastructure operations platform for iPhone.",
    description:
      "SamSec Ops combines a professional SSH and SFTP terminal, a context-aware AI assistant, autonomous task execution through SamSec Agent, a one-tap security toolkit, and operational documentation through Engagement Reports, in one secure mobile workspace. Its long-term vision is a cross-platform AI-powered cybersecurity operating platform.",
    url: "https://samsec.com.ng/samsec-ops",
    appStoreUrl: "https://apps.apple.com/us/app/samsec-ops-ssh-ai-agent/id6787444594",
    applicationCategory: "DeveloperApplication",
    operatingSystem: "iOS",
  },

  // Other ventures operated under the same legal entity
  // (Samuel Omobusuyi Technologies Limited). Emitted as Organization
  // entities founded by the same Person, so search engines connect every
  // venture back to one founder.
  ventures: [
    {
      name: "SamSec Studio",
      legalName: "Samuel Omobusuyi Technologies Limited",
      url: "https://samsec-studio.com",
      description:
        "Lagos-based software studio building custom websites, web apps, mobile apps, SaaS products, and automation for startups and growing businesses.",
      sameAs: [] as string[],
    },
    {
      name: "Vokart",
      legalName: "Samuel Omobusuyi Technologies Limited",
      url: "https://vokart.ng",
      description:
        "Nigerian online marketplace for buying and selling items, services, and food, with secure in-app payments.",
      sameAs: [
        "https://www.instagram.com/vokart.ng",
        "https://www.tiktok.com/@vokart.ng",
      ],
    },
    {
      name: "Trenbik",
      legalName: "Samuel Omobusuyi Technologies Limited",
      url: "https://trenbik.com",
      description: "AI-powered social media management platform.",
      sameAs: [] as string[],
    },
  ],

  // Static-site form handling via Web3Forms. The access key is a public,
  // client-side key by design (safe to ship in the bundle); submissions are
  // delivered to the account's email.
  forms: {
    web3formsKey: "c0773083-b8ed-4311-921e-2bc852d6e675",
  },

  // Brand-level social channels, shown in the footer and contact page.
  social: {
    github: "https://github.com/bcode73",
    x: "https://x.com/samsecai",
    instagram: "https://www.instagram.com/samsec.io",
    tiktok: "https://www.tiktok.com/@samsec.io",
  },

  nav: [
    { label: "About", href: "/about" },
    { label: "SamSec", href: "/samsec" },
    { label: "SamSec Ops", href: "/samsec-ops" },
    { label: "Research", href: "/research" },
    { label: "Engineering Notes", href: "/notes" },
    { label: "Projects", href: "/projects" },
    { label: "Tools", href: "/open-source" },
    { label: "Contact", href: "/contact" },
  ] as const,

  footerNav: {
    company: [
      { label: "About", href: "/about" },
      { label: "SamSec", href: "/samsec" },
      { label: "SamSec Ops", href: "/samsec-ops" },
      { label: "Timeline", href: "/timeline" },
      { label: "Contact", href: "/contact" },
    ],
    work: [
      { label: "Research", href: "/research" },
      { label: "Engineering Notes", href: "/notes" },
      { label: "Perspectives", href: "/perspectives" },
      { label: "Architecture Decisions", href: "/adr" },
      { label: "Projects", href: "/projects" },
      { label: "Open Source", href: "/open-source" },
    ],
    compare: [
      { label: "Ops vs. Termius & Blink", href: "/compare/samsec-ops-vs-termius-blink-shell" },
      { label: "Agent vs. scanners", href: "/compare/samsec-agent-vs-traditional-vulnerability-scanners" },
    ],
    more: [
      { label: "Trust Center", href: "/trust" },
      { label: "Speaking", href: "/speaking" },
      { label: "Press", href: "/press" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
} as const;

export type SiteConfig = typeof siteConfig;
