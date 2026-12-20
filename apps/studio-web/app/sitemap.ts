import type { MetadataRoute } from "next";
import { experiences } from "@/data/experiences";
import { site } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/about", "/experiences", "/services", "/contact", "/privacy"].map((path) => ({
    url: `${site.url}${path || "/"}`,
    lastModified: new Date(),
  }));

  const experienceRoutes = experiences.map((experience) => ({
    url: `${site.url}${experience.href}`,
    lastModified: new Date(),
  }));

  return [...routes, ...experienceRoutes];
}
