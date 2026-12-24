import numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,resample_poly,fftconvolve
sr=48000;D=36.2;n=int(D*sr);t=np.arange(n)/sr;rng=np.random.default_rng(5);GO=27.56;BOOM=13.8
v,vs=sf.read('voice.wav');v=resample_poly(v,2,1)[:n];v=np.pad(v,(0,n-len(v)))
def f(x,lo=None,hi=None,o=2): return sosfilt(butter(o,[lo,hi],'band',fs=sr,output='sos') if lo and hi else butter(o,lo or hi,'high' if lo else 'low',fs=sr,output='sos'),x)
S=lambda a,b,x=t:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
FX=np.zeros((n,2));MU=np.zeros((n,2))
def add(B,y,at,g=1,pan=0):
    i=int(at*sr);j=min(n,i+len(y))
    if i<0 or i>=n: return
    B[i:j,0]+=y[:j-i]*g*np.sqrt((1-pan)/2)*1.41;B[i:j,1]+=y[:j-i]*g*np.sqrt((1+pan)/2)*1.41
def env(d,a=.004,p=4): x=np.arange(int(d*sr))/sr;return x,np.minimum(1,x/a)*np.exp(-x/d*p)
# sleigh bells: bursts of tiny inharmonic bells in gallop time, faster with speed
def jingle(at,g):
    for k in range(7):
        x,e=env(rng.uniform(.10,.24),.001,5);fr=rng.uniform(4200,8200);y=(np.sin(2*np.pi*fr*x)+.6*np.sin(2*np.pi*fr*1.34*x)+.35*np.sin(2*np.pi*fr*1.79*x))*e;add(FX,y,at+rng.uniform(0,.035),g*rng.uniform(.3,1),rng.uniform(-.6,.6))
b=.12
while b<24:
    r=np.interp(b,[0,14,24],[.27,.125,.11]);lv=.030*(1-S(16,23.6,np.array([b]))[0]*1.0);jingle(b,lv*(1.0 if int(b/r)%2 else .6));b+=r
b=.05
while b<13: # hooves on air, soft
    x,e=env(.09,.002,5);add(FX,np.sin(2*np.pi*(95+60*np.exp(-x*60))*x)*e,b,.055*rng.uniform(.6,1),rng.uniform(-.3,.3));b+=np.interp(b,[0,13],[.135,.065])
# wind: louder and brighter as the speed doubles, then no air
up=S(0,20)
for c in(0,1):
    a=f(rng.standard_normal(n),90,700);m=f(rng.standard_normal(n),500,2600);h=f(rng.standard_normal(n),2400,9000);w=1+.35*np.sin(t*2.1+c)+.2*np.sin(t*5.3+c*2)
    FX[:,c]+=(a*(.05+.30*up)+m*(.012+.17*up**1.5)+h*(.002+.075*up**2.2))*w*(1-S(22.6,24.6))**2
# houses whoosh past
b=1.8
while b<12.4:
    d=np.interp(b,[0,12],[.55,.16]);x=np.arange(int(d*sr))/sr;y=f(rng.standard_normal(len(x)),200,2200)*np.sin(np.pi*x/d)**3;add(FX,y,b,np.interp(b,[0,12],[.12,.30]),rng.choice([-.9,.9]));b+=np.interp(b,[0,5,12],[.8,.34,.14])
# dive off the roof at the very start
x=np.arange(int(1.5*sr))/sr;add(FX,f(rng.standard_normal(len(x)),200,3000)*np.exp(-x*1.6)*np.minimum(1,x/.03),0,.55);add(FX,np.sin(2*np.pi*(46+50*np.exp(-x*7))*x)*np.exp(-x*3),0,.55)
# elf squeals (formant tones)
def squeal(at,d,b0,g,pan=.5):
    x=np.arange(int(d*sr))/sr;fr=b0*(1+.35*np.sin(np.pi*x/d)+.05*np.sin(2*np.pi*9*x));p=np.cumsum(fr)/sr;y=sum(np.sin(2*np.pi*p*h)/h for h in range(1,8));add(FX,f(y,900,3600)*np.sin(np.pi*x/d)**.5,at,g,pan)
squeal(5.6,.9,620,.045);squeal(9.0,.7,700,.05);squeal(13.0,.7,760,.05);squeal(16.95,1.0,740,.05);squeal(20.25,.7,820,.05);squeal(22.3,1.1,860,.05)
# sonic boom
def boom(at,g,d=2.6,f0=36):
    x=np.arange(int(d*sr))/sr;y=np.tanh(2.4*np.sin(2*np.pi*(f0*x+10*(1-np.exp(-x*9))))*np.exp(-x*1.7));y+=.6*f(rng.standard_normal(len(x)),None,1400)*np.exp(-x*6);add(FX,y,at,g)
boom(BOOM,1.0);boom(BOOM+.11,.7,2.2,48);x=np.arange(int(2.2*sr))/sr
for p in(-.7,.7): add(FX,f(rng.standard_normal(len(x)),700,6000)*np.exp(-x*3.2),BOOM,.30,p)
# fire
for c in(0,1):
    e=S(17,21)*(1-S(22.6,24.4));FX[:,c]+=f(rng.standard_normal(n),40,260)*e*.55*(1+.4*np.sin(t*13+c))
for k in range(150):
    x,e=env(rng.uniform(.01,.05),.0004,5);add(FX,f(rng.standard_normal(len(x)),1200,8000)*e,rng.uniform(18.2,23.2),.16*rng.uniform(.2,1),rng.uniform(-.8,.2))
