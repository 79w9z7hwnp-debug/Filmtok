import numpy as np,soundfile as sf,json
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
sr=48000;D=37.1;n=int(D*sr);t=np.arange(n)/sr;rng=np.random.default_rng(3);OFF,ON,CUT=1.9,31.9,33.65
v,vs=sf.read('voice.wav');v=resample_poly(v,2,1)[:n];v=np.pad(v,(0,n-len(v)))
f=lambda x,lo=None,hi=None,o=2:sosfilt(butter(o,[lo,hi],'band',fs=sr,output='sos') if lo and hi else butter(o,lo or hi,'high' if lo else 'low',fs=sr,output='sos'),x)
S=lambda a,b,x=t:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
N=lambda:rng.standard_normal(n)
L=np.zeros(n);Rr=np.zeros(n)
def add(y,at,g=1,pan=0):
    i=int(at*sr);j=min(n,i+len(y))
    if i<0 or i>=n: return
    L[i:j]+=y[:j-i]*g*np.sqrt((1-pan)/2)*1.41;Rr[i:j]+=y[:j-i]*g*np.sqrt((1+pan)/2)*1.41
def env(d,a=.005,p=3): x=np.arange(int(d*sr))/sr;return x,np.minimum(1,x/a)*np.exp(-x/d*p)
# --- living beach
for ch,ph in((L,0.),(Rr,1.7)):
    w=f(N(),200,1800)*(.35+.65*np.clip(np.sin(t*.9+ph)+.35*np.sin(t*.53+ph),0,1)**1.3); ch+=.055*w
    ch+=.012*f(N(),300,1200)*(1+.6*np.sin(t*2.3+ph)*np.sin(t*3.7))
for k in range(26):   # gulls
    at=rng.uniform(.1,19);d=rng.uniform(.25,.5);x,e=env(d,.03,2.5);fr=1500+700*np.sin(PI:=np.pi*x/d)+rng.uniform(-200,250);y=np.sin(2*np.pi*np.cumsum(fr)/sr)*e+.4*np.sin(4*np.pi*np.cumsum(fr)/sr)*e;add(y,at,.018*rng.uniform(.4,1),rng.uniform(-.9,.9))
def scream(at,d,g,pan,base):  # crowd voices, formant noise over a gliding tone
    x=np.arange(int(d*sr))/sr;e=np.sin(np.pi*np.clip(x/d,0,1))**.6;fr=base*(1+.25*np.sin(np.pi*x/d)+.02*np.sin(2*np.pi*6*x));p=np.cumsum(fr)/sr;y=sum(np.sin(2*np.pi*p*h)/h for h in range(1,9));y=f(y,700,2600)+.3*f(y,300,900);add(y*e,at,g,pan)
for k in range(52): scream(rng.uniform(3.0,17),rng.uniform(.5,1.4),.010*rng.uniform(.3,1),rng.uniform(-.9,.9),rng.uniform(260,620))
for k in range(9):  # car alarms and horns far below
    at=rng.uniform(4,14);x=np.arange(int(1.6*sr))/sr;y=np.sign(np.sin(2*np.pi*(700+250*np.sign(np.sin(2*np.pi*2.2*x)))*x))*np.minimum(1,np.minimum(x/.05,(1.6-x)/.2));add(f(y,500,2200),at,.006,rng.uniform(-.8,.8))
for k in range(40):  # glass and metal ticks
    x,e=env(rng.uniform(.15,.5),.001,5);fr=rng.uniform(1500,5200);add(np.sin(2*np.pi*fr*x)*e+.5*np.sin(2*np.pi*fr*1.51*x)*e,rng.uniform(2.1,15),.012*rng.uniform(.3,1),rng.uniform(-.9,.9))
for k in range(150):  # water blobs
    d=rng.uniform(.08,.3);x,e=env(d,.01,3);fr=rng.uniform(140,480)*(1+1.2*x/d);add(np.sin(2*np.pi*np.cumsum(fr)/sr)*e,rng.uniform(8.6,24),.030*rng.uniform(.2,1),rng.uniform(-.9,.9))
# --- the air thins: everything outside gets quieter and duller, real physics
thin=1-.93*S(OFF+12,OFF+28);duck=np.where(t<ON,thin,1)
def moving_low(x):
    out=np.zeros(n);B=4096;zi=[None]
    lo=f(x,None,500);mid=f(x,None,2200);k=S(OFF+12,OFF+25);k=np.where(t<ON,k,0);return x*(1-k)**2+mid*2*k*(1-k)+lo*k*k
L[:]=moving_low(L)*duck;Rr[:]=moving_low(Rr)*duck
# --- score
def tone(fr,a,b,g,det=.35):
    e=S(a,a+3)*(1-S(b-2,b));y=sum(np.sin(2*np.pi*(fr*h+d*det)*t+d*1.7)/h**1.6 for h in range(1,6) for d in(-1,0,1));return y*e*g
mus_l=np.zeros(n);mus_r=np.zeros(n)
for fr,a,b,g,pn in((55,2.,32,.050,0),(82.4,4,32,.030,-.4),(110,6,32,.022,.4),(164.8,9,32,.013,-.6),(196,13,32,.012,.6),(246.9,17,32,.010,-.3),(329.6,20,32,.008,.5),(370,24,32,.007,0)):
    y=tone(fr,a,b,g)*(1+.12*np.sin(2*np.pi*.11*t+fr));mus_l+=y*(1-pn*.6);mus_r+=y*(1+pn*.6)
