# sound of 006: python3 snd.py voice.wav mix.wav
import sys,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
sr=48000;D=35.2;n=int(D*sr);t=np.arange(n)/sr;rng=np.random.default_rng(6)
v,vs=sf.read(sys.argv[1]);v=resample_poly(v,2,1)[:n];v=np.pad(v,(0,n-len(v)))
def f(x,lo=None,hi=None,o=2): return sosfilt(butter(o,[lo,hi],'band',fs=sr,output='sos') if lo and hi else butter(o,lo or hi,'high' if lo else 'low',fs=sr,output='sos'),x)
S=lambda a,b,x=t:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1));G=lambda a,b,e=.04:S(a-e,a+e)*(1-S(b-e,b+e))
FX=np.zeros((n,2));MU=np.zeros((n,2));X=lambda d:np.arange(int(d*sr))/sr;W=lambda x:rng.standard_normal(len(x))
def add(B,y,at,g=1,pan=0):
    i=int(at*sr);j=min(n,i+len(y))
    if i<0 or i>=n: return
    B[i:j,0]+=y[:j-i]*g*np.sqrt((1-pan)/2)*1.41;B[i:j,1]+=y[:j-i]*g*np.sqrt((1+pan)/2)*1.41
def env(d,a=.004,p=4): x=X(d);return x,np.minimum(1,x/a)*np.exp(-x/d*p)
def boom(at,g,d=1.8,f0=40): x=X(d);add(FX,np.tanh(2.2*np.sin(2*np.pi*(f0*x+9*(1-np.exp(-x*10)))))*np.exp(-x*2.6)+.5*f(W(x),None,1200)*np.exp(-x*9),at,g)
def whoosh(at,d,g,lo=250,hi=3000,pan=0): x=X(d);add(FX,f(W(x),lo,hi)*np.sin(np.pi*x/d)**2,at,g,pan)
def crunch(at,g,lo=300,hi=4000,d=.09,pan=0): x,e=env(d,.001,5);add(FX,f(W(x),lo,hi)*e,at,g,pan)
def bell(at,b,g,d=2.6,pan=0):
    x=X(d);y=sum(a*np.sin(2*np.pi*b*r*x)*np.exp(-x*k) for r,a,k in((.5,.5,.9),(1,1,1.3),(1.19,.6,1.8),(1.5,.4,2.2),(2,.55,2.6),(2.74,.3,4),(3.76,.2,6)));add(FX,y*np.minimum(1,x/.002),at,g,pan)
def clang(at,g,pan=0): x=X(1.1);y=sum(np.sin(2*np.pi*q*x)*np.exp(-x*k) for q,k in((310,4),(743,5),(1187,7),(1910,9),(2790,12)));add(FX,y+f(W(x),1500,8000)*np.exp(-x*30),at,g,pan)
for c in(0,1): # rolling rumble per shot, heavier every time, with a slow wobble
    w=rng.standard_normal(n)
    for a,b,lo,hi,g,r in((0,3.3,24,150,1.3,.6),(6.2,8.7,260,1700,.16,7),(8.7,11.1,120,1000,.36,5),(11.1,13.5,70,520,.75,3.2),(13.5,16.7,38,300,1.35,1.9),(16.7,18.1,30,240,1.6,1.3),(20,22.6,26,150,.95,.5),(22.6,26.0,24,140,1.15,.5),(26.5,27.4,28,260,1.2,3)):
        y=f(w,lo,hi);FX[:,c]+=y/np.sqrt((y**2).mean())*.13*g*G(a,b)*(.72+.28*np.sin(2*np.pi*r*t+c*.6))*(1+.5*S(a,b))
