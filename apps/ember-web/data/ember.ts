// Ember & Oak — a fictional wood-fired restaurant concept.
// A HARICREATIVES portfolio study. No real prices, no real place, nothing is
// bookable here — the reservation panel is a labelled concept.

export const brand = {
  name: "Ember & Oak",
  mark: "E&O",
  kitchen: "Wood-fired kitchen",
  tagline: "Cooked over live fire.",
  intro:
    "A fire, a stack of white oak, and a short menu that changes with what the flame does best that night. No gas, no shortcuts — only smoke, salt and time.",
  hubUrl: "https://www.haricreatives.tech",
  // Fictional study — hours are generic, there is no real address.
  hours: [
    { day: "Tuesday – Thursday", time: "Dinner from 5:30" },
    { day: "Friday – Saturday", time: "Dinner from 5:00" },
    { day: "Sunday", time: "Fire supper from 4:00" },
    { day: "Monday", time: "The fire rests" },
  ],
} as const;

export const nav = [
  { href: "#story", label: "The Fire" },
  { href: "#menu", label: "Menu" },
  { href: "#room", label: "The Room" },
  { href: "#reserve", label: "Reserve" },
] as const;

export type Dish = {
  name: string;
  note: string;
  body: string;
  image: string;
  imageAlt: string;
};

export const dishes: Dish[] = [
  {
    name: "Oak-Smoked Short Rib",
    note: "Twelve hours · white oak",
    body: "Smoked low over white oak until the bark turns to char and the centre gives like butter. Served on the bone, basted in its own rendered fat.",
    image: "/images/dish-ribs.jpg",
    imageAlt: "A rack of glazed, slow-smoked ribs on a wooden board with tomato and pickles.",
  },
  {
    name: "Fire-Aged Ribeye",
    note: "Dry-aged · carved to order",
    body: "Aged on the bone, seared hard across the grates, rested on the warm hearth and carved against the grain at the pass.",
    image: "/images/dish-brisket.jpg",
    imageAlt: "Thick slices of rare, fire-aged beef fanned across a dark wooden board.",
  },
  {
    name: "Ember Pork Chop",
    note: "Bone-in · overnight brine",
    body: "Brined overnight, laid straight onto glowing embers and finished with charred stone fruit and a spoon of pan juices.",
    image: "/images/dish-chop.jpg",
    imageAlt: "A thick grilled pork chop with charred edges, potatoes and greens on a plate.",
  },
  {
    name: "The Oak Plate",
    note: "Grilled sirloin · beef-fat fries",
    body: "Grilled sirloin over hand-cut fries fried in beef fat, smoked peppercorn and a crock of bone-marrow butter.",
    image: "/images/dish-steakfrites.jpg",
    imageAlt: "Sliced grilled steak over a pile of golden hand-cut fries on a white plate.",
  },
];

// Short "what we're about" trio for the story band.
export const tenets = [
  {
    title: "Live fire, only",
    body: "Every plate meets the flame. No gas line, no induction — just oak, charcoal and the heat we build each afternoon.",
  },
  {
    title: "A short menu",
    body: "We cook a handful of things and cook them completely. The board changes with the season and the fire's mood.",
  },
  {
    title: "Fat, salt, smoke",
    body: "Big, honest flavour. We render, baste and rest with patience, then season like we mean it.",
  },
] as const;

export const partySizes = ["2 guests", "3 guests", "4 guests", "5 guests", "6 guests", "Larger party"] as const;
