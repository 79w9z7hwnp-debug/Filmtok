# sound of 013: python3 snd.py voice.wav mix.wav
import sys,re,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
B=[3.65,5.9,8.3,11.15,12.65,16.6,18.15,20.2,24.95,27.75]
sr=48000;D=32.4;RW=32.4;n=int(D*sr);t=np.arange(n)/sr;rng=np.random.default_rng(7)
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
def boing(at,g,f0=210,d=.9): x=X(d);fr=f0*(1+.35*np.sin(2*np.pi*11*x)*np.exp(-x*3))*(1+.5*x);add(FX,(np.sin(2*np.pi*np.cumsum(fr)/sr)+.4*np.sin(4*np.pi*np.cumsum(fr)/sr))*np.exp(-x*4)*np.minimum(1,x/.005),at,g)
def bones(at,g,n=6,pan=0):
    for i in range(n): x=X(.09);f0=rng.uniform(700,1500);add(FX,(np.sin(2*np.pi*f0*x)+.5*np.sin(2*np.pi*f0*2.7*x))*np.exp(-x*70),at+.055*i+rng.uniform(0,.02),g*rng.uniform(.5,1),pan)
def clack(a,b,step_,g):
    for q in np.arange(a,b,step_): 
        for k in(0,.07): clunk_(q+k,g)
