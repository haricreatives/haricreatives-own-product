"""Downloads the CC0 models and textures the room uses from Poly Haven.

    python -I tools/room/fetch_assets.py <asset_dir>
"""
import concurrent.futures as cf, json, os, sys, urllib.request

OUT = os.path.abspath(sys.argv[1])
TEXTURES = ("herringbone_parquet", "brick_wall_10", "oak_veneer_01", "brown_leather", "black_walnut_veneer_01")
MODELS = ("ceiling_fan", "potted_plant_02", "modern_wooden_cabinet", "dry_branches_medium_01")

def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "asset-fetch/1.0"}), timeout=60).read()

jobs = []
for s in TEXTURES:
    f = json.loads(get(f"https://api.polyhaven.com/files/{s}"))
    for m in ("Diffuse", "nor_gl", "Rough"):
        if m in f:
            k = "jpg" if "jpg" in f[m]["2k"] else "png"
            jobs.append((f[m]["2k"][k]["url"], f"tex/{s}/{m}.{k}"))
for s in MODELS:
    f = json.loads(get(f"https://api.polyhaven.com/files/{s}"))["gltf"]["1k"]["gltf"]
    jobs.append((f["url"], f"models/{s}/{s}.gltf"))
    for p, v in f["include"].items():
        q = os.path.normpath(p).replace("\\", "/")
        assert not q.startswith("..") and not os.path.isabs(q), q
        jobs.append((v["url"], f"models/{s}/{q}"))

def save(job):
    url, rel = job
    assert url.startswith("https://dl.polyhaven.org/"), url
    path = os.path.join(OUT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if not os.path.exists(path):
        with open(path, "wb") as fh: fh.write(get(url))

with cf.ThreadPoolExecutor(8) as ex: list(ex.map(save, jobs))
print(len(jobs), "files in", OUT)
