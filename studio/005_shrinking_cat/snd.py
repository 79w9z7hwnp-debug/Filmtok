import sys,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
sr=48000;D=34.;n=int(D*sr);t=np.arange(n)/sr;rng=np.random.default_rng(8)
v,vs=sf.read(sys.argv[1] if len(sys.argv)>1 else 'voice.wav');v=resample_poly(v,2,1)[:n];v=np.pad(v,(0,n-len(v)))
def f(x,lo=None,hi=None,o=2): return sosfilt(butter(o,[lo,hi],'band',fs=sr,output='sos') if lo and hi else butter(o,lo or hi,'high' if lo else 'low',fs=sr,output='sos'),x)
S=lambda a,b,x=t:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
FX=np.zeros((n,2));MU=np.zeros((n,2));X=lambda d:np.arange(int(d*sr))/sr;W=lambda x:rng.standard_normal(len(x))
def add(B,y,at,g=1,pan=0):
    i=int(at*sr);j=min(n,i+len(y))
    if i<0 or i>=n: return
    B[i:j,0]+=y[:j-i]*g*np.sqrt((1-pan)/2)*1.41;B[i:j,1]+=y[:j-i]*g*np.sqrt((1+pan)/2)*1.41
def env(d,a=.004,p=4): x=X(d);return x,np.minimum(1,x/a)*np.exp(-x/d*p)
def boom(at,g,d=1.8,f0=40):
    x=X(d);add(FX,np.tanh(2.2*np.sin(2*np.pi*(f0*x+9*(1-np.exp(-x*10)))))*np.exp(-x*2.6)+.5*f(W(x),None,1200)*np.exp(-x*9),at,g)
def whoosh(at,d,g,lo=250,hi=3000,pan=0): x=X(d);add(FX,f(W(x),lo,hi)*np.sin(np.pi*x/d)**2,at,g,pan)
def shrink(at,g): # falling glide on every halving
    x=X(.55);p=np.cumsum(900*2**(-x/.55))/sr;add(FX,(np.sin(2*np.pi*p)+.3*np.sin(4*np.pi*p))*np.sin(np.pi*x/.55)**1.5,at,g,.2*np.sin(at))
def meow(at,d,b,g,pan=0,down=.35):
    x=X(d);u=x/d;fr=b*(1+.45*np.sin(np.pi*u**.7)-down*u)*(1+.012*np.sin(2*np.pi*6*x));p=np.cumsum(fr)/sr;y=sum(np.sin(2*np.pi*p*h)/h**.7 for h in range(1,18));o=S(0,.35,u)*(1-S(.55,1,u));y=f(y,500,1000)*(1-.5*o)+f(y,1000,1900)*o*1.1+.4*f(y,2500,3800);add(FX,y*np.minimum(1,x/.05)*np.minimum(1,(d-x)/.12),at,g,pan)
def growl(at,d,g,b=62):
    x=X(d);am=.55+.45*np.sign(np.sin(2*np.pi*(24+3*np.sin(x*3))*x));am=f(am,None,120);y=f(W(x),90,700)*am+sum(np.sin(2*np.pi*b*h*x+2*np.sin(x*9))/h for h in range(1,9))*.35*am;add(FX,y*np.sin(np.pi*np.minimum(1,x/d))**.6,at,g)
# A: hit on frame one, room, cat
boom(0,.9);x=X(.7);add(FX,f(W(x),900,7000)*np.exp(-x*9),0,.35);meow(.15,.8,430,.10,.1);meow(3.75,.6,520,.07,-.2,.1)
growl(4.4,2.2,.42);growl(1.0,1.6,.18,75)
for i in range(26): x,e=env(.07,.001,5);add(FX,f(W(x),200,1600)*e,5.0+i*.055,.10+.05*(i%2),.4*(-1)**i)
whoosh(6.45,.55,.45,200,2200,.4);whoosh(6.98,.25,.9,300,5000,.2);boom(7.18,1.15,2.0,36);x=X(.5);add(FX,f(W(x),150,900)*np.exp(-x*9),7.18,.6)
hs=f(W(X(.8)),2500,9000)*np.sin(np.pi*X(.8)/.8)**.5;add(FX,hs,7.45,.22,.15)
def steps(a,b,r,g,lo=120,hi=900):
    q=a;k=0
    while q<b: x,e=env(.10,.002,5);add(FX,f(W(x),lo,hi)*e+.5*np.sin(2*np.pi*(120+60*np.exp(-x*50))*x)*e,q,g,.25*(-1)**k);q+=r;k+=1
