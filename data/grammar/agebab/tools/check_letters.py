"""Check that the copy in pages/ has exactly the letters of the book.

For each page, the letters of pages/NNN.md (front matter, HTML tags and comments,
** and ¦ and all spaces removed) must equal source/letters/NNN.txt: the glyphs read
from the PDF in reading order. Corrections Samuel has approved are listed in
corrections.tsv (page, printed, corrected, issue) and applied to the book's letters
first, so a correction never hides a slip.

    python3 tools/check_letters.py            # all pages
"""
import csv, os, re, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def copy_letters(text):
    text = re.sub(r"^---\n.*?\n---\n", "", text, flags=re.S)
    text = re.sub(r"<!--.*?-->", "", text, flags=re.S)
    text = re.sub(r"<[^>]+>", "", text)
    text = text.replace("**", "").replace("¦", "")
    return re.sub(r"\s+", "", text)


def corrections():
    path = os.path.join(HERE, "corrections.tsv")
    if not os.path.exists(path):
        return []
    with open(path, encoding="utf-8") as fh:
        return [r for r in csv.DictReader(fh, delimiter="\t")]


def main():
    fixes = corrections()
    bad = 0
    pages = sorted(f for f in os.listdir(os.path.join(HERE, "pages")) if f.endswith(".md"))
    for name in pages:
        n = int(name[:3])
        book = open(os.path.join(HERE, "source", "letters", f"{n:03d}.txt"), encoding="utf-8").read()
        book = re.sub(r"\s+", "", book)
        for r in fixes:
            if int(r["page"]) == n:
                printed = re.sub(r"\s+", "", r["printed"])
                if printed not in book:
                    print(f"p{n}: correction '{r['printed']}' (issue {r['issue']}) not found in the book's letters")
                    bad += 1
                book = book.replace(printed, re.sub(r"\s+", "", r["corrected"]), 1)
        copy = copy_letters(open(os.path.join(HERE, "pages", name), encoding="utf-8").read())
        if copy != book:
            i = next((k for k in range(min(len(copy), len(book))) if copy[k] != book[k]), min(len(copy), len(book)))
            print(f"p{n}: differs at letter {i}: copy …{copy[max(0, i-12):i+12]}… book …{book[max(0, i-12):i+12]}…")
            bad += 1
    print(f"{len(pages)} pages checked, {bad} problem(s)")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
