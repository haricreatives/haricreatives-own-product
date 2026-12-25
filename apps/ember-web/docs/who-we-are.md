# Who We Are (`/who-we-are`)

A day in the kitchen, told through hands. The room is dark and the visitor's
pointer (or finger) is the lamp. After the last guest leaves, the lights come up
by themselves. Then the house rules, then a plain statement of who really made
this.

## What the visitor can do

- Move the pointer, or drag a finger, to light the photograph. Left alone, the
  lamp wanders from detail to detail by itself.
- Find the remarks. Each one appears when the light comes near the thing it is
  about.
- Scroll through the day, or jump to an hour on the line at the bottom. The gaps
  on the line are to scale, and the clock runs as you scroll.
- "Lights up" shows the whole photograph and all of its remarks.
- Open a house rule to read the reason for it.

## What is real and what is not

Ember & Oak is fictional, so the page introduces jobs, not people. Nobody in the
photographs is named or presented as staff, no face is shown, and there are no
invented numbers, awards or quotes. The last section says the restaurant does not
exist, that HARICREATIVES made it, and that the people pictured are not connected
with the project. Keep that section if the page is changed.

## How the light works

Nothing is drawn on top of the photographs. Every pixel on the canvas comes from
the photograph itself.

1. `tools/hands/relight_maps.py` runs Depth Anything V2 (small, Apache-2.0) on
   each photo on your own computer. It stores how near each point is and which way
   it faces.
2. `components/who/light.ts` uses that map in one WebGL 2 shader: how the lamp
   falls on each surface, what it throws into shadow, and a slight shift of near
   things against far ones. The two flames (charcoal and candle) waver by moving
   their own bright pixels.
3. `components/who/hands-stage.tsx` lays out the photo, moves the lamp and links
   the light to the scroll. Each step's light dies at its edges, which is when the
   photograph is changed.

| File | Job |
| --- | --- |
| `data/who.ts` | All copy, times, crops, light colours, remarks and credits |
| `components/who/house-rules.tsx` | The four rules |
| `app/who-we-are/who.css` | Styles. Written as a plain article first, dark stage on top |
| `public/hands/` | `<name>.webp`, `<name>-sm.webp` for phones, `<name>-map.webp` |

To add or change a scene: put the photo in the `PHOTOS` list of the script, run
it, then edit `stations` in `data/who.ts`. Scroll length, the hours line and the
clock follow from that list.

```bash
python -I tools/hands/relight_maps.py <photo_dir> <depth.onnx> public/hands [name ...]
```

The model file is `onnx/model.onnx` from `onnx-community/depth-anything-v2-small`
on Hugging Face (99 MB, not stored in this repo).

## Without the effect

With reduced motion, or without WebGL 2, the page is an illustrated article: each
photo as it was taken, beside its words and remarks. It is the same HTML, so
screen readers get the full text either way. If the graphics chip drops out while
the page is open, it falls back to the article.

## Photographs

All from Pexels, under the Pexels License.

| Scene | Photographer | Pexels id |
| --- | --- | --- |
| Opening | Noah Barblan | 38127716 |
| Wood | hayatadogayikat | 9731561 |
| Fire | Nguyễn Thị Minh Nghi | 11968836 |
| Knife | Airam Dato-on | 9424951 |
| Candles | Beyzaa | 18325568 |
| Pass | Yente Van Eynde | 2403392 |
| Wine | cottonbro studio | 3171158 |
| Table | Ron Lach | 9220881 |
