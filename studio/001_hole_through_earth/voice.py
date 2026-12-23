import sherpa_onnx,numpy as np,soundfile as sf,json,re
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
d='kokoro-multi-lang-v1_0/'
t=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=d+'model.onnx',voices=d+'voices.bin',tokens=d+'tokens.txt',data_dir=d+'espeak-ng-data',dict_dir=d+'dict',lexicon=d+'lexicon-us-en.txt'),num_threads=2)))
S=[("space",["Somebody drilled a hole straight through the Earth."],.12),
("jump",["And you just jumped in."],.75),
("ten",["Ten seconds.","You're already faster than a race car."],.2),
("deep",["Fifty seconds.","You just passed the deepest hole humans ever made."],.2),
("glow",["Two minutes.","The walls start to glow.","Don't touch anything."],.35),
("cut",["Ten minutes.","Twenty-one thousand kilometers an hour,","and you're not even halfway to the middle."],.2),
("iron",["Then, the walls turn to liquid.","An ocean of molten iron, bigger than Mars."],.35),
("core",["Nineteen minutes.","The center of the Earth.","Almost as hot as the surface of the sun."],.4),
("up",["And here, gravity is gone.","Every direction, is up."],.5),
("rise",["But you're moving way too fast to stop.","So now, you fall up.","Slower.","And slower."],.3),
("light",["Thirty-eight minutes.","Light."],.55),
("hang",["You float out on the other side of the planet.","And for one second, you just hang there."],.45),
("back",["So if nobody grabs your hand,","you fall all the way back."],.55)]
sr=24000;P=.93;out=[];pos=0;meta=[]
import sys; sid=int(sys.argv[1]) if len(sys.argv)>1 else 17
def f0(y):
    L=960;fr=[]
    for i in range(0,len(y)-2*L,L):
        s=y[i:i+2*L]; 
        if np.abs(s).max()<.1: continue
        a=np.correlate(s,s,'full')[2*L-1:]; k=np.argmax(a[80:400])+80
        if a[k]>.5*a[0]: fr.append(sr/k)
    return np.median(fr)
for n,ph,tail in S:
    st=pos/sr;W=[];PP=[]
    for i,x in enumerate(ph):
        a=t.generate(x,sid=sid,speed=1.27 if n not in('up','rise') else 1.14); y=np.array(a.samples,dtype=np.float32); assert a.sample_rate==sr
        y=resample_poly(y,100,int(100*P)).astype(np.float32)
        k=np.where(np.abs(y)>.012)[0];y=y[max(0,k[0]-300):k[-1]+1000]
        L=(len(y)-1300)/sr;s0=pos/sr+.012
        ws=x.split();w=[len(re.sub(r"[^\w]","",q))+1.6+(2.5 if q[-1] in ",.!?" and j<len(ws)-1 else 0) for j,q in enumerate(ws)]
        c=np.cumsum([0]+w)/sum(w)
        for j,q in enumerate(ws): W.append([q,round(s0+L*c[j],3),round(s0+L*c[j+1],3)])
        PP.append(round(s0,3));out.append(y);pos+=len(y)
        gap=.15 if n!='rise' else .32
        g=int((tail if i==len(ph)-1 else gap)*sr);out.append(np.zeros(g,np.float32));pos+=g
    meta.append(dict(n=n,a=st,b=pos/sr,w=W,p=PP))
y=np.concatenate(out); print('f0',f0(y)); y/=np.abs(y).max()
lo=sosfilt(butter(2,170,'low',fs=sr,output='sos'),y); hi=sosfilt(butter(2,3200,'high',fs=sr,output='sos'),y); y=y+.7*lo+.35*hi
e=np.sqrt(np.convolve(y*y,np.ones(480)/480,'same'))+1e-4; y=y*np.minimum(4,(.16/e)**.55); y=np.tanh(1.5*y/np.abs(y).max())
rng=np.random.default_rng(0);n=int(.9*sr);ir=rng.standard_normal(n)*np.exp(-np.arange(n)/sr/.17);ir=sosfilt(butter(2,[250,3500],'band',fs=sr,output='sos'),ir);ir/=np.sqrt((ir**2).sum())
wet=fftconvolve(y,ir)[:len(y)]
G=np.full(len(y),.07); 
for m in meta:
    if m['n'] in('core','up','iron'): G[int(m['a']*sr):int(m['b']*sr)]=.2
y=y+wet*G; y/=np.abs(y).max()/.92
sf.write('voice.wav',y,sr);json.dump(meta,open('meta.json','w'));print(pos/sr)
for m in meta: print(m['n'],round(m['a'],2),round(m['b']-m['a'],2),m['p'])
