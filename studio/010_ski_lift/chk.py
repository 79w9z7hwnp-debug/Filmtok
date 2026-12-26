import sherpa_onnx as s,soundfile as sf
w='../setup/sherpa-onnx-whisper-small/small-'
for f,l in(('voice_en.wav','en'),('voice_de.wav','de')):
    r=s.OfflineRecognizer.from_whisper(encoder=w+'encoder.int8.onnx',decoder=w+'decoder.int8.onnx',tokens=w+'tokens.txt',language=l,task='transcribe',num_threads=2)
    q,sr=sf.read(f,dtype='float32')
    for a,b in((0,5.3),(5.8,8.6),(8.9,14.5),(14.5,17.2),(18.6,20.2),(23,24.3),(24.4,29.6),(29.6,33.2)):
        x=r.create_stream();x.accept_waveform(sr,q[int(a*sr):int(b*sr)]);r.decode_stream(x);print(l,x.result.text)