steps(7.6,11.2,.24,.22);steps(15.6,19.3,.29,.15,90,600);whoosh(8.2,.5,.4)
for k in range(12): x,e=env(.7,.001,6);fr=rng.uniform(2200,5200);add(FX,np.sin(2*np.pi*fr*x)*e,rng.uniform(8.5,12),.018,rng.uniform(-.8,.8))
# B: train, small motor turns into a real one
ap=S(10.9,14.0)**2.2*(1-S(14.6,15.4));q=10.9;k=0
while q<15.35: # chuff
    a=float(np.interp(q,t[::480],ap[::480]));x=X(.17);add(FX,(f(W(x),150,1800)*np.exp(-x*16)+.7*np.sin(2*np.pi*55*x)*np.exp(-x*14)),q,.10+1.0*a*(1 if k%4==0 else .7),.35*S(13.6,14.4,np.array([q]))[0]*-1);q+=.105;k+=1
for c in(0,1): FX[:,c]+=(f(rng.standard_normal(n),40,200)*.75+f(rng.standard_normal(n),900,4500)*.10)*ap
for q in np.arange(13.9,15.4,.19):
    for o in(0,.055): x,e=env(.10,.001,6);add(FX,(np.sin(2*np.pi*2100*x)+np.sin(2*np.pi*3170*x)+f(W(x),1500,7000))*e,q+o,.12,-.3)
def horn(at,d,g,p=1.):
    x=X(d);y=sum(np.sin(2*np.pi*m*p*x*(1-.012*np.exp(-x*8))+.25*np.sin(2*np.pi*5.5*x))+.4*np.sin(4*np.pi*m*p*x) for m in(466,554,698));y+=.25*f(W(x),1500,6000);add(FX,y*np.minimum(1,x/.04)*np.minimum(1,(d-x)/.10),at,g)
horn(10.75,.35,.035);horn(12.7,.30,.085,1.02);horn(13.1,.75,.12,1.02);whoosh(13.15,.6,.45,200,2600,.4);boom(14.0,.7,1.4,44);whoosh(13.75,1.0,.5,150,2500,-.2)
# C: the rug swallows the sound
for c in(0,1): FX[:,c]+=f(rng.standard_normal(n),60,420)*.10*S(15.3,16.2)*(1-S(26.8,27.3))*(1+.4*np.sin(t*1.3+c))
for i in range(26): x,e=env(rng.uniform(.02,.06),.0008,5);add(FX,f(W(x),900,5000)*e,rng.uniform(15.6,19),.07,rng.uniform(-.8,.8))
for i in range(6): x=X(.5);y=np.sin(2*np.pi*np.cumsum(150*2**(-x*1.6))/sr)*np.sin(np.pi*x/.5)**2;add(FX,y,15.5+i*.62,.10,rng.uniform(-.6,.6))
x=X(.9);add(FX,np.sin(2*np.pi*np.cumsum(1500*2**(-x/.9*2.4))/sr)*(x/.9)**1.5*np.minimum(1,(.9-x)/.02),19.0,.10)
boom(19.9,1.0,1.6,46);x=X(1.4);add(FX,np.sin(2*np.pi*np.cumsum(130+420*S(0,.10,x)*np.exp(-x*5)+22*np.sin(2*np.pi*4.1*x))/sr)*np.exp(-x*3.4),19.92,.55);add(FX,f(W(x),500,4000)*np.exp(-x*8),19.9,.45)
for i in range(16): x,e=env(.12,.001,5);add(FX,np.sin(2*np.pi*np.cumsum(rng.uniform(500,1100)*(1+2*x/.12))/sr)*e,rng.uniform(20.0,21.2),.09,rng.uniform(-.8,.8))
growl(22.5,3.9,.34,40)
for a in(22.9,23.25,23.55,25.45,25.75): x=X(.22);add(FX,f(W(x),350,2400)*np.sin(np.pi*x/.22)**2,a,.30,.2)
meow(25.9,.9,190,.10,.3,.3)
# D: near silence, then many small legs
def ticks(a,b,r,g):
    q=a
    while q<b: x,e=env(.03,.0006,5);add(FX,(f(W(x),1800,9000)+.6*np.sin(2*np.pi*rng.uniform(1300,2600)*x))*e,q,g*rng.uniform(.5,1),rng.uniform(-.5,.5));q+=r*rng.uniform(.7,1.3)
