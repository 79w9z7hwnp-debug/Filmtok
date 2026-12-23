import numpy as np,json,soundfile as sf
from scipy.signal import resample_poly,butter,sosfilt
M={m['n']:m for m in json.load(open('meta.json'))}; sr=48000;v,_=sf.read('voice.wav');v=resample_poly(v,2,1);D=M['back']['b'];N=int(round(D*30))*1600;v=np.pad(v,(0,max(0,N-len(v))))[:N]
rng=np.random.default_rng(3);mu=np.zeros(N);fx=np.zeros(N);T=np.arange(N)/sr
def add(b,x,t,g=1):
    i=int(t*sr); 
    if i<0: x=x[-i:];i=0
    if i<N: x=x[:N-i];b[i:i+len(x)]+=g*x
bp=lambda x,lo,hi:sosfilt(butter(2,[lo,hi],'band',fs=sr,output='sos'),x)
lp=lambda x,f:sosfilt(butter(2,f,'low',fs=sr,output='sos'),x)
def env(n,a,d): t=np.arange(n)/sr;return np.minimum(t/a,1)*np.exp(-t/d)
hz=lambda m:440*2**((m-69)/12)
def saw(f,n,det=.006): 
    t=np.arange(n)/sr; return sum(2*((f*(1+d)*t+p)%1)-1 for d,p in((-det,.1),(0,.4),(det,.7)))/3
