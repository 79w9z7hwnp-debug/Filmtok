# sound of 012: python3 snd.py voice.wav mix.wav
import sys,re,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
B=[2.5,5.7,9.7,11.6,14.1,17.05,21.65,24.2,28.4,31.75]
sr=48000;D=34.9;RW=34.9;n=int(D*sr);t=np.arange(n)/sr;rng=np.random.default_rng(7)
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

def horn(at,d,g,f0=98,pan=0):
    x=X(d);y=sum(np.sin(2*np.pi*f0*r*k*x+.1*np.sin(2*np.pi*4*x))/k**.7 for r in(1,1.26,1.5) for k in range(1,9));y=f(y,80,1800);add(FX,np.tanh(.5*y)*np.minimum(1,x/.09)*np.minimum(1,(d-x)/.25),at,g,pan)
def water(a,b,g,r=.35):
    for c in(0,1):
        y=f(rng.standard_normal(n),260,1700);FX[:,c]+=y/np.sqrt((y**2).mean())*G(a,b,.08)*g*(1+.6*np.sin(2*np.pi*r*t+c*1.4)+.3*np.sin(2*np.pi*r*2.3*t+c))
def gull(at,g,pan=0):
    for k in range(3):
        x=X(.24);fr=1500*(1.15-.35*x/.24)*(1+.02*np.sin(2*np.pi*30*x));p=2*np.pi*np.cumsum(fr)/sr;y=sum(np.sin(q*p)/q for q in(1,2,3));add(FX,y*np.sin(np.pi*x/.24)**.7,at+.27*k,g*(1-.2*k),pan)
def splash(at,g):
    x=X(1.3);add(FX,f(W(x),300,5500)*np.minimum(1,x/.01)*np.exp(-x*4.2),at,g);boom(at,g*1.3,.8,60)
    for k in range(12): plop(at+.25+.08*k+rng.uniform(0,.05),.05*g,rng.uniform(-.6,.6))
def plop(at,g,pan=0): x=X(.09);add(FX,np.sin(2*np.pi*np.cumsum(np.linspace(380,1100,len(x)))/sr)*np.sin(np.pi*x/.09),at,g,pan)
def squeak(at,g,pan=0): x=X(.16);p=2*np.pi*np.cumsum(620+380*np.sin(np.pi*x/.16)+30*np.sin(2*np.pi*45*x))/sr;add(FX,(np.sin(p)+.5*np.sin(2*p))*np.sin(np.pi*x/.16)**.6,at,g,pan)
def dolphin(at,g,pan=0):
    for k in range(9): x=X(.02);add(FX,f(W(x),3000,9000)*np.exp(-x*220),at+.028*k,g*1.6,pan)
    chirp(at+.27,1900,4200,.18,g,pan,60);chirp(at+.47,4000,2300,.20,g*.8,pan,60)