x=np.arange(int(1.1*sr))/sr;add(FX,f(rng.standard_normal(len(x)),120,1500)*np.exp(-x*3)*np.minimum(1,x/.05),18.3,.55,-.4)
# --- music: our own small music box pattern, driving pulse under it, tempo locked to the 3 s rule
def box(fr,at,g,pan=0,d=1.6):
    x,e=env(d,.002,5.5);add(MU,(np.sin(2*np.pi*fr*x)+.32*np.sin(2*np.pi*fr*3.01*x)*np.exp(-x*6)+.16*np.sin(2*np.pi*fr*5.4*x)*np.exp(-x*14))*e,at,g,pan)
N=lambda m:440*2**((m-69)/12)
ch=[(57,64,69,72),(53,60,69,72),(55,62,67,71),(52,59,67,71)];pat=[0,2,3,1,2,3,1,3]
b=0;i=0
while b<23.4:
    st=.375 if b<12 else .1875;c=ch[int(b/3)%4];k=pat[i%8];box(N(c[k]+12),b,.050 if i%8 else .075,.5*np.sin(i*1.7));b+=st;i+=1
for q in range(8): # low strings per 3 s block, a step stronger each time
    a=q*3.;c=ch[q%4];d=3.3;x=np.arange(int(d*sr))/sr;e=np.minimum(1,x/.25)*np.minimum(1,(d-x)/.3);g=.022+.006*q
    if a>=23.4: break
    for m in(c[0]-12,c[0],c[1]):
        for dt in(-.4,.5): y=sum(np.sin(2*np.pi*(N(m)+dt)*h*x)/h**1.5 for h in range(1,7));add(MU,y*e,a,g*(1-S(23,24,np.array([a]))[0]),.4*np.sign(dt))
b=0.
while b<23.0: # drum pulse, doubles its rate twice
    x,e=env(.32,.002,4);g=np.interp(b,[0,6,13,23],[.12,.18,.30,.42]);add(MU,np.sin(2*np.pi*(48+70*np.exp(-x*30))*x)*e,b,g);b+=.75 if b<6 else(.375 if b<18 else .1875)
x=np.arange(int(3.*sr))/sr;add(MU,np.sin(2*np.pi*np.cumsum(80*2**(x/3*2.4))/sr)*(x/3)**2.5,BOOM-3,.12);add(MU,f(rng.standard_normal(len(x)),900,8000)*(x/3)**4,BOOM-3,.14)
# silence in space, then a calm major version of the music box
fade=1-S(22.9,24.3)*(1-S(24.4,24.6));MU*=fade[:,None]
for q,(at,c) in enumerate(((GO+.1,(60,67,72,76)),(GO+3.1,(57,64,72,76)),(GO+6.1,(53,60,69,72)))):
    x=np.arange(int(4.2*sr))/sr;e=np.minimum(1,x/1.)*np.minimum(1,(4.2-x)/1.2)
    for m in c: add(MU,(np.sin(2*np.pi*N(m)*x)+.35*np.sin(2*np.pi*(N(m)+.6)*x)+.2*np.sin(4*np.pi*N(m)*x))*e,at,.030,.3*np.sin(m))
    for k in range(7):
        if at+k*.42<D-.4: box(N(c[[0,1,2,3,2,1,3][k]]+12),at+k*.42,.062,.6*np.sin(k*2+q),2.2)
x=np.arange(int(2.*sr))/sr;add(MU,np.sin(2*np.pi*(40+30*np.exp(-x*5))*x)*np.exp(-x*2.4),GO,.40)
for k in range(9): x,e=env(.9,.002,5);fr=rng.uniform(1800,4200);add(MU,np.sin(2*np.pi*fr*x)*e,rng.uniform(28.2,35),.012,rng.uniform(-.8,.8)) # baubles touch
hb=24.6
while hb<27.4:
    for o_,g in((0,.26),(.2,.17)): x,e=env(.22,.004,5);add(MU,np.sin(2*np.pi*55*x)*e,hb+o_,g)
    hb+=.92
M=FX*.95+MU
ir=rng.standard_normal(int(1.8*sr))*np.exp(-np.arange(int(1.8*sr))/sr/.4);ir=f(ir,200,5000);ir/=np.sqrt((ir**2).sum())
for c in(0,1): M[:,c]+=.16*fftconvolve(M[:,c],ir if c else np.roll(ir,400))[:n]
ev=np.sqrt(np.convolve(v*v,np.ones(4800)/4800,'same'));dk=1-.55*np.clip(ev/.06,0,1);dk=np.convolve(dk,np.ones(2400)/2400,'same');M*=dk[:,None]
# level steps so that the quiet part stays audible
rv=np.sqrt((v[np.abs(v)>.02]**2).mean());seg=M[int(2*sr):int(22*sr)];M*=(rv/10**(9/20))/np.sqrt((seg**2).mean());M*=(1+1.1*S(24.2,25.2)*(1-0))[:,None]
m=M+v[:,None];m=np.tanh(m*1.05/max(.6,np.percentile(np.abs(m),99.95)));k=int(.12*sr);m[-k:]*=np.linspace(1,0,k)[:,None]
sf.write('mix.wav',m*.95,sr)
for a,b in((0,2),(2,7),(7,13.7),(13.8,16),(16,23),(24,27.5),(27.6,36)): q=m[int(a*sr):int(b*sr)];print(a,b,round(20*np.log10(np.sqrt((q**2).mean())),1),'voice',round(20*np.log10(np.sqrt((v[int(a*sr):int(b*sr)]**2).mean())+1e-9),1))
