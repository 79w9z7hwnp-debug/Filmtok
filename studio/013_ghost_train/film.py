import sys,base64,subprocess,os,time,http.server,threading
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q); threading.Thread(target=sv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']); g=b.new_page()
    g.on('console',lambda m:print('LOG',m.text[:900]) if m.type in('error','warning') and 'GPU stall' not in m.text else None); g.on('pageerror',lambda e:(print('ERR',str(e)[:900],(e.stack or '')[-300:],flush=True),os._exit(3)))
    g.goto(f'http://127.0.0.1:{sv.server_port}/index.html'+(os.environ.get('Q') or '')); g.wait_for_function('window.READY',timeout=int(os.environ.get("TO","90000")))
    print('INFO',g.evaluate('JSON.stringify(window.INFO)')); J=lambda t: base64.b64decode(g.evaluate(f'frame({t},.92)').split(',',1)[1])
    if sys.argv[1]=='still':
        import cv2,numpy as np
        ims=[];t0=time.time()
        for q in sys.argv[2].split(','): ims.append(cv2.resize(cv2.imdecode(np.frombuffer(J(float(q)),np.uint8),1),(400,711),interpolation=cv2.INTER_AREA))
        print('s/frame',(time.time()-t0)/len(ims)); rows=[np.hstack(ims[i:i+5]) for i in range(0,len(ims),5)]; rows=[np.pad(r,((0,0),(0,2000-r.shape[1]),(0,0))) for r in rows]; cv2.imwrite(sys.argv[3],np.vstack(rows))
    else:
        a,e,o=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
        f=subprocess.Popen(f'ffmpeg -y -loglevel error -f image2pipe -c:v mjpeg -framerate 30 -i - -c:v libx264 -preset veryfast -crf 14 -pix_fmt yuv420p tmp_{o}'.split(),stdin=subprocess.PIPE)
        for i in range(a,e): f.stdin.write(J(i/30))
        f.stdin.close(); assert f.wait()==0; os.rename('tmp_'+o,o); print('done',o)