water(0,9.6,.016);water(9.7,21.6,.03);water(21.65,24.2,.022,.5);water(24.2,26.1,.03);water(26.1,28.4,.07,1.3);water(28.4,34.9,.010)
horn(0,1.25,.20);click(.02,.5);gull(.75,.03,.5);scream(.98,.42,.035,610,-.3,3);whoosh(1.36,.3,.14);horn(1.5,.9,.10,82);scream(1.55,.7,.02,650,.1,4)
motor(0,2.5,.014,.03,48);motor(2.5,8.1,.03,.02,48)
creak(2.55,.6,.12,300,.3);
for a in np.arange(2.55,3.75,.11): click(a,.26)
clunk(3.62,.7);gull(3.0,.02,-.5)
whoosh(3.86,.25,.2)
for a in np.arange(3.9,6.9,.0827): step(a,.24,.3*np.sin(a*38))
for a in(4.35,4.8,5.0,5.17,5.34,5.5,6.3,6.7): squeak(a,.05,.3)
scream(3.95,.7,.03,610,-.3,6);whoosh(4.72,.2,.12);whoosh(5.66,.25,.14)
chat(6.9,7.0,.02);bed(6.85,8.2,500,2400,.03,3.1)
for k,a in enumerate(np.arange(6.95,8.1,.21)): laugh(a,2,.022,300+40*(k%4),.6*np.sin(k*2))
for a in(7.0,7.3,7.62,7.95): click(a,.4);beep(a,2400,.05,.03)
screech(8.17,.55,.10);scream(8.25,.6,.03,640,.2,8);whoosh(8.92,.3,.14);boom(9.05,.4,.6,52);gull(9.2,.02,.4)
whoosh(9.68,.9,.16,200,2200);x=X(.55);add(FX,f(W(x),900,6500)*np.sin(np.pi*x/.55)**.5,10.42,.16);chirp(10.42,220,900,.5,.05)
splash(11.33,.60)
for a in(11.95,12.35,12.8,13.4,13.8): plop(a,.05,.5*np.sin(a*7))
squeak(12.5,.05);squeak(13.5,.05);horn(14.3,1.0,.035,82)
for a in np.arange(14.2,17.0,.24): x=X(.16);add(FX,f(W(x),400,3000)*np.sin(np.pi*x/.16),a,.13,.5*np.sin(a*13));plop(a+.08,.03)
squeak(16.0,.04);squeak(16.6,.04);gull(15.0,.02,.5);whoosh(17.0,.25,.16)
for a in np.arange(17.1,21.5,.075): step(a,.10,.6*np.sin(a*29))
for k,a in enumerate((17.6,19.05,19.8,20.15,20.5,20.85,21.2)): beep(a,[523,587,659,698,784,880,1047][k],.16,.07);plop(a,.07)
horn(21.0,.5,.03,130,-.4)
whoosh(21.6,.3,.10,120,900);whoosh(22.3,.9,.07,200,1200,.5)
for k,a in enumerate((23.32,23.62,23.86,24.04)): boom(a,.35+.08*k,.35,55)
splash(24.22,.38);dolphin(24.5,.05,.4);scream(24.25,.4,.03,640,-.3,9);squeak(25.0,.05);dolphin(25.75,.035,.4)
whoosh(26.02,.35,.25);motor(26.1,27.9,.02,.035,95)
for a in np.arange(26.15,27.8,.32): x=X(.22);add(FX,f(W(x),350,4200)*np.exp(-x*12),a,.20);boom(a,.25,.25,70)
scream(26.2,.7,.025,560,-.3,30);scream(27.1,.6,.025,660,.3,31);dolphin(26.75,.03,.6)
whoosh(27.78,.7,.30,300,4000);splash(27.86,.22);chirp(27.85,300,1300,.5,.05)
for k,a in enumerate((28.42,28.47,28.53)): x=X(.05);add(FX,f(W(x),900,8000)*np.exp(-x*70),a,.5,(k-1)*.5)
bed(28.4,29.9,500,2600,.035,2.7);scream(28.45,.9,.022,560,-.3,30);scream(28.55,.8,.022,680,.3,31)
x=X(.5);add(FX,np.sin(2*np.pi*np.cumsum(np.linspace(520,130,len(x)))/sr)*np.exp(-x*3),29.92,.10)
click(30.0,.4);whoosh(30.75,.35,.14);boom(30.98,.7,.8,50)
whoosh(31.7,.5,.12);horn(32.35,.7,.04,123,.2)
horn(33.18,1.6,.20,123,.0);x=X(1.2);add(FX,f(W(x),1200,7000)*np.exp(-x*1.4)*np.minimum(1,x/.05),33.5,.05,-.3);chirp(33.6,700,260,1.0,.03,-.3,20);scream(33.25,.6,.03,610,.3,3)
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

happy(0,.95,.158,.8);sneak(1.0,2.45,.158,.8,1);sneak(2.5,3.85,.158,.9,1);sneak(3.9,8.9,.1267,1.0,1.3,3)
pad(9.7,1.5,(57,64,69),.012)
happy(11.75,14.05,.20,.7);sneak(14.1,17.0,.19,.7,.6);happy(17.05,21.6,.152,1.0)
pad(21.7,2.4,(45,51,57),.016);sneak(21.7,23.2,.30,.6)
for k,a in enumerate((23.32,23.62,23.86,24.04)): org(33+(k%2),a,.2,.3)
happy(24.55,26.05,.17,.8);happy(26.1,28.35,.135,1.2);happy(28.4,29.85,.18,1.0)
sneak(30.35,31.7,.25,.6);pad(31.75,1.4,(48,55,64),.012);sneak(33.2,34.8,.158,1.0,1.2)
M=FX+MU;ir=rng.standard_normal(int(2*sr))*np.exp(-np.arange(int(2*sr))/sr/.4);ir=f(ir,200,5000);ir/=np.sqrt((ir**2).sum())
for c in(0,1): M[:,c]+=.18*fftconvolve(M[:,c],ir if c else np.roll(ir,400))[:n]
ev=np.sqrt(np.convolve(v*v,np.ones(4800)/4800,'same'));dk=1-.5*np.clip(ev/.06,0,1);dk=np.convolve(dk,np.ones(2400)/2400,'same');M*=dk[:,None]
rv=np.sqrt((v[np.abs(v)>.02]**2).mean());seg=M[int(1*sr):int(34*sr)];M*=(rv/10**(9.5/20))/np.sqrt((seg**2).mean())
e=np.sqrt(np.convolve((M**2).mean(1),np.ones(int(.4*sr))/int(.4*sr),'same'))+1e-5;ref=rv*10**(-10/20);quiet=(G(9.75,11.28,.03)*1.3+G(23.3,24.18,.03)*.8)
M*=(np.clip((ref/e)**.45,.75,1.9)*(1-.45*quiet))[:,None]
m=M+v[:,None];m=np.tanh(m*1.05/max(.6,np.percentile(np.abs(m),99.95)));k=int(.03*sr);m[-k:]*=np.linspace(1,0,k)[:,None];sf.write(sys.argv[2],m*.95,sr)
db=lambda q:round(20*np.log10(np.sqrt((q**2).mean())+1e-9),1)
for a,b in zip([0]+B+[RW],B+[RW,D]): i,j=int(a*sr),int(b*sr);print(a,b,'mix',db(m[i:j]),'bed',db(M[i:j]),'voice',db(v[i:j]))