def clunk_(at,g): x=X(.12);add(FX,(np.sin(2*np.pi*180*x)+.5*np.sin(2*np.pi*430*x))*np.exp(-x*38)+.4*f(W(x),900,5000)*np.exp(-x*70),at,g,rng.uniform(-.3,.3))
def zapoff(at,g): x=X(.5);add(FX,np.sin(2*np.pi*np.cumsum(np.linspace(420,45,len(x)))/sr)*np.exp(-x*5),at,g);click(at,g*1.2)
def yawn(at,d,g): x=X(d);u=x/d;fr=170*(1+.5*np.sin(np.pi*u))*(1-.25*u);p=2*np.pi*np.cumsum(fr)/sr;y=sum(np.sin(k*p)/k for k in range(1,9));y=f(y,300,1100)+.12*f(W(x),600,2500);add(FX,y*np.sin(np.pi*u)**.8,at,g,-.1)
hum(0,2.2,.012);wind(2.2,3.65,.014);hum(3.65,8.3,.010);wind(8.3,12.6,.018,280);wind(16.6,20.1,.010,240)
screech(.0,.32,.16);clunk(.16,.8);boom(.16,.9,1.0,48);whoosh(.18,.2,.16);bones(.34,.30,9);scream(.36,.75,.05,620,.35,3);scream(.40,.7,.04,430,-.35,4);bones(.75,.14,5)
whoosh(1.15,.18,.2);boom(1.2,.6,.7,55);bones(1.25,.30,10);bones(1.75,.14,6)
clunk(2.42,.5)
for k in range(5): zapoff(2.63+.13*k,.20)
yawn(2.95,.65,.06);cricket(2.7,3.6,.02)
creak(3.7,.4,.05,360);laugh(4.0,4,.035,330,-.4);step(4.35,.3,-.4)
for a in np.arange(4.78,5.85,.285): bones(a,.13,4,.3);step(a,.22,-.3)
laugh(5.1,5,.035,330,-.3)
for a in np.arange(6.0,6.9,.13): x=X(.05);add(FX,f(W(x),900,3000)*np.exp(-x*60),a,.06,.2)
boing(6.95,.30);boom(6.95,.5,.6,60);scream(7.02,.42,.05,560,.2,5);boing(7.25,.10,260,.6);laugh(7.62,5,.05,330,.2)
for a in(8.3,9.25,10.2): click(a,.5);boom(a,.55,.7,50)
bones(8.45,.14,7);chirp(9.4,300,190,.4,.05,0,20);bubbles(10.2,11.1,.05);laugh(10.75,4,.04,520,.1)
click(11.15,.4);whoosh(11.3,.35,.08,200,1400);boom(11.72,.7,1.6,38);creak(11.9,.6,.03,300)
for a in np.arange(12.7,16.55,.066): x=X(.02);add(FX,f(W(x),1800,6000)*np.exp(-x*220),a,.05)
for a in np.arange(12.8,14.8,.39): step(a,.14,.3)
laugh(15.0,5,.03,330,.2)
boom(16.62,.5,.9,44);scream(17.72,.4,.05,640,-.3,8);scream(17.74,.38,.05,450,.3,9)
for a in(18.70,18.72): click(a,.16)
chirp(18.70,700,1100,.08,.05);click(19.07,.14);click(19.30,.14)
boom(20.2,.9,1.0,45);scream(20.22,.9,.05,620,.3,11);scream(20.25,.85,.045,430,-.3,12)
for a in np.arange(20.25,21.5,.13): step(a,.26,.4*np.sin(a*24))
growl(20.5,.9,.05,70)
clunk(21.5,.6);clack(21.55,24.95,.40,.16);rush(21.5,24.95,.012,.030,250,1800);laugh(22.4,5,.03,330,-.3);laugh(22.6,4,.025,400,.3);creak(23.9,.3,.04,420)
rush(24.95,26.5,.030,.050,250,2200);clack(24.95,26.45,.26,.22);boom(24.97,.6,.8,55)
for a in np.arange(25.0,26.4,.12): step(a,.22)
chirp(25.2,420,640,.3,.05);chirp(25.7,460,700,.3,.05);scream(25.35,.9,.04,600,.3,13)
boom(26.55,1.2,1.4,40);x_=X(.6);add(FX,f(W(x_),400,6000)*np.exp(-x_*7),26.55,.7);creak(26.6,.3,.08,500);scream(26.7,.8,.05,640,0,14);whoosh(26.75,.7,.16);clunk(27.45,.9);screech(27.45,.35,.10)
for k in range(6): clunk_(27.0+.11*k,.13)
x_=X(.35);add(FX,f(W(x_),2500,11000)*np.exp(-x_*16),27.75,.35);click(27.76,.7);chirp(27.8,2400,3600,.18,.05)
laugh(28.7,4,.03,330,-.3);click(29.5,.35);whoosh(29.9,.8,.05,200,1200)
boom(31.0,.5,1.0,40);creak(31.25,.45,.03,330);boom(31.88,1.0,.6,46);scream(31.86,.52,.055,640,.35,15);scream(31.88,.5,.05,440,-.35,16)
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
prog=[(45,(57,60,64)),(41,(57,60,65)),(50,(57,62,65)),(40,(56,59,64))]
def spook(a,b,beat,g,dr=.5,o=0):
    q=a;i=0
    while q<b-.04:
        r,ch=prog[(i//6)%4]
        if i%3==0: org(r+o,q,beat*1.1,.20*g,-.1);drum(q,.5*g*dr) if dr else None
        else: [org(m+o,q,beat*.45,.05*g,.25) for m in ch]
        if i%3!=0: hat(q,.06*g*dr)
        T=(ch[0]+12,ch[1]+12,ch[2]+12,ch[1]+13,ch[2]+12,ch[0]+11)
        pia(T[i%6]+12+o,q,.10*g,.3,.5);q+=beat;i+=1
spook(0,1.1,.17,.9,1);spook(1.2,2.55,.17,.9,.8);pad(2.7,.95,(45,52),.02);spook(3.65,5.85,.19,.9,.8);spook(5.9,6.85,.22,.8,.4);spook(7.6,8.25,.17,.9,.8)
for a,m in((8.3,45),(9.25,46),(10.2,47)): [org(m+k,a,.75,.07) for k in(0,12,15,18)]
pad(11.15,1.5,(44,45,56),.018)
sneak(12.7,16.5,.24,.6,.5);[org(m,16.62,1.0,.06) for m in(40,52,55,58)]
pad(18.3,.35,(45,),.004)
spook(20.25,21.45,.15,1.0,1.2);happy(21.55,23.15,.16,1.0);pad(23.2,1.6,(45,51,57),.016);pia(69,23.9,.10);pia(70,24.3,.10)
spook(24.95,26.45,.14,1.1,1.3);happy(27.85,29.4,.19,.7);[org(m,29.5,1.3,.055) for m in(45,57,60,63)];pad(31.0,.8,(45,46,57),.018);spook(31.86,32.38,.13,1.1,1.2)
M=FX+MU;ir=rng.standard_normal(int(2*sr))*np.exp(-np.arange(int(2*sr))/sr/.4);ir=f(ir,200,5000);ir/=np.sqrt((ir**2).sum())
for c in(0,1): M[:,c]+=.18*fftconvolve(M[:,c],ir if c else np.roll(ir,400))[:n]
ev=np.sqrt(np.convolve(v*v,np.ones(4800)/4800,'same'));dk=1-.5*np.clip(ev/.06,0,1);dk=np.convolve(dk,np.ones(2400)/2400,'same');M*=dk[:,None]
rv=np.sqrt((v[np.abs(v)>.02]**2).mean());seg=M[int(1*sr):int(31.5*sr)];M*=(rv/10**(9.5/20))/np.sqrt((seg**2).mean())
e=np.sqrt(np.convolve((M**2).mean(1),np.ones(int(.4*sr))/int(.4*sr),'same'))+1e-5;ref=rv*10**(-10/20);quiet=(G(18.18,18.66,.03)*1.9+G(26.46,26.54,.01)*1.5)
M*=(np.clip((ref/e)**.45,.75,1.9)*(1-.45*quiet))[:,None]
m=M+v[:,None];m=np.tanh(m*1.05/max(.6,np.percentile(np.abs(m),99.95)));k=int(.03*sr);m[-k:]*=np.linspace(1,0,k)[:,None];sf.write(sys.argv[2],m*.95,sr)
db=lambda q:round(20*np.log10(np.sqrt((q**2).mean())+1e-9),1)
for a,b in zip([0]+B+[RW],B+[RW,D]): i,j=int(a*sr),int(b*sr);print(a,b,'mix',db(m[i:j]),'bed',db(M[i:j]),'voice',db(v[i:j]))
