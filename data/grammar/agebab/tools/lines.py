"""Rebuild the book's lines, with spaces, from glyphs.json (made by glyphs.py).

The PDF has no space characters: each glyph is placed on its own, so a space shows only
as a wider step from one glyph to the next. The step is measured against the embedded
font's real advance. Each glyph also has a small steady offset of its own, because the
app that made the PDF measured letters a little differently. That offset is learnt per
glyph (the median of its gaps inside words) and taken off before the threshold.

Glyphs that the embedded font lacks (CID 1122-1136) render as blanks. They are the
quote marks ‘ ’ “ ” and … (CID = 1122 + code point - U+2018), and are written back.

Markup in the output: **bold**, <u>underline</u>, <sup>raised label</sup>,
<span style="color:#rrggbb">colour</span>, and " ¦ " where a wide gap splits columns.

    python3 lines.py glyphs.json out_dir [pages_dir]

With pages_dir, the copy itself is written too: pages_dir/NNN.md is the front matter
and the lines. The copy is never edited by hand. A slip stays as printed (and in
issues.md) until Samuel answers; then its row in corrections.tsv (page, printed,
corrected, issue) is applied here, and check_letters.py applies the same row to the
book's letters, so the check still covers every other letter.
"""
import collections, csv, json, os, statistics, sys

BODY_MIN = 9  # sizes 11, 12 and 16 are body text; 7.2 is the raised labels
SPACE = 1.3  # corrected gap (at 12 pt) that counts as a space
COLUMN = 15.0  # gap that splits table columns


def fix_char(g):
    if g["ch"] == "�" and 1122 <= g["cid"] <= 1136:
        return chr(0x2018 + g["cid"] - 1122)
    return g["ch"]


WORD_STEP = 3.0  # a space adds 3.0 (at 12 pt) to the gap after any glyph


def learn_offsets(pages):
    """(font, cid) -> its usual extra gap inside a word, in em.

    The median of the small gaps after the glyph. A glyph whose own offset is far below
    zero (ዜ about -1.3, the closing quote ’ -3.0) has its spaces under the 1.9 cut too, and
    when it ends words more often than not the median lands on the spaces. So when the
    gaps also gather 3.0 below that median, the lower group is the in-word offset."""
    seen = collections.defaultdict(list)
    for p in pages:
        runs = collections.defaultdict(list)
        for g in p["glyphs"]:
            runs[(g["run"], round(g["y"], 1))].append(g)
        for gs in runs.values():
            gs.sort(key=lambda g: g["x"])
            for a, b in zip(gs, gs[1:]):
                gap = (b["x"] - a["x"] - a["adv"]) / a["size"]
                if gap < 1.9 / 12:
                    seen[(a["font"], a["cid"])].append(gap)
    offsets = {}
    for k, v in seen.items():
        if len(v) < 2:
            continue
        o = statistics.median(v)
        lower = [g for g in v if abs(g - (o - WORD_STEP / 12)) < 0.4 / 12]
        if len(lower) >= 3:
            o = statistics.median(lower)
        offsets[k] = o
    return offsets


def hexcolor(c):
    return "#%02x%02x%02x" % tuple(round(v * 255) for v in c)


