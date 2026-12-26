"""Letter names and words that end in the long e sound: the machine voice opens its mouth at the end, so B sounds like "beh".
Measure the vowel (formants), cut where it stops being a long e, fade, stretch a little. C and Z take the clear vowel of E in the same voice.
Used on the cached clips before `audio.py pack`. Usage: see the functions; CACHE and BACKUP are set below."""
import json,hashlib,numpy as np
c='/tmp/claude-0/s/418176463948/scratchpad/ac/';h=lambda k: hashlib.sha1(k.encode()).hexdigest()[:16]
from scipy.signal import resample_poly
def forms(x,sr=24000):
    x=resample_poly(x,11,24).astype(float); sr=11000
    x=np.append(x[0],x[1:]-.97*x[:-1]); n=int(.025*sr); o=[]
    e=[np.sqrt((x[i:i+n]**2).mean()) for i in range(0,len(x)-n,n//2)]; m=max(e)
    for j,i in enumerate(range(0,len(x)-n,n//2)):
        if e[j]<m*.25: continue
        w=x[i:i+n]*np.hamming(n); r=np.correlate(w,w,'full')[n-1:n+12]; 
        from scipy.linalg import solve_toeplitz
        a=solve_toeplitz(r[:-1]+np.eye(1,12)[0]*r[0]*1e-6,r[1:]); z=np.roots(np.r_[1,-a]); z=z[z.imag>0]; f=np.angle(z)*sr/2/np.pi; b=-np.log(abs(z))*sr/np.pi
        q=sorted(f[(f>180)&(b<500)]); 
        if len(q)>1: o.append((i/sr,q[0],q[1]))
    return np.array(o)
def load(k):
    f=h(k)
    if not os.path.exists(BACKUP+f+'.npy'): shutil.copy(c+f+'.npy',BACKUP+f+'.npy')
    return np.load(BACKUP+f+'.npy').astype(np.float32)
def save(k,x): np.save(c+h(k)+'.npy',x.astype(np.float16))
def sm(v): return np.array([np.median(v[max(0,i-2):i+3]) for i in range(len(v))])
def fade(x,ms=70):
    n=int(24*ms); x=x.copy(); x[-n:]*=np.cos(np.linspace(0,np.pi/2,n))**1.5; return np.concatenate([x,np.zeros(600,np.float32)])
def trim(x,f1=435,f2=2550,keep=.30):
    o=forms(x); 
    if len(o)<8: return x,0
    F1,F2=sm(o[:,1]),sm(o[:,2]); g=[i for i in range(len(o)) if F1[i]<f1 and F2[i]>f2]
    if not g: return None,0
    e=o[g[-1],0]+.03
    if e<keep: return None,0
    n=int(e*24000); return (fade(x[:n]) if n<len(x)-1200 else x),round(len(x)/24000-e,2)
def q(x): o=forms(x); return ' | '.join(f"{int(np.median(p[:,1]))}/{int(np.median(p[:,2]))}" for p in np.array_split(o,4) if len(p))
def vowel_start(x,f1=600):
    o=forms(x); F1,F2=sm(o[:,1]),sm(o[:,2]); return next(o[i,0] for i in range(len(o)) if F1[i]<f1 and F2[i]>2300 and o[i,0]>.12)
if __name__=='__main__':
    E0=load('n:e'); E1,_=trim(E0,430,2650); print('e',_,q(E1))
    for l in 'bdegptv':
        x,t=trim(load('n:'+l)); print(l,t,None if x is None else (round(len(x)/24000,2),q(x))); 
        if x is not None: save('n:'+l,x)
    for l in 'cz':  # keep the consonant, take the clear long vowel of the letter E in the same voice
        x=load('n:'+l); xs=x.astype(float)
        hf=[np.sqrt((np.diff(xs[i:i+480])**2).mean()) for i in range(0,len(x)-480,240)]; lo=[np.sqrt((xs[i:i+480]**2).mean()) for i in range(0,len(x)-480,240)]
        r=np.array(hf)/(np.array(lo)+1e-4); k=int(np.argmax(r[3:])+3); on=next(i for i in range(k,len(r)) if r[i]<.35*r[k])*240
        v=E1[int(24000*.07):]; a=x[:on+360].copy(); n=480; lv=np.sqrt((x[on+2400:on+6000]**2).mean())/np.sqrt((v[2400:6000]**2).mean()); v=v*lv
        w=np.linspace(0,1,n); y=np.concatenate([a[:-n],a[-n:]*(1-w)+v[:n]*w,v[n:]]); print(l,'nối ở',round(on/24000,2),round(len(y)/24000,2),q(y)); save('n:'+l,y.astype(np.float32))
