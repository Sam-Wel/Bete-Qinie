"""Apply the image-checked OCR corrections from verify/*.json.

For each correction {page, old, new, why}: fix pages/NNN.md (old must occur once),
log it in corrections.tsv, and carry the fix into every quote that cites that page
(enrich/goha-tsibah/*.json and exercises/*.json), comparing with folded whitespace.
Re-running is safe: a correction already applied (old gone, new present) is skipped.

usage: python3 data/grammar/goha-tsibah/tools/apply_corrections.py [--dry]
"""
import glob, json, re, sys
from pathlib import Path

BOOK = Path(__file__).resolve().parent.parent
ENRICH = BOOK.parent / "agebab" / "enrich" / "goha-tsibah"
fold = lambda s: re.sub(r"\s+", " ", s).strip()
dry = "--dry" in sys.argv


def fix_str(s, old, new):
    if not isinstance(s, str):
        return s, 0
    f = fold(s)
    n = f.count(old)
    return (f.replace(old, new), n) if n else (s, 0)


def walk_quotes(doc, page, old, new):
    """Replace in every quoted string citing `page`. Returns count."""
    hits = 0

    def on(obj, pg):
        nonlocal hits
        if isinstance(obj, dict):
            p = obj.get("page", pg)
            t = obj.get("type")
            for k in ("text", "printed", "am", "q", "context"):
                if k in obj and p == page and (t in (None, "book") or k != "text" or t == "book"):
                    obj[k], n = fix_str(obj[k], old, new); hits += n
            if "choices" in obj and p == page and isinstance(obj["choices"], list):
                for i, c in enumerate(obj["choices"]):
                    obj["choices"][i], n = fix_str(c, old, new); hits += n
            if t == "table" and p == page and "quote" in obj:
                for row in obj.get("rows", []):
                    for ci in obj["quote"]:
                        if ci < len(row):
                            row[ci], n = fix_str(row[ci], old, new); hits += n
            for k, v in obj.items():
                if k not in ("text", "printed", "am", "q", "context", "choices", "rows"):
                    on(v, p)
                elif k == "rows" and obj.get("type") != "table":
                    on(v, p)
        elif isinstance(obj, list):
            for x in obj:
                on(x, pg)

    on(doc, None)
    return hits


def main():
    tsv = BOOK / "corrections.tsv"
    done = set()
    if tsv.exists():
        for line in tsv.read_text().splitlines()[1:]:
            p, o, n = line.split("\t")[:3]
            done.add((int(p), o, n))
    docs = {f: json.load(open(f)) for f in sorted(glob.glob(str(ENRICH / "*.json")) + glob.glob(str(BOOK / "exercises" / "*.json")))}
    log, applied, skipped, problems, qhits = [], 0, 0, [], 0
    for vf in sorted(glob.glob(str(BOOK / "verify" / "*.json"))):
        task = Path(vf).stem
        for c in json.load(open(vf)).get("corrections", []):
            page, old, new = int(c["page"]), c["old"], c["new"]
            key = (page, old.replace("\n", "\\n"), new.replace("\n", "\\n"))
            pf = BOOK / "pages" / f"{page:03d}.md"
            text = pf.read_text()
            if key in done or (text.count(old) == 0 and new in text):
                skipped += 1; continue
            if text.count(old) != 1:
                problems.append(f"{task} p{page}: '{old}' occurs {text.count(old)}x"); continue
            if not dry:
                pf.write_text(text.replace(old, new))
            fo, fn = fold(old), fold(new)
            for d in docs.values():
                qhits += walk_quotes(d, page, fo, fn)
            log.append("\t".join([str(page), key[1], key[2], c.get("why", "").replace("\t", " "), task]))
            applied += 1
    if not dry:
        for f, d in docs.items():
            Path(f).write_text(json.dumps(d, ensure_ascii=False, indent=2) + "\n")
        new_file = not tsv.exists()
        with open(tsv, "a") as out:
            if new_file:
                out.write("page\told\tnew\twhy\ttask\n")
            for line in log:
                out.write(line + "\n")
    print(f"applied {applied}, skipped {skipped}, quote fixes {qhits}, problems {len(problems)}")
    for p in problems:
        print("  ", p)


if __name__ == "__main__":
    main()
