import sherpa_onnx as s,soundfile as sf
w='../setup/sherpa-onnx-whisper-small/small-'
for f,l in(('voice_en.wav','en'),('voice_de.wav','de')):
    r=s.OfflineRecognizer.from_whisper(encoder=w+'encoder.int8.onnx',decoder=w+'decoder.int8.onnx',tokens=w+'tokens.txt',language=l,task='transcribe',num_threads=2)
    q,sr=sf.read(f,dtype='float32')
    for a,b in((0,1.6),(1.6,3.2),(3.2,5.9),(5.9,8.3),(8.3,11.2),(11.3,12.7),(12.7,16.7),(16.7,18.2),(18.8,20.3),(20.3,23.2),(23.2,25.2),(27.8,29.6),(29.6,31.2)):
        x=r.create_stream();x.accept_waveform(sr,q[int(a*sr):int(b*sr)]);r.decode_stream(x);print(l,x.result.text)
