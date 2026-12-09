# make_rock_images.py
import json, pathlib
import numpy as np
from PIL import Image, ImageFilter

OUT = pathlib.Path("public/rocks")
N, S = 12, 256                      # images per type, pixel size
rng = np.random.default_rng()
Y = np.arange(S, dtype=np.float32)[:, None] * np.ones((1, S), np.float32)

def noise(blur):
    """Smooth random field in 0..1. Bigger blur = larger blobs."""
    a = (rng.random((S, S)) * 255).astype("uint8")
    a = np.asarray(Image.fromarray(a).filter(ImageFilter.GaussianBlur(blur)), np.float32)
    return (a - a.min()) / (a.max() - a.min() + 1e-6)

def tint(field, dark, light):
    d, l = np.array(dark, np.float32), np.array(light, np.float32)
    return d + field[..., None] * (l - d)

def flecks(img, colors, density):
    mask = rng.random((S, S)) < density
    pal = np.array(colors, np.float32)
    img[mask] = pal[rng.integers(0, len(colors), mask.sum())]
    return img

def bands(img, period, wobble, strength):
    b = 0.5 + 0.5 * np.sin(Y / period + noise(10) * wobble)
    return img * (1 - strength + strength * b[..., None])

def granite():
    img = tint(noise(2) * .6 + noise(6) * .4, (150, 140, 135), (215, 205, 195))
    return flecks(img, [(30, 30, 30), (200, 140, 130), (240, 240, 235)], 0.18)

def basalt():
    img = tint(noise(3), (35, 35, 38), (80, 80, 85))
    img = flecks(img, [(15, 15, 15)], 0.02)
    return flecks(img, [(120, 120, 125)], 0.01)

def limestone():
    img = tint(noise(8) * .7 + noise(2) * .3, (190, 182, 160), (235, 230, 212))
    return bands(img, 6, 6, 0.08)

def sandstone():
    img = tint(noise(1.5) * .5 + noise(5) * .5, (170, 110, 60), (225, 170, 110))
    img = bands(img, 9, 8, 0.15)
    return flecks(img, [(120, 80, 50), (240, 220, 190)], 0.10)

TYPES = {"granite": granite, "basalt": basalt, "limestone": limestone, "sandstone": sandstone}

manifest = {}
for name, make in TYPES.items():
    (OUT / name).mkdir(parents=True, exist_ok=True)
    manifest[name] = []
    for i in range(N):
        arr = np.rot90(make(), k=int(rng.integers(0, 4)))  # vary band direction
        im = Image.fromarray(np.clip(arr, 0, 255).astype("uint8"))
        im = im.filter(ImageFilter.GaussianBlur(0.6))      # soften pixel-level noise
        im.save(OUT / name / f"{i:02d}.jpg", quality=88)
        manifest[name].append(f"/rocks/{name}/{i:02d}.jpg")

json.dump(manifest, open("src/rockImages.json", "w"), indent=1)