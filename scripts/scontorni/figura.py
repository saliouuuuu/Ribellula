# uso: figura.py <numero> <altezza foto intera> <bn|colore> [bordo]
import sys,numpy as np,cv2
from PIL import Image,ImageOps
from pymatting import estimate_foreground_ml
Image.MAX_IMAGE_PIXELS=None
n,lato,modo=sys.argv[1],int(sys.argv[2]),sys.argv[3]; stringi=float(sys.argv[4]) if len(sys.argv)>4 else .34
im=ImageOps.exif_transpose(Image.open(f'/home/user/ribellula/foto-originali/chiara/DSCF{n}.jpg')).convert('RGB'); im.thumbnail((lato,lato),Image.LANCZOS)
W,H=im.size; a=np.asarray(im).astype(np.float64)/255
m=cv2.resize(np.load(f'm-{n}.npy').astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC).clip(0,1)
s=max(.8,W/2200*1.1); g=cv2.GaussianBlur(m,(0,0),s)
al=np.clip((g-stringi)/(.94-stringi),0,1); al=al*al*(3-2*al)*.5+al*.5
# solo il corpo: via le macchie staccate
k,l,st,_=cv2.connectedComponentsWithStats((al>.05).astype(np.uint8)); big=max(st[1:,4]); keep=np.zeros_like(l,bool)
for i in range(1,k):
    if st[i,4]>big*.004: keep|=l==i
al=np.where(keep,al,0)
f=estimate_foreground_ml(cv2.GaussianBlur(a,(0,0),.01+.0),al.astype(np.float64)).clip(0,1)
if modo=='bn':
    L=(f@np.array([.30,.55,.15])).astype(np.float32)
    lo,hi=np.percentile(L[al>.9],[1,99.3]); L=np.clip((L-lo)/(hi-lo),0,1)**.88
    s0,l0=np.array([26,31,22],np.float32),np.array([243,244,239],np.float32); rgb=s0+(l0-s0)*L[...,None]
else: rgb=f*255
o=Image.fromarray(np.dstack([rgb,al*255]).clip(0,255).astype(np.uint8),'RGBA'); b=Image.fromarray((al*255).astype(np.uint8)).point(lambda v:255 if v>14 else 0).getbbox()
o=o.crop(b); o.save(f'f-{n}-{modo}.png'); print(n,modo,'foto',W,H,'riquadro',b,'figura',o.size,flush=True)
