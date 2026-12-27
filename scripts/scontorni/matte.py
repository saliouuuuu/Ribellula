import sys,time,numpy as np,cv2,onnxruntime as ort
from PIL import Image, ImageOps
Image.MAX_IMAGE_PIXELS=None
SRC='/home/user/ribellula/foto-originali/chiara/DSCF%s.jpg'
so=ort.SessionOptions(); so.intra_op_num_threads=3; so.enable_cpu_mem_arena=False; so.enable_mem_pattern=False
S=ort.InferenceSession('birefnet.onnx',so,providers=['CPUExecutionProvider'])
inp=S.get_inputs()[0]
def maschera(rgb):
    h,w=rgb.shape[:2]
    x=cv2.resize(rgb,(1024,1024),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    x=(x-np.array([.485,.456,.406],np.float32))/np.array([.229,.224,.225],np.float32)
    y=S.run(None,{inp.name:x.transpose(2,0,1)[None]})[-1].squeeze()
    if y.max()>1.01 or y.min()<-.01: y=1/(1+np.exp(-y))
    return cv2.resize(y,(w,h),interpolation=cv2.INTER_CUBIC).clip(0,1)
if __name__=='__main__':
    lato=int(sys.argv[1])
    for spec in sys.argv[2:]:
        t=time.time(); n,*c=spec.split(':')
        im=ImageOps.exif_transpose(Image.open(SRC%n)).convert('RGB'); W,H=im.size
        if c:
            x0,y0,x1,y1=[float(v) for v in c[0].split(',')]; im=im.crop((int(x0*W),int(y0*H),int(x1*W),int(y1*H)))
        im.thumbnail((lato,lato),Image.LANCZOS); a=np.asarray(im)
        m=maschera(a); np.save(f'm-{n}.npy',m.astype(np.float16)); im.save(f's-{n}.png')
        g=np.array([223,225,220],np.float32); o=(a*m[...,None]+g*(1-m[...,None])).astype(np.uint8)
        Image.fromarray(o).resize((im.width*700//im.height,700)).save(f'p-{n}.jpg',quality=88)
        print(n,im.size,round(time.time()-t,1),'s',flush=True)
