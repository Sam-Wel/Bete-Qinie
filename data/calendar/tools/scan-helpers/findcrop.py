"""Cut a review-page crop around a word, found by OCR on the flattened page (dewarp.py -> pNNN-flat.png).
usage: findcrop.py <page> <issue> "<2-4 words as copied>" [--nth 2] [--lines 2] [--wide 380]
  Give a few neighbouring words: single words are often misread by the OCR and land on the wrong place.
       findcrop.py <page> - --show              -> list the OCR lines (y range, x extent, words with x)
       findcrop.py <page> <issue> @x0,y0,x1,y1  -> plain crop of the flat page (when the OCR missed the line)
       findcrop.py <page> <issue> @x0,y0,x1,y1 --color -> the same from the colour page (pen marks show in blue)
  The OCR word boxes are cached in wer/ocr/fNNN.tsv. Prints the matched OCR word and its score;
  check the crops on a contact sheet before publishing (a low score can land on the wrong word)."""
import sys, os, subprocess, csv, difflib, re
from PIL import Image
S = "/private/tmp/claude-501/-Users-samuelfessehaye-Projects/b02b5ea6-6dcc-4d65-b9c1-89cdb76f4e76/scratchpad"
args = sys.argv[1:]
def opt(name, default):
    if name in args:
        i = args.index(name); v = args[i + 1]; del args[i:i + 2]; return type(default)(v)
    return default
nth, nlines, wide = opt("--nth", 1), opt("--lines", 1), opt("--wide", 380)
color = "--color" in args                   # @box only: cut from the colour page (pNNN-flatc.jpg) so pen marks show
if color: args.remove("--color")
p, issue, target = int(args[0]), args[1], args[2]
from bookcfg import WORK, REVIEW
img = f"{WORK}/bands/p{p:03d}-flat.png"
tsv = f"{WORK}/ocr/f{p:03d}.tsv"
if not os.path.exists(tsv) or os.path.getmtime(tsv) < os.path.getmtime(img):
    subprocess.run(["tesseract", img, tsv[:-4], "--tessdata-dir", f"{S}/tessdata", "-l", "amh", "--psm", "4", "-c", "tessedit_create_tsv=1"],
                   check=True, capture_output=True)
words = []
with open(tsv, encoding="utf-8") as f:
    for r in csv.DictReader(f, delimiter="\t", quoting=csv.QUOTE_NONE):
        if r["level"] == "5" and r["text"].strip():
            words.append({k: (int(r[k]) if k in ("left", "top", "width", "height", "block_num", "par_num", "line_num") else r[k])
                          for k in ("text", "left", "top", "width", "height", "block_num", "par_num", "line_num")})
if target == "--show":                      # list OCR lines with their y range and x extent
    from collections import OrderedDict
    L = OrderedDict()
    for x in words: L.setdefault((x["block_num"], x["par_num"], x["line_num"]), []).append(x)
    for ws in L.values():
        print(f"{min(x['top'] for x in ws):5}-{max(x['top']+x['height'] for x in ws):<5} x{min(x['left'] for x in ws):4}-{max(x['left']+x['width'] for x in ws):<5} "
              + " ".join(f"{x['text']}@{x['left']}" for x in ws)[:150])
    sys.exit()
if target.startswith("@"):                  # explicit box on the flat page: @x0,y0,x1,y1
    x0, y0, x1, y1 = map(int, target[1:].split(","))
    c = (Image.open(img.replace("-flat.png", "-flatc.jpg")).convert("RGB") if color else Image.open(img).convert("L")).crop((x0, y0, x1, y1))
    if c.width > 900: c = c.resize((900, round(c.height * 900 / c.width)), Image.LANCZOS)
    c.save(f"{REVIEW}/issues/i{issue}.jpg", quality=85); print(f"i{issue} p{p}: box {target}"); sys.exit()
clean = lambda s: re.sub(r"[^\u1200-\u137F0-9]", "", s)
# match the phrase against runs of consecutive OCR words (OCR may split or join words)
tw = [clean(x) for x in target.split() if clean(x)]
T = "".join(tw); k = len(tw)
cands = []
for n in range(max(1, k - 1), k + 3):
    for s in range(0, len(words) - n + 1):
        win = words[s:s + n]
        cands.append((difflib.SequenceMatcher(None, T, "".join(clean(x["text"]) for x in win)).ratio(), s, n))
cands.sort(reverse=True)
picked = []
for sc, s, n in cands:                      # distinct places, best first
    if all(abs(s - s2) > 3 for _, s2, _ in picked): picked.append((sc, s, n))
    if len(picked) >= nth: break
picked_sorted = sorted(picked, key=lambda c: c[1]) if nth > 1 else picked
sc, s, n = picked_sorted[nth - 1]
win = words[s:s + n]
lh = max(30, sorted(x["height"] for x in win)[len(win) // 2])
top = min(x["top"] for x in win); bot = max(x["top"] + x["height"] for x in win)
im = Image.open(img).convert("L"); W, H = im.size
y0 = max(0, top - int(lh * .9)); y1 = min(H, bot + int(lh * .9) + (nlines - 1) * int(lh * 1.6))
x0 = max(0, min(x["left"] for x in win) - wide); x1 = min(W, max(x["left"] + x["width"] for x in win) + wide)
c = im.crop((x0, y0, x1, y1))
if c.width > 900: c = c.resize((900, round(c.height * 900 / c.width)), Image.LANCZOS)
c.save(f"{REVIEW}/issues/i{issue}.jpg", quality=85)
print(f"i{issue} p{p}: '{target}' -> OCR '{' '.join(x['text'] for x in win)}' score {sc:.2f}")
