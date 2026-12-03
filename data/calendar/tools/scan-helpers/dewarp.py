"""Flatten a curved page (for pages where deskew.py's per-band rotation is not enough).
usage: dewarp.py <page> [x0 x1] [--bands 5] [--ref 0.55]
Cuts the page into narrow vertical slices and, for each window of ~4 lines, finds how far the ink
profile of one slice is shifted up/down against its neighbour (cross-correlation, max 15 px per
50 px, so it never jumps to the next line). Chaining these shifts from a reference column gives a
smooth vertical displacement for every pixel; the page is resampled so every text line is level.
Writes wer/bands/pNNN-flat.png and overlapping reading bands wer/bands/pNNN-wK.png."""
import sys, glob
import numpy as np
from PIL import Image, ImageOps, ImageFilter

S = "/private/tmp/claude-501/-Users-samuelfessehaye-Projects/b02b5ea6-6dcc-4d65-b9c1-89cdb76f4e76/scratchpad/wer"
args = sys.argv[1:]
def opt(name, default):
    if name in args:
        i = args.index(name); v = args[i + 1]; del args[i:i + 2]; return type(default)(v)
    return default
nb, ref = opt("--bands", 5), opt("--ref", 0.55)
p = int(args[0])
im = Image.open(sorted(glob.glob(f"{S}/raw/pg-{p:03d}-*.jpg"))[0])
g = ImageOps.autocontrast(ImageOps.grayscale(im), cutoff=1)
if len(args) >= 3:
    g = g.crop((int(args[1]), 0, int(args[2]), g.height))
a = np.asarray(g, dtype=np.float32); H, W = a.shape
ink = (a < 120).astype(np.float32)

SW, STEP = 100, 50
cs = np.arange(SW // 2, W - SW // 2 + 1, STEP)
prof = np.stack([np.convolve(ink[:, c - SW // 2:c + SW // 2].sum(1), np.ones(5) / 5, "same") for c in cs])
WH, WS, R = 240, 40, 15
ys = np.arange(WH // 2, H - WH // 2 + 1, WS)
shift = np.full((len(cs) - 1, len(ys)), np.nan)
for i in range(len(cs) - 1):
    A, B = prof[i], prof[i + 1]
    for j, yc in enumerate(ys):
        a0 = A[yc - WH // 2:yc + WH // 2]
        if a0.sum() < 300: continue
        am = a0 - a0.mean(); an = np.sqrt((am * am).sum()) + 1e-6
        sc = {}
        for s in range(-R - 1, R + 2):
            lo, hi = yc - WH // 2 + s, yc + WH // 2 + s
            if lo < 0 or hi > H: continue
            b0 = B[lo:hi]
            if b0.sum() < 300: continue
            bm = b0 - b0.mean(); sc[s] = float((am * bm).sum() / (an * (np.sqrt((bm * bm).sum()) + 1e-6)))
        inner = {s: v for s, v in sc.items() if -R <= s <= R}
        if not inner: continue
        s = max(inner, key=inner.get)
        if inner[s] < 0.45: continue
        if s - 1 in sc and s + 1 in sc:                       # sub-pixel peak
            d = sc[s - 1] - 2 * sc[s] + sc[s + 1]
            off = 0.5 * (sc[s - 1] - sc[s + 1]) / d if d < 0 else 0.0
        else:
            off = 0.0
        shift[i, j] = s + max(-0.5, min(0.5, off))
# fill gaps along y, then smooth in y and across slices
for i in range(shift.shape[0]):
    ok = ~np.isnan(shift[i])
    shift[i] = np.interp(np.arange(len(ys)), np.flatnonzero(ok), shift[i][ok]) if ok.sum() >= 2 else (np.nanmean(shift[i]) if ok.any() else 0.0)
k = np.ones(3) / 3
shift = np.array([np.convolve(np.pad(r, 1, mode="edge"), k, "valid") for r in shift])
shift = np.array([np.convolve(np.pad(c, 1, mode="edge"), k, "valid") for c in shift.T]).T

# chain from the reference slice: row y in slice i sits at y + s_i(y) in slice i+1
r = int(np.argmin(abs(cs - ref * W)))
yo = np.arange(0, H, 4, dtype=float)
pos = np.zeros((len(cs), len(yo))); pos[r] = yo
for i in range(r, len(cs) - 1):
    pos[i + 1] = pos[i] + np.interp(pos[i], ys, shift[i])
for i in range(r - 1, -1, -1):
    y = pos[i + 1] - np.interp(pos[i + 1], ys, shift[i])
    pos[i] = pos[i + 1] - np.interp(y, ys, shift[i])
rows = np.stack([np.interp(np.arange(W), cs, pos[:, k]) for k in range(len(yo))])      # (len(yo), W)
rowmap = np.stack([np.interp(np.arange(H), yo, rows[:, x]) for x in range(W)], axis=1)  # (H, W)
r0 = np.floor(rowmap).astype(int); f = rowmap - r0
inside = (r0 >= 0) & (r0 + 1 < H)
r0c = r0.clip(0, H - 2); X = np.arange(W)[None, :]
flat = np.where(inside, a[r0c, X] * (1 - f) + a[r0c + 1, X] * f, 255).astype(np.uint8)
out = Image.fromarray(flat).filter(ImageFilter.UnsharpMask(radius=2, percent=80, threshold=2))
out.save(f"{S}/bands/p{p:03d}-flat.png")
ov = 110; step = (H + ov * (nb - 1)) / nb
for i in range(nb):
    top = int(max(0, i * (step - ov))); bot = int(min(H, top + step))
    out.crop((0, top, W, bot)).save(f"{S}/bands/p{p:03d}-w{i + 1}.png")
print(f"page {p} {W}x{H}: shift range {shift.min():+.1f}..{shift.max():+.1f} px per {STEP} px; total bend {pos.min(0).max() - pos.min(0).min():.0f}px; bands w1..w{nb}")
