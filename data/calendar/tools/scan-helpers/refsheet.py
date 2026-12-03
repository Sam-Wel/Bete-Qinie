"""Contact sheet of every scripture-ref spot (book abbreviation + what follows) for given pages.
usage: refsheet.py <out-prefix> <page> [page...]   -> writes <out-prefix>-N.png (12 tiles each)"""
import sys, glob, csv, re
from PIL import Image, ImageOps, ImageDraw
S="/private/tmp/claude-501/-Users-samuelfessehaye-Projects/b02b5ea6-6dcc-4d65-b9c1-89cdb76f4e76/scratchpad/wer"
pat=re.compile(r"[0-9]|[÷፥+]")
out=sys.argv[1]; tiles=[]
for p in map(int,sys.argv[2:]):
    im=Image.open(sorted(glob.glob(f"{S}/raw/pg-{p:03d}-*.jpg"))[0])
    g=ImageOps.autocontrast(ImageOps.grayscale(im),cutoff=1)
    rows=[r for r in csv.reader(open(f"{S}/ocr/t{p:03d}.tsv"),delimiter="\t",quoting=csv.QUOTE_NONE)][1:]
    boxes=[]
    for r in rows:
        if len(r)<12 or not r[11].strip() or not pat.search(r[11]): continue
        x,y,w,h=map(int,r[6:10])
        if w>500 or h>150: continue
        b=(max(0,x-60),max(0,y-14),min(g.width,x+w+330),min(g.height,y+h+14))
        if any(abs(b[1]-o[1])<40 and abs(b[0]-o[0])<300 for o in boxes): continue
        boxes.append(b)
    for b in boxes:
        c=g.crop(b); c=c.resize((int(c.width*1.2),int(c.height*1.2)))
        t=Image.new("L",(c.width+70,c.height),255); t.paste(c,(70,0))
        ImageDraw.Draw(t).text((4,4),f"p{p} y{b[1]}",fill=0); tiles.append(t)
n=0
for i in range(0,len(tiles),14):
    ch=tiles[i:i+14]; W=max(t.width for t in ch); H=sum(t.height+6 for t in ch)
    sheet=Image.new("L",(W,H),255); y=0
    for t in ch: sheet.paste(t,(0,y)); y+=t.height+6
    n+=1; sheet.save(f"{out}-{n}.png")
print(len(tiles),"tiles in",n,"sheets")
