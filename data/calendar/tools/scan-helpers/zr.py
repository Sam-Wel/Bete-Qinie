"""Zoom a region of a raw page photo. usage: zr.py <page> x0 y0 x1 y1 scale out"""
import sys, glob
from PIL import Image, ImageOps
S="/private/tmp/claude-501/-Users-samuelfessehaye-Projects/b02b5ea6-6dcc-4d65-b9c1-89cdb76f4e76/scratchpad/wer"
p=int(sys.argv[1]); x0,y0,x1,y1=map(int,sys.argv[2:6]); sc=float(sys.argv[6]); out=sys.argv[7]
im=Image.open(sorted(glob.glob(f"{S}/raw/pg-{p:03d}-*.jpg"))[0])
g=ImageOps.autocontrast(ImageOps.grayscale(im),cutoff=1).crop((x0,y0,x1,y1))
g=g.resize((int(g.width*sc),int(g.height*sc)),Image.LANCZOS); g.save(f"{S}/bands/{out}.png"); print(out,g.size)
