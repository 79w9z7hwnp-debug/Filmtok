# sound of 007: python3 snd.py voice.wav mix.wav
import sys,re,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
B=[1.3,3.6,5.9,9.2,10.2,11.3,19.0]
sr=48000;D=20.6;RW=20.6;n=int(D*sr);t=np.arange(n)/sr;rng=np.random.default_rng(7)
v,vs=sf.read(sys.argv[1]);v=resample_poly(v,2,1)[:n];v=np.pad(v,(0,n-len(v)))
def f(x,lo=None,hi=None,o=2): return sosfilt(butter(o,[lo,hi],'band',fs=sr,output='sos') if lo and hi else butter(o,lo or hi,'high' if lo else 'low',fs=sr,output='sos'),x)
S=lambda a,b,x=t:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1));G=lambda a,b,e=.05:S(a-e,a+e)*(1-S(b-e,b+e))
FX=np.zeros((n,2));MU=np.zeros((n,2));X=lambda d:np.arange(int(d*sr))/sr;W=lambda x:rng.standard_normal(len(x))
def add(Bs,y,at,g=1,pan=0):
    i=int(at*sr);j=min(n,i+len(y))
    if i<0 or i>=n: return
    Bs[i:j,0]+=y[:j-i]*g*np.sqrt((1-pan)/2)*1.41;Bs[i:j,1]+=y[:j-i]*g*np.sqrt((1+pan)/2)*1.41
def boom(at,g,d=1.6,f0=42): x=X(d);add(FX,np.tanh(2*np.sin(2*np.pi*(f0*x+7*(1-np.exp(-x*12)))))*np.exp(-x*3),at,g)
def whoosh(at,d,g,lo=250,hi=3000,pan=0): x=X(d);add(FX,f(W(x),lo,hi)*np.sin(np.pi*x/d)**2,at,g,pan)
def bed(a,b,lo,hi,g,r=0,e=.06):
    for c in(0,1):
        y=f(rng.standard_normal(n),lo,hi);FX[:,c]+=y/np.sqrt((y**2).mean())*g*G(a,b,e)*(1+.55*np.sin(2*np.pi*r*t+c) if r else 1)
def chirp(at,f0,f1,d,g,pan=0,vib=0): x=X(d);fr=np.linspace(f0,f1,len(x))+vib*np.sin(2*np.pi*28*x);add(FX,np.sin(2*np.pi*np.cumsum(fr)/sr)*np.sin(np.pi*x/d)**2,at,g,pan)
def pant(a,b,g):
    q=a;k=0
    while q<b: x=X(.13);add(FX,f(W(x),900 if k%2 else 600,3600 if k%2 else 2300)*np.sin(np.pi*x/.13)**2,q,g*(1 if k%2 else .7));q+=.165;k+=1
def tail(a,b,r,g):
    q=a
    while q<b: x=X(.10);add(FX,(np.sin(2*np.pi*85*x)+.4*f(W(x),200,900))*np.exp(-x*45),q,g,.35);q+=1/r

def whine(at,g,f0=640,d=.55): x=X(d);fr=f0*(1+.28*np.sin(np.pi*x/d))+6*np.sin(2*np.pi*31*x);p=2*np.pi*np.cumsum(fr)/sr;add(FX,(np.sin(p)+.35*np.sin(2*p)+.12*np.sin(3*p))*np.sin(np.pi*x/d)**1.5,at,g)
def wuf(at,g): x=X(.17);p=2*np.pi*np.cumsum(430*np.exp(-x*5)+90)/sr;y=np.tanh(3*(np.sin(p)+.6*np.sin(2*p+.4)+.4*np.sin(3*p)))+.7*W(x);add(FX,f(y,350,2600)*np.minimum(1,x/.008)*np.exp(-x*17),at,g)
def sniff(at,k=3,g=.22):
    for i in range(k): x=X(.075);add(FX,f(W(x),1300,5200)*np.sin(np.pi*x/.075)**1.3,at+i*.115,g)
for b in B: whoosh(b-.16,.30,.42,400,5200);boom(b,.62 if b!=11.3 else .85,1.0 if b!=11.3 else 2.2,50)
boom(0,.6,.7,60);sniff(.68,5,.28);sniff(1.5,4,.14);tail(.05,.6,5,.25)
def cluck(at,p=0,g=.09):
    x=X(.10);fr=np.linspace(620,980,len(x));q=2*np.pi*np.cumsum(fr)/sr;add(FX,np.tanh(2*(np.sin(q)+.6*np.sin(2*q)))*np.sin(np.pi*x/.10)**1.2,at,g,p)
