import sys,base64,subprocess,os,time,http.server,threading,functools
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q); threading.Thread(target=sv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); g=b.new_page()
    g.on('console',lambda m:print('LOG',m.text[:900]) if m.type in('error','warning') and 'GPU stall' not in m.text else None); g.on('pageerror',lambda e:print('ERR',str(e)[:900]))
    g.goto(f'http://127.0.0.1:{sv.server_port}/{os.environ.get("OV","ov")}.html'); g.wait_for_function('window.READY',timeout=240000)
    J=lambda t,q=.92: base64.b64decode(g.evaluate(f'frame({t},{q})').split(',',1)[1])
    if sys.argv[1]=='still':
        import cv2,numpy as np
        def comp(b,t):
            i=cv2.imdecode(np.frombuffer(b,np.uint8),-1).astype(np.float32);C=[0,252,459,813];k=max(j for j in range(4) if round(t*30)>=C[j]);c=cv2.VideoCapture(f's{k}.mp4');c.set(1,round(t*30)-C[k]);ok,bg=c.read();bg=(bg if ok else np.full(i.shape[:2]+(3,),70,np.uint8)).astype(np.float32);a=i[...,3:]/255;return (bg*(1-a)+i[...,:3]*a).astype(np.uint8)
        ims=[];t0=time.time()
        for q in sys.argv[2].split(','): ims.append(cv2.resize(comp(J(float(q)),float(q)),(432,768),interpolation=cv2.INTER_AREA))
        print('s/frame',(time.time()-t0)/len(ims)); rows=[np.hstack(ims[i:i+5]) for i in range(0,len(ims),5)]; rows=[np.pad(r,((0,0),(0,2160-r.shape[1]),(0,0))) for r in rows]; cv2.imwrite(sys.argv[3],np.vstack(rows))
    else:
        a,e,o=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
        f=subprocess.Popen(f'ffmpeg -y -loglevel error -f image2pipe -c:v png -framerate 30 -i - -c:v qtrle -pix_fmt argb tmp_{o}'.split(),stdin=subprocess.PIPE)
        for i in range(a,e): f.stdin.write(J(i/30))
        f.stdin.close(); assert f.wait()==0; os.rename('tmp_'+o,o); print('done',o)
