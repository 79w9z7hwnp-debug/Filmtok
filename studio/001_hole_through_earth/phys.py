import numpy as np,json
G=6.674e-11;R=6371e3
r=np.linspace(0,R,63711); rho=np.where(r<1221.5e3,13.0885-8.8381*(r/R)**2,0)*1e3
x=r/R
o=(12.5815-1.2638*x-3.6426*x**2-5.5281*x**3)*1e3; rho=np.where((r>=1221.5e3)&(r<3480e3),o,rho)
m=(7.9565-6.4761*x+5.5283*x**2-3.0807*x**3)*1e3; rho=np.where((r>=3480e3)&(r<5701e3),m,rho)
rho=np.where((r>=5701e3)&(r<6151e3),3750,rho); rho=np.where((r>=6151e3)&(r<6346e3),3370,rho); rho=np.where(r>=6346e3,2750,rho)
M=np.concatenate([[0],np.cumsum(4*np.pi*((r[1:]+r[:-1])/2)**2*(rho[1:]+rho[:-1])/2*np.diff(r))]); g=np.zeros_like(r); g[1:]=G*M[1:]/r[1:]**2
z=R;v=0;t=0;dt=.05;T=[];D=[];V=[]
while True:
    T.append(t);D.append((R-z)/1e3);V.append(-v*3.6); a=-np.sign(z)*np.interp(abs(z),r,g); v+=a*dt; z+=v*dt; t+=dt
    if v>0 and t>60: break
T,D,V=map(np.array,(T,D,V)); json.dump(dict(t=T[::20].tolist(),d=D[::20].tolist(),v=V[::20].tolist()),open('phys.json','w'))
print('M',M[-1],'total min',T[-1]/60,'vmax km/h',V.max())
for q in(10,50,120,600): print(q,np.interp(q,T,D),np.interp(q,T,V))
for d in(12.262,2891,5150,6371): i=np.argmax(D>=d); print(d,T[i]/60,V[i])
