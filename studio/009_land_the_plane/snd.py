# sound of 009: python3 snd.py voice.wav mix.wav
import sys,re,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
B=[4,8.9,14.9,18.9,24.9,27.9,32.5,34.4,40.8]
sr=48000;D=44.4;RW=44.4;n=int(D*sr);t=np.arange(n)/sr;rng=np.random.default_rng(7)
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
def beep(at,f0=880,d=.16,g=.07,pan=0): x=X(d);add(FX,(np.sin(2*np.pi*f0*x)+.35*np.sin(4*np.pi*f0*x))*np.sin(np.pi*x/d)**.5,at,g,pan)
def hum(a,b,g):
    y=sum(np.sin(2*np.pi*h*t+h)/(i+1) for i,h in enumerate((82,123.5,165,248)))+.6*f(rng.standard_normal(n),90,700)*3;y=y/np.sqrt((y**2).mean())*G(a,b,.05)*g;FX[:,0]+=y;FX[:,1]+=y
def munch(at,g=.3):
    for q in range(3): x=X(.07);add(FX,f(W(x),900,5200)*np.exp(-x*45),at+q*.13,g)
def screech(at,d,g): x=X(d);y=np.sin(2*np.pi*np.cumsum(np.linspace(1500,1050,len(x))*(1+.02*rng.standard_normal(len(x))))/sr)+.8*f(W(x),1200,4500);add(FX,y*np.minimum(1,x/.02)*np.exp(-x*(2.6/d)),at,g)
def moo(at,d,g,f0=150): x=X(d);u=x/d;fr=f0*(.85+.35*np.sin(np.pi*u)**.7);p=2*np.pi*np.cumsum(fr)/sr;y=sum(np.sin(k*p)/k**.7 for k in range(1,14));y=f(y,200,700)+.5*f(y,900,1500);add(FX,np.tanh(1.5*y)*np.sin(np.pi*u)**.6,at,g,.2)
def radio(at,d,g):
    x=X(d);add(FX,f(W(x),900,3200)*(.5+.5*np.sign(np.sin(2*np.pi*7*x)))*np.minimum(1,(d-x)/.05),at,g)
