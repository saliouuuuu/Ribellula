import numpy as np,cv2
from PIL import Image
P='../proto/'
# LIBELLULA: ali e corpo su due livelli, cosi' le ali possono battere
im=Image.open(P+'g-libellula.png').convert('RGBA'); a=np.asarray(im).astype(np.float32); H,W=a.shape[:2]; k=W/900
pts=[(-10,300),(485,335),(600,342),(700,347),(780,351),(812,338),(842,322),(868,306),(890,290),(915,276),(940,268),(975,264),(1000,258),(1130,240),(1300,240)]
off=400 # nel provino la libellula partiva a x=400
xs=np.array([(x-off)*k for x,_ in pts]); ys=np.array([y*k for _,y in pts])
b=np.interp(np.arange(W),xs,ys)[None,:]; yy=np.arange(H)[:,None]
t=np.clip((b-yy)/(5*k)+.5,0,1).astype(np.float32) # 1 = ali
bb=Image.fromarray(a[...,3].astype(np.uint8)).point(lambda v:255 if v>10 else 0).getbbox(); m=12; bb=(max(0,bb[0]-m),max(0,bb[1]-m),min(W,bb[2]+m),min(H,bb[3]+m)); print('libellula',bb,(bb[2]-bb[0],bb[3]-bb[1]))
for n,q in (('ali',t),('corpo',1-t)):
    o=a.copy(); o[...,3]*=q; Image.fromarray(o.astype(np.uint8),'RGBA').crop(bb).save(f'lib-{n}.png')
Image.fromarray(a.astype(np.uint8),'RGBA').crop(bb).save('lib-intera.png')
# perno delle ali e punta delle zampe in percentuale del riquadro
for nome,(x,y) in {'perno':(900,290),'zampe':(960,530),'testa':(1060,335)}.items(): print(nome,round(((x-off)*k-bb[0])/(bb[2]-bb[0])*100,1),round((y*k-bb[1])/(bb[3]-bb[1])*100,1))
# LUNA: luce bianca con trasparenza = luminosita' della foto
l=np.asarray(Image.open('/home/user/ribellula/foto-originali/luna/luna-piena.png').convert('L')).astype(np.float32)/255
n=l.shape[0]; e=np.where(l>.06); cx,cy=(e[1].min()+e[1].max())/2,(e[0].min()+e[0].max())/2; r=(e[1].max()-e[1].min())/2; print('luna',n,cx,cy,r)
yy,xx=np.mgrid[:n,:n]; d=np.sqrt((xx-cx)**2+(yy-cy)**2); disco=np.clip((r-1-d)/2.2,0,1)
lu=np.clip((l-.10)/(.80-.10),0,1)**.85; al=disco*(.30+.70*lu)
o=np.dstack([np.full_like(l,255),np.full_like(l,254),np.full_like(l,248),al*255]).astype(np.uint8); R=int(r)+4
Image.fromarray(o,'RGBA').crop((int(cx)-R,int(cy)-R,int(cx)+R,int(cy)+R)).save('luna.png')
