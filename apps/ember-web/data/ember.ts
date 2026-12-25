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

// Absolute hrefs so the header works across pages. next/link applies the zone
// basePath automatically; "/#story" lands on the home page and scrolls there,
// "/menu" is the full menu page.
export const nav = [
  { href: "/#story", label: "The Fire" },
  { href: "/menu", label: "Menu" },
  { href: "/#room", label: "The Room" },
  { href: "/#reserve", label: "Reserve" },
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

// ---------------------------------------------------------------------------
// Full menu (the /menu page). A fictional concept menu — no prices, nothing to
// order. Signature plates carry a photo that reveals in the hover stage; the
// rest are text-forward, the way a real short fire menu reads.
// ---------------------------------------------------------------------------
export type MenuItem = {
  name: string;
  note: string; // short descriptor line
  body: string; // tasting note, revealed on hover/focus
  price: string; // illustrative only — fictional concept, nothing to order
  image?: string; // optional plate photo for the reveal stage
  imageAlt?: string;
};

export type MenuCourse = {
  id: string; // anchor + nav slug
  label: string; // course-nav label
  kicker: string; // small eyebrow
  title: string; // section heading
  blurb: string; // one-line course description
  photo: string; // the spread's right-page photograph
  photoAlt: string;
  items: MenuItem[];
};

export const menuIntro =
  "One short menu, written each afternoon around the fire we build that day. It changes with the season and whatever the flame does best — so think of this as a recent night, not a fixed list. A concept menu for a fictional kitchen: beautiful to read, nothing to order.";

export const menuCourses: MenuCourse[] = [
  {
    id: "begin",
    label: "To Begin",
    kicker: "First of the fire",
    title: "To Begin",
    blurb: "Small fire-touched plates to open the table and wake the palate.",
    photo: "/images/hero-dining.jpg",
    photoAlt: "A plated dish served at a warm, candlelit table.",
    items: [
      {
        name: "Fire-Blistered Flatbread",
        note: "Stretched to order · oak smoke",
        body: "Dough slapped straight onto the hearth stone until it chars and lifts, brushed with smoked butter and torn at the table.",
        price: "₹ 320",
      },
      {
        name: "Smoked Trout, Charred Lemon",
        note: "Cold smoke · crème fraîche",
        body: "Whole trout cold-smoked over oak, flaked over crème fraîche with lemons blackened on the grill and a scatter of dill.",
        price: "₹ 480",
      },
      {
        name: "Ember Onions",
        note: "Buried in coals · bone-marrow",
        body: "Sweet onions buried whole in the embers until soft to the centre, split open and filled with bone-marrow butter.",
        price: "₹ 360",
      },
    ],
  },
  {
    id: "fire",
    label: "From the Fire",
    kicker: "The main event",
    title: "From the Fire",
    blurb: "The heart of the kitchen — cooked straight over oak and open flame.",
    photo: "/images/dish-brisket.jpg",
    photoAlt: "Thick slices of rare, fire-aged beef fanned across a dark wooden board.",
    items: [
      {
        name: "Oak-Smoked Short Rib",
        note: "Twelve hours · white oak",
        body: "Smoked low over white oak until the bark turns to char and the centre gives like butter. Served on the bone, basted in its own rendered fat.",
        price: "₹ 980",
        image: "/images/dish-ribs.jpg",
        imageAlt: "A rack of glazed, slow-smoked ribs on a wooden board with tomato and pickles.",
      },
      {
        name: "Fire-Aged Ribeye",
        note: "Dry-aged · carved to order",
        body: "Aged on the bone, seared hard across the grates, rested on the warm hearth and carved against the grain at the pass.",
        price: "₹ 1450",
        image: "/images/dish-brisket.jpg",
        imageAlt: "Thick slices of rare, fire-aged beef fanned across a dark wooden board.",
      },
      {
        name: "Ember Pork Chop",
        note: "Bone-in · overnight brine",
        body: "Brined overnight, laid straight onto glowing embers and finished with charred stone fruit and a spoon of pan juices.",
        price: "₹ 890",
        image: "/images/dish-chop.jpg",
        imageAlt: "A thick grilled pork chop with charred edges, potatoes and greens on a plate.",
      },
      {
        name: "The Oak Plate",
        note: "Grilled sirloin · beef-fat fries",
        body: "Grilled sirloin over hand-cut fries fried in beef fat, smoked peppercorn and a crock of bone-marrow butter.",
        price: "₹ 1200",
        image: "/images/dish-steakfrites.jpg",
        imageAlt: "Sliced grilled steak over a pile of golden hand-cut fries on a white plate.",
      },
    ],
  },
  {
    id: "board",
    label: "The Board",
    kicker: "To share",
    title: "The Board",
    blurb: "Our selection of fire-kissed plates, crafted for the table and best enjoyed together.",
    photo: "/images/dish-brisket.jpg",
    photoAlt: "Thick slices of rare, fire-aged beef fanned across a dark wooden board.",
    items: [
      {
        name: "Hearth Vegetables",
        note: "Whatever is best · charred",
        body: "A changing plate of the market's best, cooked hard over the coals and dressed simply in oil, salt and lemon.",
        price: "₹ 520",
      },
      {
        name: "Charred Greens, Anchovy",
        note: "Bitter leaves · smoked garlic",
        body: "Bitter leaves blistered on the grill, draped with anchovy and smoked garlic so they taste of the fire, not the pan.",
        price: "₹ 580",
      },
      {
        name: "Forest Mushrooms",
        note: "Wild · thyme · aged parmesan",
        body: "Wild mushrooms roasted hard at the mouth of the oven with thyme and finished with a drift of aged parmesan.",
        price: "₹ 640",
      },
    ],
  },
  {
    id: "sides",
    label: "Sides",
    kicker: "Alongside",
    title: "Sides",
    blurb: "Simple things, done well, to sit alongside the fire.",
    photo: "/images/dish-steakfrites.jpg",
    photoAlt: "Sliced grilled steak over a pile of golden hand-cut fries on a white plate.",
    items: [
      {
        name: "Beef-Fat Potatoes",
        note: "Hand-cut · twice-cooked",
        body: "Cut by hand and cooked twice in beef fat until the edges shatter and the middle stays soft.",
        price: "₹ 280",
      },
      {
        name: "Grilled Sourdough",
        note: "Our bake · smoked butter",
        body: "Yesterday's loaf grilled over the coals, rubbed with garlic and served with a slab of smoked butter.",
        price: "₹ 180",
      },
      {
        name: "Dressed Leaves",
        note: "Cold · sharp · simple",
        body: "A cold, sharp salad to cut the smoke — thin leaves, a bright vinaigrette, nothing else.",
        price: "₹ 220",
      },
    ],
  },
  {
    id: "finish",
    label: "To Finish",
    kicker: "The last of the heat",
    title: "To Finish",
    blurb: "The last of the heat — sweet, smoky, and barely so.",
    photo: "/images/dish-chop.jpg",
    photoAlt: "A fire-cooked plate finished at the hearth, warm in the firelight.",
    items: [
      {
        name: "Burnt Honey Custard",
        note: "Set custard · bruléed",
        body: "Soft set custard under a lid of honey burnt dark over the fire until it cracks like glass.",
        price: "₹ 340",
      },
      {
        name: "Wood-Smoked Chocolate",
        note: "Bitter · smoked cream",
        body: "Dark chocolate folded through lightly smoked cream — bitter, barely sweet, finished with sea salt.",
        price: "₹ 380",
      },
      {
        name: "Oak-Barrel Ice Cream",
        note: "Churned in-house · toasted oak",
        body: "Cream steeped with toasted oak chips and churned soft, so it tastes faintly of the barrel and the smoke.",
        price: "₹ 300",
      },
    ],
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

// ---------------------------------------------------------------------------
// The fire-to-table journey, in six scenes numbered 01–06 in order.
// One list drives two places:
//   · the home "fire sequence" (kicker, line, photo) — add or remove a scene
//     and the pinned scroll length, number reel and progress bars follow;
//   · the /explore page, which tells each scene in full (`detail`).
// Photos 02–06 are from Unsplash (Unsplash License); source ids kept so they
// stay traceable. Ember & Oak is fictional — this is how its kitchen would
// work, not a description of a real one.
// ---------------------------------------------------------------------------
export type Palette = "grove" | "cellar" | "hearth" | "slate";

export type SceneDetail = {
  /** Colour world of the scene's chapter on /explore. */
  pal: Palette;
  lead: string;
  body: string[];
  notes: { title: string; body: string }[];
  /** A different photo for the /explore chapter, when the scene's own is used elsewhere. */
  image?: string;
  imageAlt?: string;
  focus?: string;
};

export type SequenceScene = {
  kicker: string;
  line: string;
  image: string;
  imageAlt: string;
  /** object-position for the cover crop (defaults to centre). */
  focus?: string;
  detail: SceneDetail;
};

export const sequence: SequenceScene[] = [
  {
    kicker: "The rule",
    line: "Nothing leaves the kitchen that hasn't met the flame.",
    image: "/images/fire-statement.jpg",
    imageAlt: "Dark, glistening slices of fire-seared beef resting under warm light.",
    detail: {
      pal: "cellar",
      lead: "There is no gas line in this kitchen, no induction hob and no back-up oven. If a dish can't be cooked over fire, it doesn't go on the menu.",
      body: [
        "That one rule decides almost everything else: what we buy, how the menu is written, even how the room is laid out around the hearth. The flatbread blisters on the hearth floor, onions are buried whole in the embers, and the custard is finished with honey burnt over the coals.",
        "It is a limit, and we like it that way. A short menu cooked completely says more about a kitchen than a long one cooked halfway.",
      ],
      notes: [
        { title: "No gas, no induction", body: "Oak, charcoal and the heat we build by hand. Nothing else warms a pan." },
        { title: "The fire writes the menu", body: "What the flame does best that night is what you'll be offered." },
        { title: "Even dessert", body: "The custard, the chocolate and the ice cream all meet smoke before they meet you." },
      ],
    },
  },
  {
    kicker: "The fire",
    line: "Every service starts the same way: a fire, built by hand.",
    image: "/images/seq-bonfire.jpg", // unsplash 1475738972911-5b44ce984c42, mirrored
    imageAlt: "A small wood fire burning alone in the dark, sparks rising into the night.",
    focus: "50% 70%",
    detail: {
      pal: "grove",
      lead: "The fire is built by hand every afternoon, long before the first guest arrives, and it takes hours to become useful.",
      body: [
        "It starts as kindling and split oak, stacked so air can move through it. For the first stretch it is all flame and noise, too wild to cook on. The cook's job is to wait, feed it and keep the smoke clean.",
        "By service the logs have burned down to a deep bed of embers: steady, radiant heat that can be raked hot in one corner and gentle in another. That bed is the kitchen's real stove.",
      ],
      notes: [
        { title: "Seasoned white oak", body: "Dry wood burns clean. Green wood smokes bitter, so it never goes on." },
        { title: "Built, then waited on", body: "Flames are for show. Embers are for cooking." },
        { title: "Tended all night", body: "Someone feeds and moves the fire for every minute of service." },
      ],
    },
  },
  {
    kicker: "The cut",
    line: "Coarse salt, cracked pepper, and a cut worth the wait.",
    image: "/images/seq-cut.jpg", // unsplash 1613454320437-0c228c8b1723
    imageAlt: "A raw strip steak on a wooden board beside rosemary, peppercorns and sea salt.",
    focus: "50% 45%",
    detail: {
      pal: "hearth",
      lead: "Good fire can't rescue a poor cut, so most of the work happens before anything touches the grate.",
      body: [
        "Beef is aged on the bone until it deepens in colour and flavour. Pork is brined overnight. Everything is salted well ahead of time, so the seasoning goes all the way through instead of sitting on the surface.",
        "Then it comes out of the cold to lose its chill before it meets the heat. A cut that starts closer to room temperature cooks evenly, edge to centre.",
      ],
      notes: [
        { title: "Salt early", body: "Seasoned hours ahead, so it reaches the middle." },
        { title: "Pepper late", body: "Cracked at the pass, so it tastes of pepper, not of char." },
        { title: "Nothing to hide behind", body: "Fat, salt and smoke. If a cut needs a sauce to be good, it was the wrong cut." },
      ],
    },
  },
  {
    kicker: "The sear",
    line: "Laid over open flame and turned by hand. Never rushed.",
    image: "/images/seq-grill.jpg", // unsplash 1508615263227-c5d58c1e5821
    imageAlt: "Thick bone-in steaks searing on a grill as flames rise around the tongs.",
    focus: "60% 55%",
    detail: {
      pal: "slate",
      lead: "Cooking over open flame is mostly reading: the colour of the embers, the sound of the fat, the feel of the heat on the back of a hand.",
      body: [
        "The fire is raked into zones, fierce on one side and gentle on the other. A cut is seared hard where the heat is highest to build a dark crust, then moved to the cooler side to cook through without burning.",
        "It is turned by hand, often, and never left alone. There are no timers at the grate: the cook watches, listens and decides.",
      ],
      notes: [
        { title: "Two-zone fire", body: "A hot side for the crust, a cooler side for the centre." },
        { title: "Turned often", body: "Many small turns cook more evenly than one big flip." },
        { title: "Fat on the coals", body: "The flare-ups and smoke from rendered fat are part of the flavour." },
      ],
    },
  },
  {
    kicker: "The rest",
    line: "Then it rests by the hearth until the centre gives.",
    image: "/images/seq-rest.jpg", // unsplash 1615937657715-bc7b4b7962c1
    imageAlt: "A charred tomahawk steak resting in a cast-iron pan with rosemary and potato wedges.",
    focus: "58% 50%",
    detail: {
      pal: "cellar",
      lead: "Meat straight off the fire is tense. Given a few minutes on the warm hearth, it relaxes and holds on to its juices.",
      body: [
        "Every cut rests beside the fire, basted in its own rendered fat, while the heat inside it evens out. Carve too early and the juices end up on the board instead of in the slice.",
        "Then it is carved at the pass, against the grain, and plated by the same hands that cooked it. The last thing it meets on the way out is a pinch of salt.",
      ],
      notes: [
        { title: "Rested by the hearth", body: "Warm, never hot, so the crust stays crisp." },
        { title: "Carved against the grain", body: "Shorter fibres, more tender slices." },
        { title: "Finished by hand", body: "Every plate is checked by the cook before it leaves the pass." },
      ],
    },
  },
  {
    kicker: "The table",
    line: "And it reaches your table still carrying the smoke.",
    image: "/images/seq-table.jpg", // unsplash 1536392706976-e486e2ba97af
    imageAlt: "A long candlelit table set for dinner, glasses and flowers glowing in the dark.",
    focus: "50% 60%",
    detail: {
      pal: "grove",
      lead: "The room is built around the fire, so the smoke and the warmth carry all the way to your seat.",
      body: [
        "Low light, long timber tables and enough room between them to talk. Plates arrive to share, carved meat goes in the middle, and nobody hurries you towards the door.",
        "Come as two or bring the whole table. The fire doesn't mind, and by the time you sit down it has been burning for hours, just for this.",
      ],
      notes: [
        { title: "Plates to share", body: "Food arrives for the middle of the table, the way a fire meal should." },
        { title: "Your table, all evening", body: "The night takes as long as it takes." },
        { title: "Still smoky", body: "Plates leave the pass hot, so the smoke reaches you, not just the kitchen." },
      ],
      // The explore hero already opens on the candlelit table, so this chapter
      // shows a plate arriving at it instead.
      image: "/images/hero-dining.jpg",
      imageAlt: "A plated dish set down at a candlelit table, glasses and guests around it.",
    },
  },
];

export const partySizes = ["2 guests", "3 guests", "4 guests", "5 guests", "6 guests", "Larger party"] as const;
