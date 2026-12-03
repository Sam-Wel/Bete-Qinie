"""Prepare the ሰምና ወርቅ page photos for reading: straighten, even out the light, upscale, cut into strips.
usage: SCAN_BOOK=sem sem_prep.py <first> <last> [--band 700]
  reads  {WORK}/raw/pg-NNN-*.jpg   (pdfimages -j -p output: one photo per PowerPoint slide)
  writes {WORK}/bands/pNNN-flat.png (the whole page), pNNN-flatc.jpg (the same in colour) and
         pNNN-w1..wK.png (overlapping strips, at most --band px tall)
  prints the rotation used and the scale for each page."""
import sys, glob, math
import numpy as np
from PIL import Image, ImageFilter
from bookcfg import WORK

args = sys.argv[1:]
band = 700
if "--band" in args:
    i = args.index("--band"); band = int(args[i + 1]); del args[i:i + 2]
first, last = int(args[0]), int(args[1])


def normalize(g):
    """Divide by the local paper shade so uneven light and shadows go away; ink stays dark."""
    W, H = g.size
    bg = g.resize((max(1, W // 8), max(1, H // 8))).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(2)).resize((W, H), Image.BILINEAR)
    a = np.asarray(g, dtype=np.float32) / (np.asarray(bg, dtype=np.float32) + 1)
    return np.clip((a - 0.40) / 0.52, 0, 1)


def skew(a):
    """Angle (degrees) that makes the text lines most horizontal: maximise the variance of the row ink profile."""
    ink = Image.fromarray(((a < 0.6) * 255).astype(np.uint8))
    best = (-1.0, 0.0)
    for ang in np.arange(-5, 5.01, 0.25):
        r = np.asarray(ink.rotate(float(ang), resample=Image.BILINEAR, fillcolor=0), dtype=np.float32)
        v = r.sum(1).var()
        if v > best[0]:
            best = (v, float(ang))
    return best[1]


for p in range(first, last + 1):
    f = sorted(glob.glob(f"{WORK}/raw/pg-{p:03d}-*.jpg"))[0]
    g = Image.open(f).convert("L")
    a = normalize(g)
    ang = skew(a)
    flat = Image.fromarray((a * 255).astype(np.uint8)).rotate(ang, resample=Image.BICUBIC, fillcolor=255)
    scale = min(2.4, 1500 / flat.width)
    flat = flat.resize((round(flat.width * scale), round(flat.height * scale)), Image.LANCZOS)
    flat = flat.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
    flat.save(f"{WORK}/bands/p{p:03d}-flat.png")
    # the same straightening and scale in colour, so readers' blue pen marks can be told from the typed ink
    col = Image.open(f).convert("RGB").rotate(ang, resample=Image.BICUBIC, fillcolor=(255, 255, 255))
    col.resize(flat.size, Image.LANCZOS).save(f"{WORK}/bands/p{p:03d}-flatc.jpg", quality=90)
    W, H = flat.size
    k = max(1, math.ceil((H - 60) / (band - 60)))
    step = (H - band) / (k - 1) if k > 1 else 0
    for j in range(k):
        y0 = round(j * step) if k > 1 else 0
        flat.crop((0, y0, W, min(H, y0 + band))).save(f"{WORK}/bands/p{p:03d}-w{j + 1}.png")
    print(f"p{p}: rotate {ang:+.2f}°, scale {scale:.2f} -> {W}x{H}, {k} strips")
