import { insights } from "@/data/insights";
import { navigation } from "@/data/navigation";
import { projects } from "@/data/projects";

export type SearchEntry = {
  href: string;
  title: string;
  kind: string;
  text: string;
};

const pages: SearchEntry[] = [
  ...navigation.map((item) => ({
    href: item.href,
    title: item.label,
    kind: "Page",
    text: item.label,
  })),
  { href: "/enquire", title: "Enquire", kind: "Page", text: "Enquire contact" },
];

const concepts: SearchEntry[] = projects.map((project) => ({
  href: `/projects/${project.slug}`,
  title: project.name,
  kind: project.category,
  text: `${project.name} ${project.category} ${project.locationLabel} ${project.shortDescription}`,
}));

const notes: SearchEntry[] = insights.map((insight) => ({
  href: `/insights/${insight.slug}`,
  title: insight.title,
  kind: "Insight",
  text: `${insight.title} ${insight.standfirst}`,
}));

export const searchCatalogue: SearchEntry[] = [...pages, ...concepts, ...notes];

export function searchSite(query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  return searchCatalogue.filter((entry) => entry.text.toLowerCase().includes(needle)).slice(0, 8);
}
