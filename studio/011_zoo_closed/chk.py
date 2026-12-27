import sherpa_onnx as s,soundfile as sf
w='../setup/sherpa-onnx-whisper-small/small-'
for f,l in(('voice_en.wav','en'),('voice_de.wav','de')):
    r=s.OfflineRecognizer.from_whisper(encoder=w+'encoder.int8.onnx',decoder=w+'decoder.int8.onnx',tokens=w+'tokens.txt',language=l,task='transcribe',num_threads=2)
    q,sr=sf.read(f,dtype='float32')
    for a,b in((0,3.85),(3.85,7.5),(7.9,12),(12.9,15.9),(18,22.72),(22.7,27.9)):
        x=r.create_stream();x.accept_waveform(sr,q[int(a*sr):int(b*sr)]);r.decode_stream(x);print(l,x.result.text)
