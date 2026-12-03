"""Flag OCR lines whose words are mostly missing from my transcription (a skipped-line detector).
usage: linecheck.py <first> <last>"""
import sys, re, os, difflib
S="/private/tmp/claude-501/-Users-samuelfessehaye-Projects/b02b5ea6-6dcc-4d65-b9c1-89cdb76f4e76/scratchpad/wer"
P=os.path.expanduser("~/Projects/Bete-Qinie/data/calendar/wer-tarik/pages")
eth=re.compile(r"[ሀ-፿]{3,}")
for p in range(int(sys.argv[1]), int(sys.argv[2])+1):
    mine=open(f"{P}/{p:03d}.md").read().split("---",2)[2]
    mine=re.sub(r"<[^>]+>","",mine)
    words=set(eth.findall(mine))
    def has(w):
        return w in words or difflib.get_close_matches(w, words, n=1, cutoff=0.75)
    ocr=open(f"{S}/ocr/p{p:03d}.txt").read().splitlines()
    flagged=[]
    for i,l in enumerate(ocr):
        ws=eth.findall(l)
        if len(ws)<3: continue
        hit=sum(1 for w in ws if has(w))
        if hit/len(ws)<0.5: flagged.append((i+1,hit,len(ws),l.strip()))
    print(f"page {p}: {len(flagged)} weak OCR lines")
    for f in flagged: print("   ",f)
