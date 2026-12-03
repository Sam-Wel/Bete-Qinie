"""Contact sheet of every OCR word containing a digit (scripture refs, dates) for given pages.
usage: numsheet.py <out.png> <page> [page...]"""
import sys, glob, csv
from PIL import Image, ImageOps, ImageDraw
S="/private/tmp/claude-501/-Users-samuelfessehaye-Projects/b02b5ea6-6dcc-4d65-b9c1-89cdb76f4e76/scratchpad/wer"
out=sys.argv[1]; tiles=[]
for p in map(int,sys.argv[2:]):
    im=Image.open(sorted(glob.glob(f"{S}/raw/pg-{p:03d}-*.jpg"))[0])
    g=ImageOps.autocontrast(ImageOps.grayscale(im),cutoff=1)
    rows=list(csv.reader(open(f"{S}/ocr/t{p:03d}.tsv"),delimiter="\t",quoting=csv.QUOTE_NONE))[1:]
    for r in rows:
        if len(r)<12 or not any(c.isdigit() for c in r[11]): continue
        x,y,w,h=map(int,r[6:10])
        if w>500 or h>150: continue
        c=g.crop((max(0,x-170),max(0,y-12),min(g.width,x+w+170),min(g.height,y+h+12)))
        c=c.resize((int(c.width*1.3),int(c.height*1.3)))
        t=Image.new("L",(c.width+90,c.height),255); t.paste(c,(90,0))
        ImageDraw.Draw(t).text((4,4),f"p{p}",fill=0); tiles.append(t)
W=max(t.width for t in tiles); H=sum(t.height+6 for t in tiles)
sheet=Image.new("L",(W,H),255); y=0
for t in tiles: sheet.paste(t,(0,y)); y+=t.height+6
sheet.save(out); print(len(tiles),"tiles",sheet.size)
