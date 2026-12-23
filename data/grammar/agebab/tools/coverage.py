"""Which lines of the book does no lesson quote? python3 tools/coverage.py
A line counts as covered when a run of 8+ letters of it appears in any lesson's book quote, printed line, Amharic,
lead or table cell (spaces, markup and punctuation ignored). Prints the uncovered lines by page."""
import json, re, glob
from pathlib import Path
H = Path(__file__).resolve().parents[1]
L = lambda s: re.sub(r"[^ሀ-፿]", "", re.sub(r"<sup>.*?</sup>|<[^>]+>|\*\*", "", s or ""))
text = []
def walk(o):
    if isinstance(o, dict):
        for k, v in o.items():
            if k in ("text", "printed", "am", "lead") and isinstance(v, str) and o.get("type") not in ("text", "note") : text.append(v)
            walk(v)
    elif isinstance(o, list):
        for v in o:
            if isinstance(v, str): text.append(v)
            else: walk(v)
for p in glob.glob(str(H / "lessons/*.json")): walk(json.load(open(p)))
blob = L(" ".join(text)).replace("", "")
blob_sup = re.sub(r"[^ሀ-፿]", "", " ".join(text))
tot = unc = 0
for f in sorted(glob.glob(str(H / "pages/*.md"))):
    pg = int(Path(f).stem); body = re.sub(r"^---\n[\s\S]*?\n---\n", "", open(f).read())
    for line in body.splitlines():
        l = L(line)
        if len(l) < 8: continue
        tot += 1
        if "¦" in line:
            cells = [L(c) for c in line.split("¦") if L(c)]
            if cells and sum(c in blob for c in cells) / len(cells) >= 0.5: continue
        chunks = [l[i:i + 8] for i in range(0, len(l) - 7, 4)]
        hit = sum(c in blob or c in blob_sup for c in chunks) / len(chunks)
        if hit < 0.5:
            unc += 1; print(f"p{pg}: {line.strip()[:110]}")
print(f"{unc} of {tot} lines not quoted in any lesson")
