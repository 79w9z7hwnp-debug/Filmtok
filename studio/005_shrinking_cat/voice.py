import sherpa_onnx,numpy as np,soundfile as sf,json,re,sys
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
d='kokoro-multi-lang-v1_0/'
t=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=d+'model.onnx',voices=d+'voices.bin',tokens=d+'tokens.txt',data_dir=d+'espeak-ng-data',dict_dir=d+'dict',lexicon=d+'lexicon-us-en.txt'),num_threads=2)))
sr=24000; sid=int(sys.argv[1]) if len(sys.argv)>1 else 2; P=float(sys.argv[2]) if len(sys.argv)>2 else 1.0; o=sys.argv[3] if len(sys.argv)>3 else 'voice.wav'
# start time in the video, text, speed
S=[(.05,"You shrink by half, every three seconds. And the cat just noticed.",1.2),
(5.0,"Now you're the size of a mouse.",1.14),
(8.5,"Quick! Under the tree!",1.16),
(11.0,"Two centimeters. The toy train isn't a toy anymore.",1.16),
(15.7,"Then the rug turns into a forest.",1.12),
(20.2,"One drop of water is bigger than you.",1.14),
(23.4,"Good news. The cat can't find you now.",1.14),
(27.3,"Bad news. This is a dust mite.",1.10),
(30.2,"It has no eyes.",1.06),
(32.0,"It noticed you anyway.",1.10)]
D=34.0; y=np.zeros(int(D*sr),np.float32); meta=[]
for a,x,sp in S:
    q=np.array(t.generate(x,sid=sid,speed=sp).samples,np.float32); q=resample_poly(q,100,int(100*P)).astype(np.float32)
    k=np.where(np.abs(q)>.012)[0]; q=q[max(0,k[0]-200):k[-1]+900]; q/=np.sqrt((q[np.abs(q)>.02]**2).mean())/.13
    i=int(a*sr); y[i:i+len(q)]+=q; meta.append(dict(a=a,b=round(a+len(q)/sr,2),t=x)); print(meta[-1])
lo=sosfilt(butter(2,170,'low',fs=sr,output='sos'),y);hi=sosfilt(butter(2,3400,'high',fs=sr,output='sos'),y);y=y+.6*lo+.4*hi
e=np.sqrt(np.convolve(y*y,np.ones(480)/480,'same'))+1e-4;y=y*np.minimum(3,(.16/e)**.4);y=np.tanh(1.3*y/np.abs(y).max())
rng=np.random.default_rng(0);n=int(1.1*sr);ir=rng.standard_normal(n)*np.exp(-np.arange(n)/sr/.2);ir=sosfilt(butter(2,[250,3800],'band',fs=sr,output='sos'),ir);ir/=np.sqrt((ir**2).sum())
y=y+.075*fftconvolve(y,ir)[:len(y)];y/=np.abs(y).max()/.92
sf.write(o,y,sr);json.dump(meta,open('meta.json','w'))
