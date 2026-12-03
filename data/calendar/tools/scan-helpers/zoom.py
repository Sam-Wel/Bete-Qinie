"""Zoom into a region of a page band. usage: zoom.py <bands_dir> <page> <band> x0 y0 x1 y1 [scale] [name]"""
import sys, os
from PIL import Image
d, page, band = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
x0, y0, x1, y1 = map(int, sys.argv[4:8])
sc = float(sys.argv[8]) if len(sys.argv) > 8 else 3
name = sys.argv[9] if len(sys.argv) > 9 else "z"
im = Image.open(os.path.join(d, f"p{page:03d}-b{band}.png"))
c = im.crop((x0, y0, x1, y1))
c = c.resize((int(c.width * sc), int(c.height * sc)), Image.LANCZOS)
p = os.path.join(d, f"{name}.png"); c.save(p); print(p, c.size)