# clock pulse, faster and faster heart in the last ten seconds
b=OFF
while b<ON-.05:
    r=(b-OFF)/30;x,e=env(.35,.004,4);add(np.sin(2*np.pi*(52+40*np.exp(-x*28))*x)*e,b,.14+.16*r);x2,e2=env(.03,.0005,4);add(f(rng.standard_normal(len(x2)),2500,7000)*e2,b,.05*(1-.5*r),.2);b+=1.0 if r<.66 else(.5 if r<.9 else .25)
def boom(at,g,d=2.6,f0=38):
    x=np.arange(int(d*sr))/sr;y=np.tanh(2.2*np.sin(2*np.pi*(f0*x+22*(1-np.exp(-x*9))/9*4))*np.exp(-x*1.7));y+=.5*f(rng.standard_normal(len(x)),None,900)*np.exp(-x*7);add(y,at,g)
# switch off: reverse suck, click, hollow drop
x=np.arange(int(1.1*sr))/sr;add(f(rng.standard_normal(len(x)),400,5000)*(x/1.1)**4,OFF-1.1,.20);boom(OFF,.42,3.0);x=np.arange(int(2.2*sr))/sr;add(np.sin(2*np.pi*np.cumsum(420*np.exp(-x*1.6)+40)/sr)*np.exp(-x*1.6),OFF,.10)
# you let go
x=np.arange(int(3*sr))/sr;add(f(rng.standard_normal(len(x)),250,1400)*np.sin(np.pi*x/3)**2,15.6,.10)
# riser into the return, one breath of silence, then the slam and the fall
x=np.arange(int(5*sr))/sr;add(np.sin(2*np.pi*np.cumsum(70*2**(x/5*2.6))/sr)*(x/5)**2.5,ON-5.05,.13);add(f(rng.standard_normal(len(x)),900,8000)*(x/5)**4,ON-5.05,.15)
hole=1-.96*(S(ON-.16,ON-.12)*(1-S(ON-.012,ON-.002)));M=[L+mus_l,Rr+mus_r];L,Rr=M[0]*hole,M[1]*hole
boom(ON,.95,2.4,34);boom(ON+.02,.5,2.0,55)
x=np.arange(int((CUT-ON)*sr))/sr;k=x/(CUT-ON)
for pn in(-.6,.6): add(f(rng.standard_normal(len(x)),180,1500)*(.2+k**1.4)+.5*f(rng.standard_normal(len(x)),1500,7000)*k**2,ON,.42,pn)
for q in range(26): scream(ON+rng.uniform(0,.8),rng.uniform(.8,1.7),.022*rng.uniform(.4,1),rng.uniform(-.9,.9),rng.uniform(300,700))
for q in range(20): x2,e2=env(.5,.002,5);add(f(rng.standard_normal(len(x2)),200,3500)*e2,ON+rng.uniform(.3,1.7),.20*rng.uniform(.3,1),rng.uniform(-.9,.9))
g=1-S(CUT-.004,CUT);L*=np.where(t<CUT,1,0)*1.;Rr*=np.where(t<CUT,1,0)*1.
x=np.arange(int(2.4*sr))/sr;y=(np.sin(2*np.pi*41*x)+.4*np.sin(2*np.pi*82*x))*np.exp(-x*2.2);i=int((CUT)*sr);j=min(n,i+len(y));L[i:j]+=.30*y[:j-i];Rr[i:j]+=.30*y[:j-i]
# room, voice, mix
ir=rng.standard_normal(int(1.6*sr))*np.exp(-np.arange(int(1.6*sr))/sr/.35);ir=f(ir,200,4000);ir/=np.sqrt((ir**2).sum())
wl=fftconvolve(L,ir)[:n];wr=fftconvolve(Rr,ir[::-1]*np.linspace(0,1,len(ir))+ir*.3)[:n];pre=np.where(t<CUT,1,.0);L+=.14*wl*pre;Rr+=.14*wr*pre
ev=np.sqrt(np.convolve(v*v,np.ones(4800)/4800,'same'));dk=1-.45*np.clip(ev/.06,0,1);dk=np.convolve(dk,np.ones(2400)/2400,'same')
rv=np.sqrt((v[np.abs(v)>.02]**2).mean());bg=np.stack([L*dk,Rr*dk],1);seg=bg[int(3*sr):int(28*sr)];bg*=(rv/10**(9/20))/np.sqrt((seg**2).mean())
m=bg+v[:,None];m=np.tanh(m*1.05/ max(.6,np.percentile(np.abs(m),99.95)));m[-int(.05*sr):]*=np.linspace(1,0,int(.05*sr))[:,None]
sf.write('mix.wav',m*.95,sr);print('ok',np.abs(m).max())
for a,b in((0,2),(2,8),(8,16),(16,24),(24,31.7),(31.9,33.6),(33.7,37)): q=m[int(a*sr):int(b*sr)];print(a,b,round(20*np.log10(np.sqrt((q**2).mean())),1))
