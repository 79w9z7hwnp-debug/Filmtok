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
L=[('Der Skilift hat gerade zugemacht!', 1.18), ('Und du sitzt noch drin!', 1.16), ('Nicht springen! Das sind zehn Meter.', 1.2), ('Sehr tief.', 1.05), ('Ein Prozent. Ruf Hilfe!', 1.18), ('Doch kein Selfie!', 1.1), ('Jetzt ist es dunkel. Und minus achtzehn Grad.', 1.2), ('Nicht an der Stange lecken!', 1.14), ('Hab ich doch gesagt.', 1.12), ('Da unten, eine Pisten-Raupe!', 1.08), ('Der hört dich nicht.', 1.1), ('Dann verbrenn dein Geld!', 1.12), ('Er sieht dich!', 1.08), ('2010 ist das einem Snowboarder wirklich passiert.', 1.18), ('Sechs Stunden saß er oben. Und sein ganzes Geld war weg.', 1.2), ('Endlich! Es geht weiter!', 1.12), ('Moment. Warum fahren wir hoch?', 1.08)]
ST=json.load(open("st.json")) if os.path.exists("st.json") else [i*4.0 for i in range(17)]
S=[(a,x,p) for a,(x,p) in zip(ST,L)]
D=max(ST)+6; y=np.zeros(int(D*sr),np.float32); meta=[]
for a,x,sp in S:
    c=sherpa_onnx.GenerationConfig();c.sid=3;c.num_steps=14;c.speed=sp;c.extra={'lang':'de'};g=t.generate(x,c)
    q=resample_poly(np.array(g.samples,np.float32),sr//100,g.sample_rate//100).astype(np.float32)
    k=np.where(np.abs(q)>.012)[0]; q=q[max(0,k[0]-200):k[-1]+900]; q/=np.sqrt((q[np.abs(q)>.02]**2).mean())/.13
    i=int(a*sr); q=q[:len(y)-i]; y[i:i+len(q)]+=q; meta.append(dict(a=a,b=round(a+len(q)/sr,2),t=x)); print(meta[-1])
lo=sosfilt(butter(2,170,'low',fs=sr,output='sos'),y);hi=sosfilt(butter(2,3400,'high',fs=sr,output='sos'),y);y=y+.6*lo+.4*hi
e=np.sqrt(np.convolve(y*y,np.ones(480)/480,'same'))+1e-4;y=y*np.minimum(3,(.16/e)**.4);y=np.tanh(1.3*y/np.abs(y).max())
rng=np.random.default_rng(0);n=int(1.1*sr);ir=rng.standard_normal(n)*np.exp(-np.arange(n)/sr/.2);ir=sosfilt(butter(2,[250,3800],'band',fs=sr,output='sos'),ir);ir/=np.sqrt((ir**2).sum())
y=y+.075*fftconvolve(y,ir)[:len(y)];y/=np.abs(y).max()/.92
sf.write(o,y,sr);json.dump(meta,open('meta_de.json','w'))