def braam(m,L=2.2): n=int(L*sr);x=saw(hz(m),n)+saw(hz(m+12),n)*.6+saw(hz(m+7),n)*.4;return np.tanh(lp(x,900)*2.2)*env(n,.03,.75)
def boom(L=1.6): n=int(L*sr);q=np.arange(n)/sr;return np.sin(2*np.pi*(34*q+7*(1-np.exp(-q*11))))*np.exp(-q/.42)+.25*bp(rng.standard_normal(n),80,900)*np.exp(-q/.1)
def kick(): n=int(.28*sr);q=np.arange(n)/sr;return np.sin(2*np.pi*(46*q+5*(1-np.exp(-q*40))))*np.exp(-q/.09)
def hat(): n=int(.05*sr);return bp(rng.standard_normal(n),7000,15000)*env(n,.001,.012)
def clap(): n=int(.22*sr);return bp(rng.standard_normal(n),900,5200)*env(n,.002,.05)
def riser(L): n=int(L*sr);q=np.arange(n)/sr/L;x=bp(rng.standard_normal(n),600,9000)*q**2.4*.6;f=200*2**(q*2.2);return x+.15*np.sin(2*np.pi*np.cumsum(f)/sr)*q**2
def whoosh(L=.6): n=int(L*sr);q=np.arange(n)/sr/L;return bp(rng.standard_normal(n),250,3200)*np.sin(np.pi*q)**2.5
A=lambda k:M[k]['a']; P=lambda k,i:M[k]['p'][i]
B=60/146
def drive(a,b,roots,g,full=1):
    t=a;k=0
    while t<b-.03:
        r=roots[(k//16)%len(roots)]
        n=int(B/2*sr);x=np.tanh(lp(saw(hz(r-12),n),260+240*((k%4)==2))*2.4)*env(n,.004,.16);add(mu,x,t,.30*g)
        if k%4==0 or k%16==11: add(mu,kick(),t,.75*g)
        if full and k%8==4: add(mu,clap(),t,.5*g)
        if full: add(mu,hat(),t,.22*g*(1 if k%2 else .5))
        ar=[0,12,7,15,12,19,15,12][k%8];n=int(.3*sr);q=np.arange(n)/sr;add(mu,(np.sin(2*np.pi*hz(r+24+ar)*q)+.3*np.sin(4*np.pi*hz(r+24+ar)*q))*env(n,.003,.08),t,.075*g)
        t+=B/2;k+=1
jump=A('jump')+.28
add(mu,braam(36,3),0,.38);add(fx,boom(),0.02,.8);add(fx,riser(jump),0,.35)
drive(jump+.9,A('glow'),[38,38,34,36],.8);drive(A('glow'),A('iron'),[38,34,31,33],1.0);drive(A('iron'),A('core'),[38,37,34,33],1.15)
drive(A('rise')+.2,A('light'),[38,34,36,33],.85)
# core: silence with sub, glass shimmer, slow heartbeat
n=int((A('rise')-A('core'))*sr);q=np.arange(n)/sr;w=np.minimum(1,np.minimum(q/.4,(q[-1]-q)/.3))
add(mu,(np.sin(2*np.pi*36.7*q)*.5+.18*sum(np.sin(2*np.pi*hz(m)*q+3*np.sin(2*np.pi*.13*q+i)) for i,m in enumerate((62,69,74,77)))*(.6+.4*np.sin(2*np.pi*.21*q)))*w,A('core'),.17)
t=A('core')+.5
while t<A('rise')-.3: add(fx,kick(),t,.55);add(fx,kick(),t+.24,.35);t+=1.15
n=int((A('back')-A('light')+.0)*sr);q=np.arange(n)/sr;add(mu,sum(np.sin(2*np.pi*hz(m)*q)+.4*np.sin(2*np.pi*hz(m)*1.005*q) for m in(50,57,62,66,69))*np.minimum(1,q/1.2)*np.minimum(1,(q[-1]-q)/.05),A('light'),.045)
for k,m in(('ten',38),('deep',34),('glow',38),('cut',31),('iron',26)): add(mu,braam(m,1.8),A(k),.17);add(fx,boom(),A(k),.45)
for k in('jump','ten','deep','glow','cut','iron','core','rise','light','back'): add(fx,whoosh(.55),A(k)-.3,.6)
add(fx,riser(1.6),A('iron')-1.6,.35);add(fx,riser(2.0),A('core')-2.0,.45);add(fx,boom(2.4),A('core'),1.0);add(fx,riser(2.0),A('hang')-2.0,.3)
add(fx,whoosh(.45),P('ten',1)+.35,1.0);dp=[x for x in M['deep']['w'] if 'deepest' in x[0]][0][1];add(fx,whoosh(.5),dp+.05,.8)
fall=P('back',1)-.1;add(fx,boom(2),fall+.05,.9);add(fx,braam(38,2.2),fall+.05,.33);add(fx,riser(D-fall),fall,.35)
# penguin squawks
for t0,f in((A('hang')+1.9,700),(A('hang')+3.1,620),(A('back')+.75,760)):
    n=int(.2*sr);q=np.arange(n)/sr;ph=2*np.pi*np.cumsum(f*(1+.25*np.sin(np.pi*q/.2)))/sr;add(fx,np.tanh(np.sin(ph)+.6*np.sin(2*ph)+.4*np.sin(3*ph))*(1+.6*np.sin(2*np.pi*46*q))*env(n,.02,.09),t0,.12)
# wind follows speed
nz=rng.standard_normal(N);lo=bp(nz,120,700);hi=bp(nz,700,3500);K=[(0,0),(jump,.0),(jump+.7,.35),(A('ten'),.5),(A('glow'),.7),(A('iron'),.9),(A('core')-.02,1.),(A('core')+.1,.03),(A('rise')-.1,.03),(A('rise')+.2,.95),(M['rise']['b'],.3),(A('light')+1.8,.15),(A('hang'),.06),(fall,.06),(D,.7)]
w=np.interp(T,*zip(*K))*(1+.18*np.sin(2*np.pi*.9*T)+.12*np.sin(2*np.pi*2.3*T));cu=(T>=A('cut'))&(T<A('iron'));w=np.where(cu,w*.25,w);fx+=.42*lo*w/lo.std()*.2+.42*hi*w**2/hi.std()*.12
e=np.convolve(np.abs(v),np.ones(4800)/4800,'same');du=1-.5*np.clip(e/.1,0,1)
r=lambda z:20*np.log10(np.sqrt((z**2).mean())+1e-9)
mu*=du;fx*=1-.3*np.clip(e/.1,0,1);gm=10**((r(v)-7-r(mu))/20);gf=10**((r(v)-10-r(fx))/20)
x=np.tanh((v+mu*gm+fx*gf)*1.1);x[-1200:]*=np.linspace(1,0,1200);sf.write('mix.wav',x/np.abs(x).max()*.95,sr);print(D,N/sr,r(v),r(mu*gm),r(fx*gf))