def page_lines(p, offsets):
    glyphs = [dict(g, ch=fix_char(g)) for g in p["glyphs"]]
    body = [g for g in glyphs if g["size"] >= BODY_MIN]
    sups = [g for g in glyphs if g["size"] < BODY_MIN]
    # body lines by baseline
    lines = []
    for g in sorted(body, key=lambda g: -g["y"]):
        if lines and abs(lines[-1]["y"] - g["y"]) <= 1.5:
            lines[-1]["glyphs"].append(g)
        else:
            lines.append({"y": g["y"], "glyphs": [g]})
    orphans = []
    for s in sups:
        home = [l for l in lines if 3.5 <= s["y"] - l["y"] <= 8.5]
        if home:
            min(home, key=lambda l: abs(s["y"] - l["y"] - 6))["glyphs"].append(dict(s, sup=True))
        else:
            orphans.append(s)
    for s in orphans:  # a label with no line under it gets a line of its own
        lines.append({"y": s["y"], "glyphs": [dict(s, sup=True)]})
    lines.sort(key=lambda l: -l["y"])
    for l in p["underlines"]:
        for line in lines:
            if 0.3 <= line["y"] - l["y"] <= 5:
                for g in line["glyphs"]:
                    if l["x0"] - 1 <= g["x"] + g["adv"] / 2 <= l["x1"] + 1 and not g.get("sup"):
                        g["u"] = True
    out = []
    for line in lines:
        gs = sorted(line["glyphs"], key=lambda g: (g["x"], g.get("sup", False)))
        text, letters = [], []
        prev_body = prev = None
        state = {"b": False, "u": False, "sup": False, "c": "#000000"}

        def close_all():
            if state["sup"]: text.append("</sup>")
            if state["c"] != "#000000": text.append("</span>")
            if state["u"]: text.append("</u>")
            if state["b"]: text.append("**")
            state.update(b=False, u=False, sup=False, c="#000000")

        for g in gs:
            sup = g.get("sup", False)
            # the gap before this glyph, from the end of the glyph just before it (a label
            # included, so a word after a label is not mistaken for a new column)
            sep = ""
            if prev is not None:
                off = offsets.get((prev["font"], prev["cid"]), 0) * prev["size"]
                gap = g["x"] - prev["x"] - prev["adv"] - off
                if gap >= COLUMN:
                    sep = " ¦ "
                elif gap >= SPACE * prev["size"] / 12:
                    sep = " "
            want = {"b": g["bold"] and not sup, "u": g.get("u", False), "sup": sup,
                    "c": hexcolor(g["color"])}
            if want != state or sep == " ¦ ":
                close_all()
                text.append(sep)
                sep = ""
                if want["b"]: text.append("**")
                if want["u"]: text.append("<u>")
                if want["c"] != "#000000": text.append(f'<span style="color:{want["c"]}">')
                if want["sup"]: text.append("<sup>")
                state.update(want)
            text.append(sep + g["ch"])
            letters.append(g["ch"])
            prev = g
            if not sup:
                prev_body = g
        close_all()
        s = "".join(text)
        s = s.replace("** **", " ").replace("<sup> ", " <sup>")
        out.append({"y": round(line["y"], 1), "text": s.strip(), "letters": "".join(letters)})
    return out


if __name__ == "__main__":
    pages = json.load(open(sys.argv[1], encoding="utf-8"))
    offsets = learn_offsets(pages)
    fixes_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "corrections.tsv")
    with open(fixes_path, encoding="utf-8") as fh:
        fixes = list(csv.DictReader(fh, delimiter="\t"))
    os.makedirs(sys.argv[2], exist_ok=True)
    for p in pages:
        lines = page_lines(p, offsets)
        with open(os.path.join(sys.argv[2], f"{p['page']:03d}.txt"), "w", encoding="utf-8") as fh:
            fh.write("\n".join(l["text"] for l in lines) + "\n")
        with open(os.path.join(sys.argv[2], f"{p['page']:03d}.letters"), "w", encoding="utf-8") as fh:
            fh.write("".join(l["letters"] for l in lines))
        if len(sys.argv) > 3 and p["glyphs"]:  # page 33 is blank
            os.makedirs(sys.argv[3], exist_ok=True)
            body = "\n".join(l["text"] for l in lines) + "\n"
            for r in fixes:  # slips Samuel has answered (corrections.tsv)
                if int(r["page"]) == p["page"]:
                    if r["printed"] not in body:
                        print(f"p{p['page']}: correction '{r['printed']}' (issue {r['issue']}) not found")
                    body = body.replace(r["printed"], r["corrected"], 1)
            with open(os.path.join(sys.argv[3], f"{p['page']:03d}.md"), "w", encoding="utf-8") as fh:
                fh.write(f"---\nbook: agebab\npdf_page: {p['page']}\n---\n" + body)
        hl = p["highlights"]
        if hl:
            with open(os.path.join(sys.argv[2], f"{p['page']:03d}.highlights.json"), "w", encoding="utf-8") as fh:
                json.dump(hl, fh, ensure_ascii=False)
    print("ok", len(pages), "pages;", len(offsets), "glyph offsets learnt")
