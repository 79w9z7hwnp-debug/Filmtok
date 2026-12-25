import sherpa_onnx as s,soundfile as sf
w='sherpa-onnx-whisper-small/small-'
for f,l in(('chk.wav','en'),('chk_de.wav','de')):
    r=s.OfflineRecognizer.from_whisper(encoder=w+'encoder.int8.onnx',decoder=w+'decoder.int8.onnx',tokens=w+'tokens.txt',language=l,task='transcribe',num_threads=2)
    q,sr=sf.read(f,dtype='float32')
    for a,b in((0,8.6),(8.6,19.8),(19.9,29.9),(29.9,35.2)):
        x=r.create_stream();x.accept_waveform(sr,q[int(a*sr):int(b*sr)]);r.decode_stream(x);print(l,x.result.text)
