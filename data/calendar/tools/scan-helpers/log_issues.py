"""Append a batch of doubtful readings to issues.md and cut a review crop for each.
usage: log_issues.py <pending.tsv> <first issue number>
pending.tsv rows: page <TAB> as copied <TAB> why <TAB> crop [<TAB> color]  (crop = 3-5 words from the line, or @x0,y0,x1,y1 on pNNN-flat.png;
  a fifth column "color" cuts the @box from the colour page, so readers' pen marks show)"""
import sys, subprocess
from bookcfg import BOOK
S = "/private/tmp/claude-501/-Users-samuelfessehaye-Projects/b02b5ea6-6dcc-4d65-b9c1-89cdb76f4e76/scratchpad"
FIND = "/Users/samuelfessehaye/Projects/Bete-Qinie/data/calendar/tools/scan-helpers/findcrop.py"
rows = [(r.split("\t") + [""])[:5] for r in open(sys.argv[1], encoding="utf-8").read().splitlines() if r.strip()]
n = int(sys.argv[2])
f = f"{BOOK}/issues.md"; t = open(f, encoding="utf-8").read()
hdr = "| # | Page | As copied | Why |\n|---|------|-----------|-----|\n"
assert t.count(hdr) == 1
start = t.index(hdr) + len(hdr)
end = t.index("\n## Settled")
existing = t[start:end].rstrip("\n")
new = "\n".join(f"| {n + i} | {int(p)} | {a.replace('|', '/')} | {w.replace('|', '/')} |" for i, (p, a, w, c, col) in enumerate(rows))
t = t[:start] + (existing + "\n" if existing.strip() else "") + new + "\n" + t[end:]
open(f, "w", encoding="utf-8").write(t)
for i, (p, a, w, c, col) in enumerate(rows):
    r = subprocess.run([f"{S}/venv/bin/python", FIND, str(int(p)), str(n + i), c] + (["--color"] if col.strip() == "color" else []), capture_output=True, text=True)
    print((r.stdout or r.stderr).strip().splitlines()[-1])
