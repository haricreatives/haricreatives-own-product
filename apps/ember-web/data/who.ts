import { BASE_PATH } from "../zone";

// Who We Are (/who-we-are). Ember & Oak is made up, so the page introduces jobs,
// not people: nobody in the photographs is named or presented as staff.
//
// The photographs are from Pexels (Pexels License). `id` is the photo's number
// there. The maps that let them be lit live come from tools/hands/relight_maps.py.

/** A remark that shows up when the light passes near `at` (fractions of the photo). */
export type Note = { at: [number, number]; text: string; side?: "left" | "right" };

export type Station = {
  key: string;
  /** Short label on the hours rail. */
  label: string;
  /** Minutes after midnight, for the rail and the running clock. */
  minutes: number;
  title: string;
  body: string;
  photo: { width: number; height: number; alt: string; credit: string; id: number };
  notes: Note[];
  /** Part of the photo to keep in view when it is cropped (0 to 1). */
  focus: [number, number];
  /** Where the lamp wanders when nobody is holding it. Defaults to the notes. */
  path?: [number, number][];
  /** Colour of the visitor's light at that hour (linear RGB) and its strength. */
  light: [number, number, number];
  gain: number;
  /** How deep the scene is, relative to its height. */
  relief: number;
  /** A flame that is already in the photo: x, y, radius, strength. */
  flame?: [number, number, number, number];
};

