# German voice: Supertonic 3 (MIT), sid 3, female. Needs sherpa-onnx 2.x in its own folder, because Kokoro needs <1.13:
#   pip install --target ./sh2 --no-deps -U sherpa-onnx sherpa-onnx-core ; PYTHONPATH=./sh2 python3 voice_de.py
# Model: github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2
import sherpa_onnx,numpy as np,soundfile as sf,json
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
d='../setup/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'
t=sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(supertonic=sherpa_onnx.OfflineTtsSupertonicModelConfig(duration_predictor=d+'duration_predictor.int8.onnx',text_encoder=d+'text_encoder.int8.onnx',vector_estimator=d+'vector_estimator.int8.onnx',vocoder=d+'vocoder.int8.onnx',tts_json=d+'tts.json',unicode_indexer=d+'unicode_indexer.bin',voice_style=d+'voice.bin'),num_threads=2)))
sr=24000;o='voice_de.wav'
# start time in the video, text, speed
import os
L=[('Die Geisterbahn steht!', 1.14), ('Und der Park ist schon geschlossen.', 1.18), ('Immer schön sitzen bleiben!', 1.16), ('Oder halt nicht.', 1.08), ('Ganz ruhig. Das sind nur Puppen.', 1.04), ('Skelett.', 1.0), ('Vampir.', 1.0), ('Hexe.', 1.0), ('Und wer ist das?', 1.08), ('Neunzehnhundertsechsundsiebzig hat ein Filmteam in so einer Bahn eine Puppe angefasst.', 1.16), ('Es war eine echte Mumie.', 1.0), ('Und deine hat gerade geblinzelt.', 1.02), ('Zurück in den Wagen!', 1.16), ('Endlich! Es geht weiter!', 1.12), ('Moment. Wer schiebt denn da?', 1.12), ('Wenigstens ist das Foto schön.', 1.14), ('Aber warum seid ihr zu dritt?', 1.12)]
import difflib,re
norm=lambda z:re.sub('[^a-zäöüß0-9]','',z.lower().replace('neunzehnhundertsechsundsiebzig','1976'))
w_='../setup/sherpa-onnx-whisper-small/small-'
W_=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=w_+'encoder.int8.onnx',decoder=w_+'decoder.int8.onnx',tokens=w_+'tokens.txt',language='de',task='transcribe',num_threads=2)
ST=json.load(open("st.json")) if os.path.exists("st.json") else [i*4.0 for i in range(17)]
S=[(a,x,p) for a,(x,p) in zip(ST,L)]
D=max(ST)+6; y=np.zeros(int(D*sr),np.float32); meta=[]
for a,x,sp in S:
    # the voice sounds a little different every time: take the first try that a speech recogniser understands
    best=None;need=norm(x)
    for n_ in range(10):
        c=sherpa_onnx.GenerationConfig();c.sid=3;c.num_steps=14+n_%3*3;c.speed=sp;c.extra={'lang':'de'};g=t.generate(x,c)
        q=resample_poly(np.array(g.samples,np.float32),sr//100,g.sample_rate//100).astype(np.float32)
        z=W_.create_stream();z.accept_waveform(sr,np.concatenate([np.zeros(6000,np.float32),q,np.zeros(9000,np.float32)]));W_.decode_stream(z);h=norm(z.result.text)
        m=difflib.SequenceMatcher(None,need,h).ratio()
        if best is None or m>best[0]: best=(m,q,z.result.text)
        if m>.995: break
    q=best[1];print(round(best[0],2),best[2])
    k=np.where(np.abs(q)>.012)[0]; q=q[max(0,k[0]-200):k[-1]+900]; q/=np.sqrt((q[np.abs(q)>.02]**2).mean())/.13
    i=int(a*sr); q=q[:len(y)-i]; y[i:i+len(q)]+=q; meta.append(dict(a=a,b=round(a+len(q)/sr,2),t=x)); print(meta[-1])
lo=sosfilt(butter(2,170,'low',fs=sr,output='sos'),y);hi=sosfilt(butter(2,3400,'high',fs=sr,output='sos'),y);y=y+.6*lo+.4*hi
e=np.sqrt(np.convolve(y*y,np.ones(480)/480,'same'))+1e-4;y=y*np.minimum(3,(.16/e)**.4);y=np.tanh(1.3*y/np.abs(y).max())
rng=np.random.default_rng(0);n=int(1.1*sr);ir=rng.standard_normal(n)*np.exp(-np.arange(n)/sr/.2);ir=sosfilt(butter(2,[250,3800],'band',fs=sr,output='sos'),ir);ir/=np.sqrt((ir**2).sum())
y=y+.075*fftconvolve(y,ir)[:len(y)];y/=np.abs(y).max()/.92
sf.write(o,y,sr);json.dump(meta,open('meta_de.json','w'))