boom(0,1.1);crunch(0,.5,500,7000,.5);boom(3.27,.5,.8,60)
wind=lambda a,b,g:[FX.__setitem__((slice(None),c),FX[:,c]+f(rng.standard_normal(n),300,1100)*G(a,b,.3)*g*(1+.6*np.sin(t*1.7+c))) for c in(0,1)]
wind(3.3,6.2,.10);wind(26.0,27.1,.07)
for a in(3.35,3.55): crunch(a,.35,900,5000,.12)
whoosh(4.18,.5,.75,300,4200,.1);whoosh(4.55,1.0,.22,900,5000,.2)
x=X(1.3);add(FX,np.sin(2*np.pi*np.cumsum(1500-900*x/1.3)/sr)*np.sin(np.pi*x/1.3)**2,4.6,.055,.2)
q=6.2
while q<11.0: r=np.interp(q,[6.2,10.5],[.10,.16]);crunch(q,np.interp(q,[6.2,10.5],[.10,.32]),250,3200,.07,.3*(-1)**int(q*10));q+=r*rng.uniform(.8,1.2)
for a in(6.9,7.8): whoosh(a,.4,.2,500,2500,.4)
boom(10.5,.95,1.0,58);crunch(10.5,.9,300,6000,.35);x=X(.25);add(FX,np.sin(2*np.pi*np.cumsum(900*np.exp(-x*9)+160)/sr)*np.exp(-x*12),10.52,.35);whoosh(10.5,.55,.9,150,3000,-.3)
for a,p in((11.15,-.4),(12.25,-.5),(13.3,-.3)): clang(a,.22,p);boom(a,.45,.7,62)
for i in range(16): crunch(rng.uniform(12.2,15.8),rng.uniform(.18,.4),700,5200,.06,rng.uniform(-.8,.8))
for i in range(5): boom(13.6+i*.62,.40,.7,38)
q=16.75
while q<22.5: bell(q,392 if int(q*2)%2 else 330,.075 if q<20 else .05,2.2,-.35);q+=.62
boom(18.05,1.25,2.4,34);x=X(2.6);add(FX,f(W(x),200,6000)*np.minimum(1,x/.12)*np.exp(-x*1.7),18.05,.75);add(FX,f(W(x),80,700)*np.minimum(1,x/.4)*np.exp(-x*1.2),18.3,.7)
def swell(at,g,b=38): x=X(1.5);add(FX,np.tanh(1.6*np.sin(2*np.pi*np.cumsum(b*(1+.5*x/1.5))/sr))*np.sin(np.pi*x/1.5)**2+.25*f(W(x),60,500)*np.sin(np.pi*x/1.5)**2,at,g)
for i,a in enumerate((19.6,21.0,22.0,22.9,24.0,25.0)): swell(a,.38+.07*i,40-2*i)
x=X(3.4);add(FX,np.sin(2*np.pi*np.cumsum(58*2**(x/3.4))/sr)*(x/3.4)**2,22.6,.35)
x=X(.85);add(FX,f(W(x),80,2500)*(x/.85)**2.4,26.52,.9);boom(27.38,1.2,1.4,42);x=X(.6);add(FX,f(W(x),120,900)*np.exp(-x*6),27.38,1.0)
for i in range(5): crunch(27.6+i*.11,.20*.8**i,250,1600,.12)
for i in range(6): # knitted squeak of the waving glove
    x=X(.2);fr=720+160*np.sin(np.pi*x/.2)*(1 if i%2 else -1);add(FX,np.sin(2*np.pi*np.cumsum(fr)/sr+1.5*np.sin(2*np.pi*90*x))*np.sin(np.pi*x/.2)**2,28.35+i*.24,.07,.3*(-1)**i)
x=X(.8);add(FX,f(W(x),200,6000)*(x/.8)**2,29.55,.8);boom(30.3,1.1,2.6,32)
for c in(0,1): FX[:,c]+=f(rng.standard_normal(n),30,110)*.35*S(30.3,31)*(1+.6*S(31,35))
for a in(32.15,34.15): swell(a-.7,.5,32)
x=X(1.0);add(FX,f(W(x),200,7000)*(x)**3,34.2,.55)
# --- music: our own little alpine waltz. It starts as a music box and gets heavier with every doubling
N=lambda m:440*2**((m-69)/12)
def box_(m,at,g,pan=0): x,e=env(1.1,.002,5);q=N(m);add(MU,(np.sin(2*np.pi*q*x)+.35*np.sin(2*np.pi*q*3.98*x)*np.exp(-x*10))*e,at,g,pan)
def horn(m,at,d,g,pan=0):
    x=X(d);q=N(m);e=np.minimum(1,x/.03)*np.minimum(1,(d-x)/.05);add(MU,np.tanh(sum(np.sin(2*np.pi*q*h*x*(1+.0006*h))/h**1.1 for h in range(1,9))*1.1)*e,at,g,pan)
