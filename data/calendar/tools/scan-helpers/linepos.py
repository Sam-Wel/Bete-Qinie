"""Print the y centre of each text line on a flattened page (dewarp.py -> pNNN-flat.png).
usage: linepos.py <page>   The first value is the running head. Use with zs.py flat:x0,y0,x1,y1."""
import sys
import numpy as np
from PIL import Image, ImageFilter
from bookcfg import WORK
S = f"{WORK}/bands"
p = int(sys.argv[1])
im = Image.open(f"{S}/p{p:03d}-flat.png").convert("L"); W, H = im.size
a = np.asarray(im, dtype=np.float32)
bg = np.asarray(im.resize((W // 4, H // 4)).filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(4)).resize((W, H), Image.BILINEAR), dtype=np.float32) + 1
n = a / bg
ink = np.convolve((n[:, int(W * .2):int(W * .8)] < .62).sum(1).astype(float), np.ones(9) / 9, "same")
thr = ink.max() * .18
c = [y for y in range(10, H - 10) if ink[y] >= thr and ink[y] == ink[max(0, y - 20):y + 21].max()]
out = []
for y in c:
    if not out or y - out[-1] > 24: out.append(y)
print(f"page {p}: {len(out)} rows (incl. running head):", " ".join(map(str, out)))
