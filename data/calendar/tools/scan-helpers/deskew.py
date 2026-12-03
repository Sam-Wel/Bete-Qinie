"""Cut a page into bands and straighten each band on its own (pages are curved).
usage: deskew.py <page> [n_bands] [x0 x1] [--tag L] [--range 16]
  --tag L   -> files pNNNL-bK.png (use with x0 x1 to straighten the left/right half of a badly curved page)
  --range R -> search angles -R..+R degrees (default 12)"""
import sys, glob
import numpy as np
from PIL import Image, ImageOps, ImageFilter
S="/private/tmp/claude-501/-Users-samuelfessehaye-Projects/b02b5ea6-6dcc-4d65-b9c1-89cdb76f4e76/scratchpad/wer"
argv=sys.argv[1:]; tag=""; rng=12.0
if "--tag" in argv: i=argv.index("--tag"); tag=argv[i+1]; del argv[i:i+2]
if "--range" in argv: i=argv.index("--range"); rng=float(argv[i+1]); del argv[i:i+2]
sys.argv=[sys.argv[0]]+argv
p=int(sys.argv[1]); n=int(sys.argv[2]) if len(sys.argv)>2 else 5
im=Image.open(sorted(glob.glob(f"{S}/raw/pg-{p:03d}-*.jpg"))[0])
g=ImageOps.autocontrast(ImageOps.grayscale(im),cutoff=1)
if len(sys.argv)>4: g=g.crop((int(sys.argv[3]),0,int(sys.argv[4]),g.height))
W,H=g.size; ov=110; step=(H+ov*(n-1))/n; pad=120
def best_angle(c):
    s=c.resize((c.width//3,c.height//3))
    def sc(a):
        arr=np.asarray(s.rotate(a,resample=Image.BILINEAR,fillcolor=255),dtype=np.float32)
        prof=(arr<120).sum(axis=1).astype(np.float32); return float(np.var(np.diff(prof)))
    return max(np.arange(-rng,rng+0.01,0.25),key=sc)
out=[]
for i in range(n):
    top=int(max(0,i*(step-ov))); bot=int(min(H,top+step))
    c=g.crop((0,max(0,top-pad),W,min(H,bot+pad)))
    a=best_angle(c)
    r=c.rotate(a,resample=Image.BICUBIC,fillcolor=255)
    t=top-max(0,top-pad); r=r.crop((0,t,W,t+(bot-top)))
    r=r.filter(ImageFilter.UnsharpMask(radius=2,percent=80,threshold=2))
    r.save(f"{S}/bands/p{p:03d}{tag}-b{i+1}.png"); out.append(f"b{i+1}:{a:+.2f}")
print("page",p,W,H," ".join(out))
