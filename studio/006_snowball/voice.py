import sherpa_onnx,numpy as np,soundfile as sf,json,re,sys
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
d='kokoro-multi-lang-v1_0/'
t=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=d+'model.onnx',voices=d+'voices.bin',tokens=d+'tokens.txt',data_dir=d+'espeak-ng-data',dict_dir=d+'dict',lexicon=d+'lexicon-us-en.txt'),num_threads=2)))
sr=24000; sid=int(sys.argv[1]) if len(sys.argv)>1 else 2; P=float(sys.argv[2]) if len(sys.argv)>2 else 1.0; o=sys.argv[3] if len(sys.argv)>3 else 'voice.wav'
# start time in the video, text, speed
S=[(.05,"This is a snowball. Thirty seconds ago, it fit in your hand.",1.24),
(3.6,"You threw it off a mountain. Glove included.",1.18),
(6.5,"Every two seconds, it doubles.",1.14),
(8.9,"First, it gets a snowman.",1.14),
(11.4,"Then, the ski lift.",1.12),
(13.7,"Now it's taller than the Statue of Liberty.",1.16),
(17.0,"It misses the village! It lands in the lake.",1.16),
(20.3,"But nobody told it to stop growing.",1.14),
(23.1,"Good thing you're safe up here.",1.12),
(26.0,"Right?",1.0),
(28.4,"Oh look. Your glove.",1.08),
(30.5,"After fifty-four seconds, it's bigger than Earth.",1.18),
(33.6,"So. Snowball fight?",1.08)]
D=35.2; y=np.zeros(int(D*sr),np.float32); meta=[]
for a,x,sp in S:
    q=np.array(t.generate(x,sid=sid,speed=sp).samples,np.float32); q=resample_poly(q,100,int(100*P)).astype(np.float32)
    k=np.where(np.abs(q)>.012)[0]; q=q[max(0,k[0]-200):k[-1]+900]; q/=np.sqrt((q[np.abs(q)>.02]**2).mean())/.13
    i=int(a*sr); y[i:i+len(q)]+=q; meta.append(dict(a=a,b=round(a+len(q)/sr,2),t=x)); print(meta[-1])
lo=sosfilt(butter(2,170,'low',fs=sr,output='sos'),y);hi=sosfilt(butter(2,3400,'high',fs=sr,output='sos'),y);y=y+.6*lo+.4*hi
e=np.sqrt(np.convolve(y*y,np.ones(480)/480,'same'))+1e-4;y=y*np.minimum(3,(.16/e)**.4);y=np.tanh(1.3*y/np.abs(y).max())
rng=np.random.default_rng(0);n=int(1.1*sr);ir=rng.standard_normal(n)*np.exp(-np.arange(n)/sr/.2);ir=sosfilt(butter(2,[250,3800],'band',fs=sr,output='sos'),ir);ir/=np.sqrt((ir**2).sum())
y=y+.075*fftconvolve(y,ir)[:len(y)];y/=np.abs(y).max()/.92
sf.write(o,y,sr);json.dump(meta,open('meta.json','w'))
