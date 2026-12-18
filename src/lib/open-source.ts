export interface OpenSourceProject {
  name: string;
  description: string;
  href: string;
  language: string;
  status: "Active" | "Maintained" | "Archived";
}

export const openSourceProjects: OpenSourceProject[] = [
  {
    name: "samsec",
    description:
      "A command line toolkit for authorized external reconnaissance and web and API security testing. Point it at a domain and get back a graded report.",
    href: "/tools",
    language: "Go",
    status: "Active",
  },
  {
    name: "samsec-lab",
    description:
      "An offline-first, single-binary training lab for LLM and AI security \u2014 a \u201cDVWA for LLMs.\u201d Ten hands-on levels covering prompt injection, RAG poisoning, insecure tool calling and guardrail design, all running locally with no API key or GPU. Install with: curl -fsSL https://get.samsec.com.ng/lab | sh",
    href: "https://github.com/bcode73/SamSec-libraries/tree/main/samsec-lab",
    language: "Go",
    status: "Active",
  },
];