ticks(27.4,29.6,.060,.12);ticks(29.6,31.7,.045,.22);ticks(32.35,33.2,.085,.10);ticks(33.3,33.9,.022,.42)
for a in(29.9,31.3,32.9): x=X(.35);y=f(W(x),600,3500)*(np.sin(2*np.pi*38*x)>0)*np.sin(np.pi*x/.35);add(FX,y,a,.24)
x=X(.5);add(FX,f(W(x),300,7000)*(x/.5)**2,33.35,.75);add(FX,np.sin(2*np.pi*np.cumsum(180+900*(x/.5)**2)/sr)*(x/.5)**2,33.35,.20)
for i in range(1,11): shrink(3*i-.05,.085 if i<9 else .05)
# --- music: our own tiptoe tune, pizzicato bass and a small celesta in D minor, lower and slower as you shrink
N=lambda m:440*2**((m-69)/12)
def pz(m,at,g,pan=0): x,e=env(.34,.002,4.5);fr=N(m);add(MU,sum(np.sin(2*np.pi*fr*h*x)/h**1.3*np.exp(-x*h*4) for h in range(1,7))*e,at,g,pan)
def ce(m,at,g,pan=0,d=1.3): x,e=env(d,.002,5);fr=N(m);add(MU,(np.sin(2*np.pi*fr*x)+.3*np.sin(2*np.pi*fr*4.02*x)*np.exp(-x*9))*e,at,g,pan)
bass=[38,45,41,45,37,45,40,45];mel=[74,None,77,76,None,73,None,69,74,None,81,80,None,77,76,73]
b=.30;i=0;st=.30
while b<27.0:
    if not 7.15<b<8.3 and not 19.25<b<20.6:
        tr=-int(np.clip(b//6,0,4));lv=1. if b<15 else .8;pz(bass[i%8]+tr,b,.13*lv,-.2)
        if i%2: pz(bass[i%8]+tr+19,b,.05*lv,.3);pz(bass[i%8]+tr+24,b,.04*lv,.3)
        m=mel[i%16]
        if m and (b>1.0): ce(m+tr+(12 if (i//16)%2 and b<15 else 0),b,.055*lv,.35)
        if 10.8<b<14.2: x,e=env(.25,.002,4);add(MU,np.sin(2*np.pi*(50+70*np.exp(-x*30))*x)*e,b,.32)
    b+=st if b<15 else .36;i+=1
def pad(a,d,ms,g):
    x=X(d);e=np.minimum(1,x/.4)*np.minimum(1,(d-x)/.4)
    for m in ms:
        for k in(-.5,.6): add(MU,sum(np.sin(2*np.pi*(N(m)+k)*h*x)/h**1.6 for h in range(1,6))*e,a,g,.5*np.sign(k))
pad(3.6,3.6,(38,45,50),.030);pad(11,3.2,(37,44,49,52),.038);pad(20.6,2.6,(36,43,51),.026);pad(22.6,4.4,(50,57,66,69),.018);pad(27.2,6.7,(26,38,39),.050);pad(30.5,3.4,(63,64),.010)
x=X(3.0);add(MU,np.sin(2*np.pi*np.cumsum(70*2**(x/3*1.6))/sr)*(x/3)**2.5,11.0,.14)
hb=27.9
while hb<33.2:
    for o,g in((0,.36),(.19,.24)): x,e=env(.24,.004,5);add(MU,np.sin(2*np.pi*52*x)*e,hb+o,g)
    hb+=float(np.interp(hb,[28,33],[1.0,.55]))
ce(86,30.05,.06,.2,2);ce(85,31.55,.06,-.2,2)
M=FX*.95+MU;ir=rng.standard_normal(int(1.8*sr))*np.exp(-np.arange(int(1.8*sr))/sr/.35);ir=f(ir,200,5000);ir/=np.sqrt((ir**2).sum())
for c in(0,1): M[:,c]+=.15*fftconvolve(M[:,c],ir if c else np.roll(ir,400))[:n]
ev=np.sqrt(np.convolve(v*v,np.ones(4800)/4800,'same'));dk=1-.55*np.clip(ev/.06,0,1);dk=np.convolve(dk,np.ones(2400)/2400,'same');M*=dk[:,None]
rv=np.sqrt((v[np.abs(v)>.02]**2).mean());seg=M[int(1*sr):int(22*sr)];M*=(rv/10**(9/20))/np.sqrt((seg**2).mean());M*=(1+.7*S(27.2,28))[:,None]
e=np.sqrt(np.convolve((M**2).mean(1),np.ones(int(.35*sr))/int(.35*sr),'same'))+1e-5;ref=rv*10**(-9/20);M*=(np.clip((ref/e)**.55,.85,3.2)*(1-.75*S(32.0,32.1)*(1-S(33.2,33.35))))[:,None]
m=M+v[:,None];m=np.tanh(m*1.05/max(.6,np.percentile(np.abs(m),99.95)));k=int(.03*sr);m[-k:]*=np.linspace(1,0,k)[:,None]
sf.write(sys.argv[2] if len(sys.argv)>2 else 'mix.wav',m*.95,sr)
for a,b in((0,2),(2,5),(5,7),(7,8.4),(8.4,11),(11,15.3),(15.3,19),(19.8,22),(22.5,27),(27.2,30),(30,32),(32,33.3),(33.3,34)):
    q=m[int(a*sr):int(b*sr)];vv=v[int(a*sr):int(b*sr)];print(a,b,'mix',round(20*np.log10(np.sqrt((q**2).mean())),1),'bed',round(20*np.log10(np.sqrt((M[int(a*sr):int(b*sr)]**2).mean())),1),'voice',round(20*np.log10(np.sqrt((vv**2).mean())+1e-9),1))
