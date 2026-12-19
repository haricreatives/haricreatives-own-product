export type Insight = {
  slug: string;
  title: string;
  standfirst: string;
  body: string[];
};

export const insights: Insight[] = [
  {
    slug: "rooms-and-weather",
    title: "Rooms that acknowledge the weather",
    standfirst: "A concept note on light, shade, and the first decision a plan should make.",
    body: [
      "A premium home is often described through finishes. The more lasting decision is where the light lands at four in the afternoon, and whether a room can be lived in when the heat arrives.",
      "This note is written for the Aurevia Estates portfolio concept. It is not market research, and it does not describe a building you can buy.",
    ],
  },
  {
    slug: "the-long-view",
    title: "The long view, kept quiet",
    standfirst: "Why a landscape should be framed, not consumed by the facade.",
    body: [
      "Glass can make a view feel endless and still leave a room uncomfortable. The better gesture is a frame: a proportion, a sill, a place to sit that tells you where to look.",
      "The photographs in this concept are starter visuals. They suggest atmosphere. They are not evidence of a completed project.",
    ],
  },
  {
    slug: "shared-ground",
    title: "Shared ground, scaled to a conversation",
    standfirst: "Community space works when it is ordinary enough to use.",
    body: [
      "A court, a shaded path, a room that is not programmed every hour: these are the places people actually meet. Spectacle is a poor substitute for a bench in the right shade.",
      "Aurevia does not publish resident counts or claims of community life. This page is a design position for a fictional developer.",
    ],
  },
];

export function getInsight(slug: string) {
  return insights.find((insight) => insight.slug === slug);
}
