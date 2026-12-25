"""Packs the bakes into what the page downloads.

    python -I tools/room/encode_room.py <bake_dir> <fan.png> <public_dir> [mesh]

Each light layer becomes an sRGB WebP of (linear / RANGE). RANGE must match
components/room/room-assets.ts. "hi" is for desktops, "lo" (half size) for phones.
"""
import sys, os, subprocess, shutil
import numpy as np
from PIL import Image

src, fan_png, out = sys.argv[1:4]
RANGE = dict(floor_base=1.0, floor_spots=0.5, floor_window=0.8, room_base=2.0, room_window=1.0,
             leaves_base=0.6, leaves_window=0.6, tableset_base=0.8, tableset_spots=1.2, chairs_base=0.35, chairs_spots=0.5)
srgb = lambda x: np.where(x <= 0.0031308, x * 12.92, 1.055 * np.maximum(x, 1e-9) ** (1 / 2.4) - 0.055)
rng = np.random.default_rng(1)

def load(n):
    if n.startswith("chairs"):                      # four seats, one atlas
        q = [np.load(f"{src}/chair{k}_{n.split('_')[1]}.npy").astype(np.float32) for k in range(4)]
        # one chair stood right under a wall lamp; the others are the honest average
        want = np.mean([c.mean((0, 1)) for c in q[:3]], 0)
        q = [c * (want / c.mean((0, 1))) for c in q]
        return np.vstack([np.hstack(q[:2]), np.hstack(q[2:])])
    return np.load(f"{src}/{n}.npy").astype(np.float32)

for tier in ("hi", "lo"):
    os.makedirs(f"{out}/{tier}", exist_ok=True)
total = {"hi": 0, "lo": 0}
for n, r in RANGE.items():
    x = load(n)[::-1]                               # images are stored top row first
    for tier in ("hi", "lo"):
        y = x
        if tier == "lo":
            h, w = (x.shape[0] // 2) * 2, (x.shape[1] // 2) * 2
            y = x[:h, :w].reshape(h // 2, 2, w // 2, 2, 3).mean((1, 3))
        y = y / np.maximum(1, y.max(2, keepdims=True) / r)      # too bright to store: dim it, keep its hue
        v = srgb(np.clip(y / r, 0, 1)) * 255
        im = Image.fromarray(np.clip(v + rng.uniform(0, 1, v.shape), 0, 255).astype(np.uint8))
        p = f"{out}/{tier}/{n.replace('_', '-')}.webp"
        im.save(p, "WEBP", quality=86 if "spots" not in n else 82, method=6)
        total[tier] += os.path.getsize(p)
        print(f"{tier} {n:16s} {im.size} {os.path.getsize(p) // 1024} KB")

# how much hearth and window light each table's floor gets, relative to the table
# whose set was baked: the page tints the shared set with these
T = [(-3.75, 2.85), (0.0, 2.95), (3.75, 2.85), (5.8, -0.1), (3.75, -3.0), (0.0, -3.1), (-3.75, -3.0), (-5.8, -0.1)]
def ring(n):
    x = load(n); h, w = x.shape[:2]
    gy, gx = np.mgrid[0:h, 0:w]; px, py = gx / w * 15.2 - 7.6, gy / h * 10.4 - 4.8
    return [x[(np.hypot(px - a, py - b) > 0.62) & (np.hypot(px - a, py - b) < 1.25)].mean(0) for a, b in T]
b = ring("floor_base"); wn = ring("floor_window"); sp = ring("floor_spots")
print("TINT", [[round(float(v), 2) for v in c / b[5]] for c in b])
print("WIN", [[round(float(v), 2) for v in c / sp[5]] for c in wn])

# the fan: turning blur (it moves while the shutter is open), then lens blur
f = Image.open(fan_png).convert("RGBA")
a = np.asarray(f).astype(np.float32) / 255
a[:, :, :3] = np.where(a[:, :, :3] <= 0.04045, a[:, :, :3] / 12.92, ((a[:, :, :3] + 0.055) / 1.055) ** 2.4) * a[:, :, 3:]
pre = [Image.fromarray(a[:, :, c]) for c in range(4)]
N, SWEEP = 41, 13.0
acc = [np.zeros(a.shape[:2], np.float32) for _ in range(4)]
for t in np.linspace(-SWEEP / 2, SWEEP / 2, N):
    for c in range(4):
        acc[c] += np.asarray(pre[c].rotate(float(t), Image.BICUBIC)) / N
im = np.stack(acc, 2)
R = 15                                              # a round iris, not a gaussian
yy, xx = np.mgrid[-R:R + 1, -R:R + 1]
k = np.clip(R + 0.5 - np.hypot(xx, yy), 0, 1); k /= k.sum()
F = lambda z: np.fft.rfft2(z, s=(1024 + 2 * R, 1024 + 2 * R))
K = F(k)
blur = np.stack([np.fft.irfft2(F(im[:, :, c]) * K, s=(1024 + 2 * R,) * 2)[R:-R, R:-R] for c in range(4)], 2)
blur = np.clip(blur, 0, 1)
blur[:, :, :3] = np.where(blur[:, :, 3:] > 1e-3, blur[:, :, :3] / np.maximum(blur[:, :, 3:], 1e-3), 0)
blur[:, :, :3] = srgb(blur[:, :, :3])
q = Image.fromarray((np.clip(blur, 0, 1) * 255).astype(np.uint8), "RGBA").resize((512, 512), Image.LANCZOS)
q.save(f"{out}/fan.webp", "WEBP", quality=88, method=6, exact=True)
print("fan", os.path.getsize(f"{out}/fan.webp") // 1024, "KB   totals KB", {k: v // 1024 for k, v in total.items()})
