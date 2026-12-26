import { asset } from "@/zone";

export interface Pastry {
  id: string;
  name: string;
  /** With its article, for sentences: "a pretzel". */
  one: string;
  about: string;
  image: string;
  width: number;
  height: number;
  /** Real width in centimetres. The counter shows everything to one scale. */
  cm: number;
}

const photo = (file: string) => asset(`/images/${file}.webp`);

export const pastries: Pastry[] = [
  {
    id: "croissant",
    name: "Butter croissant",
    one: "a butter croissant",
    about: "Folded three times, rested between every fold. It leaves crumbs. That’s how you know.",
    image: photo("croissant"),
    width: 760,
    height: 676,
    cm: 15,
  },
  {
    id: "doughnut",
    name: "Blueberry doughnut",
    one: "a blueberry doughnut",
    about: "Fried at half past ten, dipped, and sprinkled with freeze-dried raspberry.",
    image: photo("doughnut"),
    width: 760,
    height: 664,
    cm: 10,
  },
  {
    id: "cinnamon",
    name: "Cinnamon bun",
    one: "a cinnamon bun",
    about: "Baked in a tin so the middle stays soft. Start there if nobody is watching.",
    image: photo("cinnamon"),
    width: 760,
    height: 736,
    cm: 12,
  },
  {
    id: "pretzel",
    name: "Sesame pretzel",
    one: "a sesame pretzel",
    about: "Thin crisp arms, one fat chewy side. The savoury one.",
    image: photo("pretzel"),
    width: 687,
    height: 623,
    cm: 15,
  },
  {
    id: "almond",
    name: "Almond croissant",
    one: "an almond croissant",
    about: "Yesterday’s croissant, filled with almond cream and sent back to bed in a hot oven.",
    image: photo("almond"),
    width: 759,
    height: 719,
    cm: 15.5,
  },
  {
    id: "tart",
    name: "Strawberry and banana tart",
    one: "a strawberry and banana tart",
    about: "A short crust, vanilla cream, fruit cut the same morning.",
    image: photo("berrytart"),
    width: 760,
    height: 683,
    cm: 10.5,
  },
  {
    id: "chocolate",
    name: "Chocolate croissant",
    one: "a chocolate croissant",
    about: "Slim, dark, and rolled in chocolate before it goes in.",
    image: photo("choccroissant"),
    width: 760,
    height: 335,
    cm: 16,
  },
];

export const BOX_SIZE = 6;
