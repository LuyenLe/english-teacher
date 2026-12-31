"""Loudness of a clip (ITU-R BS.1770 weighting), so the guide and the English voice are equally loud."""
import numpy as np
from scipy.signal import lfilter
def _k(sr):
    import math
    G,Q,f=3.999843853973347,.7071752369554196,1681.974450955533; K=math.tan(math.pi*f/sr); Vh=10**(G/20); Vb=Vh**.4996667741545416; a0=1+K/Q+K*K
    b1=[(Vh+Vb*K/Q+K*K)/a0,2*(K*K-Vh)/a0,(Vh-Vb*K/Q+K*K)/a0]; a1=[1,2*(K*K-1)/a0,(1-K/Q+K*K)/a0]
    Q,f=.5003270373238773,38.13547087602444; K=math.tan(math.pi*f/sr); a0=1+K/Q+K*K; return b1,a1,[1,-2,1],[1,2*(K*K-1)/a0,(1-K/Q+K*K)/a0]
def lufs(x,sr=24000):
    b1,a1,b2,a2=_k(sr); y=lfilter(b2,a2,lfilter(b1,a1,np.r_[np.zeros(2400),x.astype('f8'),np.zeros(2400)]))**2; w=int(.1*sr); e=np.convolve(y,np.ones(w)/w,'valid')[::w//4]; e=e[e>1e-7]; e=e[e>e.mean()*.1]; return -.691+10*np.log10(e.mean())
