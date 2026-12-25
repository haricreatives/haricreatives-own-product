"""Turn the Who We Are photographs into pictures that can be lit by a moving lamp.

For each photo this writes three WebP files:

  <name>.webp       the photograph, long side 2000 px
  <name>-sm.webp    the same, long side 1200 px, for phones
  <name>-map.webp   a grey strip of three stacked tiles, top to bottom:
                    depth (near = white), surface direction x, surface direction y

The depth comes from Depth Anything V2 (small, Apache-2.0), run on this computer.
Nothing in the photograph itself is redrawn.

  python -I relight_maps.py <photo_dir> <depth.onnx> <out_dir> [name ...]

Needs numpy, pillow and onnxruntime.
"""
import os
import sys

import numpy as np
import onnxruntime as ort
from PIL import Image

# name: (file id on pexels.com, crop as fractions l, t, r, b)
PHOTOS = {
    "open": ("38127716", (0, 0, 1, 1)),
    "wood": ("9731561", (0, 0, 1, 1)),
    "fire": ("11968836", (0.17, 0, 1, 1)),
    "knife": ("9424951", (0, 0, 1, 1)),
    "candle": ("18325568", (0, 0, 1, 1)),
    "pass": ("2403392", (0, 0, 1, 1)),
    "pour": ("3171158", (0, 0, 1, 1)),
    "table": ("9220881", (0, 0, 1, 1)),
}

PHOTO_LONG, PHONE_LONG, MAP_LONG, DEPTH_LONG = 2000, 1200, 880, 1036
MEAN = np.array([0.485, 0.456, 0.406], np.float32)
STD = np.array([0.229, 0.224, 0.225], np.float32)


def scaled(im, long_side):
    k = min(1.0, long_side / max(im.size))
    return im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)


def box(a, r):
    """Mean over a (2r+1) square, edges held."""
    for axis in (0, 1):
        p = np.concatenate([np.repeat(a.take([0], axis), r + 1, axis), a, np.repeat(a.take([-1], axis), r, axis)], axis)
        c = np.cumsum(p, axis, dtype=np.float64)
        n = a.shape[axis]
        a = (c.take(range(2 * r + 1, 2 * r + 1 + n), axis) - c.take(range(0, n), axis)) / (2 * r + 1)
    return a


def depth_of(session, im):
    k = DEPTH_LONG / max(im.size)
    w, h = (max(14, round(s * k / 14) * 14) for s in im.size)
    x = (np.asarray(im.resize((w, h), Image.BICUBIC), np.float32) / 255 - MEAN) / STD
    d = session.run(None, {"pixel_values": x.transpose(2, 0, 1)[None]})[0].squeeze()
    lo, hi = np.percentile(d, (0.5, 99.5))
    return np.clip((d - lo) / (hi - lo), 0, 1)


def main():
    src, model, out = sys.argv[1:4]
    only = set(sys.argv[4:])
    os.makedirs(out, exist_ok=True)
    session = ort.InferenceSession(model, providers=["CPUExecutionProvider"])
    for name, (pid, crop) in PHOTOS.items():
        if only and name not in only:
            continue
        im = Image.open(os.path.join(src, pid + ".jpg")).convert("RGB")
        l, t, r, b = crop
        im = im.crop((round(l * im.width), round(t * im.height), round(r * im.width), round(b * im.height)))
        scaled(im, PHOTO_LONG).save(os.path.join(out, name + ".webp"), quality=80, method=6)
        scaled(im, PHONE_LONG).save(os.path.join(out, name + "-sm.webp"), quality=78, method=6)

        small = scaled(im, MAP_LONG)
        lum = np.asarray(small.convert("L"), np.float64) / 255
        d = depth_of(session, im)
        d = np.asarray(Image.fromarray(d.astype(np.float32)).resize(small.size, Image.BICUBIC), np.float64)
        d = np.clip(d, 0, 1)

        # Broad shape from depth, fine skin and grain from the photo's own shading.
        shape = box(box(d, 2), 2)
        gy, gx = np.gradient(shape * MAP_LONG * 0.55)
        # The jump from a hand to the wall behind it is a gap, not a steep wall.
        # Left in, it would draw a line around everything. So steep means flat.
        gap = 1 / (1 + ((gx * gx + gy * gy) / 6) ** 2)
        gap = box(np.minimum.reduce([np.roll(gap, (dy, dx), (0, 1)) for dy in (-2, 0, 2) for dx in (-2, 0, 2)]), 1)
        gx, gy = gx * gap, gy * gap
        fy, fx = np.gradient(box(np.log(lum + 0.06), 1))
        soft = 1 / (1 + (fx * fx + fy * fy) / 0.02)
        fx, fy = fx * soft, fy * soft
        nx, ny = -gx - fx * 2, -gy - fy * 2
        n = np.sqrt(nx * nx + ny * ny + 1)
        tiles = [d, nx / n * 0.5 + 0.5, ny / n * 0.5 + 0.5]
        strip = np.concatenate([np.clip(np.rint(a * 255), 0, 255).astype(np.uint8) for a in tiles])
        dst = os.path.join(out, name + "-map.webp")
        Image.fromarray(strip).save(dst, quality=82, method=6)
        sizes = [os.path.getsize(os.path.join(out, name + s)) // 1024 for s in (".webp", "-sm.webp", "-map.webp")]
        print(name, im.size, "map", small.size, "KB", sizes, flush=True)


main()