hum(0,8.9,.035);hum(8.9,10.2,.075);hum(10.2,14.9,.03);hum(17.2,18.9,.05);hum(18.9,20.6,.05);hum(20.6,24.9,.05);hum(24.9,27.9,.075);hum(27.9,32.2,.05);hum(35.6,38.2,.05)
boom(.0,.7,.9,70);scream(.25,.65,.045,600,-.2,3)
for a in np.arange(0,5.9,.42): beep(a,880,.15,.055)
whoosh(.80,.3,.2);munch(2.0);munch(2.5);whoosh(1.7,.25,.14);whoosh(3.0,.25,.16);munch(3.62,.4)
for a in(4.05,4.5,4.9): whoosh(a,.32,.14,120,900)
for a in(5.35,5.7,6.0): click(a,.25)
click(6.80,1.0);boom(6.83,.8,1.2,46);x=X(.5);add(FX,np.sin(2*np.pi*np.cumsum(np.linspace(420,70,len(x)))/sr)*np.exp(-x*4),6.83,.25)
for q in range(4): scream(7.3+.09*q,1.05,.035,520+70*q,(-.5,.4,-.1,.6)[q],40+q)
click(8.2,.7);whoosh(8.75,.4,.24,200,2400)
click(12.05,.5);radio(12.9,.12,.10);click(13.15,.8);radio(13.25,.35,.05);scream(13.95,.8,.05,560,-.1,60);radio(14.85,.2,.10)
click(15.28,.5);boom(15.3,.35,.4,120);x=X(.7);add(FX,f(W(x),500,2600)*np.exp(-x*6),15.35,.16)
x=X(.5);add(FX,(np.sin(2*np.pi*1900*x)+.6*np.sin(2*np.pi*3170*x))*np.exp(-x*14),16.0,.10,-.3)
whoosh(17.35,.8,.35,120,1600);rush(17.5,18.9,.03,.06);scream(18.6,.5,.05,640,.3,61)
rush(18.9,20.6,.02,.05);whoosh(19.0,1.4,.42,90,1500,.2);moo(19.7,1.0,.16)
for a in(19.1,19.6,20.2): x=X(.4);add(FX,(np.sin(2*np.pi*1250*x)+.5*np.sin(2*np.pi*2010*x))*np.exp(-x*12),a,.05,.2)
rush(20.6,21.9,.06,.05);scream(20.65,1.1,.055,620,-.2,62);scream(20.75,.95,.04,470,.4,63)
whoosh(21.75,.35,.2);munch(23.7,.3);scream(24.3,.5,.05,600,0,64)
x=X(.9);add(FX,(np.sin(2*np.pi*np.cumsum(np.linspace(140,230,len(x)))/sr)+.5*f(W(x),200,1200))*np.sin(np.pi*x/.9)**.4,25.05,.16);boom(25.72,.8,.6,75);click(25.72,.8)
rumble(26.7,27.9,.07);rush(26.7,27.9,.04,.09)
for a in(27.0,27.4,27.8): beep(a,1175,.12,.05)
boom(28.4,1.2,1.0,50);screech(28.4,.35,.16);boom(29.3,1.2,1.0,54);scream(29.35,.45,.05,700,.2,65);boom(29.42,.5,.3,130);boom(30.2,1.0,1.0,50);screech(30.2,.35,.16);rumble(30.3,32.0,.07);screech(31.0,1.05,.17);scream(31.1,.9,.035,600,-.2,66)
moo(32.72,.55,.07,175);x=X(.35);add(FX,f(W(x),350,1800)*np.sin(np.pi*x/.35)**2,33.95,.22)
for q in range(260): x=X(.03);add(FX,f(W(x),800,3800,1)*np.exp(-x*150),34.4+rng.uniform(0,1.25),rng.uniform(.03,.11),rng.uniform(-.8,.8))
for q in range(5): scream(34.42+.07*q,.55,.022,430+80*q,(-.6,.5,0,.7,-.3)[q],80+q)
y=np.sign(np.sin(2*np.pi*58*t))*G(35.6,38.2,.1)*(1-.6*S(37.0,37.6));y=f(y,60,900)*.05;FX[:,0]+=y;FX[:,1]+=y
screech(37.05,.25,.10);boom(37.05,.5,.5,70)
for a in(38.45,39.1,39.75,40.4): click(a,.22)
whoosh(41.1,.3,.12);whoosh(42.2,.25,.18)
x=X(.75);add(FX,np.sin(2*np.pi*np.cumsum(np.linspace(900,240,len(x)))/sr)*np.sin(np.pi*x/.75)**.6,43.4,.07);boom(44.02,.7,.4,75);laugh(42.5,5,.05,280)
N=lambda m:440*2**((m-69)/12)
def pia(m,at,g,pan=0,d=2.2):
    x=X(d);q=N(m);y=sum(a*np.sin(2*np.pi*q*h*(1+.0004*h*h)*x)*np.exp(-x*(1.5+.9*h)) for h,a in((1,1),(2,.42),(3,.18),(4,.08)));add(MU,y*np.minimum(1,x/.006)+.03*f(W(x),400,1500)*np.exp(-x*60),at,g,pan)
def pad(a,d,ms,g):
    x=X(d);e=np.minimum(1,x/.7)*np.minimum(1,(d-x)/.5)
    for m in ms:
        for k in(-.5,.6): add(MU,sum(np.sin(2*np.pi*(N(m)+k)*h*x)/h**1.9 for h in range(1,5))*e,a,g,.5*np.sign(k))

