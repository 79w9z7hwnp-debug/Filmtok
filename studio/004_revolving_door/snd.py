import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
sr=48000;D=33.6;n=int(D*sr);t=np.arange(n)/sr;rng=np.random.default_rng(5);STOP=27.2
v,vs=sf.read('voice.wav');v=resample_poly(v,2,1)[:n];v=np.pad(v,(0,n-len(v)))
def f(x,lo=None,hi=None,o=2): return sosfilt(butter(o,[lo,hi],'band',fs=sr,output='sos') if lo and hi else butter(o,lo or hi,'high' if lo else 'low',fs=sr,output='sos'),x)
S=lambda a,b,x=t:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
FX=np.zeros((n,2));MU=np.zeros((n,2))
def add(B,y,at,g=1,pan=0):
    i=int(at*sr);j=min(n,i+len(y))
    if i<0 or i>=n: return
    B[i:j,0]+=y[:j-i]*g*np.sqrt((1-pan)/2)*1.41;B[i:j,1]+=y[:j-i]*g*np.sqrt((1+pan)/2)*1.41
def env(d,a=.004,p=4): x=np.arange(int(d*sr))/sr;return x,np.minimum(1,x/a)*np.exp(-x/d*p)

rp=np.where(t<STOP,9*2**(np.maximum(0,t-1.2)/7.6),0);ang=np.cumsum(rp)/60/sr;live=np.where(t<STOP,1.,0.)
amt=S(3,26)*live
# the door: a rubber sweep for each wing, four per lap, plus a motor that climbs
k=0
for q in np.nonzero(np.diff(np.floor(ang*4)))[0]:
    at=q/sr;r=rp[q];d=min(.9,9/r);x=np.arange(int(d*sr))/sr;y=f(rng.standard_normal(len(x)),180,1500)*np.sin(np.pi*x/d)**2;add(FX,y,max(0,at-d*.5),.16+.16*amt[q],.7*(-1)**k)
    x2,e2=env(.14,.001,5);add(FX,np.sin(2*np.pi*(120+70*np.exp(-x2*50))*x2)*e2,at,.10+.22*amt[q]);k+=1
hum=np.cumsum(38+rp*1.55)/sr
for h,g_ in((1,.10),(2,.07),(3,.035),(5,.02)): y=np.sin(2*np.pi*hum*h)*(.25+.9*amt)*live*g_;FX[:,0]+=y;FX[:,1]+=y
# lobby and street pass by: warm murmur against rain, once per lap
lobby=.5+.5*np.cos(2*np.pi*(ang+.57))
for c in(0,1):
    rain=f(rng.standard_normal(n),1800,9000)*.055;mur=f(rng.standard_normal(n),250,900)*(1+.7*np.sin(t*3.1+c)*np.sin(t*5.3))*.06
    aft=S(STOP,STOP+1.6);FX[:,c]+=(rain*((1-lobby)*live+aft*.8)+mur*lobby*live)
    FX[:,c]+=(f(rng.standard_normal(n),120,900)*.30+f(rng.standard_normal(n),900,5000)*.11*amt)*amt**1.6*(1+.45*np.sin(2*np.pi*ang*4+c*2))*live
def ding(at,g,fr=1318): x,e=env(1.4,.002,5);add(FX,(np.sin(2*np.pi*fr*x)+.4*np.sin(2*np.pi*fr*2.76*x)*np.exp(-x*5))*e,at,g)
ding(.35,.10,1568);ding(28.0,.16,1046);ding(28.25,.13,1318)
def splat(at,g,pan):
    x,e=env(.12,.001,5);add(FX,(np.sin(2*np.pi*(260+500*x/.12)*x)*.6+f(rng.standard_normal(len(x)),500,4000)*.6)*e,at,g,pan)
for i in range(18): splat(rng.uniform(11.7,12.8),.16*rng.uniform(.3,1),-.4)
def voc(at,d,b0,g,pan=.1,gl=.25):
    x=np.arange(int(d*sr))/sr;fr=b0*(1+gl*np.sin(np.pi*x/d)+.05*np.sin(2*np.pi*8*x));p=np.cumsum(fr)/sr;y=sum(np.sin(2*np.pi*p*h)/h**.8 for h in range(1,12));add(FX,(f(y,500,1100)+.5*f(y,1800,2900))*np.sin(np.pi*x/d)**.5,at,g,pan)
