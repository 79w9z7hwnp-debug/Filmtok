import sherpa_onnx as s,soundfile as sf
w='../setup/sherpa-onnx-whisper-small/small-'
for f,l in(('voice_en.wav','en'),('voice_de.wav','de')):
    r=s.OfflineRecognizer.from_whisper(encoder=w+'encoder.int8.onnx',decoder=w+'decoder.int8.onnx',tokens=w+'tokens.txt',language=l,task='transcribe',num_threads=2)
    q,sr=sf.read(f,dtype='float32')
    for a,b in((0,2.5),(2.5,5.75),(5.75,9.2),(11.7,14.2),(14.1,17.1),(17.1,21.7),(21.8,23.4),(24.2,27.3),(28.4,31.8),(31.75,34.9)):
        x=r.create_stream();x.accept_waveform(sr,q[int(a*sr):int(b*sr)]);r.decode_stream(x);print(l,x.result.text)
