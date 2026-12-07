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
];
