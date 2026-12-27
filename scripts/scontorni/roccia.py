import numpy as np,cv2
from PIL import Image
a=np.asarray(Image.open('s-8417.png').convert('L')).astype(np.float32)/255; m=np.load('m-8417.npy').astype(np.float32); h,w=a.shape
print(h,w,'cielo alto',a[50:400,1400:2000].mean(),'orizzonte',[round(float(a[y,1300:1900].mean()),3) for y in range(800,1500,60)])
g=cv2.GaussianBlur(a,(0,0),1.2)
# roccia: scura, sotto l'altezza dei piedi; si tiene la componente grande attaccata al bordo basso
r=(g<.62).astype(np.uint8); r[:int(h*.60)]=0
n,l,st,_=cv2.connectedComponentsWithStats(r); keep=np.zeros_like(r)
for i in range(1,n):
    if st[i,4]>h*w*.004: keep[l==i]=1
keep=cv2.morphologyEx(keep,cv2.MORPH_CLOSE,np.ones((25,25),np.uint8))
# riempi i buchi chiari dentro la roccia
inv=1-keep; n,l,st,_=cv2.connectedComponentsWithStats(inv)
for i in range(1,n):
    x,y,ww,hh,ar=st[i]
    if ar<h*w*.02 or y>h*.8: keep[l==i]=1
Image.fromarray(keep*255).resize((900,675)).save('r-maschera.png')
v=np.dstack([a*255]*3).astype(np.uint8); v[...,0]=np.maximum(v[...,0],(keep*90)); v[...,1]=np.maximum(v[...,1],((m>.5)*90)); Image.fromarray(v).resize((1100,825)).save('r-vista.jpg',quality=88)
