# sound of 007: python3 snd.py voice.wav mix.wav
import sys,re,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
B=[1.75,3.3,5.0,6.5,8.9,12.2,13.5,15.3,17.1,18.9,20.9]
sr=48000;D=23.0;RW=23.0;n=int(D*sr);t=np.arange(n)/sr;rng=np.random.default_rng(7)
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

def click(at,g=.6):
    x=X(.09);add(FX,(np.sin(2*np.pi*2100*x)*np.exp(-x*90)+.8*np.sin(2*np.pi*620*x)*np.exp(-x*45)+.6*f(W(x),1500,7000)*np.exp(-x*120)),at,g)
def scream(at,d,g,f0=620,pan=0,seed=1):
    x=X(d);r=np.random.default_rng(seed);vib=1+.035*np.sin(2*np.pi*(6.5+r.uniform(-1,1))*x+r.uniform(0,6));fr=f0*vib*(1+.22*np.sin(np.pi*np.minimum(1,x/d*1.1)));p=2*np.pi*np.cumsum(fr)/sr
    y=sum(np.sin(k*p)/k**.8 for k in range(1,9));y=f(y,700,1300)*1.2+f(y,1700,3000)*.7+.15*f(y,200,700);y+=.10*f(W(x),1200,5000);add(FX,np.tanh(1.6*y)*np.minimum(1,x/.05)*np.minimum(1,(d-x)/.12),at,g,pan)
def laugh(at,n,g,f0=300,pan=.3):
    for i in range(n):
        x=X(.13);fr=f0*(1.25-.05*i)*(1-.35*x/.13);p=2*np.pi*np.cumsum(fr)/sr;y=sum(np.sin(k*p)/k for k in range(1,8));y=f(y,600,1500)+.25*f(W(x),900,3500);add(FX,y*np.sin(np.pi*x/.13)**.8,at+i*.155,g,pan)
def rush(a,b,g0,g1,lo=250,hi=2600):
    for c in(0,1):
        y=f(rng.standard_normal(n),lo,hi);FX[:,c]+=y/np.sqrt((y**2).mean())*G(a,b,.05)*(g0+(g1-g0)*np.clip((t-a)/(b-a),0,1))*(1+.25*np.sin(2*np.pi*5.3*t+c))
def rumble(a,b,g):
    y=f(rng.standard_normal(n),45,190);y=y/np.sqrt((y**2).mean())*G(a,b,.04)*g*(1+.5*np.sign(np.sin(2*np.pi*13*t))*.5);FX[:,0]+=y;FX[:,1]+=y
# lift chain
for a in np.arange(0,6.3,.125): 
    x=X(.05);add(FX,(np.sin(2*np.pi*480*x)+.6*f(W(x),900,4000))*np.exp(-x*85),a,.10 if a<5 else .10*(1-(a-5)/1.6))
click(.30,1.0);boom(.32,.45,.6,80);scream(1.0,.55,.05,560,-.2,3)
laugh(1.85,6,.10);scream(3.35,.9,.05,600,-.2,4);whoosh(5.0,1.4,.10,200,1200)
boom(6.5,.9,1.6,48);rumble(6.45,18.95,.055);rush(6.5,8.9,.02,.11);rush(8.9,12.2,.10,.07,200,2000);rush(12.2,13.5,.05,.05);rush(13.5,18.9,.075,.085)
for k,(a,d) in enumerate(((6.75,1.7),(9.3,1.2),(10.9,1.0),(13.9,1.0),(16.0,.8),(17.9,.85))):
    scream(a,d,.055,640,-.25,10+k);scream(a+.08,d*.9,.030,520,.4,20+k);scream(a+.15,d*.8,.022,760,.1,30+k)
laugh(12.4,3,.05,280)
for b in(8.9,12.2,13.5,15.3,17.1): whoosh(b-.18,.36,.30,300,4200);boom(b,.4,.7,55)
x=X(.5);add(FX,np.sin(2*np.pi*np.cumsum(np.linspace(500,1400,len(x)))/sr)*np.sin(np.pi*x/.5)**2,16.05,.07,-.4)   # shoe
# brakes, bar closes, button
x=X(.85);add(FX,(f(W(x),2200,6500)*.8+np.sin(2*np.pi*np.cumsum(np.linspace(2300,1500,len(x)))/sr)*.25)*np.minimum(1,x/.03)*np.exp(-x*2.6),18.95,.28)
boom(19.62,.6,.7,60);click(19.9,1.0);laugh(21.0,4,.05,280)
x=X(.12);add(FX,np.sin(2*np.pi*240*x)*np.exp(-x*30),21.66,.4,-.3)
for k in(0,.18): x=X(.16);add(FX,(np.sin(2*np.pi*880*x)+.4*np.sin(2*np.pi*1760*x))*np.sin(np.pi*x/.16)**.6,21.72+k,.07,-.3)
rumble(21.9,23,.04);scream(22.35,.6,.06,600,-.1,50)
N=lambda m:440*2**((m-69)/12)
def pia(m,at,g,pan=0,d=2.2):
    x=X(d);q=N(m);y=sum(a*np.sin(2*np.pi*q*h*(1+.0004*h*h)*x)*np.exp(-x*(1.5+.9*h)) for h,a in((1,1),(2,.42),(3,.18),(4,.08)));add(MU,y*np.minimum(1,x/.006)+.03*f(W(x),400,1500)*np.exp(-x*60),at,g,pan)
