# sound of 007: python3 snd.py voice.wav mix.wav
import sys,re,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
B=[float(x) for x in re.search(r'B=\[(.*?)\]',open('times.js').read()).group(1).split(',')]
sr=48000;D=38.9;RW=35.95;n=int(D*sr);t=np.arange(n)/sr;rng=np.random.default_rng(7)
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
# every blink: lids close with a soft swish, then a deep beat that grows
for i,b in enumerate(B):
    whoosh(b-.12,.24,.30,700,5200);boom(b,.55+.03*i if i!=6 else .8,1.0 if i!=6 else 2.4,54-1.4*i)
    x=X(.5);add(FX,f(W(x),300,2600)*(x/.5)**3*np.exp(-x),b-.5,.10+.012*i)
boom(0,.75,.9,60);whoosh(0,.35,.5,500,6000)
# panting and tail
def pant(a,b,g):
    q=a;k=0
    while q<b: x=X(.13);add(FX,f(W(x),900 if k%2 else 600,3600 if k%2 else 2300)*np.sin(np.pi*x/.13)**2,q,g*(1 if k%2 else .7));q+=.165;k+=1
def tail(a,b,r,g):
    q=a
    while q<b: x=X(.10);add(FX,(np.sin(2*np.pi*85*x)+.4*f(W(x),200,900))*np.exp(-x*45),q,g,.35);q+=1/r
pant(.1,.82,.20);tail(.05,.85,5,.3);pant(7.95,10,.13);tail(7.95,10,4.8,.25);pant(10.2,12.2,.12);tail(10.2,12.2,3.8,.28);pant(36.3,38.75,.15);tail(36.3,38.75,5.4,.26)
def whine(at,g,f0=640,d=.55): x=X(d);fr=f0*(1+.28*np.sin(np.pi*x/d))+6*np.sin(2*np.pi*31*x);p=2*np.pi*np.cumsum(fr)/sr;add(FX,(np.sin(p)+.35*np.sin(2*p)+.12*np.sin(3*p))*np.sin(np.pi*x/d)**1.5,at,g)
whine(1.75,.05,700,.45);whine(6.9,.05,560,.6);whine(13.3,.045,420,.8)
# places
bed(3.12,5.6,120,900,.012);bed(10.05,12.3,300,1200,.03,.3)
for a in np.arange(4.2,5.4,.42): chirp(a,3300,2700,.12,.03,.5)
bed(15.3,17.3,150,700,.045,.35,.3)
def jing(at,g,p=0):
    x=X(1.3);add(FX,sum(np.sin(2*np.pi*q*x)*np.exp(-x*k) for q,k in((3150,5),(4720,7),(6900,10))),at,g,p)
jing(15.95,.05);jing(33.0,.02,.2)
bed(17.3,19.6,500,3500,.022,.4)
for i in range(13): a=17.45+rng.uniform(0,2);q=rng.uniform(2400,4300);chirp(a,q,q*rng.uniform(.75,1.3),rng.uniform(.06,.14),.035,rng.uniform(-.8,.8),200)
for a in np.arange(19.7,21.8,.26):
    for k in range(3): x=X(.028);add(FX,np.sin(2*np.pi*4300*x)*np.sin(np.pi*x/.028),a+k*.045,.028,.5 if int(a*10)%2 else -.5)
bed(21.9,22.9,350,2600,.10,1.1);bed(22.9,25.2,200,900,.022,.3)
x=X(1.9);add(FX,(np.sin(2*np.pi*np.cumsum(880-260*x/1.9)/sr)+.5*np.sin(2*np.pi*np.cumsum(1325-390*x/1.9)/sr))*np.sin(np.pi*x/1.9)**2,23.1,.035,.2)
bed(25.2,26.2,200,2600,.09,.9);bed(26.2,28.9,300,1500,.018)
for a,q,r in((26.45,520,900),(26.75,900,480),(27.75,620,1250),(27.95,1250,700),(28.12,700,1400),(28.4,1300,420)): x=X(.17);p=2*np.pi*np.cumsum(np.linspace(q,r,len(x))+70*np.sin(2*np.pi*42*x))/sr;add(FX,np.tanh(1.5*(np.sin(p)+.5*np.sin(2.01*p)))*np.sin(np.pi*x/.17)**1.2,a,.075)
bed(28.9,31.0,90,520,.075,.5);bed(31.0,RW,25,75,.055,.2,.4)
# last beat, eyes open again, one happy bark
boom(35.55,.7,1.0,48);boom(35.95,.7,1.4,46)
def wuf(at,g): x=X(.17);p=2*np.pi*np.cumsum(430*np.exp(-x*5)+90)/sr;y=np.tanh(3*(np.sin(p)+.6*np.sin(2*p+.4)+.4*np.sin(3*p)))+.7*W(x);add(FX,f(y,350,2600)*np.minimum(1,x/.008)*np.exp(-x*17),at,g)
wuf(38.28,.42);wuf(38.52,.36)
# --- music: our own small lullaby on a felt piano. It thins out, stops when he is gone, comes back at the end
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
lull(.95,10.05,.379,1.0);lull(10.05,12.3,.379,1.1,1,0,0);lull(12.3,14.9,.52,.95,1,0,6)
pad(17.3,2.4,(50,57,62,66),.030);pad(19.6,2.4,(47,54,59,66),.030);pad(21.9,3.4,(45,52,57,64,69),.030);pad(25.2,1.2,(43,50,59),.03);pad(26.2,2.8,(43,50,57,59,66),.030);pad(28.9,2.2,(40,47,55),.034);pad(31.0,4.8,(38,45,50),.026)
for i,m in enumerate((81,78,74,69)): pia(m,31.6+i*.95,.055,.2*(-1)**i,3)
lull(36.1,38.8,.379,1.15)
M=FX+MU;ir=rng.standard_normal(int(2*sr))*np.exp(-np.arange(int(2*sr))/sr/.4);ir=f(ir,200,5000);ir/=np.sqrt((ir**2).sum())
for c in(0,1): M[:,c]+=.18*fftconvolve(M[:,c],ir if c else np.roll(ir,400))[:n]
ev=np.sqrt(np.convolve(v*v,np.ones(4800)/4800,'same'));dk=1-.5*np.clip(ev/.06,0,1);dk=np.convolve(dk,np.ones(2400)/2400,'same');M*=dk[:,None]
rv=np.sqrt((v[np.abs(v)>.02]**2).mean());seg=M[int(1*sr):int(30*sr)];M*=(rv/10**(9.5/20))/np.sqrt((seg**2).mean())
e=np.sqrt(np.convolve((M**2).mean(1),np.ones(int(.4*sr))/int(.4*sr),'same'))+1e-5;ref=rv*10**(-10/20);quiet=G(15.6,17.1,.2)
M*=(np.clip((ref/e)**.45,.75,2.4)*(1-.55*quiet))[:,None]
m=M+v[:,None];m=np.tanh(m*1.05/max(.6,np.percentile(np.abs(m),99.95)));k=int(.03*sr);m[-k:]*=np.linspace(1,0,k)[:,None];sf.write(sys.argv[2],m*.95,sr)
db=lambda q:round(20*np.log10(np.sqrt((q**2).mean())+1e-9),1)
for a,b in zip([0]+B+[RW],B+[RW,D]): i,j=int(a*sr),int(b*sr);print(a,b,'mix',db(m[i:j]),'bed',db(M[i:j]),'voice',db(v[i:j]))
