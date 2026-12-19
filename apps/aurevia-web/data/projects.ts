export type ProjectCategory = "Villas" | "Residences" | "Land";

export type Project = {
  slug: string;
  name: string;
  category: ProjectCategory;
  locationLabel: string;
  shortDescription: string;
  body: string;
  image: string;
  imageAlt: string;
  isConcept: true;
};

export const projects: Project[] = [
  {
    slug: "aurevia-hills",
    name: "Aurevia Hills",
    category: "Villas",
    locationLabel: "Illustrative hillside setting",
    shortDescription:
      "A concept for low villas set into a slope, with long views and rooms arranged around outdoor living.",
    body: "Aurevia Hills is a fictional study in how a house can sit with a hillside instead of on top of it. The picture shows a pavilion of concrete, glass, and warm interior light above forest. Nothing here is a listing, a price, or a completion date.",
    image: "aurevia-hills",
    imageAlt:
      "Concept rendering of a modern villa on a forested hillside, with warm light inside and mountains beyond.",
    isConcept: true,
  },
  {
    slug: "aurevia-central",
    name: "Aurevia Central",
    category: "Residences",
    locationLabel: "Illustrative urban edge",
    shortDescription:
      "A concept for a cluster of residences beside still water, pictured at the end of the day.",
    body: "Aurevia Central imagines taller homes gathered at the edge of a city, with water in the foreground and a low sun behind the towers. It is a portfolio composition, not a development you can reserve.",
    image: "aurevia-central",
    imageAlt:
      "Concept rendering of illuminated residential towers beside water at sunset, framed by trees.",
    isConcept: true,
  },
  {
    slug: "aurevia-lakeside",
    name: "Aurevia Lakeside",
    category: "Land",
    locationLabel: "Illustrative misted valley",
    shortDescription:
      "A concept named for water and weather. The supplied picture is a valley in morning mist, not a finished masterplan.",
    body: "Aurevia Lakeside is held as an idea about land, light, and distance. The image is a ridgeline above cloud, included so the atmosphere can be felt before any plan is drawn. There is no plot map and no availability.",
    image: "aurevia-lakeside",
    imageAlt: "Concept landscape of forested mountain ridges rising through morning mist.",
    isConcept: true,
  },
];

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}
