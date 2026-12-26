# Overslept

A made-up bakery for people who don't get up early. Good dough sleeps for
eighteen hours, so this bakery does too: it opens at eleven. The site is a
HARICREATIVES concept. It takes no orders and sends no mail, and it says so on
the page.

## What makes it itself

- **The dough is the interface.** The name lies asleep under a blanket. You can
  poke it, pull the blanket down, and watch it bake.
- **One day, told as a film.** Every change of scene is made of something from
  the bakery: the blanket, the night, the dough itself, jam, the shop blind and
  the light switch.
- **Bed colours, not bakery colours.** Sheet blue, butter, jam and flour. Brown
  only ever comes from something baked.
- **Two typefaces.** Bagel Fat One is the dough. Familjen Grotesk says the rest.
  Bagel Fat One is served from `app/fonts`, Latin letters only (SIL Open Font
  License, in `OFL.txt` next to it). The Google version brings 94 Korean files, which made every line
  slow to lay out.

| Section        | What you do there                                                      |
| -------------- | ---------------------------------------------------------------------- |
| The hero       | Wake the name up, or put it back to bed                                |
| The sleep      | Scroll or slide through eighteen hours; the hour is dough and grows     |
| Fill a box     | Drag or add seven pastries, all at one scale, into a box for six        |
| Say it in dough | Type a word, choose oven time and topping, save the picture            |
| Opening times  | The blind follows the visitor's own clock                              |

## The film

| Between                    | What happens                                                             |
| -------------------------- | ------------------------------------------------------------------------ |
| Opening                    | From very near, by moonlight, back to the whole bed in the morning       |
| Hero to the sleep          | The blanket is pulled over everything until there is only butter yellow  |
| Through the sleep          | Gold, dusk, moon, dawn, day; then the camera goes into the dough         |
| Counter to say it in dough | Jam runs down the screen and lies still                                  |
| Say it to opening times    | The shop blind comes down and goes up again on the shop                  |
| The footer                 | The light goes out once by itself; the cord turns it on again            |
| A menu link further away   | The blind comes down, and the page has changed behind it                 |

- `components/stage/passage.tsx` holds a scene still while something passes over
  it. It is `position: sticky` and real scroll distance; the page scrolls the way
  the browser wants.
- `lib/travel.ts` turns scrolling into a number that follows with a little
  weight. Nothing else should listen to the scroll.
- `components/stage/veil.ts` is one see-through canvas over the page for the jam
  and the blind. It only draws while one of them is passing.
- `components/dough/light.ts` holds the light of each time of day. In `DAY` every
  colour comes out exactly as written, so the picture meets the page unseen.

Rules to keep:

- The film is on only while `<html data-film="on">`. The layout decides that
  before the first paint: off for reduced motion, and off when the browser has no
  WebGL2. Without it every section is an ordinary section, one after the other.
- Whoever scrolls, taps or presses a key during the opening shot gets the page at
  once. It only plays at the top of the page.
- Set values that change with the scroll on the element that uses them, never on
  a whole section: everything inside would be restyled each time.
- Neither dark nor light words can be read halfway between day and night, so the
  sky crosses that point quickly (`skyAt`). Measure the contrast again after
  changing `SKY` or `LIGHTS`.

## How the dough works

The code is in `components/dough/`.

1. `field.ts` reads the real text on the page, letter by letter, and blows each
   letter up like a balloon: once as it is cut, once fully risen
   (`inflate.ts`). Letters are made ahead of time, a step at a time.
2. `engine.ts` keeps the time, the finger marks and the blanket. It draws with
   WebGL2 in three steps: the bed (only when the size or the camera changes),
   the heights, and the light.
3. `use-dough.ts` lays it over any element that holds text.

Rules to keep:

- The text stays in the page. Screen readers read it, and it is what shows if
  the browser cannot draw the dough.
- Only `frame()` may ask for the next frame. Everything else calls `wake()`,
  which does nothing while a frame is running. Two loops double every frame, and
  the page freezes within a second.
- With reduced motion the dough holds still and changes happen at once.
- When frames get slow the dough gives up sharpness first, then its breathing.

## Photos

The pastries were cut out of photos from [Pexels](https://www.pexels.com/license/),
which are free to use, also commercially. They may not be sold on unchanged.

| File                 | Photo                                       |
| -------------------- | ------------------------------------------- |
| `croissant.webp`     | https://www.pexels.com/photo/4828314/       |
| `almond.webp`        | https://www.pexels.com/photo/4828314/       |
| `choccroissant.webp` | https://www.pexels.com/photo/7440414/       |
| `cinnamon.webp`      | https://www.pexels.com/photo/26763475/      |
| `doughnut.webp`      | https://www.pexels.com/photo/11188690/      |
| `berrytart.webp`     | https://www.pexels.com/photo/4071959/       |
| `pretzel.webp`       | https://www.pexels.com/photo/18354020/      |
| `sourdough.webp`     | https://www.pexels.com/photo/36370202/      |
| `brioche.webp`       | https://www.pexels.com/photo/7884507/       |
