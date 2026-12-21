import type { MetadataRoute } from "next";
import { experiences } from "@/data/experiences";
import { site } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  // [path, priority, changeFrequency]
  const pages: Array<[string, number, MetadataRoute.Sitemap[number]["changeFrequency"]]> = [
    ["", 1, "weekly"],
    ["/about", 0.9, "monthly"],
    ["/services", 0.9, "monthly"],
    ["/experiences", 0.8, "weekly"],
    ["/contact", 0.8, "yearly"],
    ["/privacy", 0.3, "yearly"],
    ["/terms", 0.3, "yearly"],
    ["/cookies", 0.3, "yearly"],
    ["/disclaimer", 0.3, "yearly"],
  ];

  const routes = pages.map(([path, priority, changeFrequency]) => ({
    url: `${site.url}${path || "/"}`,
    lastModified,
    changeFrequency,
    priority,
  }));

  const experienceRoutes = experiences.map((experience) => ({
    url: `${site.url}${experience.href}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...routes, ...experienceRoutes];
}
