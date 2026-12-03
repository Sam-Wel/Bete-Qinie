"""Stack several zoomed crops from one page's deskewed bands into one numbered sheet.
usage: zs.py <page> <out.png> b:x0,y0,x1,y1 [b:x0,y0,x1,y1 ...] [--scale 1.6] [--boost]
  --boost: for faint print, evens out the paper shade and darkens the ink
  b = band number (pNNN-bK.png from deskew.py) or a file tag such as w3 / flat (pNNN-w3.png from dewarp.py)"""
import sys
from PIL import Image, ImageDraw, ImageFont
from bookcfg import WORK
S = f"{WORK}/bands"
args = sys.argv[1:]
scale = 1.6
if "--scale" in args:
    i = args.index("--scale"); scale = float(args[i + 1]); del args[i:i + 2]
boost = "--boost" in args            # faint print: divide by the local paper shade, then darken the ink
if boost: args.remove("--boost")
clean = None                         # show-through: keep only ink darker than this share of the paper shade
if "--clean" in args:
    i = args.index("--clean"); clean = float(args[i + 1]); del args[i:i + 2]
page, out, specs = int(args[0]), args[1], args[2:]
try:
    font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 28)
except OSError:
    font = ImageFont.load_default()
crops = []
for k, sp in enumerate(specs, 1):
    b, box = sp.split(":"); x0, y0, x1, y1 = map(int, box.split(","))
    c = Image.open(f"{S}/p{page:03d}-b{b}.png" if b.isdigit() else f"{S}/p{page:03d}-{b}.png").convert("L").crop((x0, y0, x1, y1))
    if clean is not None:
        import numpy as np
        from PIL import ImageFilter
        bg = c.resize((max(1, c.width // 4), max(1, c.height // 4))).filter(ImageFilter.MaxFilter(9)).resize(c.size, Image.BILINEAR)
        a = np.asarray(c, dtype=np.float32) / (np.asarray(bg, dtype=np.float32) + 1)
        a = np.clip((a - (clean - 0.08)) / 0.16, 0, 1) * 255
        c = Image.fromarray(a.astype(np.uint8))
    if boost:
        import numpy as np
        from PIL import ImageFilter
        bg = c.resize((max(1, c.width // 4), max(1, c.height // 4))).filter(ImageFilter.MaxFilter(9)).resize(c.size, Image.BILINEAR)
        a = np.asarray(c, dtype=np.float32) / (np.asarray(bg, dtype=np.float32) + 1)
        a = np.clip((a - 0.55) / 0.40, 0, 1) ** 1.6 * 255
        c = Image.fromarray(a.astype(np.uint8))
    crops.append((k, c.resize((int(c.width * scale), int(c.height * scale)), Image.LANCZOS)))
W = max(c.width for _, c in crops) + 50; H = sum(c.height + 14 for _, c in crops)
sheet = Image.new("L", (W, H), 255); d = ImageDraw.Draw(sheet); y = 0
for k, c in crops:
    d.text((6, y + 6), str(k), fill=0, font=font); sheet.paste(c, (50, y)); y += c.height + 14
    d.line((0, y - 7, W, y - 7), fill=160)
sheet.save(out); print(out, sheet.size)
