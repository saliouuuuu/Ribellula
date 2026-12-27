import numpy as np,cv2
from PIL import Image
def rumore(h,w,sc,seme,ott=6,pers=.52,ax=1.0,bordo=True):
    r=np.random.default_rng(seme); out=np.zeros((h,w),np.float32); amp=1;tot=0
    for o in range(ott):
        gh=max(2,int(round(h/(sc/2**o)))); gw=max(2,int(round(w/(sc*ax/2**o))))
        g=r.random((gh+3,gw),dtype=np.float32)
        if bordo: g=np.concatenate([g,g[:,:3]],1)   # si ripete in orizzontale: il banco puo' scorrere senza cucitura
        else: g=np.concatenate([g,r.random((gh+3,3),dtype=np.float32)],1)
        # campiona con interpolazione cubica, periodo esatto in x
        yy=np.linspace(1,gh+1,h,dtype=np.float32); xx=np.linspace(0,gw,w,endpoint=False,dtype=np.float32)
        mx,my=np.meshgrid(xx,yy)
        out+=amp*cv2.remap(g,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT); tot+=amp; amp*=pers
    out/=tot; return (out-out.min())/(out.max()-out.min())
def storce(a,h,w,seme,forza,sc):
    u=rumore(h,w,sc,seme,4)-.5; v=rumore(h,w,sc,seme+1,4)-.5
    mx,my=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(h,dtype=np.float32))
    big=np.concatenate([a,a,a],1)
    return cv2.remap(big,mx+w+u*forza,my+v*forza*.6,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
S=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
def salva(nome,al,ox=1):
    a=(np.clip(al,0,1)*255).astype(np.uint8); h,w=a.shape
    # tramatura leggera: niente gradini nei toni
    a=np.clip(a+np.random.default_rng(3).normal(0,1.1,a.shape),0,255).astype(np.uint8)
    im=np.dstack([np.full((h,w),250,np.uint8),np.full((h,w),250,np.uint8),np.full((h,w),247,np.uint8),a]); Image.fromarray(im).save(nome+'.png')
    g=np.array([120,128,112],np.float32); t=np.zeros((h,w,3),np.float32)+g; k=(a/255.)[...,None]; Image.fromarray((t*(1-k)+im[...,:3]*k).astype(np.uint8)).resize((900,int(900*h/w))).save('v-'+nome+'.jpg',quality=88)
h,w=900,1800
y=np.linspace(0,1,h,dtype=np.float32)[:,None]
# banco: denso in basso, sfilacciato in alto
n=storce(rumore(h,w,520,11,7,.55,1.7),h,w,21,260,480); n2=storce(rumore(h,w,300,31,6,.55,2.2),h,w,41,160,300)
prof=S((y-.22)/.62); salva('banco',S((n*.62+n2*.38)*1.05+prof*1.35-.92)*.98)
# velo: sottile, per tutta l'altezza, trasparente sopra e sotto
n=storce(rumore(h,w,600,77,7,.56,2.6),h,w,87,320,520); env=np.clip(np.sin(np.pi*np.clip(y,0,1)),0,1)**1.3
salva('velo',S((n-.30)/.62)*env*.62)
# sbuffo: una nuvola sola, per coprire e scoprire
h2,w2=900,1200; yy,xx=np.meshgrid(np.linspace(-1,1,h2),np.linspace(-1,1,w2),indexing='ij'); r=np.sqrt((xx*1.05)**2+(yy*1.25)**2).astype(np.float32)
n=rumore(h2,w2,420,101,7,.57,1.3,False); n=storce(n,h2,w2,111,240,380)
salva('sbuffo',S((n*.95+.70-r*1.18)/.95)*.92)