def drum(at,g,b=52): x,e=env(.35,.002,4);add(MU,np.sin(2*np.pi*(b*x+4*(1-np.exp(-x*30))))*e,at,g)
mel=[76,79,84, 83,81,79, 81,77,74, 79,None,76, 74,77,81, 79,77,76, 74,71,74, 72,None,67]
ch=[(48,55,64),(48,55,64),(53,57,65),(48,55,64),(50,57,65),(48,55,64),(43,55,65),(48,55,64)]
def waltz(a,b,beat,wt,tr=0):
    q=a;i=0
    while q<b-.05:
        r,c1,c2=ch[(i//3)%8];m=mel[i%24]
        if m: box_(m+tr,q,.075,.25);(horn(m+tr-12,q,beat*.85,.030*wt,-.2) if wt>.35 else 0);(horn(m+tr-24,q,beat*.9,.035*wt,.2) if wt>1.2 else 0)
        if i%3==0: horn(r+tr-12,q,beat*.8,.05+.05*wt);(drum(q,.12+.22*wt) if wt>.3 else 0)
        else:
            for z in(c1,c2): horn(z+tr,q,beat*.35,.018+.014*wt,.3)
        q+=beat;i+=1
waltz(3.45,8.7,.30,.12);waltz(8.7,10.5,.30,.5);waltz(11.1,13.5,.29,.9,2);waltz(13.5,16.7,.27,1.4,4);waltz(16.7,18.05,.27,1.0,5)
def pad(a,d,ms,g):
    x=X(d);e=np.minimum(1,x/.5)*np.minimum(1,(d-x)/.4)
    for m in ms:
        for k in(-.5,.6): add(MU,sum(np.sin(2*np.pi*(N(m)+k)*h*x)/h**1.6 for h in range(1,6))*e,a,g,.5*np.sign(k))
pad(0,3.3,(26,38,45,46),.055);pad(20,2.8,(36,48,54),.032);pad(22.6,3.35,(35,47,53,59),.040);pad(30.3,4.9,(36,48,55,64,71),.030)
for i,m in enumerate((76,79,84,83,81,79,81,77)): box_(m,30.9+i*.42,.075,.3*(-1)**i)
for i,m in enumerate((79,83,84)): box_(m+0,34.55+i*.16,.09)
for a in(26.75,): box_(71,a,.05)
M=FX*.95+MU;ir=rng.standard_normal(int(1.8*sr))*np.exp(-np.arange(int(1.8*sr))/sr/.35);ir=f(ir,200,5000);ir/=np.sqrt((ir**2).sum())
for c in(0,1): M[:,c]+=.14*fftconvolve(M[:,c],ir if c else np.roll(ir,400))[:n]
ev=np.sqrt(np.convolve(v*v,np.ones(4800)/4800,'same'));dk=1-.55*np.clip(ev/.06,0,1);dk=np.convolve(dk,np.ones(2400)/2400,'same');M*=dk[:,None]
rv=np.sqrt((v[np.abs(v)>.02]**2).mean());seg=M[int(1*sr):int(25*sr)];M*=(rv/10**(9/20))/np.sqrt((seg**2).mean())
e=np.sqrt(np.convolve((M**2).mean(1),np.ones(int(.35*sr))/int(.35*sr),'same'))+1e-5;ref=rv*10**(-9/20);quiet=S(25.85,26.0)*(1-S(26.5,26.9))
M*=(np.clip((ref/e)**.45,.85,2.6)*(1-.8*quiet))[:,None]
m=M+v[:,None];m=np.tanh(m*1.05/max(.6,np.percentile(np.abs(m),99.95)));k=int(.03*sr);m[-k:]*=np.linspace(1,0,k)[:,None];sf.write(sys.argv[2],m*.95,sr)
db=lambda q:round(20*np.log10(np.sqrt((q**2).mean())+1e-9),1)
for a,b in((0,3.3),(3.3,6.2),(6.2,8.7),(8.7,11.1),(11.1,13.5),(13.5,16.7),(16.7,20),(20,22.6),(22.6,25.8),(26,26.5),(27.4,30),(30.3,33),(33.5,35.1)): i,j=int(a*sr),int(b*sr);print(a,b,'mix',db(m[i:j]),'bed',db(M[i:j]),'voice',db(v[i:j]))
