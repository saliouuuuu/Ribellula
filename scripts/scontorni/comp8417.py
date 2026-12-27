import numpy as np,cv2
from PIL import Image
from pymatting import estimate_foreground_ml
Image.MAX_IMAGE_PIXELS=None
W=2800
im=Image.open('/home/user/ribellula/foto-originali/chiara/DSCF8417.jpg').convert('L'); H=round(im.height*W/im.width); a=np.asarray(im.resize((W,H),Image.LANCZOS)).astype(np.float32)/255
m=cv2.resize(np.load('m-8417.npy').astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC).clip(0,1)
g=cv2.GaussianBlur(m,(0,0),1.5); mm=np.clip((g-.36)/.58,0,1)
r=(cv2.resize(np.asarray(Image.open('r-maschera.png')).astype(np.float32)/255,(W,H),interpolation=cv2.INTER_CUBIC)>.5).astype(np.uint8)
k=np.ones((31,31),np.uint8); band=cv2.dilate(r,k)*(1-cv2.erode(r,k))
ch=np.clip((.84-cv2.GaussianBlur(a,(0,0),1.6))/(.84-.60),0,1); rr=np.where(band>0,ch,r.astype(np.float32)); rr=cv2.GaussianBlur(rr,(0,0),1.1); rr[:int(H*.6)]=0
# via i puntini isolati nel cielo vicino alla roccia
q,l,st,_=cv2.connectedComponentsWithStats((rr>.1).astype(np.uint8))
for i in range(1,q):
    if st[i,4]<4000: rr[l==i]=0
al=np.clip(np.maximum(mm,rr),0,1)
f=estimate_foreground_ml(np.dstack([a]*3).astype(np.float64),al.astype(np.float64))[...,0].clip(0,1).astype(np.float32)
s=np.array([24,29,20],np.float32); lu=np.array([244,245,240],np.float32); L=np.clip(f,0,1)**.92
o=np.dstack([s+(lu-s)*L[...,None],al*255]).clip(0,255).astype(np.uint8); y0=np.where(al.max(1)>.03)[0].min()-6
Image.fromarray(o,'RGBA').crop((0,y0,W,H)).save('chiara-roccia.png'); print(y0,H)
