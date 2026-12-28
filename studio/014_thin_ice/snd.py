# sound of 014: python3 snd.py voice.wav mix.wav
import sys,re,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
B=[4,7.75,10.35,13.25,17.3,20.3,23.2,26.1]
sr=48000;D=30.4;RW=30.4;n=int(D*sr);t=np.arange(n)/sr;rng=np.random.default_rng(7)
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

def growl(a,d,g,f0=52,pan=0):
    x=X(d);fr=f0*(1+.10*np.sin(2*np.pi*3.1*x)+.05*np.sin(2*np.pi*7*x));p=2*np.pi*np.cumsum(fr)/sr;y=sum(np.sin(k*p+k)/k**.6 for k in range(1,16));y=f(y,80,900)+.5*f(W(x),120,900);y*=.6+.4*np.sin(2*np.pi*23*x);add(FX,np.tanh(1.3*y)*np.minimum(1,x/.12)*np.minimum(1,(d-x)/.2),a,g,pan)
def roar(a,d,g):
    x=X(d);u=x/d;fr=95*(.75+.75*np.sin(np.pi*np.minimum(1,u*1.25))**.8)*(1+.03*rng.standard_normal(len(x)).cumsum()/80);p=2*np.pi*np.cumsum(fr)/sr;y=sum(np.sin(k*p+k*k)/k**.45 for k in range(1,22));y=f(y,150,1100)+.7*f(y,1100,2600)+1.6*f(W(x),180,2200);y*=.7+.3*np.sin(2*np.pi*31*x);add(FX,np.tanh(1.5*y)*np.minimum(1,x/.07)*np.minimum(1,(d-x)/.22),a,g);boom(a,.9,1.2,48)
def step(at,g=.2,pan=0): x=X(.07);add(FX,f(W(x),250,2600)*np.exp(-x*55)+.6*np.sin(2*np.pi*120*x)*np.exp(-x*40),at,g,pan)
def quack(at,g,f0=520,pan=0): x=X(.12);p=2*np.pi*np.cumsum(np.linspace(f0*1.15,f0*.8,len(x)))/sr;y=sum(np.sin(k*p)/k**.5 for k in range(1,9));add(FX,f(y,700,2600)*np.sin(np.pi*x/.12)**.6,at,g,pan)
def cricket(a,b,g):
    for q in np.arange(a,b,.52):
        for k in range(3): x=X(.035);add(FX,np.sin(2*np.pi*4300*x)*np.sin(np.pi*x/.035),q+.05*k,g,.6*np.sin(q*3))
def bird(at,g,pan=0):
    for k in range(3): chirp(at+.12*k,2600+300*k,3500,.10,g,pan)
def slurp(at,g): x=X(.24);fr=np.linspace(240,760,len(x));add(FX,f(W(x),600,3400)*np.sin(np.pi*x/.24)**.7*.8+np.sin(2*np.pi*np.cumsum(fr)/sr)*np.sin(np.pi*x/.24)*.4,at,g,.2)
def snore(at,g):
    x=X(.75);y=f(W(x),90,520)*(.5+.5*np.sign(np.sin(2*np.pi*24*x)));add(FX,y*np.sin(np.pi*x/.75),at,g*2.2);chirp(at+.85,700,380,.55,g*.25)
def crack(at,g=.8,n=14,d=.7):
    # sharp snap, then a run of small ticks and the low singing tone lake ice makes
    x=X(.12);add(FX,f(W(x),1200,9000)*np.exp(-x*70)+np.sin(2*np.pi*190*x)*np.exp(-x*30),at,g)
    for q in range(n):
        a=at+d*(q/n)**1.4+rng.uniform(0,.02);x=X(.04);add(FX,f(W(x),1800,9500)*np.exp(-x*150),a,g*rng.uniform(.25,.7),rng.uniform(-.8,.8))
    x=X(.7);fr=1500*np.exp(-x*5)+170;add(FX,np.sin(2*np.pi*np.cumsum(fr)/sr)*np.exp(-x*5),at+.02,g*.16,.3)
def splash(at,g=.6,d=1.3):
    x=X(d);add(FX,f(W(x),300,5200)*np.minimum(1,x/.03)*np.exp(-x*4.2),at,g);boom(at,g*.9,.7,58)
    for q in range(10): a=at+.35+.09*q+rng.uniform(0,.05);chirp(a,rng.uniform(600,1000),rng.uniform(1100,1700),.05,g*.10,rng.uniform(-.6,.6))
def bubbles(a,b,g):
    for q in np.arange(a,b,.07): f0=rng.uniform(280,700);chirp(q+rng.uniform(0,.04),f0,f0*1.9,rng.uniform(.05,.11),g*rng.uniform(.5,1),rng.uniform(-.7,.7))
def hiss(at,d,g): x=X(d);add(FX,f(W(x),2500,11000)*np.minimum(1,x/.03)*np.exp(-x*2.4),at,g)
def bark(at,g,pan=.4):
    x=X(.20);u=x/.2;p=2*np.pi*np.cumsum(330*(.8+.5*np.sin(np.pi*u)))/sr;y=sum(np.sin(k*p)/k**.6 for k in range(1,12));add(FX,np.tanh(1.4*(f(y,350,1500)+.6*f(W(x),500,2500)))*np.sin(np.pi*u)**.5,at,g,pan)
