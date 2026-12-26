# sound of 010: python3 snd.py voice.wav mix.wav
import sys,re,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
B=[3.4,5.8,9,12,14.5,18.7,22.9,24.4,29.6]
sr=48000;D=33.2;RW=33.2;n=int(D*sr);t=np.arange(n)/sr;rng=np.random.default_rng(7)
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
def wind(a,b,g,f0=350):
    for c in(0,1):
        y=f(rng.standard_normal(n),f0*.6,f0*2.2);FX[:,c]+=y/np.sqrt((y**2).mean())*G(a,b,.05)*g*(1+.5*np.sin(2*np.pi*.37*t+c*.8)+.25*np.sin(2*np.pi*1.1*t+c))
def creak(at,d=.5,g=.06,f0=420,pan=0):
    x=X(d);fr=f0*(1+.25*np.sin(np.pi*x/d))+12*rng.standard_normal(len(x)).cumsum()/60;y=np.sign(np.sin(2*np.pi*np.cumsum(fr/9)/sr))*.5+np.sin(2*np.pi*np.cumsum(fr)/sr);add(FX,f(y,300,2600)*np.sin(np.pi*x/d)**.7,at,g,pan)
def clunk(at,g=.8): boom(at,g,.5,70);x=X(.5);add(FX,(np.sin(2*np.pi*310*x)+.7*np.sin(2*np.pi*735*x)+.4*np.sin(2*np.pi*1290*x))*np.exp(-x*11),at,.22*g)
def fire_(a,b,g):
    y=f(rng.standard_normal(n),180,1100);y=y/np.sqrt((y**2).mean())*G(a,b,.08)*g;FX[:,0]+=y;FX[:,1]+=y
    for q in np.arange(a,b,.055): x=X(.02);add(FX,f(W(x),1200,7000,1)*np.exp(-x*260),q+rng.uniform(0,.05),rng.uniform(.05,.35)*g*6,rng.uniform(-.6,.6))
def motor(a,b,g0,g1,f0=62):
    y=sum(np.sin(2*np.pi*f0*h*t+1.5*np.sin(2*np.pi*7*t))/h for h in range(1,9))+.5*f(rng.standard_normal(n),80,500);y=f(y,50,900);y=y/np.sqrt((y**2).mean())*G(a,b,.06)*(g0+(g1-g0)*np.clip((t-a)/(b-a),0,1));FX[:,0]+=y;FX[:,1]+=y
def chat(a,b,g=.05):
    for q in np.arange(a,b,.085): x=X(.03);add(FX,f(W(x),1500,5000)*np.exp(-x*110)+.5*np.sin(2*np.pi*1700*x)*np.exp(-x*160),q,g*rng.uniform(.6,1),.2*np.sin(q*9))