voc(7.1,.28,190,.05);voc(7.45,.28,205,.05);voc(7.8,.30,185,.05)       # a small chuckle
voc(11.45,.45,240,.07);voc(14.4,.9,260,.07);voc(17.3,.9,300,.08);voc(21.3,.6,330,.08);voc(23.5,.9,360,.08);voc(26.65,.55,390,.09);voc(29.9+.4,.9,150,.06,.1,-.2)
x=np.arange(int(.5*sr))/sr;add(FX,f(rng.standard_normal(len(x)),300,2500)*np.sin(np.pi*x/.5)**2,16.4,.35,.3);x,e=env(.16,.001,5);add(FX,np.sin(2*np.pi*140*x)*e,16.95,.40,.4)
for i in range(16): x=np.arange(int(.16*sr))/sr;add(FX,f(rng.standard_normal(len(x)),1500,9000)*np.exp(-x*22),rng.uniform(18.6,25.6),.22,rng.uniform(-.7,.7))
# stop: brake squeal, thud, everything drops, one breath of quiet
x=np.arange(int(.42*sr))/sr;add(FX,np.sin(2*np.pi*np.cumsum(2600-2500*x)/sr)*np.minimum(1,x/.02)*np.exp(-x*3)*.5+f(rng.standard_normal(len(x)),1800,6000)*np.exp(-x*6),STOP-.10,.22)
x=np.arange(int(1.8*sr))/sr;add(FX,np.tanh(2.2*np.sin(2*np.pi*(40*x+9*(1-np.exp(-x*10)))))*np.exp(-x*2.6)+.5*f(rng.standard_normal(len(x)),None,1200)*np.exp(-x*8),STOP,.95)
for at,g_ in((27.86,.30),(27.93,.22),(28.4,.10)): x,e=env(.2,.001,5);add(FX,np.sin(2*np.pi*170*x)*e+.4*f(rng.standard_normal(len(x)),600,3000)*e,at,g_,rng.uniform(-.5,.5))
# --- music: our own small waltz on a lobby piano that is dragged faster with the door
N=lambda m:440*2**((m-69)/12)
def pno(m,at,g,pan=0,d=1.3):
    x,e=env(d,.003,5);fr=N(m);add(MU,sum(np.sin(2*np.pi*fr*h*x*(1+.0004*h*h))/h**1.4*np.exp(-x*h*1.1) for h in range(1,7))*e,at,g,pan)
prog=[(48,60,64,67),(45,60,64,69),(50,62,65,69),(43,59,62,67)];mel=[76,79,77,74,72,76,74,71,72,69,71,67,72,74,76,79]
at=.2;i=0
while at<STOP-.12:
    r=np.interp(at,t[::480],rp[::480]);st=np.clip(.46*(9/r)**.62,.085,.46);c=prog[(i//6)%4];tr=int(np.clip((at-12)/3.2,0,5))
    if i%3==0: pno(c[0]+tr-12,at,.085,-.3,1.6);pno(mel[(i//3)%16]+tr,at,.075,.3)
    else:
        for m in c[1:]: pno(m+tr,at,.030,.1,.7)
        if i%3==2 and (i//3)%2: pno(mel[(i//3+1)%16]+tr+(2 if i%2 else 0),at,.045,.3,.8)
    at+=st;i+=1
b=8.
while b<STOP-.1: r=np.interp(b,t[::480],rp[::480]);x,e=env(.28,.002,4);add(MU,np.sin(2*np.pi*(48+70*np.exp(-x*30))*x)*e,b,.10+.32*float(np.interp(b,[8,26],[0,1])));b+=max(.17,60/r/4*2)
x=np.arange(int(4.*sr))/sr;add(MU,np.sin(2*np.pi*np.cumsum(90*2**(x/4*2.2))/sr)*(x/4)**2.5,STOP-4,.12)
fade=1-.0*t;at=29.0
for j,m in enumerate((76,72,67,72,74,71,67,60)): pno(m,at,.075,.25,2.0);pno((48,None,55,None,43,None,50,48)[j],at,.05,-.3,2.0) if j%2==0 or j==7 else None;at+=.52
M=FX*.95+MU
ir=rng.standard_normal(int(1.8*sr))*np.exp(-np.arange(int(1.8*sr))/sr/.4);ir=f(ir,200,5000);ir/=np.sqrt((ir**2).sum())
for c in(0,1): M[:,c]+=.16*fftconvolve(M[:,c],ir if c else np.roll(ir,400))[:n]
ev=np.sqrt(np.convolve(v*v,np.ones(4800)/4800,'same'));dk=1-.55*np.clip(ev/.06,0,1);dk=np.convolve(dk,np.ones(2400)/2400,'same');M*=dk[:,None]
# level steps so that the quiet part stays audible
rv=np.sqrt((v[np.abs(v)>.02]**2).mean());seg=M[int(2*sr):int(22*sr)];M*=(rv/10**(9/20))/np.sqrt((seg**2).mean());M*=((1+.9*S(27.9,28.6))*(1-.36*S(15,20)*live))[:,None]
m=M+v[:,None];m=np.tanh(m*1.05/max(.6,np.percentile(np.abs(m),99.95)));k=int(.12*sr);m[-k:]*=np.linspace(1,0,k)[:,None]
sf.write('mix.wav',m*.95,sr)
for a,b in((0,2),(2,7),(7,13.7),(13.8,16),(16,23),(23,27.1),(27.2,28.4),(28.5,33.5)): q=m[int(a*sr):int(b*sr)];print(a,b,round(20*np.log10(np.sqrt((q**2).mean())),1),'voice',round(20*np.log10(np.sqrt((v[int(a*sr):int(b*sr)]**2).mean())+1e-9),1))
