"""Build the review page for the የወር ታሪክ extraction (scan beside copy, doubtful readings, organised view).
usage: make_review.py <first_page> <last_page> [--lede "text"]
       make_review.py --pages 61,77,87 [--lede "text"]   (only the pages that still have open items)"""
import html, json, os, re, sys

S = "/private/tmp/claude-501/-Users-samuelfessehaye-Projects/b02b5ea6-6dcc-4d65-b9c1-89cdb76f4e76/scratchpad"
BOOK = os.path.expanduser("~/Projects/Bete-Qinie/data/calendar/wer-tarik")
args = sys.argv[1:]
lede = None
if "--lede" in args:
    i = args.index("--lede"); lede = args[i + 1]; del args[i:i + 2]
if args[0] == "--pages":
    plist = sorted({int(x) for x in args[1].split(",")})
else:
    plist = list(range(int(args[0]), int(args[1]) + 1))
first, last = plist[0], plist[-1]
if plist == list(range(first, last + 1)):
    label = f"pages {first}–{last}" if first != last else f"page {first}"
else:
    label = "pages " + ", ".join(map(str, plist[:-1])) + " and " + str(plist[-1])
n_copied = len([x for x in os.listdir(f"{BOOK}/pages") if re.fullmatch(r"\d{3}\.md", x)])


def mark(s):
    """Escape a printed line and turn the transcription marks into spans."""
    s = html.escape(s, quote=False)
    s = s.replace("&lt;u&gt;", '<span class="u">').replace("&lt;/u&gt;", "</span>")
    s = s.replace("&lt;sup&gt;", "<sup>").replace("&lt;/sup&gt;", "</sup>")
    s = re.sub(r"\[\?\]", '<mark class="q" title="uncertain reading">[?]</mark>', s)
    s = re.sub(r"\[([^\]?]+)\]", r'<mark class="s" title="not visible in the scan; supplied">[\1]</mark>', s)
    return s


pages = []
for p in plist:
    raw = open(f"{BOOK}/pages/{p:03d}.md", encoding="utf-8").read()
    _, front, body = raw.split("---", 2)
    meta = dict(l.split(":", 1) for l in front.strip().splitlines())
    rows, n = [], 0
    for line in body.strip().splitlines():
        t = line.strip()
        if not t:
            continue
        if t == "* * *":
            rows.append({"k": "rule"})
        elif t.startswith("## "):
            rows.append({"k": "h", "html": mark(t[3:])})
        else:
            n += 1
            rows.append({"k": "l", "n": n, "html": mark(t)})
    pages.append({"page": p, "printed": meta["printed_page"].strip(), "head": meta["running_head"].strip(), "rows": rows})

issues = []
for line in open(f"{BOOK}/issues.md", encoding="utf-8"):
    m = re.match(r"\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*$", line)
    if m:
        issues.append({"n": int(m[1]), "page": int(m[2]), "html": mark(m[3]), "why": html.escape(m[4]), "img": f"issues/i{m[1]}.jpg"})

book = json.load(open(f"{BOOK}/wer-tarik.json", encoding="utf-8"))


def slim(e):
    return {
        "id": e["id"], "title": e["title"], "pages": e["pages"], "opening": e.get("opening_line"),
        "segs": [{"t": s["type"], "label": s.get("label_as_printed"), "text": s["text"]} for s in e["segments"]],
        "refs": [f'{r["book_as_printed"]} {r["chapter"]}፥{r["verse"]}' for r in e["derived"]["refs"]],
        "dates": e["derived"]["dates"], "era": e["derived"]["era"], "home": e["derived"]["homeland"],
        "synax": [s["as_printed"] for s in e["derived"]["synaxarium"]],
        "cont": e.get("continues_after_page"),
        "see": e["derived"].get("see_month_day"),
        "ydate": (e.get("year_date") or {}).get("as_printed"),
    }


parts = []
for part in book["parts"]:
    if "days" in part:
        parts.append({"title": part["title"], "days": [{"day": d["day"], "head": d["heading_as_printed"] or "", "entries": [slim(e) for e in d["entries"]]} for d in part["days"]],
                      "closing": (part.get("closing") or {}).get("text")})
    else:
        parts.append({"title": part["title"], "entries": [slim(e) for e in part["entries"]],
                      "opening": (part.get("opening") or {}).get("text"), "note": part.get("note")})

n_entries = sum(len(p.get("entries", [])) + sum(len(d["entries"]) for d in p.get("days", [])) for p in parts)
n_refs = sum(len(e["refs"]) for p in parts for e in p.get("entries", []) + [x for d in p.get("days", []) for x in d["entries"]])
data = {"pages": pages, "issues": issues, "parts": parts, "first": first, "last": last, "range": label}

page = open(f"{S}/tools/review_template.html", encoding="utf-8").read()
page = page.replace("__DATA__", json.dumps(data, ensure_ascii=False).replace("</", "<\\/"))
if lede is None:
    lede = (f"Waiting for your check: {label}, copied word for word from the scans. New batches are added here as I finish them, "
            "and your answers stay saved in this browser. Check the doubtful readings first, then compare any page with its scan "
            "line by line. When you're done, copy your corrections and paste them into our chat. The organised view shows every page copied so far.")
page = page.replace("__LEDE__", html.escape(lede, quote=False)).replace("__NCOPIED__", str(n_copied))
page = page.replace("__FIRST__", str(first)).replace("__LAST__", str(last))
page = page.replace("__NPAGES__", str(len(plist))).replace("__NISSUES__", str(len(issues)))
page = page.replace("__NENTRIES__", str(n_entries)).replace("__NREFS__", str(n_refs))
open(f"{S}/review/wer-tarik-review.html", "w", encoding="utf-8").write(page)
print("pages", len(pages), "issues", len(issues), "entries", n_entries, "refs", n_refs, "bytes", len(page.encode()))
