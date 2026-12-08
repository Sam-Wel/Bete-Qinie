"""Every glyph of the book with its place, size, colour and boldness.

The book is a typed PDF: the letters are in the file, so nothing is read by OCR.
Each glyph is drawn on its own (a Tm, then a Tj), inside a block per text run:
q, cm (line origin), clip, RG/rg (colour), Tr (2 = bold, drawn as fill+stroke),
BT, Tf, (Tm Tj)*, ET, Q. Underlines are separate m/l/S strokes. The coloured
highlights on pp. 9-10 are reader annotations (/Annots), not part of the text.

    python glyphs.py <book.pdf> <out.json>

Run with ~/Projects/tewahedo-ocr/.venv/bin/python (it has pypdf).
"""
import json, re, sys
from pypdf import PdfReader
from pypdf.generic import ContentStream


def parse_tounicode(stream_bytes):
    """CID (int) -> unicode string, from a ToUnicode CMap."""
    text = stream_bytes.decode("latin1")
    out = {}
    hexs = lambda h: bytes.fromhex(h).decode("utf-16-be")
    for block in re.findall(r"beginbfchar(.*?)endbfchar", text, re.S):
        for src, dst in re.findall(r"<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]*)>", block):
            out[int(src, 16)] = hexs(dst)
    for block in re.findall(r"beginbfrange(.*?)endbfrange", text, re.S):
        for lo, hi, rest in re.findall(r"<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*(\[[^\]]*\]|<[0-9A-Fa-f]+>)", block):
            lo, hi = int(lo, 16), int(hi, 16)
            if rest.startswith("["):
                for k, d in enumerate(re.findall(r"<([0-9A-Fa-f]*)>", rest)):
                    out[lo + k] = hexs(d)
            else:
                start = bytes.fromhex(rest[1:-1])
                base = int.from_bytes(start, "big")
                for k in range(hi - lo + 1):
                    out[lo + k] = (base + k).to_bytes(len(start), "big").decode("utf-16-be")
    return out


def true_advances(font):
    """CID -> advance (1/1000 em) read from the embedded TrueType font's hmtx table.

    The PDF's own /W widths are too wide for this book (they make neighbouring glyphs
    overlap), so the word gaps are measured against the font's real advances.
    """
    import struct
    desc = font["/DescendantFonts"][0].get_object()
    fd = desc["/FontDescriptor"].get_object()
    data = fd["/FontFile2"].get_object().get_data()
    num = struct.unpack(">H", data[4:6])[0]
    tables = {}
    for k in range(num):
        tag, _, off, length = struct.unpack(">4sIII", data[12 + 16 * k: 28 + 16 * k])
        tables[tag.decode("latin1")] = (off, length)
    head = tables["head"][0]
    upem = struct.unpack(">H", data[head + 18: head + 20])[0]
    hhea = tables["hhea"][0]
    nhm = struct.unpack(">H", data[hhea + 34: hhea + 36])[0]
    hmtx = tables["hmtx"][0]
    adv = [struct.unpack(">H", data[hmtx + 4 * k: hmtx + 4 * k + 2])[0] for k in range(nhm)]
    gid_map = desc.get("/CIDToGIDMap")
    if gid_map is not None and str(gid_map) != "/Identity":
        raw = gid_map.get_object().get_data()
        cid_to_gid = lambda cid: struct.unpack(">H", raw[2 * cid: 2 * cid + 2])[0] if 2 * cid + 2 <= len(raw) else 0
    else:
        cid_to_gid = lambda cid: cid
    def advance(cid):
        gid = cid_to_gid(cid)
        return (adv[gid] if gid < len(adv) else adv[-1]) * 1000 / upem
    return advance


def widths(font):
    """CID -> width (1/1000 em) from the descendant font's /W array."""
    desc = font["/DescendantFonts"][0].get_object()
    dw = float(desc.get("/DW", 1000))
    w = {}
    arr = desc.get("/W", [])
    i = 0
    while i < len(arr):
        first = int(arr[i])
        nxt = arr[i + 1]
        if isinstance(nxt, list) or hasattr(nxt, "__iter__") and not isinstance(nxt, (int, float)):
            try:
                vals = [float(v) for v in nxt]
                for k, v in enumerate(vals):
                    w[first + k] = v
                i += 2
                continue
            except TypeError:
                pass
        last, v = int(arr[i + 1]), float(arr[i + 2])
        for c in range(first, last + 1):
            w[c] = v
        i += 3
    return w, dw