for a,p in((2.05,-.6),(2.5,-.5),(2.66,-.4),(2.84,-.1),(3.0,.1),(3.18,.4),(3.34,.6)): cluck(a,p)
whine(4.0,.05,620,.5)
for k in range(3): x=X(.25);add(FX,sum(np.sin(2*np.pi*q*x)*np.exp(-x*14) for q in(1900,2750,3900)),4.75+k*.22,.03,-.3)
bed(5.9,9.2,200,900,.03,.3);sniff(8.3,4,.12)
bed(9.2,11.25,400,2600,.09,.7);sniff(9.5,5,.18);tail(10.2,11.2,7,.2)
bed(11.6,18.9,1200,6000,.014,.3)
for a in rng.uniform(11.7,18.8,46): x=X(.02);add(FX,f(W(x),1500,7000)*np.exp(-x*260),a,rng.uniform(.10,.30),rng.uniform(-.5,.5))
sniff(14.0,5,.16);sniff(14.9,3,.12);tail(11.6,13.5,4.5,.18)
pant(19.05,20.5,.14);tail(19.05,20.5,5,.24)
wuf(.10,.40);wuf(2.55,.34);wuf(3.05,.34);wuf(5.0,.30);wuf(9.75,.26);wuf(11.75,.30);wuf(12.0,.30);wuf(14.95,.34);wuf(15.2,.20);wuf(19.12,.42);wuf(20.15,.36)
def thud(at,g=.30): x=X(.16);add(FX,np.sin(2*np.pi*(78*x+2*(1-np.exp(-x*40))))*np.exp(-x*26)+.25*f(W(x),300,1800)*np.exp(-x*60),at,g)
for a in(.22,1.6,1.9,2.25,2.52,2.82,3.12,3.42,3.8,4.98,5.26,5.54,6.17,6.44,6.71,9.45,9.7,9.95,10.18,11.92,12.19,12.46,12.73,13.0,13.82,14.05,15.06,15.32,15.19,15.45,19.25): thud(a)
def flap(a,b,r=10,g=.16):
    q=a
    while q<b: x=X(.05);add(FX,f(W(x),500,2600)*np.sin(np.pi*x/.05)**2,q,g,.4*np.sin(q*40));q+=1/r
flap(10.25,11.1,10,.22);flap(7.7,8.5,5,.10);flap(2.4,3.5,14,.07)
N=lambda m:440*2**((m-69)/12)
def pia(m,at,g,pan=0,d=2.2):
    x=X(d);q=N(m);y=sum(a*np.sin(2*np.pi*q*h*(1+.0004*h*h)*x)*np.exp(-x*(1.5+.9*h)) for h,a in((1,1),(2,.42),(3,.18),(4,.08)));add(MU,y*np.minimum(1,x/.006)+.03*f(W(x),400,1500)*np.exp(-x*60),at,g,pan)
def pad(a,d,ms,g):
    x=X(d);e=np.minimum(1,x/.7)*np.minimum(1,(d-x)/.5)
    for m in ms:
        for k in(-.5,.6): add(MU,sum(np.sin(2*np.pi*(N(m)+k)*h*x)/h**1.9 for h in range(1,5))*e,a,g,.5*np.sign(k))
mel=[74,78,81, 79,78,74, 71,74,78, 76,None,73, 74,78,83, 81,78,74, 76,79,78, 74,None,69]
ch=[(50,57,66),(50,57,66),(47,54,62),(45,57,61),(43,55,62),(50,57,66),(45,55,61),(50,57,66)]
def lull(a,b,beat,g,bass=1,tr=0,st=0):
    q=a;i=st
    while q<b-.04:
        m=mel[i%24];r,c1,c2=ch[(i//3)%8]
        if m: pia(m+tr,q,.10*g,.2)
        if bass: pia(r+tr if i%3==0 else (c1 if i%3==1 else c2)+tr,q,.07*g,-.25)
        q+=beat;i+=1

lull(.10,5.9,.33,1.0);lull(5.9,9.2,.33,1.05,1,-2,6);lull(9.2,11.2,.28,1.0,1,2,3)
pad(11.7,4.2,(50,57,62,66),.034);pad(15.9,3.1,(43,50,59,62,67),.036);lull(13.6,18.9,.50,.9,1,0,0);lull(19.0,20.5,.33,1.1)
M=FX+MU;ir=rng.standard_normal(int(2*sr))*np.exp(-np.arange(int(2*sr))/sr/.4);ir=f(ir,200,5000);ir/=np.sqrt((ir**2).sum())
for c in(0,1): M[:,c]+=.18*fftconvolve(M[:,c],ir if c else np.roll(ir,400))[:n]
ev=np.sqrt(np.convolve(v*v,np.ones(4800)/4800,'same'));dk=1-.5*np.clip(ev/.06,0,1);dk=np.convolve(dk,np.ones(2400)/2400,'same');M*=dk[:,None]
rv=np.sqrt((v[np.abs(v)>.02]**2).mean());seg=M[int(1*sr):int(19*sr)];M*=(rv/10**(9.5/20))/np.sqrt((seg**2).mean())
e=np.sqrt(np.convolve((M**2).mean(1),np.ones(int(.4*sr))/int(.4*sr),'same'))+1e-5;ref=rv*10**(-10/20);quiet=G(10.9,11.6,.1)
M*=(np.clip((ref/e)**.45,.75,2.4)*(1-.55*quiet))[:,None]
m=M+v[:,None];m=np.tanh(m*1.05/max(.6,np.percentile(np.abs(m),99.95)));k=int(.03*sr);m[-k:]*=np.linspace(1,0,k)[:,None];sf.write(sys.argv[2],m*.95,sr)
db=lambda q:round(20*np.log10(np.sqrt((q**2).mean())+1e-9),1)
for a,b in zip([0]+B+[RW],B+[RW,D]): i,j=int(a*sr),int(b*sr);print(a,b,'mix',db(m[i:j]),'bed',db(M[i:j]),'voice',db(v[i:j]))