def org(m,at,d,g,pan=0):
    x=X(d);q=N(m);y=sum(a*np.sin(2*np.pi*q*k*x+.3*np.sin(2*np.pi*6*x)) for k,a in((1,1),(2,.5),(3,.35),(4,.2),(6,.1)));add(MU,y*np.minimum(1,x/.01)*np.minimum(1,(d-x)/.04),at,g,pan)
def drum(at,g): x=X(.18);add(MU,np.sin(2*np.pi*(52*x+3*(1-np.exp(-x*45))))*np.exp(-x*17),at,g)
def hat(at,g): x=X(.05);add(MU,f(W(x),5000,12000)*np.exp(-x*90),at,g,.2)
prog=[(45,(57,60,64)),(45,(57,60,64)),(50,(57,62,65)),(40,(56,59,64))]
def sneak(a,b,beat,g,dr=0,lift=0):
    q=a;i=0
    while q<b-.04:
        r,ch=prog[(i//8)%4];r+=lift
        if i%2==0: org(r-(0 if i%4==0 else 5),q,beat*.7,.16*g,-.1)
        pia((ch[(i*2)%3]+12+lift) if i%4!=3 else ch[0]+13+lift,q,.12*g,.3,.6)
        if dr:
            if i%2==0: drum(q,.45*g*dr)
            hat(q,.07*g*dr)
        q+=beat;i+=1
def happy(a,b,beat,g):
    T=[72,76,79,84,83,79,76,79,77,81,84,81,79,76,74,71];q=a;i=0
    while q<b-.04:
        r=(48,43,41,43)[(i//4)%4]
        if i%2==0: org(r,q,beat*.7,.14*g);drum(q,.35*g)
        else: hat(q,.09*g);[org(m,q,beat*.4,.035*g,.2) for m in (60,64,67)]
        pia(T[i%16],q,.12*g,.2,.7);q+=beat;i+=1
sneak(0,6.8,.21,1.0,1);sneak(8.9,14.9,.24,.8);sneak(15.4,17.2,.24,.8);sneak(17.4,21.9,.18,1.0,1,2);sneak(21.9,24.9,.24,.8,.6);sneak(24.9,31.0,.17,1.0,1,4)
pad(32.9,1.5,(60,67),.012);happy(34.4,35.6,.18,1.0);happy(35.6,40.8,.22,.75);sneak(41.3,43.9,.24,.6);
M=FX+MU;ir=rng.standard_normal(int(2*sr))*np.exp(-np.arange(int(2*sr))/sr/.4);ir=f(ir,200,5000);ir/=np.sqrt((ir**2).sum())
for c in(0,1): M[:,c]+=.18*fftconvolve(M[:,c],ir if c else np.roll(ir,400))[:n]
ev=np.sqrt(np.convolve(v*v,np.ones(4800)/4800,'same'));dk=1-.5*np.clip(ev/.06,0,1);dk=np.convolve(dk,np.ones(2400)/2400,'same');M*=dk[:,None]
rv=np.sqrt((v[np.abs(v)>.02]**2).mean());seg=M[int(1*sr):int(31*sr)];M*=(rv/10**(9.5/20))/np.sqrt((seg**2).mean())
e=np.sqrt(np.convolve((M**2).mean(1),np.ones(int(.4*sr))/int(.4*sr),'same'))+1e-5;ref=rv*10**(-10/20);quiet=G(31.95,34.35,.08)
M*=(np.clip((ref/e)**.45,.75,1.9)*(1-.45*quiet))[:,None]
m=M+v[:,None];m=np.tanh(m*1.05/max(.6,np.percentile(np.abs(m),99.95)));k=int(.03*sr);m[-k:]*=np.linspace(1,0,k)[:,None];sf.write(sys.argv[2],m*.95,sr)
db=lambda q:round(20*np.log10(np.sqrt((q**2).mean())+1e-9),1)
for a,b in zip([0]+B+[RW],B+[RW,D]): i,j=int(a*sr),int(b*sr);print(a,b,'mix',db(m[i:j]),'bed',db(M[i:j]),'voice',db(v[i:j]))
