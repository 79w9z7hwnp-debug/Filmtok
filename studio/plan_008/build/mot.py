import cv2,sys,numpy as np
T=[0,.6,1.3,2.4,3.6,4.7,5.9,7.6,9.2,10.2,11.3,13.6,15.9,19.0,20.6]
c=cv2.VideoCapture(sys.argv[1]);p=None;d=[]
while 1:
    ok,f=c.read()
    if not ok:break
    g=cv2.resize(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY),(180,320)).astype(np.float32)[60:]
    d.append(0 if p is None else abs(g-p).mean());p=g
print([round(float(np.median(d[int(a*30)+2:int(b*30)])),1) for a,b in zip(T,T[1:])])
