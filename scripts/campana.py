# Campana tibetana sintetizzata: modi di una ciotola vera (rapporti non interi), ognuno doppio e appena stonato perché batta, colpo di feltro, coda di stanza.
# Uso: python campana.py uscita.wav   poi: ffmpeg -i uscita.wav -c:a libmp3lame -q:a 5 -ac 2 public/suoni/campana.mp3
import sys, numpy as np, wave
sr=44100; dur=15.0; n=int(sr*dur); t=np.arange(n)/sr; rng=np.random.default_rng(7); f0=214.0
#        rapporto  volume  coda(s)  battimento(Hz)
modi=[(1.000, .62, 9.5, .55),(2.768, .74, 6.2, .92),(5.262, .40, 3.6, 1.5),(8.391, .20, 2.1, 2.2),(12.05, .10, 1.15, 3.0),(16.2, .05, .6, 3.8)]
L=np.zeros(n); R=np.zeros(n)
for i,(r,g,d,b) in enumerate(modi):
    f=f0*r; att=1-np.exp(-t/(.0035+.0012*i if i else .011)); inv=np.exp(-t/d*2.2)
    for s,pan in((-1,.42),(1,.58)):
        ph=rng.uniform(0,2*np.pi); on=np.sin(2*np.pi*(f+s*b/2)*t+ph)*att*inv*g*.5*(1+.03*np.sin(2*np.pi*.31*t+i))
        L+=on*(1-pan)*1.4; R+=on*pan*1.4
# colpo del battente: rumore scuro e brevissimo
k=np.exp(-t/.014); no=rng.standard_normal(n)*k; sp=np.fft.rfft(no); fr=np.fft.rfftfreq(n,1/sr); sp*=1/(1+(fr/900)**2)**1.2*(fr/(fr+90)); no=np.fft.irfft(sp,n); no/=np.abs(no).max(); L+=no*.16; R+=no*.16
# stanza: coda morbida
m=int(sr*2.6); ti=np.arange(m)/sr
def coda(x,seme):
    h=np.random.default_rng(seme).standard_normal(m)*np.exp(-ti/.62); H=np.fft.rfft(h,n+m); fr=np.fft.rfftfreq(n+m,1/sr); H*=1/(1+(fr/2600)**2); y=np.fft.irfft(np.fft.rfft(x,n+m)*H,n+m)[:n]; return y/np.sqrt((h**2).sum())
wL,wR=coda(L,1),coda(R,2); L=L+wL*.16; R=R+wR*.16
x=np.stack([L,R],1); x/=np.abs(x).max(); x=np.tanh(x*1.55)/np.tanh(1.55)          # un filo di compressione: si sente anche dall'altoparlante del telefono
fine=int(sr*2.2); x[-fine:]*=np.cos(np.linspace(0,np.pi/2,fine))[:,None]**2; x*=.93
w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
for a in(0,.5,2,5,9,13): s=x[int(a*sr):int((a+.4)*sr)]; print(f'{a:>4}s rms {np.sqrt((s**2).mean()):.3f}')
S=np.abs(np.fft.rfft(x[:sr*2].mean(1)))**2; fr=np.fft.rfftfreq(sr*2,1/sr); tot=S.sum(); print('energia sopra 400 Hz (quello che un telefono riproduce bene): %d%%'%(100*S[fr>400].sum()/tot))