def slide(a,d,g): x=X(d);add(FX,f(W(x),700,4500)*np.sin(np.pi*x/d)**.7*(1+.4*np.sin(2*np.pi*17*x)),a,g)
def thud(at,g=.6): boom(at,g,.4,64);step(at,g*.5)
wind(0,17.3,.016);wind(18.8,30.4,.016)
crack(.12,1.1,22,.9);boom(.13,.8,.8,50);scream(.35,.6,.035,620,.3,3);laugh(.55,4,.05,330,-.3)
for a in(.78,1.2,1.65,2.17,2.67): thud(a,.6);crack(a,.55,10,.35)
laugh(1.7,5,.03,340,-.4);scream(2.2,.6,.03,640,.4,5)
whoosh(3.05,.2,.14)
for a in np.arange(3.2,4.0,.085): step(a,.13,-.4)
whoosh(4.0,.45,.22);thud(4.42,.9);slide(4.45,.9,.10);crack(4.5,.35,8,.4)
whoosh(5.72,.25,.2);thud(5.97,1.0);crack(6.0,.8,16,.7);scream(6.0,.35,.03,560,0,7);laugh(6.9,4,.035,330,-.2);crack(7.3,.4,8,.4)
fire_(7.75,9.6,.035);crack(8.5,.35,7,.4);crack(9.15,.5,9,.4)
crack(9.55,.9,12,.4);splash(9.65,.55);hiss(9.62,1.0,.28)
bubbles(10.35,12.1,.035);slide(10.4,1.5,.03);chirp(11.95,900,1700,.09,.06)
creak(12.6,.4,.05,380);crack(12.17,.45,8,.4)
crack(13.27,1.2,10,.18);whoosh(13.38,.22,.2);splash(13.61,1.0,1.4)
splash(14.52,.4,.8)
for a in np.arange(14.65,16.9,.42): x=X(.22);add(FX,f(W(x),900,4200)*np.sin(np.pi*x/.22)**2,a,.09*(1-.25*(a-14.6)),-.1)
rumble(17.3,18.78,.010);bubbles(17.3,18.78,.06)
for a in np.arange(17.35,18.7,.35): whoosh(a,.33,.10,90,600)
for a in np.arange(18.85,20.25,.088): click(a,.20)
splash(20.40,.4,.8);bark(21.0,.16);bark(21.24,.13);chirp(20.92,500,900,.12,.03,-.3)
splash(21.62,.5,.9);slide(21.8,1.2,.10);bark(22.45,.18);bark(22.7,.16);bark(22.95,.14)
for a in np.arange(23.2,26.05,.235): thud(a,.20);slide(a,.2,.045)
bark(24.75,.10,-.5);bark(25.5,.10,-.5)
for a in(26.35,26.75,27.1): x=X(.07);add(FX,f(W(x),1500,6000)*np.exp(-x*60),a,.3)
for a in np.arange(27.35,28.2,.23): thud(a,.4)
laugh(27.3,4,.035,330,-.3);laugh(27.5,4,.03,400,.3)
for a in(27.4,27.62,27.84,28.02): bark(a,.09,.6)
crack(28.37,1.2,18,.75);crack(28.95,.6,10,.4)
crack(29.17,.9,22,1.0);boom(29.17,.8,1.2,44);whoosh(29.15,.7,.14);laugh(29.85,3,.03,330,-.3);thud(29.97,.4)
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
happy(0,1.12,.16,.8);sneak(1.15,3.05,.16,1.0,1.2);sneak(3.15,4.0,.21,.7,.4);sneak(4.45,5.75,.21,.8,.8);happy(6.05,7.7,.19,.75)
sneak(7.8,9.5,.24,.8,.4);pad(10.3,2.0,(57,60,64),.014);pia(76,10.4,.10);pia(72,10.85,.10);pia(69,11.3,.10);pia(64,11.75,.11)
sneak(12.2,13.2,.25,.55);pad(14.5,3.0,(45,52,57),.016);sneak(14.6,17.2,.30,.5,.3);pad(17.3,1.6,(40,47,52),.03);sneak(18.85,20.25,.25,.6,.4)
happy(20.9,23.15,.19,.95);happy(23.2,26.05,.165,1.0);happy(26.15,28.2,.17,1.05);pad(28.4,1.9,(45,46,51),.014);sneak(29.2,30.35,.16,.95,1.2)
M=FX+MU;ir=rng.standard_normal(int(2*sr))*np.exp(-np.arange(int(2*sr))/sr/.4);ir=f(ir,200,5000);ir/=np.sqrt((ir**2).sum())
for c in(0,1): M[:,c]+=.18*fftconvolve(M[:,c],ir if c else np.roll(ir,400))[:n]
ev=np.sqrt(np.convolve(v*v,np.ones(4800)/4800,'same'));dk=1-.5*np.clip(ev/.06,0,1);dk=np.convolve(dk,np.ones(2400)/2400,'same');M*=dk[:,None]
rv=np.sqrt((v[np.abs(v)>.02]**2).mean());seg=M[int(1*sr):int(29.5*sr)];M*=(rv/10**(9.5/20))/np.sqrt((seg**2).mean())
e=np.sqrt(np.convolve((M**2).mean(1),np.ones(int(.4*sr))/int(.4*sr),'same'))+1e-5;ref=rv*10**(-10/20);quiet=(G(13.05,13.25,.02)*1.9+G(28.22,28.35,.02)*1.9)
M*=(np.clip((ref/e)**.45,.75,1.9)*(1-.45*quiet))[:,None]
m=M+v[:,None];m=np.tanh(m*1.05/max(.6,np.percentile(np.abs(m),99.95)));k=int(.03*sr);m[-k:]*=np.linspace(1,0,k)[:,None];sf.write(sys.argv[2],m*.95,sr)
db=lambda q:round(20*np.log10(np.sqrt((q**2).mean())+1e-9),1)
for a,b in zip([0]+B+[RW],B+[RW,D]): i,j=int(a*sr),int(b*sr);print(a,b,'mix',db(m[i:j]),'bed',db(M[i:j]),'voice',db(v[i:j]))