export const stations: Station[] = [
  {
    key: "open",
    label: "Dark",
    minutes: 12 * 60 + 30,
    title: "Who we are",
    body: "Six pairs of hands and one fire. The kitchen is dark, so you’ll have to bring the light.",
    photo: {
      width: 2000,
      height: 3000,
      alt: "Two hands place a thin garnish on a row of dark plates along a steel counter.",
      credit: "Noah Barblan",
      id: 38127716,
    },
    notes: [],
    focus: [0.5, 0.485],
    path: [
      [0.44, 0.4],
      [0.62, 0.5],
      [0.78, 0.36],
    ],
    light: [1.0, 0.84, 0.64],
    gain: 2.6,
    relief: 0.3,
  },
  {
    key: "wood",
    label: "Wood",
    minutes: 13 * 60,
    title: "At one, someone splits the oak.",
    body: "The day starts outside, with an axe and a stack of white oak that has been drying since last year. Damp wood smokes bitter, so it never gets as far as the kitchen.",
    photo: {
      width: 2000,
      height: 3000,
      alt: "A hand rests on an axe set in a tree stump, work gloves lying on top.",
      credit: "hayatadogayikat",
      id: 9731561,
    },
    notes: [
      { at: [0.565, 0.375], text: "Loose grip. The axe does the work.", side: "left" },
      { at: [0.74, 0.63], text: "Gloves off to swing, on to stack.", side: "left" },
      { at: [0.24, 0.8], text: "Boots, because axes slip." },
    ],
    focus: [0.5, 0.575],
    light: [1.0, 0.94, 0.82],
    gain: 2.0,
    relief: 0.34,
  },
  {
    key: "fire",
    label: "Fire",
    minutes: 14 * 60 + 30,
    title: "By half past two, the fire has company.",
    body: "Somebody lights it, then stays. Flames are only the start. What we cook on is the bed of embers underneath, and getting there takes most of the afternoon.",
    photo: {
      width: 1992,
      height: 1602,
      alt: "A hand reaches in with long tongs to turn food over glowing charcoal as a flame jumps.",
      credit: "Nguyễn Thị Minh Nghi",
      id: 11968836,
    },
    notes: [
      { at: [0.84, 0.16], text: "Long tongs. It’s hotter than it looks.", side: "left" },
      { at: [0.23, 0.3], text: "That flare is fat, talking.", side: "right" },
      { at: [0.46, 0.81], text: "Fierce in the middle, gentle at the rim." },
    ],
    focus: [0.5, 0.5],
    light: [1.0, 0.66, 0.36],
    gain: 1.9,
    relief: 0.3,
    flame: [0.3, 0.45, 0.42, 0.85],
  },
  {
    key: "knife",
    label: "Knife",
    minutes: 16 * 60,
    title: "At four, the knives come out.",
    body: "Everything is trimmed by hand, one piece at a time. What gets cut away isn’t thrown out. The fat is saved and brushed back over the meat while it cooks.",
    photo: {
      width: 2000,
      height: 2500,
      alt: "Tattooed hands in a brown apron draw a long knife through a piece of meat.",
      credit: "Airam Dato-on",
      id: 9424951,
    },
    notes: [
      { at: [0.33, 0.12], text: "There’s always a pen. Nobody remembers everything." },
      { at: [0.77, 0.33], text: "These sleeves don’t roll up.", side: "left" },
      { at: [0.7, 0.72], text: "The sharp one is the safe one.", side: "left" },
    ],
    focus: [0.5, 0.53],
    light: [1.0, 0.82, 0.6],
    gain: 1.6,
    relief: 0.3,
  },
  {
    key: "candle",
    label: "Candles",
    minutes: 17 * 60,
    title: "At five, someone lights the candles.",
    body: "It’s the last job before the door opens: one match, then round the whole room. After that, we keep our voices down.",
    photo: {
      width: 2000,
      height: 3000,
      alt: "A hand holds a match to a tall candle in a brass holder, in a dark room.",
      credit: "Beyzaa",
      id: 18325568,
    },
    notes: [
      { at: [0.42, 0.34], text: "One match, three candles, if you’re quick.", side: "left" },
      { at: [0.58, 0.83], text: "Brass. We stopped polishing it.", side: "right" },
    ],
    focus: [0.5, 0.4],
    light: [1.0, 0.62, 0.3],
    gain: 3.4,
    relief: 0.3,
    flame: [0.53, 0.25, 0.5, 0.95],
  },
  {
    key: "pass",
    label: "Pass",
    minutes: 19 * 60 + 15,
    title: "By quarter past seven, nobody’s talking.",
    body: "The busiest hour is the quietest. Every plate is finished by the cook who made it, and nothing leaves the pass until they’ve looked it over.",
    photo: {
      width: 2000,
      height: 1333,
      alt: "A cook’s hand tilts a steel pan over finished plates in a dark kitchen.",
      credit: "Yente Van Eynde",
      id: 2403392,
    },
    notes: [
      { at: [0.33, 0.42], text: "Sauce goes on last.", side: "right" },
      { at: [0.6, 0.31], text: "Steady, at the hundredth plate too." },
      { at: [0.24, 0.7], text: "Crisp side up.", side: "right" },
    ],
    focus: [0.44, 0.5],
    light: [1.0, 0.8, 0.58],
    gain: 2.4,
    relief: 0.3,
  },
  {
    key: "pour",
    label: "Wine",
    minutes: 21 * 60 + 30,
    title: "At half past nine, somebody pours.",
    body: "These are the hands you’ll actually meet. They know which bottle is open, which one stands up to smoke, and when to leave you alone.",
    photo: {
      width: 2000,
      height: 2994,
      alt: "Hands pour red wine from a swing-top bottle into a glass, close up.",
      credit: "cottonbro studio",
      id: 3171158,
    },
    notes: [
      { at: [0.13, 0.33], text: "Swing-top, so it keeps for tomorrow.", side: "right" },
      { at: [0.5, 0.58], text: "Red. It likes the smoke.", side: "left" },
    ],
    focus: [0.5, 0.48],
    light: [1.0, 0.6, 0.38],
    gain: 1.5,
    relief: 0.32,
  },
  {
    key: "table",
    label: "Table",
    minutes: 23 * 60,
    title: "At eleven, we all sit down.",
    body: "The last guest has gone, the lights come up, and everyone eats at the same table. Whatever’s left is the menu. If you want to know who we are, it’s this.",
    photo: {
      width: 2000,
      height: 3000,
      alt: "Hands reach across a candlelit table to pass food, with grapes, cheese, salad and wine between them.",
      credit: "Ron Lach",
      id: 9220881,
    },
    notes: [],
    focus: [0.5, 0.54],
    path: [
      [0.45, 0.5],
      [0.62, 0.36],
    ],
    light: [1.0, 0.84, 0.64],
    gain: 0.72,
    relief: 0.22,
  },
];

export const houseRules = [
  {
    rule: "Nobody cooks angry.",
    reason:
      "A fire needs your whole attention. If you’re rattled, you step out and drink some water, and somebody else takes the grate.",
  },
  {
    rule: "If it drops, say so.",
    reason: "A dropped plate costs us ten minutes. A hidden one costs somebody their evening.",
  },
  {
    rule: "Taste it again.",
    reason: "Oak burns a little differently every day, so yesterday’s seasoning doesn’t count.",
  },
  {
    rule: "The last one out covers the embers.",
    reason: "Under a blanket of ash they stay alive until morning, and tomorrow’s fire starts from tonight’s.",
  },
] as const;

export const photoUrl = (key: string, phone = false) => `${BASE_PATH}/hands/${key}${phone ? "-sm" : ""}.webp`;
export const mapUrl = (key: string) => `${BASE_PATH}/hands/${key}-map.webp`;
export const creditUrl = (id: number) => `https://www.pexels.com/photo/${id}/`;