def zap(at,d,g): x=X(d);add(FX,np.sin(2*np.pi*np.cumsum(np.linspace(1300,180,len(x)))/sr)*np.minimum(1,(d-x)/.05),at,g)
wind(0,5.85,.035);wind(5.85,8.5,.028);wind(9.0,33.2,.034,300);wind(9.0,10.4,.03,480)
clunk(.03,1.0);screech(.05,.45,.16);scream(.30,.7,.05,610,.2,3);munch(.75,.22)
for q in range(5): click(.10+.14*q,.28)
creak(.75,.5,.07);whoosh(1.12,.3,.18);creak(1.35,.6,.08,380,-.3);scream(1.4,.7,.022,640,.3,4);creak(2.0,.4,.05,460,.3)
whoosh(2.25,.3,.2);creak(2.6,.5,.05);creak(3.2,.3,.05,500)
whoosh(3.30,.3,.15);x=X(.62);add(FX,np.sin(2*np.pi*np.cumsum(np.linspace(1500,420,len(x)))/sr)*np.minimum(1,x/.05),3.45,.07)
boom(4.07,1.0,.5,85);x=X(.35);add(FX,f(W(x),300,2500)*np.exp(-x*13),4.07,.35);x=X(.6);add(FX,np.sin(2*np.pi*95*x+6*np.sin(2*np.pi*23*x))*np.exp(-x*7),4.09,.20)
whoosh(4.60,.2,.10);click(5.28,.12);click(5.42,.12)
for a in(5.9,6.45,7.0): beep(a,980,.09,.05);beep(a+.12,740,.12,.05)
whoosh(7.42,.3,.2);laugh(7.55,4,.05,300);click(8.24,.9);whoosh(8.25,.22,.25,2000,9000);zap(8.47,.28,.09)
boom(9.0,.35,1.2,45);creak(9.5,.7,.05,350,.2)
for a in(9.9,): x=X(1.0);add(FX,np.sin(2*np.pi*np.cumsum(np.concatenate([np.linspace(330,520,len(x)//3),np.linspace(520,400,len(x)-len(x)//3)]))/sr)*np.sin(np.pi*x/1.0)**.8,a,.035,-.5)
chat(10.4,12.0,.09)
x=X(.16);add(FX,f(W(x),500,2600)*np.exp(-x*22)+np.sin(2*np.pi*np.cumsum(np.linspace(300,900,len(x)))/sr)*.5,12.58,.30);click(12.62,.4)
for a in(13.02,13.55,14.1): x=X(.34);add(FX,np.sin(2*np.pi*np.cumsum(np.linspace(240,560,len(x))*(1+.05*np.sin(2*np.pi*19*x)))/sr)*np.sin(np.pi*x/.34),a,.10,-.2)
scream(13.05,.7,.028,420,-.3,8);scream(13.9,.5,.028,450,-.3,9)
motor(14.5,15.8,.03,.07);motor(15.8,17.6,.04,.04);motor(17.6,18.7,.075,.03);motor(22.9,23.15,.04,.04)
for a in(14.55,15.1,15.65,17.9,18.4): beep(a,1050,.10,.022)
whoosh(15.72,.2,.12);whoosh(17.52,.2,.12);scream(17.65,.95,.055,600,.1,10)
whoosh(18.65,.2,.1);click(19.05,.35);click(19.25,.6);x=X(.45);add(FX,f(W(x),200,2400)*np.sin(np.pi*x/.45)**.6,19.28,.25);scream(19.8,.45,.03,500,.4,11)
fire_(19.3,22.9,.030);fire_(24.4,27.95,.026)
for a in(20.75,21.65,22.55): munch(a,.28)
for a in np.arange(20.6,22.8,.19): x=X(.09);add(FX,np.sin(2*np.pi*np.cumsum(np.linspace(180,420,len(x)))/sr)*np.sin(np.pi*x/.09),a,.05,.3)
screech(23.08,.45,.18);boom(23.12,.5,.5,70);x=X(.5);add(FX,np.sin(2*np.pi*np.cumsum(np.linspace(500,1100,len(x)))/sr)*np.sin(np.pi*x/.5),23.15,.05)
whoosh(24.32,.3,.12);chat(24.5,27,.03);creak(25.6,.6,.04,360,.3);x=X(.3);add(FX,f(W(x),1500,6000)*np.exp(-x*9),28.0,.10)
for a in(28.45,28.7,28.95,29.2): x=X(.06);add(FX,f(W(x),700,3000)*np.exp(-x*50),a,.15,.3)
clunk(29.72,.9);motor(29.8,33.0,.035,.045,88);creak(29.9,.4,.05);happyc=0
for q in range(3): scream(29.95+.12*q,.8,.03,480+90*q,(-.4,.4,0)[q],30+q)
creak(31.2,.4,.04);munch(31.9,.2);munch(32.5,.2);clunk(33.0,1.0)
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
sneak(0,8.4,.20,1.0,1);pad(9.0,1.5,(45,52,57),.012);sneak(10.4,14.4,.25,.8,.5);sneak(14.5,18.7,.20,.95,1,2)
sneak(18.7,20.4,.25,.6);happy(20.4,22.85,.21,.8);pad(24.4,5.2,(57,60,64),.010);pad(27.0,2.5,(53,57,60),.010);pia(76,24.6,.10);pia(72,25.6,.10);pia(69,26.6,.10);pia(65,27.4,.10);pia(64,28.4,.10)
happy(29.8,31.0,.18,1.0);sneak(31.35,33.0,.24,.7);
M=FX+MU;ir=rng.standard_normal(int(2*sr))*np.exp(-np.arange(int(2*sr))/sr/.4);ir=f(ir,200,5000);ir/=np.sqrt((ir**2).sum())
for c in(0,1): M[:,c]+=.18*fftconvolve(M[:,c],ir if c else np.roll(ir,400))[:n]
ev=np.sqrt(np.convolve(v*v,np.ones(4800)/4800,'same'));dk=1-.5*np.clip(ev/.06,0,1);dk=np.convolve(dk,np.ones(2400)/2400,'same');M*=dk[:,None]
rv=np.sqrt((v[np.abs(v)>.02]**2).mean());seg=M[int(1*sr):int(31*sr)];M*=(rv/10**(9.5/20))/np.sqrt((seg**2).mean())
e=np.sqrt(np.convolve((M**2).mean(1),np.ones(int(.4*sr))/int(.4*sr),'same'))+1e-5;ref=rv*10**(-10/20);quiet=(G(8.55,9.0,.04)+G(19.0,19.2,.04))
M*=(np.clip((ref/e)**.45,.75,1.9)*(1-.45*quiet))[:,None]
m=M+v[:,None];m=np.tanh(m*1.05/max(.6,np.percentile(np.abs(m),99.95)));k=int(.03*sr);m[-k:]*=np.linspace(1,0,k)[:,None];sf.write(sys.argv[2],m*.95,sr)
db=lambda q:round(20*np.log10(np.sqrt((q**2).mean())+1e-9),1)
for a,b in zip([0]+B+[RW],B+[RW,D]): i,j=int(a*sr),int(b*sr);print(a,b,'mix',db(m[i:j]),'bed',db(M[i:j]),'voice',db(v[i:j]))
