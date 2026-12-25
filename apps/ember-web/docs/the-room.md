# The Room (`/room`)

Where a table is reserved. You look straight down on the dining room from the
roof, past a slow, out-of-focus fan, and choose a table the way you choose a seat
at the cinema.

## The flow

1. Opening shot: the hearth, then a crane shot up past the fan to the roof
   (about 6 seconds, can be skipped, short version on later visits). Taken tables
   roll out their runners as the camera arrives.
2. Day, time and guests in the bar at the bottom. Changing the time changes the
   room: runners unroll over tables that are taken, their lamps dim, and the
   evening outside gets darker.
3. Choosing a free table takes the camera down to it. One chair is drawn out per
   guest.
4. Reserving unrolls a runner with the visitor's name across the table.

Choosing a taken table does not open it; the bar says when it is next free.

## What is real and what is not

Ember & Oak is fictional. Availability is sample data worked out in
`components/room/room-data.ts` (the same date, time and table always give the
same answer, and one table is always left free). A reservation is kept in the
visitor's own browser (`localStorage`, key `ember-room-reservations`). Nothing is
sent, and the page says so before and after reserving.

To connect a real booking system, replace `takenOn()` and the `save()` function
in `components/room/room-booking.tsx`.

## How the picture is made

The room is modelled and lit in Blender, and the light is stored in textures, one
set per light: hearth, candles and lamps / one lamp per table / evening light from
the windows. The page adds the sets together, so any table's lamp can fade
without computing light live.

| File | Job |
| --- | --- |
| `tools/room/fetch_assets.py` | Downloads the models and textures listed under Credits |
| `tools/room/build_room.py` | Models the room and its lights |
| `tools/room/bake_room.py` | Stores the light in textures, exports the models |
| `tools/room/render_fan.py` | Pictures the fan from above |
| `tools/room/encode_room.py` | Blurs the fan, writes the WebP files, prints the light on each table |
| `components/room/room-scene.ts` | Places the tables, moves the camera |
| `components/room/room-shaders.ts` | Adds the light sets, film curve, runner, glass, flame, fan |
| `components/room/room-booking.tsx` | The controls. Every table is a real button |
| `public/room/` | The result: `hi` for desktops, `lo` for phones |

Table positions appear in `build_room.py`, `encode_room.py` and `room-data.ts`. If
one changes, change all three, bake again, and copy the printed TINT and WIN rows
into `room-scene.ts`.

```bash
python -I tools/room/fetch_assets.py <asset_dir>
blender -b --python tools/room/build_room.py -- <asset_dir> room.blend
blender -b room.blend --python tools/room/bake_room.py -- bake 192 1
blender -b room.blend --python tools/room/render_fan.py -- fan.png
python -I tools/room/encode_room.py bake fan.png public/room
# for each of room, leaves, tableset, chair, glasses:
npx @gltf-transform/cli meshopt bake/room.glb public/room/room.glb --level high --quantize-texcoord 14 --quantize-position 14
```

`<asset_dir>` is any empty folder outside the repository. The full bake takes about eight minutes on an RTX 4060 laptop.

## Fallbacks

- Reduced motion: no opening shot, still fan, no flicker, the camera cuts.
- No WebGL 2, or a file fails to load: the same tables as a plain list.
- Slow graphics: the scene lowers its resolution until it keeps up.
- Hidden tab or scrolled away: drawing stops.

## Credits

Models and textures from [Poly Haven](https://polyhaven.com), all CC0: ceiling_fan,
potted_plant_02, modern_wooden_cabinet, dry_branches_medium_01,
herringbone_parquet, brick_wall_10, oak_veneer_01, black_walnut_veneer_01,
brown_leather. Everything else was modelled for this page.
