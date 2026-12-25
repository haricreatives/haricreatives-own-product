# The laws of the menu's page turn

How a real page behaves when you turn it, and how the Ember & Oak menu
(`/menu`) follows each rule. Check any change to the turn against this list.

| | Laws |
|---|---|
| Followed before this pass | 1–9 |
| Were broken, now fixed | 10–23 |
| Still not followed | 24–27 |

**Where the code is**

- [`components/menu/curl-leaf.tsx`](../components/menu/curl-leaf.tsx): the turning page, meaning its shape, light, shadows and timing.
- [`components/menu/menu-book.tsx`](../components/menu/menu-book.tsx): the book, meaning which pages show, clicks, and the page stacks.
- [`app/globals.css`](../app/globals.css): the paper, gutter, ribbon and stacks. Search for `the open spread` and `turning leaf`.

## What happens in one turn

The turning page is 14 vertical strips joined edge to edge. Each strip has its
own angle, from 0° (flat where it started) to 180° (flat on the other side).
Together they look like one bending sheet. A turn takes 1.5 seconds.

| Time | What you see |
|---|---|
| 0 s | The turning page appears, looking the same as the page it replaces |
| 0.2 s | The outer edge starts to lift |
| 0.5 s | The spine side starts to follow, so the page is curled |
| 0.8 s | The page stands upright, and the next page shows on its back |
| 1.15 s | The spine side is down, and the outer edge is still floating |
| 1.5 s | The outer edge lands, and the turning page is swapped for the resting one |

## Laws it already followed

1. **A page is fixed at the spine.** The first strip always starts on the spine and never slides.
2. **Paper bends but does not stretch.** Each strip starts exactly where the last one ends, so the page keeps its width.
3. **A page lifts toward the reader.** It rises out of the book and looks bigger as it comes closer.
4. **A page has two sides.** The back carries the next page, the right way round.
5. **You cannot see through paper.** Each strip shows only the side that faces you.
6. **The next page is already there.** It is uncovered as the page lifts, and its entrance animation does not play again after landing.
7. **Going back is the mirror image of going forward.**
8. **One page is in the air at a time.**
9. **Nobody is forced to watch.** With reduced motion, or on a small screen, the page changes at once.

## Laws that were broken, now fixed

### At the start and the landing

10. **The fold is always in shadow.**
    *Was:* the turning page covered the dark gutter, so the photo looked bright beside the ribbon as the page landed. The shadow then popped back.
    *Now:* the turning page carries the same gutter shadow (`.cl-hinge`).
11. **It is the same sheet of paper throughout.**
    *Was:* the turning page had its own background colour, repeated on every strip.
    *Now:* it shares the paper of the page it stands in for (`.cl-page--left`, `.cl-page--right`).
12. **A page does not jump sideways when it lands.**
    *Was:* the text moved by about half a pixel, because the book could sit between two pixels.
    *Now:* the book, its pages and the strips all sit on whole pixels.
13. **A printed photo does not change when you touch the page.**
    *Was:* the slow zoom restarted, and the photo switched back to the first dish if you had hovered another.
    *Now:* the page lifts with the same dish at the same zoom, and holds it while in the air.

### While the page is moving

14. **A page moves as soon as you take hold of it.**
    *Was:* the click blocked the browser for 200–300 ms, and the turn's clock ran during that time.
    *Now:* the block is about 55–80 ms, and the clock starts after the first frame is on screen.
15. **The outer edge leads, then lands last.**
    *Was:* the outer edge led the lift but also landed first.
    *Now:* it lifts first and floats down last, because air holds it up (`LIFT_LAG`, `LAND_LAG`).
16. **A shadow belongs to the thing that casts it.**
    *Was:* the shadows ran on a timer and did not know where the page was.
    *Now:* they are worked out in every frame from the page's height, reach and angle (`.cl-sh`).
17. **Light changes smoothly over a curve.**
    *Was:* each strip had one flat shade, so the curve looked like panels with thin gaps.
    *Now:* the shade blends from strip to strip, the bend catches a little light, and the strips overlap by 1px.
18. **Paper has an edge.**
    *Was:* the page had no thickness.
    *Now:* a thin light line shows on the outer edge while the page is raised (`.cl-edge`).

### The book around the page

19. **A page passes over the ribbon.**
    *Was:* the red ribbon was drawn on top of everything, including the turning page.
    *Now:* the ribbon lies on the paper, and a rising page covers it little by little.
20. **Pages move from one side to the other.**
    *Was:* the page stacks on both sides never changed.
    *Now:* the left stack grows and the right one shrinks as you read, and the total stays the same.
21. **Several pages turn as a thicker bundle.**
    *Was:* jumping from chapter 1 to 4 looked like turning one page.
    *Now:* a jump bends less and shows a thicker edge (the `sheets` setting).
22. **You can reach for the next page early.**
    *Was:* clicks during a turn were ignored.
    *Now:* the latest request is remembered and starts when the page lands. The chapter tab responds at once.
23. **Things printed on a page stay in place.**
    *Was:* the first chapter's dishes came to rest 20–26px too far left, which cut off their photos.
    *Now:* they stop exactly in place, and their hover movement works again.

## Laws it still does not follow

24. **People turn a page by its corner.** The real curl is a cone that starts at one corner. Our strips are vertical, so the whole edge lifts together. Fixing this means drawing the page as a 3D mesh in WebGL, and its text would become a picture while it moves.
25. **You can hold a page, drag it, or let it fall back.** Here a turn always runs to the end. Dragging could be added to the current design, and it is the best next step.
26. **Paper lets a little light through.** The back of a raised page would glow faintly near the fire. The menu's paper is dark, so this would hardly show.
27. **A page makes a sound.** This was left out on purpose. Sound should only play if the visitor turns it on.

## Settings you can change

These are at the top of `curl-leaf.tsx`.

| Setting | Value | What it does |
|---|---|---|
| `DURATION` | 1.5 | Length of the turn, in seconds |
| `LIFT_LAG` | 0.34 | How long the spine side waits before it follows. Higher means more curl |
| `LAND_LAG` | 0.24 | How long the outer edge floats after the spine side is down |
| `SHADE` | 0.55 | How dark the page gets when it stands upright |
| `GLOSS`, `GLOSS_MAX` | 0.3, 0.14 | Light on the bend |
| `UNDER`, `OVER` | 0.5, 0.62 | Shadow on the page being uncovered, and on the page being covered |
| `N` | 14 | Number of strips. More is smoother but slower |

Do not add an overall ease to the turn. We tried one, and the page barely moved
for the first half second.

If you change the gutter shadow in `.book-gutter` or `.book-curl`, make the same
change in `.cl-hinge`. If they differ, law 10 breaks again.

## How it was checked

We stopped the clock and compared screenshots from just before and just after
each swap. This was done for forward turns, back turns and a chapter jump.

| Check | Result |
|---|---|
| Landing, within 90px of the spine | 99% of pixels differ by 5 or less out of 255, which the eye cannot see |
| Start, same area | 99% of pixels differ by 8 or less out of 255 |
| Smoothness on an Intel Iris Xe laptop | About 7 ms per frame (a 60 Hz screen allows 16.7 ms) |
| Block when you click | About 55–80 ms, measured on the development build |
| Phone size and reduced motion | The page changes at once, with no sideways scroll |
| Browser errors | None |

Only Chromium was tested. Safari and Firefox sort overlapping 3D layers in their
own way, so look at the ribbon (law 19) in both before launch.
