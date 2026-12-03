"""Cut one page photo into overlapping horizontal bands for close reading.
usage: bands.py <raw_dir> <out_dir> <page> [n_bands] [x0] [x1]"""
import sys, glob, os
from PIL import Image, ImageOps, ImageFilter
raw, out, page = sys.argv[1], sys.argv[2], int(sys.argv[3])
n = int(sys.argv[4]) if len(sys.argv) > 4 else 4
path = sorted(glob.glob(os.path.join(raw, f"pg-{page:03d}-*.jpg")))[0]
im = Image.open(path)
W, H = im.size
x0 = int(sys.argv[5]) if len(sys.argv) > 5 else 0
x1 = int(sys.argv[6]) if len(sys.argv) > 6 else W
im = im.crop((x0, 0, x1, H))
g = ImageOps.autocontrast(ImageOps.grayscale(im), cutoff=1)
g = g.filter(ImageFilter.UnsharpMask(radius=2, percent=80, threshold=2))
W, H = g.size
ov = 110
step = (H + ov * (n - 1)) / n
os.makedirs(out, exist_ok=True)
for i in range(n):
    top = int(max(0, i * (step - ov)))
    bot = int(min(H, top + step))
    g.crop((0, top, W, bot)).save(os.path.join(out, f"p{page:03d}-b{i+1}.png"))
g.resize((W // 3, H // 3)).save(os.path.join(out, f"p{page:03d}-small.png"))
print(path, W, H, "step", int(step))
