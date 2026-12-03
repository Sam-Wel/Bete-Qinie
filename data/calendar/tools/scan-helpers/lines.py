"""Print the text-line y-ranges found in each deskewed band of a page.
usage: lines.py <page>   (bands from deskew.py)"""
import sys
import numpy as np
from PIL import Image
S = "/private/tmp/claude-501/-Users-samuelfessehaye-Projects/b02b5ea6-6dcc-4d65-b9c1-89cdb76f4e76/scratchpad/wer/bands"
p = int(sys.argv[1])
for b in range(1, 6):
    a = np.asarray(Image.open(f"{S}/p{p:03d}-b{b}.png").convert("L"), dtype=float)
    w = a.shape[1]
    for side, (f0, f1) in (("L", (.06, .30)), ("R", (.62, .86))):   # narrow strips: skew barely merges lines
        core = a[:, int(w * f0):int(w * f1)]
        ink = np.convolve((core < 110).sum(1).astype(float), np.ones(5) / 5, "same")
        on = ink > max(4, ink.max() * .15)
        runs, y = [], 0
        while y < len(on):
            if on[y]:
                y0 = y
                while y < len(on) and on[y]: y += 1
                if y - y0 >= 12: runs.append((y0, y))
            y += 1
        print(f"b{b}{side}: " + "  ".join(f"{y0}-{y1}" for (y0, y1) in runs))
