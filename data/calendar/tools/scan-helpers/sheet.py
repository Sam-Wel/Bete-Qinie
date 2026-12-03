"""Contact sheet of review crops, to check them before publishing.
usage: sheet.py <out.png> <first issue> <last issue> [cols]"""
import sys
from PIL import Image, ImageDraw, ImageFont
from bookcfg import REVIEW
S = f"{REVIEW}/issues"
out, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); cols = int(sys.argv[4]) if len(sys.argv) > 4 else 2
font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 22)
cw = 1960 // cols - 60
ims = []
for k in range(a, b + 1):
    im = Image.open(f"{S}/i{k}.jpg"); s = min(1, cw / im.width); ims.append((k, im.resize((int(im.width * s), int(im.height * s)))))
rows = [ims[i:i + cols] for i in range(0, len(ims), cols)]
H = sum(max(i.height for _, i in r) + 10 for r in rows)
sh = Image.new("L", (cols * (cw + 60), H), 255); d = ImageDraw.Draw(sh); y = 0
for r in rows:
    x = 0
    for k, im in r:
        d.text((x + 4, y + 4), str(k), fill=0, font=font); sh.paste(im, (x + 56, y)); x += cw + 60
    y += max(i.height for _, i in r) + 10; d.line((0, y - 5, sh.width, y - 5), fill=150)
sh.save(out); print(out, sh.size)
