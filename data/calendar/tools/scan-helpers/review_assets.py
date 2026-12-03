"""Images for the review page.
usage: review_assets.py scans <page> [<page> ...]          -> review/scans/pNNN.jpg (grey, autocontrast, 1100 px wide)
       review_assets.py crop <issue> <page> <band> x0 y0 x1 y1  -> review/issues/i<issue>.jpg, cut from a deskewed band
Before publishing, copy the page + new images into the CURRENT session's scratchpad (the Artifact tool only takes files from there)."""
import glob, sys
from PIL import Image, ImageOps
from bookcfg import WORK, REVIEW
S = "/private/tmp/claude-501/-Users-samuelfessehaye-Projects/b02b5ea6-6dcc-4d65-b9c1-89cdb76f4e76/scratchpad"
cmd, args = sys.argv[1], sys.argv[2:]
if cmd == "scans":
    for p in map(int, args):
        im = Image.open(sorted(glob.glob(f"{WORK}/raw/pg-{p:03d}-*.jpg"))[0])
        g = ImageOps.autocontrast(ImageOps.grayscale(im), cutoff=1)
        g.resize((1100, round(g.height * 1100 / g.width)), Image.LANCZOS).save(f"{REVIEW}/scans/p{p:03d}.jpg", quality=82)
        print("scan", p)
elif cmd == "crop":
    n, p, b, x0, y0, x1, y1 = map(int, args)
    im = Image.open(f"{WORK}/bands/p{p:03d}-b{b}.png").convert("L").crop((x0, y0, x1, y1))
    if im.width > 900:
        im = im.resize((900, round(im.height * 900 / im.width)), Image.LANCZOS)
    im.save(f"{REVIEW}/issues/i{n}.jpg", quality=85)
    print("crop", n, im.size)