def mul(a, b):
    """3x3 affine matrices as 6-tuples (a b c d e f): a then b."""
    return (
        a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3],
        a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3],
        a[4] * b[0] + a[5] * b[2] + b[4], a[4] * b[1] + a[5] * b[3] + b[5],
    )


def page_glyphs(reader, pno):
    page = reader.pages[pno - 1]
    fonts = {}
    for name, ref in page["/Resources"].get("/Font", {}).items():
        f = ref.get_object()
        cmap = parse_tounicode(f["/ToUnicode"].get_object().get_data())
        w, dw = widths(f)
        fonts[name] = (str(f.get("/BaseFont")), cmap, w, dw, true_advances(f))
    ops = ContentStream(page.get_contents(), reader).operations
    ctm = (1, 0, 0, 1, 0, 0)
    stack = []
    fill = (0, 0, 0)
    tr = 0
    font = None
    size = 0
    tm = (1, 0, 0, 1, 0, 0)
    glyphs, strokes = [], []
    path = []
    run = 0
    for args, op in ops:
        op = op.decode("latin1")
        if op == "q":
            stack.append((ctm, fill, tr))
        elif op == "Q":
            ctm, fill, tr = stack.pop()
        elif op == "cm":
            ctm = mul(tuple(float(a) for a in args), ctm)
        elif op == "rg":
            fill = tuple(round(float(a), 4) for a in args)
        elif op == "Tr":
            tr = int(args[0])
        elif op == "BT":
            tm = (1, 0, 0, 1, 0, 0)
            run += 1
        elif op == "Tf":
            font, size = str(args[0]), float(args[1])
        elif op == "Tm":
            tm = tuple(float(a) for a in args)
        elif op in ("Tj", "TJ"):
            items = args[0] if op == "TJ" else [args[0]]
            base, cmap, w, dw, true_adv = fonts[font]
            for it in items:
                if isinstance(it, (int, float)) or not hasattr(it, "__len__"):
                    continue
                # a TextStringObject keeps the raw bytes it was read from
                data = it.original_bytes if hasattr(it, "original_bytes") else bytes(it)
                for k in range(0, len(data), 2):
                    cid = int.from_bytes(data[k:k + 2], "big")
                    m = mul(tm, ctm)
                    adv = w.get(cid, dw) / 1000 * size
                    glyphs.append({
                        "ch": cmap.get(cid, "�"), "cid": cid, "font": base.strip("/"),
                        "x": round(m[4], 3), "y": round(m[5], 3), "size": size,
                        "adv": round(true_adv(cid) / 1000 * size, 3), "color": fill, "bold": tr == 2, "run": run,
                        # the line's origin (from the run's cm), to group a line's glyphs
                        "line": round(ctm[5], 2),
                    })
                    tm = (tm[0], tm[1], tm[2], tm[3], tm[4] + adv, tm[5])
        elif op == "m":
            path = [mul((1, 0, 0, 1, float(args[0]), float(args[1])), ctm)[4:]]
        elif op == "l":
            path.append(mul((1, 0, 0, 1, float(args[0]), float(args[1])), ctm)[4:])
        elif op == "S" and len(path) >= 2:
            (x0, y0), (x1, y1) = path[0], path[-1]
            strokes.append({"x0": round(min(x0, x1), 2), "x1": round(max(x0, x1), 2), "y": round(y0, 2)})
            path = []
    annots = []
    for a in page.get("/Annots", []) or []:
        a = a.get_object()
        if str(a.get("/Subtype")) == "/Highlight":
            q = [float(v) for v in a["/QuadPoints"]]
            h = float(page.mediabox.height)
            boxes = []
            for k in range(0, len(q), 8):
                xs, ys = q[k:k + 8:2], q[k + 1:k + 8:2]
                boxes.append([round(min(xs), 2), round(h - max(ys), 2), round(max(xs), 2), round(h - min(ys), 2)])
            annots.append({"color": [round(float(c), 2) for c in a["/C"]], "boxes": boxes, "date": str(a.get("/M", ""))})
    return {"page": pno, "glyphs": glyphs, "underlines": strokes, "highlights": annots}


if __name__ == "__main__":
    reader = PdfReader(sys.argv[1])
    pages = [page_glyphs(reader, p) for p in range(1, len(reader.pages) + 1)]
    with open(sys.argv[2], "w", encoding="utf-8") as fh:
        json.dump(pages, fh, ensure_ascii=False)
    print(f"{len(pages)} pages, {sum(len(p['glyphs']) for p in pages)} glyphs, "
          f"{sum(len(p['underlines']) for p in pages)} underlines, {sum(len(p['highlights']) for p in pages)} highlights")