def pad(a,d,ms,g):
    x=X(d);e=np.minimum(1,x/.7)*np.minimum(1,(d-x)/.5)
    for m in ms:
        for k in(-.5,.6): add(MU,sum(np.sin(2*np.pi*(N(m)+k)*h*x)/h**1.9 for h in range(1,5))*e,a,g,.5*np.sign(k))

# own fairground tune: quick waltz-like organ bass and plucks, faster on the drop, stops at the edge
def org(m,at,d,g,pan=0):
    x=X(d);q=N(m);y=sum(a*np.sin(2*np.pi*q*k*x+.3*np.sin(2*np.pi*6*x)) for k,a in((1,1),(2,.5),(3,.35),(4,.2),(6,.1)));add(MU,y*np.minimum(1,x/.01)*np.minimum(1,(d-x)/.04),at,g,pan)
def drum(at,g): x=X(.18);add(MU,np.sin(2*np.pi*(52*x+3*(1-np.exp(-x*45))))*np.exp(-x*17),at,g)
def hat(at,g): x=X(.05);add(MU,f(W(x),5000,12000)*np.exp(-x*90),at,g,.2)
prog=[(45,(57,60,64)),(45,(57,60,64)),(41,(57,60,65)),(43,(55,59,62)),(45,(57,60,64)),(41,(57,60,65)),(40,(56,59,64)),(40,(56,59,62))]
tune=[76,72,76,81, 80,81,83,76, 77,76,74,72, 74,71,67,71, 72,76,81,84, 83,81,77,81, 80,76,71,76, 80,83,86,83]
def fair(a,b,beat,g,full=0):
    q=a;i=0
    while q<b-.05:
        r,ch=prog[(i//2)%8] if not full else prog[(i//4)%8]
        if i%2==0: org(r,q,beat*.8,.10*g,-.1)
        else:
            for m in ch: org(m,q,beat*.45,.035*g,.2)
        if i%2==0 or full: pia(tune[(i)%32],q,.10*g,.25,.7)
        if full: drum(q,.42*g);hat(q+beat/2,.10*g)
        q+=beat;i+=1
fair(0,5.0,.27,.75);fair(6.5,18.9,.21,1.0,1)
pad(20.0,1.6,(57,64,69,72),.03);fair(21.75,23,.21,1.0,1)
M=FX+MU;ir=rng.standard_normal(int(2*sr))*np.exp(-np.arange(int(2*sr))/sr/.4);ir=f(ir,200,5000);ir/=np.sqrt((ir**2).sum())
for c in(0,1): M[:,c]+=.18*fftconvolve(M[:,c],ir if c else np.roll(ir,400))[:n]
ev=np.sqrt(np.convolve(v*v,np.ones(4800)/4800,'same'));dk=1-.5*np.clip(ev/.06,0,1);dk=np.convolve(dk,np.ones(2400)/2400,'same');M*=dk[:,None]
rv=np.sqrt((v[np.abs(v)>.02]**2).mean());seg=M[int(1*sr):int(21*sr)];M*=(rv/10**(9.5/20))/np.sqrt((seg**2).mean())
e=np.sqrt(np.convolve((M**2).mean(1),np.ones(int(.4*sr))/int(.4*sr),'same'))+1e-5;ref=rv*10**(-10/20);quiet=G(5.6,6.4,.1)
M*=(np.clip((ref/e)**.45,.75,2.4)*(1-.55*quiet))[:,None]
m=M+v[:,None];m=np.tanh(m*1.05/max(.6,np.percentile(np.abs(m),99.95)));k=int(.03*sr);m[-k:]*=np.linspace(1,0,k)[:,None];sf.write(sys.argv[2],m*.95,sr)
db=lambda q:round(20*np.log10(np.sqrt((q**2).mean())+1e-9),1)
for a,b in zip([0]+B+[RW],B+[RW,D]): i,j=int(a*sr),int(b*sr);print(a,b,'mix',db(m[i:j]),'bed',db(M[i:j]),'voice',db(v[i:j]))
