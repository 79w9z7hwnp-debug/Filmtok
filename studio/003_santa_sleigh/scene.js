import * as T from './three.module.js';
// 003 "Santa's sleigh will not slow down". Sleigh frame = world origin, the world streams past. Metres; backdrop in km.
const W=1080,H=1920,PI=Math.PI,{sin,cos,min,max,abs,exp,floor,sqrt,pow}=Math;
const cl=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
let sd=77;const rnd=(a=1,b)=>{sd=(sd*16807)%2147483647;const r=sd/2147483647;return b===undefined?r*a:a+(b-a)*r},pick=a=>a[floor(rnd()*a.length)];
export const GO=27.56,vel=t=>30*pow(2,min(t,GO)/3);window.DUR=36.2; // mph, doubles every 3 s, 17,500 at GO
const C=h=>new T.Color(h),V=(x,y,z)=>new T.Vector3(x,y,z);
const R=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(W,H,false);R.toneMapping=T.ACESFilmicToneMapping;R.autoClear=true;const gl=R.domElement;
const cvs=document.getElementById('c');cvs.width=W;cvs.height=H;const X=cvs.getContext('2d');
const sm=document.createElement('canvas');sm.width=270;sm.height=480;const SX=sm.getContext('2d');
const hf=document.createElement('canvas');hf.width=W;hf.height=H;const HX=hf.getContext('2d');
const A=new T.Scene(),B=new T.Scene(),cam=new T.PerspectiveCamera(70,W/H,.05,3000);
// altitude (m above street) and height for the backdrop (km)
const keyf=(k,t)=>{for(let i=1;i<k.length;i++)if(t<=k[i][0]){const a=k[i-1],b=k[i];return mix(a[1],b[1],ss(a[0],b[0],t))}return k[k.length-1][1]};
const alt=t=>keyf([[0,11.5],[1.5,5.2],[4,4.6],[6.2,9.5],[8.2,5.6],[10.6,8.0],[12.6,24],[15,210],[17.2,900]],t);
const hkm=t=>t<14?alt(t)/1000+.02:exp(keyf([[14,Math.log(.12)],[17,Math.log(2.6)],[21,Math.log(9)],[24,Math.log(70)],[28.5,Math.log(400)]],t));
const U={t:{value:0},h:{value:1},d:{value:0},ex:{value:1},dawn:{value:0},vil:{value:1},pit:{value:0},heat:{value:0},wind:{value:0}};
const NOISE=`precision highp float;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}`;
const END=`\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n`;
/* ---- backdrop: ray traced planet, so the horizon curves by itself ---- */
const bd=new T.Mesh(new T.SphereGeometry(2500,32,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:U,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,
fragmentShader:NOISE+`varying vec3 d;uniform float t,h,d_;uniform float dawn,vil;
uniform float dk;
const float RE=6371.;const vec3 MO=vec3(-.30,.36,-.88);
float cloud(vec2 p){float n=fb(p),m=fb(p*2.7+n*1.5);return n*.72+m*.36;}
void main(){vec3 r=normalize(d);float up=smoothstep(8.,160.,h);vec3 mo=normalize(MO);vec3 sunD=normalize(vec3(.12,-.20,-.98));
 float b=(RE+h)*r.y,c=h*(2.*RE+h),D=b*b-c;vec3 col;float hz=-sqrt(max(0.,1.-pow(RE/(RE+h),2.)));float e=r.y-hz;
 // sky
 vec3 zen=mix(vec3(.010,.022,.075),vec3(.0015,.002,.006),up),mid=mix(vec3(.05,.085,.21),vec3(.004,.007,.02),up),low=mix(vec3(.17,.20,.36),vec3(.10,.22,.45),up);
 float th=mix(.34,.045,up);col=mix(zen,mid,exp(-max(e,0.)/th));col=mix(col,low,exp(-max(e,0.)/(th*.30)));
 vec3 q=r*mix(260.,300.,up);vec2 sc=floor(vec2(atan(r.x,-r.z)*230.,asin(clamp(r.y,-1.,1.))*230.));float hs=h2(sc);vec2 sp=fract(vec2(atan(r.x,-r.z)*230.,asin(clamp(r.y,-1.,1.))*230.))-.5-(vec2(h2(sc+3.),h2(sc+7.))-.5)*.6;
 float st=step(mix(.965,.93,up),hs)*smoothstep(.16,.02,length(sp))*(.4+3.*pow(h2(sc+1.),4.))*(.75+.25*sin(t*5.+hs*90.));col+=st*vec3(.85,.92,1.)*smoothstep(.0,.12,e)*mix(1.1,1.7,up);
 float mg=max(dot(r,mo),0.);float md=smoothstep(.99885,.99905,mg);vec2 mu=vec2(dot(r-mo,normalize(cross(mo,vec3(0.,1.,0.)))),(r-mo).y)*40.;col=mix(col,vec3(1.35,1.30,1.12)*(.72+.4*fb(mu*2.2+4.)),md);col+=vec3(.42,.50,.72)*(pow(mg,220.)*.55+pow(mg,18.)*.16)*(1.-.6*up);
 // aurora
 float ax=atan(r.x,-r.z);float cu=fb(vec2(ax*2.2+t*.05,t*.09));float ay=e-mix(.16,.05,up)-cu*mix(.24,.06,up);float cur=exp(-abs(ay)*mix(9.,40.,up))*smoothstep(-.02,.02,ay+.03);float ray=.45+.9*pow(n2(vec2(ax*34.+cu*9.,t*.8)),2.);
 float au=smoothstep(12.,17.,t)*(1.-.45*smoothstep(26.,30.,t));col+=mix(vec3(.10,.95,.50),vec3(.55,.20,.85),clamp(ay*mix(5.,22.,up),0.,1.))*cur*ray*au*.75;
 // dawn along the horizon
 float sx=max(dot(normalize(vec3(r.x,0.,r.z)),normalize(vec3(sunD.x,0.,sunD.z))),0.);float bandA=exp(-max(e,0.)/.030),bandB=exp(-max(e,0.)/.010);
 col+=dawn*(vec3(.12,.38,1.)*bandA*(.25+.75*pow(sx,3.))*1.1+vec3(1.,.52,.18)*bandB*pow(sx,10.)*2.2);
 vec3 sp2=normalize(vec3(.12,hz+.012*(dawn-.35)*3.,-.98));float sd=max(dot(r,sp2),0.);col+=dawn*dawn*vec3(1.,.86,.62)*(pow(sd,9000.)*28.+pow(sd,500.)*1.6+pow(sd,60.)*.35);
 // surface
 if(D>0.&&b<0.){float L=c/(-b+sqrt(D));vec3 p=r*L;float sc=h*1.15;float lg=log2(sc),f0=floor(lg),fr=lg-f0;vec2 g=vec2(p.x,p.z-dk);
  float s0=exp2(f0),s1=s0*2.;float n=mix(cloud(g/s0),cloud(g/s1+11.),smoothstep(0.,1.,fr));float n_=mix(cloud(g/s0+vec2(-.10,-.16)),cloud(g/s1+11.+vec2(-.10,-.16)),smoothstep(0.,1.,fr));
  float cv=smoothstep(mix(.42,.56,up),mix(.62,.80,up),n);float li=clamp(.5+(n-n_)*4.5,0.,1.);
  vec3 cc=mix(vec3(.035,.055,.13),vec3(.42,.50,.70),li)*mix(1.,.62,up);
  vec2 gg=g/(s0*.035);vec2 ci=floor(gg);float ch=h2(ci);float town=smoothstep(.50,.72,fb(g/(s0*1.3)+40.));float dt=step(1.-.62*town,ch)*smoothstep(.42,.05,length(fract(gg)-.5));
  vec3 gr=mix(vec3(.010,.018,.040),vec3(.012,.020,.034),up);gr+=vec3(1.,.62,.26)*dt*(.7+1.6*h2(ci+5.))*1.5+vec3(1.,.55,.2)*town*.10;
  vec3 s=mix(gr,cc,cv);s+=vec3(.9,.45,.16)*town*cv*(1.-li)*.10;
  s+=vec3(.10,.95,.50)*au*.035*cv*(1.-up);
  float day=dawn*pow(sx,6.)*exp(-L/2600.)*0.+dawn*smoothstep(500.,2300.,L)*pow(sx,5.);s+=cc*vec3(1.6,.75,.35)*day*1.6*cv;
  float f=1.-exp(-L/mix(h*9.+1.5,1500.,up));vec3 fc=mix(low*.9,vec3(.05,.13,.30)+dawn*(vec3(.12,.30,.75)*pow(sx,2.)*.8+vec3(.9,.42,.14)*pow(sx,14.)),up);col=mix(s,fc,clamp(f*f*mix(1.,.95,up),0.,1.));}
 col=mix(col,vec3(.10,.135,.26),vil*(1.-smoothstep(-.03,.10,r.y)));
 gl_FragColor=vec4(col,1.);${END}}`}));bd.material.uniforms.dk=U.d;bd.material.uniforms.d_={value:0};bd.renderOrder=-10;bd.frustumCulled=false;A.add(bd);
/* ---- materials ---- */
const std=(c,r=.8,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o}),wht=(r=.8,m=0,o={})=>std('#ffffff',r,m,o);
A.fog=new T.FogExp2('#2a3556',.0042);
const mA=new T.DirectionalLight('#9db7ff',1.5);mA.position.set(-30,46,-60);A.add(mA);A.add(new T.HemisphereLight('#7f98dd','#5d6ea6',1.05));
const tex=(w,h,f,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const M4=new T.Matrix4(),Bm=new T.Matrix4();const loc=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(sx,sy,sz));
const setC=(m,i,c)=>m.setColorAt(i,c instanceof T.Color?c:C(c));
/* ---- village: tiles that wrap round ---- */
const vill=new T.Group();A.add(vill);const LEN=520;const wrapped=[];
const inst=(g,m,n)=>{const q=new T.InstancedMesh(g,m,n);q.frustumCulled=false;vill.add(q);return q};
{const g=new T.PlaneGeometry(900,1100,90,110);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,abs(x)>7?(n(x*.07,p.getY(i)*.05)-.3)*1.1*cl((abs(x)-7)/10)+cl((abs(x)-90)/200)*26*n(x*.01,p.getY(i)*.012):0)}function n(a,b){return .5+.5*sin(a*1.7+sin(b*2.1)*1.3)*cos(b*1.3+a*.6)}g.computeVertexNormals();const q=new T.Mesh(g,std('#dfe9ff',.9));q.rotation.x=-PI/2;q.position.z=-420;vill.add(q);
 const st=new T.Mesh(new T.PlaneGeometry(6.4,1100),std('#aebbdc',.7));st.rotation.x=-PI/2;st.position.set(0,.04,-420);vill.add(st)}
const wallT=tex(512,512,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);x.fillStyle='#6d4a36';for(const k of[0,.5,.965])x.fillRect(0,k*h,w,18);for(const k of[0,.32,.645,.965])x.fillRect(k*w,0,18,h)});
const winG=new T.PlaneGeometry(.95,1.15),winT=tex(128,160,(x,w,h)=>{const g=x.createRadialGradient(w/2,h*.6,8,w/2,h/2,h*.7);g.addColorStop(0,'#fff0b8');g.addColorStop(1,'#ff9b3c');x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='#4a2c1c';x.lineWidth=10;x.strokeRect(0,0,w,h);x.lineWidth=7;x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,h);x.moveTo(0,h/2);x.lineTo(w,h/2);x.stroke()});
const roofG=(()=>{const s=new T.Shape();s.moveTo(-.62,0);s.lineTo(0,.62);s.lineTo(.62,0);s.lineTo(.62,.09);s.lineTo(0,.74);s.lineTo(-.62,.09);const g=new T.ExtrudeGeometry(s,{depth:1.14,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2});g.translate(0,0,-.57);return g})(),gabG=(()=>{const s=new T.Shape();s.moveTo(-.5,0);s.lineTo(0,.56);s.lineTo(.5,0);const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);return g})();
const HS=[],NH=150;for(let i=0;i<NH;i++){const side=i%2?1:-1,row=floor(i/2)%3;const z=-(floor(i/6)*(LEN/25)+rnd(-2,2));HS.push({x:side*(12.5+row*17+rnd(-1,1.5)),z,w:rnd(7,9.5),h:rnd(4.6,7.2),dp:rnd(8,11),ry:side>0?-PI/2:PI/2,c:pick(['#f4e4cf','#e9c9a4','#d9e2ea','#f1d3c4','#cfd9c9','#e7b9a0'])})}
const hB=inst(new T.BoxGeometry(1,1,1),wht(.85,0,{map:wallT}),NH),hG=inst(gabG,wht(.85),NH),hR=inst(roofG,std('#eef4ff',.75),NH),hC=inst(new T.BoxGeometry(.9,2.6,.9),std('#8a5347',.9),NH),hS=inst(new T.BoxGeometry(1.05,.28,1.05),std('#f4f8ff',.8),NH);
const NW=NH*8,hW=inst(winG,new T.MeshBasicMaterial({map:winT,toneMapped:false,color:'#ffffff'}),NW),wOn=[];HS.forEach((o,i)=>{setC(hB,i,o.c);setC(hG,i,o.c);for(let k=0;k<8;k++)wOn.push(rnd()<.78?rnd(.8,1.7):.06)});wOn.forEach((v,i)=>setC(hW,i,new T.Color(v,v*.93,v*.86)));
const gloG=new T.PlaneGeometry(1,1),gloT=tex(128,128,(x,w,h)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,190,100,1)');g.addColorStop(.4,'rgba(255,150,60,.32)');g.addColorStop(1,'rgba(255,130,40,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
const gMat=(o)=>new T.MeshBasicMaterial({map:gloT,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:o,fog:false});
const hGm=gMat(0);hGm.depthTest=false;const hGl=inst(gloG,hGm,NH*2),roofC=hR.material.color.clone();const NL=52,lP=inst(new T.CylinderGeometry(.05,.09,3.6,8),std('#26313f',.5,.5),NL),lB=inst(new T.SphereGeometry(.22,14,10),new T.MeshBasicMaterial({color:C('#ffdfa0').multiplyScalar(2.2),toneMapped:false}),NL),lG=inst(gloG,gMat(.55),NL),lF=inst(gloG,gMat(.5),NL);const LS=[];for(let i=0;i<NL;i++)LS.push({x:(i%2?1:-1)*4.4,z:-floor(i/2)*(LEN/26)});
const NT=190,tG=(()=>{const g=new T.ConeGeometry(1,1.5,9,3);const p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i));const k=1+.12*sin(a*5);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals();return g})();const tr=[0,1,2].map(k=>inst(tG,std(['#2c5a4b','#34695a','#e9f2ff'][k],.9),NT));const TS=[];for(let i=0;i<NT;i++){const s=i%2?1:-1;const near=i<60;TS.push({x:s*(near?rnd(6.6,7.6):rnd(58,150)),z:-rnd(LEN),s:near?rnd(.9,1.5):rnd(2.4,5.5)})}
// strings of bulbs over the street
const NBL=15*22,blb=inst(new T.SphereGeometry(.10,8,6),new T.MeshBasicMaterial({toneMapped:false}),NBL);const BS=[];for(let i=0;i<15;i++)for(let k=0;k<22;k++)BS.push({z:-i*(LEN/15)-9,k,c:['#ff4a3d','#ffd257','#49e07a','#4aa8ff'][k%4]});BS.forEach((b,i)=>setC(blb,i,C(b.c).multiplyScalar(2.1)));
const NSm=60,smk=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex(128,128,(x)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(190,205,240,.55)');g.addColorStop(1,'rgba(190,205,240,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}),transparent:true,depthWrite:false,opacity:.5}),NSm);smk.frustumCulled=false;vill.add(smk);
const wz=(z,s)=>{let q=(z+s)%LEN;if(q>14)q-=LEN;return q}; // every object wraps from behind the camera to the far end
function village(t,s){const Y=-alt(t);vill.position.y=Y;vill.visible=t<17.6;if(!vill.visible)return;
 HS.forEach((o,i)=>{const z=wz(o.z,s);M4.copy(loc(o.x,0,z,0,o.ry));const put=(m,j,l)=>m.setMatrixAt(j,Bm.copy(M4).multiply(l));put(hB,i,loc(0,o.h/2,0,0,0,0,o.w,o.h,o.dp));put(hG,i,loc(0,o.h,0,0,0,0,o.w,o.w*.95,o.dp));put(hR,i,loc(0,o.h-.12,0,0,0,0,o.w,o.w*.95,o.dp));put(hC,i,loc(o.w*.24,o.h+o.w*.42,o.dp*.2));put(hS,i,loc(o.w*.24,o.h+o.w*.42+1.35,o.dp*.2));
  for(let k=0;k<8;k++){const side=k<4;const a=k%2?1:-1,b=floor((k%4)/2);put(hW,i*8+k,side?loc(a*o.w*.24,1.6+b*2.35,o.dp/2+.05):loc((k%2?1:-1)*(o.w/2+.05),1.6+b*2.35,o.dp*.2*(b?1:-1),0,(k%2?1:-1)*PI/2,0))}});
 const up_=ss(10.0,11.4,t);hGm.opacity=.42*up_;hR.material.color.copy(roofC).lerp(C('#8fa4d2'),.8*up_);HS.forEach((o,i)=>{const z=wz(o.z,s);hGl.setMatrixAt(i*2,loc(o.x,.5,z,-PI/2,0,0,19,19,1));hGl.setMatrixAt(i*2+1,loc(o.x-Math.sign(o.x)*(o.dp/2+1.2),2.2,z,0,0,0,7,7,1))});
 LS.forEach((o,i)=>{const z=wz(o.z,s);lP.setMatrixAt(i,loc(o.x,1.8,z));lB.setMatrixAt(i,loc(o.x,3.75,z));lG.setMatrixAt(i,loc(o.x,3.75,z,0,0,0,4.6,4.6,1));lF.setMatrixAt(i,loc(o.x,.12,z,-PI/2,0,0,9,9,1))});
 TS.forEach((o,i)=>{const z=wz(o.z,s);tr[0].setMatrixAt(i,loc(o.x,1.0*o.s,z,0,i,0,o.s,o.s,o.s));tr[1].setMatrixAt(i,loc(o.x,1.85*o.s,z,0,i,0,o.s*.76,o.s*.85,o.s*.76));tr[2].setMatrixAt(i,loc(o.x,2.55*o.s,z,0,i,0,o.s*.5,o.s*.6,o.s*.5))});
 BS.forEach((b,i)=>{const u=b.k/21*2-1;blb.setMatrixAt(i,loc(u*6.6,6.3-1.5*(1-u*u),wz(b.z,s)))});
 for(let i=0;i<NSm;i++){const o=HS[(i%20)*6+(i%2)];const a=((t*.35+i*.37)%3)/3;const z=wz(o.z,s);smk.setMatrixAt(i,loc(o.x+sin(i)+a*1.5,o.h+o.w*.42+2.2+a*5,z,0,0,0,1+a*4.5,1+a*4.5,1))}
 vill.children.forEach(m=>{if(m.isInstancedMesh)m.instanceMatrix.needsUpdate=true})}
/* ---- fields and towns far below while climbing: light points ---- */
const far=(()=>{const n=9000,p=new Float32Array(n*3),c=new Float32Array(n*3);for(let i=0;i<n;i++){const k=floor(rnd(26));const ang=k*2.4,r=300+k*95;const cx=cos(ang)*r*.9,cz=-1500+sin(ang)*r*1.1;const q=pow(rnd(),.7)*230,b=rnd(PI*2);const gx=Math.round((cx+cos(b)*q)/14)*14,gz=Math.round((cz+sin(b)*q)/14)*14;p.set([gx+rnd(-2,2),2,gz+rnd(-2,2)],i*3);const w=pick([[1,.66,.3],[1,.8,.5],[1,.55,.22],[.9,.95,1]]),e=rnd(.5,1.8);c.set(w.map(v=>v*e),i*3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));
 const q=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,depthTest:false,uniforms:{...U,sh:{value:0},o:{value:0}},vertexShader:`attribute vec3 color;uniform float sh;varying vec3 c;varying float f;void main(){vec3 p=position;p.z=mod(p.z+sh+3000.,3000.)-2980.;vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(5200./-v.z,1.6,15.);c=color;f=exp(v.z/2100.);}`,fragmentShader:`varying vec3 c;varying float f;uniform float o;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(c*f*o*(smoothstep(.5,.0,r)+smoothstep(.2,.05,r)),1.);${END}}`}));q.frustumCulled=false;A.add(q);return q})();
/* ---- snow: streaks that get longer with speed ---- */
const snow=(()=>{const n=900,p=new Float32Array(n*6),e=new Float32Array(n*2);for(let i=0;i<n;i++){let x,y;do{x=rnd(-9,9);y=rnd(-7,9)}while(Math.hypot(x,y)<1.3);const z=-rnd(60);p.set([x,y,z,x,y,z],i*6);e[i*2+1]=1}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('e',new T.BufferAttribute(e,1));const q=new T.LineSegments(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{sh:{value:0},len:{value:.1},o:{value:.5}},vertexShader:`attribute float e;uniform float sh,len;varying float a;void main(){vec3 p=position;p.z=mod(p.z+sh,60.)-59.;p.z-=e*len;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;a=(1.-e)*smoothstep(-58.,-30.,p.z)*smoothstep(-.3,-2.5,v.z);}`,fragmentShader:`varying float a;uniform float o;void main(){gl_FragColor=vec4(vec3(.75,.85,1.)*a*o,1.);${END}}`}));q.frustumCulled=false;A.add(q);return q})();
/* ================= sleigh scene ================= */
const key=new T.DirectionalLight('#a9c0ff',2.3);key.position.set(-3,5,-4.5);B.add(key);const hem=new T.HemisphereLight('#8ea6ea','#4a4668',1.15);B.add(hem);
const warm=new T.PointLight('#ffb765',2.6,7,1.7);warm.position.set(.05,1.55,-.75);B.add(warm);const front=new T.PointLight('#ff8a3a',0,40,1.2);front.position.set(0,.6,-9);B.add(front);const rim=new T.DirectionalLight('#ffd0a0',0);rim.position.set(4,-.4,-9);B.add(rim);
const add=(g,m,x,y,z,o={})=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);if(o.r)q.rotation.set(...o.r);if(o.s)q.scale.set(...o.s);(o.p||B).add(q);return q};
const sl=new T.Group();B.add(sl);const red=std('#7d0b14',.30,.15),gold=std('#f0b64a',.25,.85),fur=std('#fff8f0',.95),dark=std('#3b1c17',.7),green=std('#136237',.75);
const cap=(r,l,s=12)=>new T.CapsuleGeometry(r,l,5,s);
{ // front board with a rolled top, side scrolls, lanterns
 const s=new T.Shape();s.moveTo(-.86,-.2);s.lineTo(.86,-.2);s.bezierCurveTo(.96,.25,.94,.5,.80,.66);s.bezierCurveTo(.45,.80,-.45,.80,-.80,.66);s.bezierCurveTo(-.94,.5,-.96,.25,-.86,-.2);
 const g=new T.ExtrudeGeometry(s,{depth:.06,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:4,curveSegments:24});const f=add(g,red,0,.13,-1.42,{p:sl,r:[-.28,0,0]});
 const rail=new T.CatmullRomCurve3([[-.86,.72,0],[-.80,.80,0],[-.4,.905,0],[0,.93,0],[.4,.905,0],[.80,.80,0],[.86,.72,0]].map(p=>V(...p)));add(new T.TubeGeometry(rail,60,.036,12),gold,0,-.02,-1.60,{p:sl});
 for(const k of[-1,1]){const pts=[];for(let i=0;i<=40;i++){const a=i/40*PI*2.6,r=.30*(1-i/52);pts.push(V(0,r*sin(a+2.6),-r*cos(a+2.6)))}add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),90,.026,10),gold,k*.93,.98,-1.75,{p:sl});
  add(new T.BoxGeometry(.05,.62,1.9),red,k*.93,.38,-.75,{p:sl});add(new T.BoxGeometry(.07,.045,1.9),gold,k*.93,.70,-.75,{p:sl});
  const L=add(new T.CylinderGeometry(.07,.085,.19,8),new T.MeshBasicMaterial({color:C('#ffcf7a').multiplyScalar(1.9),toneMapped:false}),k*.78,1.04,-1.62,{p:sl});add(new T.ConeGeometry(.11,.09,8),gold,k*.78,1.18,-1.62,{p:sl});add(new T.CylinderGeometry(.1,.1,.03,8),gold,k*.78,.94,-1.62,{p:sl});add(gloG,gMat(.5),k*.78,1.04,-1.6,{p:sl,s:[.9,.9,1]})}
 // star ornament of our own on the board
 const st=new T.Shape();for(let i=0;i<16;i++){const a=i/16*PI*2+PI/2,r=i%2?.055:(i%4?.10:.17);i?st.lineTo(cos(a)*r,sin(a)*r):st.moveTo(cos(a)*r,sin(a)*r)}add(new T.ExtrudeGeometry(st,{depth:.02,bevelEnabled:true,bevelSize:.008,bevelThickness:.008}),gold,0,.50,-1.40,{p:sl,r:[-.28,0,0]});
 add(new T.BoxGeometry(1.8,.05,2),dark,0,.02,-.6,{p:sl});}
/* gifts */
const gift=(c,r,w,h,d)=>{const g=new T.Group();const m=std(c,.45,0,{emissive:'#ff5a10',emissiveIntensity:0}),rb=std(r,.35,.1,{emissive:'#ff5a10',emissiveIntensity:0});add(new T.BoxGeometry(w,h,d),m,0,0,0,{p:g});add(new T.BoxGeometry(w*1.02,h*1.02,d*.16),rb,0,0,0,{p:g});add(new T.BoxGeometry(w*.16,h*1.02,d*1.02),rb,0,0,0,{p:g});for(const k of[-1,1])add(new T.TorusGeometry(h*.17,h*.05,8,18),rb,k*h*.17,h*.62,0,{p:g,r:[0,0,k*.5],s:[1.25,.8,1]});g.m=[m,rb];g.sz=[w,h,d];sl.add(g);return g};
const gf=[gift('#2d7dd2','#ffffff',.30,.24,.26),gift('#f4c542','#c1121f',.22,.20,.22),gift('#2f9e6b','#ffe9a8',.20,.16,.2),gift('#e5383b','#ffffff',.17,.17,.17)];const gfP=[[-.52,1.045,-1.52,.25],[-.24,1.05,-1.55,-.3],[-.47,1.245,-1.52,.7],[-.27,1.235,-1.55,.1]];
const NFL=70,flm=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex(128,128,(x)=>{const g=x.createRadialGradient(64,70,0,64,64,60);g.addColorStop(0,'rgba(255,240,190,1)');g.addColorStop(.3,'rgba(255,170,60,.85)');g.addColorStop(.7,'rgba(255,70,15,.3)');g.addColorStop(1,'rgba(255,40,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),NFL);flm.frustumCulled=false;sl.add(flm);
/* mittens and reins */
const arms=[];for(const k of[-1,1]){const g=new T.Group();const mt=std('#1c6b45',.95),sv=std('#c4161f',.85);add(cap(.062,.075,14),mt,0,0,0,{p:g,r:[PI/2,0,0],s:[1.08,1,.92]});add(cap(.026,.05,10),mt,-k*.052,.036,-.012,{p:g,r:[PI/2-.5,k*.55,0]});for(let i=0;i<14;i++){const a=i/14*PI*2;add(new T.SphereGeometry(.034,8,6),fur,cos(a)*.066,sin(a)*.066,.115,{p:g})}{const a=V(0,0,.10),b=V(k*.10,-.34,.62),d=b.clone().sub(a);const q=add(new T.CylinderGeometry(.10,.070,d.length(),18),sv,...a.clone().add(b).multiplyScalar(.5).toArray(),{p:g});q.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}sl.add(g);arms.push(g)}
const reinM=std('#5b2d17',.6);let reins=[];const NR=34;for(let i=0;i<2;i++){const q=new T.InstancedMesh(new T.CylinderGeometry(.011,.011,1,6),reinM,NR);q.frustumCulled=false;B.add(q);reins.push(q)}
const seg=(m,i,a,b)=>{const d=b.clone().sub(a),L=d.length();Bm.compose(a.clone().add(b).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),V(1,L,1));m.setMatrixAt(i,Bm)};
/* ---- elf ---- */
const elf=new T.Group(),EH=new T.Group();sl.add(elf);elf.add(EH);const skin=std('#dd9468',.65),eP=[],eL=[],eB=[];let mouth,eHat=[],earG=[];
{add(cap(.125,.22,16),green,0,-.36,0,{p:elf});add(new T.TorusGeometry(.128,.022,8,24),dark,0,-.45,0,{p:elf,r:[PI/2,0,0]});add(new T.BoxGeometry(.06,.05,.02),gold,0,-.45,.14,{p:elf});
 for(let i=0;i<10;i++){const a=i/10*PI*2;add(new T.ConeGeometry(.045,.10,4),std('#d7263d',.8),cos(a)*.115,-.185,sin(a)*.115,{p:elf,r:[PI,0,0]})}
 add(new T.SphereGeometry(.150,30,24),skin,0,0,0,{p:EH,s:[1,.96,.95]});add(new T.SphereGeometry(.030,14,10),std('#ea9a78',.6),0,-.018,.148,{p:EH});
 for(const k of[-1,1]){const g=new T.Group();g.position.set(k*.140,.0,-.01);add(new T.ConeGeometry(.036,.115,10),skin,k*.045,.022,0,{p:g,r:[0,0,-k*1.25],s:[1,1,.5]});EH.add(g);earG.push(g);
  const e=new T.Group();e.position.set(k*.056,.032,.122);add(new T.SphereGeometry(.041,18,14),std('#ffffff',.2),0,0,0,{p:e,s:[1,1.18,.6]});const pu=add(new T.SphereGeometry(.0175,14,10),std('#141414',.1),0,0,.020,{p:e});add(new T.SphereGeometry(.005,8,6),new T.MeshBasicMaterial({color:'#fff'}),.006,.008,.0165,{p:pu});const lid=add(new T.SphereGeometry(.0445,18,10,0,PI*2,0,PI/2),skin,0,.002,0,{p:e,s:[1,1.18,.66]});EH.add(e);eP.push(pu);eL.push([e,lid]);eB.push(add(cap(.0085,.050,8),std('#7a3d1c',.8),k*.058,.098,.137,{p:EH,r:[0,0,PI/2]}));add(new T.SphereGeometry(.028,12,10),std('#f08c7c',.8),k*.094,-.036,.103,{p:EH,s:[1,.7,.4]})}
 mouth=add(new T.SphereGeometry(.036,20,14),std('#5b1016',.5),0,-.075,.122,{p:EH,s:[1,.2,.45]});
 for(let i=0;i<16;i++){const a=i/16*PI*2;add(new T.SphereGeometry(.036,10,8),fur,cos(a)*.128,.092,sin(a)*.122-.004,{p:EH})}
 let p=EH;for(let i=0;i<5;i++){const g=new T.Group();g.position.set(0,i?.075:.10,0);const r0=.122*(1-i/5.4),r1=.122*(1-(i+1)/5.4);add(new T.CylinderGeometry(r1,r0,.085,18),green,0,.04,0,{p:g});p.add(g);p=g;eHat.push(g)}add(new T.SphereGeometry(.036,14,10),fur,0,.10,0,{p})}
const eArm=[];for(const k of[-1,1]){const u=new T.InstancedMesh(new T.CylinderGeometry(.034,.030,1,10),green,2);u.frustumCulled=false;sl.add(u);const h=add(new T.SphereGeometry(.042,14,10),std('#d7263d',.9),0,0,0,{p:sl});eArm.push({u,h,k})}
/* ---- reindeer ---- */
const deer=[];const dF=['#7a4a2c','#8a5735','#6b4128','#936240'];
for(let i=0;i<8;i++){const g=new T.Group(),m=std(dF[i%4],.9),lt=std('#d9c2a5',.95),hd=new T.Group();const bd=add(cap(.23,.62,16),m,0,0,0,{p:g,r:[PI/2,0,0],s:[1,1,1.12]});add(new T.SphereGeometry(.2,16,12),lt,0,-.02,.42,{p:g,s:[.75,.85,.6]});add(cap(.05,.07,8),lt,0,.13,.56,{p:g,r:[.7,0,0]});
 add(cap(.105,.34,12),m,0,.30,-.47,{p:g,r:[-.75,0,0]});hd.position.set(0,.52,-.66);g.add(hd);add(cap(.095,.15,14),m,0,0,-.08,{p:hd,r:[PI/2-.25,0,0]});add(new T.SphereGeometry(.048,12,10),std('#2a1a14',.5),0,-.055,-.245,{p:hd});const lids=[];
 for(const k of[-1,1]){add(new T.ConeGeometry(.042,.15,8),m,k*.125,.07,.03,{p:hd,r:[0,0,-k*1.2]});const ey=add(new T.SphereGeometry(.030,12,10),std('#17100c',.1),k*.078,.03,-.10,{p:hd});add(new T.SphereGeometry(.007,6,6),new T.MeshBasicMaterial({color:'#fff'}),k*.022,.014,.012,{p:ey});lids.push(add(new T.SphereGeometry(.0335,12,8,0,PI*2,0,PI/2),m,k*.078,.032,-.10,{p:hd}));
  const am=std('#cdb091',.7);const br=(a,b,r)=>{const d=b.clone().sub(a);const q=add(new T.CylinderGeometry(r*.7,r,d.length(),7),am,...a.clone().add(b).multiplyScalar(.5).toArray(),{p:hd});q.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())};const a0=V(k*.05,.09,.02),a1=V(k*.20,.30,.12),a2=V(k*.27,.54,.05),a3=V(k*.19,.72,-.04);br(a0,a1,.021);br(a1,a2,.018);br(a2,a3,.014);br(a1,V(k*.15,.42,-.08),.013);br(a2,V(k*.40,.66,.06),.012);br(a0.clone().lerp(a1,.4),V(k*.10,.27,-.12),.013)}
 add(new T.TorusGeometry(.245,.022,8,28),std('#c1121f',.5),0,0,-.26,{p:g,s:[1,1.12,1]});for(let k=0;k<7;k++){const a=-PI*.1+k/6*PI*1.2;add(new T.SphereGeometry(.028,10,8),gold,cos(a)*.262,sin(a)*.29,-.26,{p:g})}
 const lg=[];for(const[x,z]of[[-.12,-.34],[.12,-.34],[-.12,.36],[.12,.36]]){const a=new T.Group(),b=new T.Group();a.position.set(x,-.13,z);add(cap(.055,.26,8),m,0,-.17,0,{p:a});b.position.set(0,-.34,0);add(cap(.033,.30,8),m,0,-.17,0,{p:b});add(new T.CylinderGeometry(.036,.045,.07,8),std('#22160f',.6),0,-.37,0,{p:b});a.add(b);g.add(a);lg.push([a,b,z<0?0:1,x<0?0:1])}
 const row=floor(i/2);g.base=V((i%2?1:-1)*.44,.02+row*.02,-3.25-row*1.75);g.ph=i*1.7;g.hd=hd;g.lg=lg;g.lids=lids;B.add(g);deer.push(g)}
/* ---- plasma: a bowl of hot air standing in front ---- */
const pl=(()=>{const pts=[];for(let i=0;i<=40;i++){const u=i/40;pts.push(new T.Vector2(.02+4.6*pow(u,.62),u*13))}const g=new T.LatheGeometry(pts,64);g.rotateX(PI/2);const q=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,uniforms:U,vertexShader:`varying vec3 p;varying vec3 vn,vv;void main(){p=position;vec4 v=modelViewMatrix*vec4(position,1.);vn=normalize(normalMatrix*normal);vv=normalize(v.xyz);gl_Position=projectionMatrix*v;}`,
 fragmentShader:NOISE+`varying vec3 p,vn,vv;uniform float t,heat;void main(){float a=atan(p.y,p.x),z=p.z;float n=fb(vec2(a*3.2,z*.55-t*11.)),m=fb(vec2(a*9.,z*.35-t*19.));float st=pow(n*.75+m*.45,2.6)*2.6;float ed=pow(1.-abs(dot(vn,vv)),1.4);float fall=exp(-z*.20);
 float k=heat*(st*(.35+.9*ed)*fall*1.0+exp(-z*1.1)*1.5);vec3 c=mix(vec3(1.,.20,.04),vec3(1.,.55,.18),clamp(k,0.,1.));c=mix(c,vec3(1.,.86,.72),clamp(k-1.,0.,1.));c=mix(c,vec3(1.,.32,.55),.28*smoothstep(.7,1.,heat)*(1.-fall));gl_FragColor=vec4(c*k,1.);${END}gl_FragColor.a=clamp(max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b)),0.,1.);}`}));q.position.set(0,.25,-11.6);q.frustumCulled=false;B.add(q);return q})();
/* embers and, later, floating crumbs */
const NE=160,emb=new T.InstancedMesh(new T.SphereGeometry(1,6,5),new T.MeshBasicMaterial({color:C('#ff9a3c').multiplyScalar(2.4),toneMapped:false}),NE);emb.frustumCulled=false;B.add(emb);const ES=[...Array(NE)].map(()=>({x:rnd(-1.6,1.6),y:rnd(.2,2.6),p:rnd(6),s:rnd(.004,.012)}));
const NF=26,orb=new T.InstancedMesh(new T.SphereGeometry(1,18,14),std('#ffffff',.22,.55),NF);orb.frustumCulled=false;sl.add(orb);const OS=[...Array(NF)].map((_,i)=>{setC(orb,i,pick(['#d7263d','#f0b64a','#2d7dd2','#2f9e6b','#f4f1ea']));return{x:rnd(-.62,.62),y:rnd(.9,1.35),z:rnd(-1.5,-.95),vx:rnd(-.06,.06),vy:rnd(.05,.22),vz:rnd(-.03,.05),r:rnd(.022,.045)}});
/* ---- timing helpers ---- */
const meta=await(await fetch('meta.json')).json().catch(()=>[]);window.meta=meta;
// distance: true speed at first, capped for the eye, integrated once
const DS=[0];{for(let i=1;i<60*40;i++){const t=i/60;DS.push(DS[i-1]+min(vel(t)*.44704,230)/60)}}const dist=t=>{const x=cl(t*60,0,DS.length-1.01),i=floor(x);return mix(DS[i],DS[i+1],x-i)};
const fear=t=>keyf([[0,.12],[3,.1],[5,.35],[7,.8],[10.4,.9],[11,1],[13,.9],[17,1],[26,1],[28,.75],[30.5,.35],[33,.2]],t);
const pitch=t=>keyf([[0,-.34],[.9,-.30],[2.2,.04],[4.2,.0],[5.4,.10],[7.2,-.12],[8.6,.02],[10.2,.03],[12.6,.26],[15.5,.20],[18.5,.05],[22,.10],[25,.05],[28,-.06],[36,-.09]],t);
const shake=t=>(.2+1.1*ss(6,14,t))*(1-ss(23.2,25.0,t))+(t>13.8?3.2*exp(-(t-13.8)*3.2):0)+(t>GO?.0:0);
window.frame=(t,q=.92)=>{U.t.value=t;const s=dist(t),v=vel(t);U.h.value=hkm(t);U.vil.value=1-ss(13.5,16.5,t);U.dawn.value=ss(24.8,33.5,t);U.heat.value=ss(16.4,21,t)*(1-ss(23.0,25.2,t));U.d.value=(()=>{let d=0;return t<14?0:keyf([[14,0],[17,5],[21,46],[25,330],[28,900],[36,1500]],t)})();
 const ft=max(0,t-GO-.15),hv=(f,a,p)=>sin(t*f+p)*a+sin(t*f*2.13+p*2)*a*.45,sk=shake(t);
 // camera: head in the sleigh; it looks at the elf twice
 const lk=ss(6.7,7.3,t)*(1-ss(9.2,9.8,t))*.24+ss(20.2,20.9,t)*(1-ss(22.8,23.4,t))*.16+ss(30.6,31.8,t)*.30;
 cam.position.set(-.20+hv(.9,.010,1)+sk*sin(t*61)*.0035,1.50+hv(1.1,.010,2)+sk*sin(t*53+1)*.0042,.18);cam.rotation.order='YXZ';cam.rotation.set(-.115+hv(.6,.004,0)+sk*sin(t*47)*.0022-.03*lk,-lk+hv(.5,.005,4)+sk*sin(t*39)*.0018,hv(.4,.006,3)+.05*sin(t*.9)*(1-ss(22,26,t)));cam.fov=mix(68,80,ss(2,20,t))-9*ss(23.5,28,t);cam.updateProjectionMatrix();
 // the world pitches against the sleigh
 const wp=pitch(t)*.55-.03;vill.rotation.x=0;village(t,s);A.rotation.x=0;bd.rotation.x=0;
 far.material.uniforms.sh.value=s*1.0;far.position.y=-alt(t);far.material.uniforms.o.value=.9*ss(10.2,12.0,t)*(1-ss(16.2,17.8,t))*.9;far.visible=t<18;
 snow.material.uniforms.sh.value=s*.9;snow.material.uniforms.len.value=.08+min(v*.44704,260)*.030;snow.material.uniforms.o.value=.55*(1-ss(13,17,t))+.20*ss(17,18,t)*(1-ss(21,24,t));
 mA.intensity=1.5;R.toneMappingExposure=1.12;
 // cloud layer: a short white-out hides nothing, it is the climb through the clouds
 R.setClearColor('#000000',1);const camW=cam.clone();camW.rotation.x+=wp;R.render(A,camW);
 X.setTransform(1,0,0,1,0,0);X.globalCompositeOperation='source-over';X.globalAlpha=1;X.filter='none';X.drawImage(gl,0,0);
 {const b=ss(4,16,t)*(1-ss(22,26,t));if(b>.01){const n=9;const fy=H*.5+(camW.rotation.x)*1500,fx=W/2-cam.rotation.y*-1*0;HX.globalAlpha=1;HX.drawImage(cvs,0,0);for(let i=1;i<=n;i++){const k=1+b*.0075*i*(1+i*.12);HX.globalAlpha=1/(i+1);HX.drawImage(cvs,W/2-(W/2)*k,fy-fy*k,W*k,H*k)}HX.globalAlpha=1;
  X.save();X.drawImage(hf,0,0);X.restore()}}
 const wo=ss(15.9,16.5,t)*(1-ss(16.7,17.5,t));if(wo>0){X.fillStyle=`rgba(96,116,168,${wo*.92})`;X.fillRect(0,0,W,H)}
 /* sleigh */
 const he=U.heat.value,gl_=ss(GO-.1,GO+.5,t);
 sl.position.set(0,-.30+hv(1.3,.006,0),0);sl.rotation.set(hv(1.0,.006,2)+sk*sin(t*57)*.0016,0,hv(.8,.010,1)+sk*sin(t*43)*.002);
 key.intensity=2.3*(1-.35*he);front.intensity=60*he;hem.intensity=mix(1.15,.55,ss(24,27,t));rim.intensity=4.2*U.dawn.value;warm.intensity=2.6+.5*sin(t*9)*sin(t*13);warm.color.set('#ffb765');
 red.emissive.set('#ff3a08');red.emissiveIntensity=.25*he;gold.emissive.set('#ff6a10');gold.emissiveIntensity=.55*he;
 // gifts: burn, then float
 gf.forEach((g,i)=>{const p=gfP[i],a=ss(18.0+i*.25,20.5,t);g.m.forEach((m,k)=>{m.emissiveIntensity=1.0*a*(1-ss(23.2,24.6,t))*(.7+.3*sin(t*17+i));m.color.copy(m.c0||(m.c0=m.color.clone())).lerp(C('#1d120d'),.72*ss(18.6,22.5,t))});g.position.set(p[0]+sin(ft*.5+i)*.05*ss(0,3,ft),p[1]+ft*[.05,.10,.13,.17][i]*ss(0,1.5,ft)+sk*abs(sin(t*31+i))*.004,p[2]+ft*.02*i);g.rotation.set(ft*[.12,-.2,.25,.3][i],p[3]+ft*[.1,.15,-.2,.25][i],ft*[.08,.12,-.15,.2][i])});
 for(let i=0;i<NFL;i++){const g=i%4,p=gfP[g],a=((t*2.6+i*.173)%1),on=ss(18.1+g*.2,19.2,t)*(1-ss(22.9,24.0,t));const sz=(.16*(1-a)+.03)*on;flm.setMatrixAt(i,loc(p[0]+(sin(i*7.7)*.5)*gf[g].sz[0],p[1]+gf[g].sz[1]*(.45+a*.7),p[2]+.08+a*a*.75,0,0,sin(i+t*9)*.4,sz+1e-5,sz*1.35+1e-5,1))}flm.instanceMatrix.needsUpdate=true;
 // hands
 const pull=ss(1.2,2.0,t)*.0+.02*sin(t*2.1);arms.forEach((g,i)=>{const k=i?1:-1;g.position.set(-.20+k*.20,1.10+.012*sin(t*3+k)+sk*sin(t*49+k)*.002+ft*.012,-.66-pull*k*.5);g.rotation.set(.10+.05*sin(t*2+k),k*-.10,k*.12)});
 // deer
 const gal=1.0-ss(GO-.3,GO+1.2,t),gt=t*mix(7,15,ss(3,14,t));deer.forEach((g,i)=>{const a=gt+g.ph*.35,b=g.base;const ex=ft*ss(0,2.5,ft)*.10*(1+i*.07);g.position.set(b.x*(1+.05*sin(t*1.1+i))+(i%2?1:-1)*ex*.5,b.y+.055*sin(a*1)*gal+.03*sin(t*1.3+i)+(b.z+3)*-.03*pitch(t)*2+ex*sin(i*2.1)*.5,b.z);g.rotation.set(.06*sin(a+1)*gal+pitch(t)*.22+ft*.03*sin(i*1.9),.03*sin(t+i)+ft*.03*cos(i*2.3),ft*.05*sin(i*2.7+1));
  g.lg.forEach(([A_,B_,fr,rt])=>{const p=a+(fr?PI*.9:0)+rt*.5;A_.rotation.x=mix(.35*sin(i*3+fr*2+rt+t*.9),.85*sin(p),gal);B_.rotation.x=mix(.5,max(0,.9*cos(p)+.35),gal)*(fr?-1:-1)});
  // number 1 looks back at us, bored
  const lb=(i===1?ss(10.9,11.5,t)*(1-ss(13.2,13.7,t))+ss(21.4,22.0,t)*(1-ss(24.0,24.6,t)):0)+(i===0?ss(28.4,29.2,t)*(1-ss(33.0,33.8,t)):0)+(i===1?ss(33.2,34.0,t):0);g.hd.rotation.set(.12*sin(a+.6)*gal*(1-lb)+.25*lb,(i%2?-1:1)*2.55*lb+.1*sin(t*.7+i),0);g.lids.forEach(l=>l.rotation.x=mix(-.9,-.15,max(lb,.2)))});
 // reins
 for(let r=0;r<2;r++){const h=arms[r].position,a=V(h.x,h.y+.005,h.z-.09),b=V((r?1:-1)*.40,.36,-3.3);sl.localToWorld(a);let pv=a;for(let i=0;i<NR;i++){const u=(i+1)/NR;let p;if(u<.5){const w=u*2;p=a.clone().lerp(b,w);p.y-=.16*sin(w*PI)*(1+gl_*-.8)+.02*sin(t*14+w*9)*gal}else{const w=(u-.5)*2;p=b.clone().lerp(V((r?1:-1)*.42,.50,-9),w);p.y+=.02*sin(t*12+w*20)*gal}seg(reins[r],i,pv,p);pv=p}reins[r].instanceMatrix.needsUpdate=true}
 // elf
 const f=fear(t),lkE=keyf([[0,.15],[2.4,.15],[3,.95],[4.8,.95],[5.4,.1],[7.0,.1],[7.5,1],[9.2,1],[9.8,.05],[12.6,.1],[14.2,.1],[14.8,.8],[16.5,.7],[17.6,.1],[18.4,-.35],[20.2,-.3],[20.9,1],[23,1],[24,.3],[27.8,.3],[28.6,.9],[30,.4],[31.4,1.05],[36,1.05]],t);
 const jit=f*(1-gl_)*.006;elf.position.set(.36+jit*sin(t*63),1.47+.02*sin(t*3)*(1-gl_)+jit*sin(t*71)+ft*.035*ss(0,2,ft),-1.12);elf.rotation.set(-.10*ss(6,14,t)*(1-gl_)+ft*.02,PI-lkE*PI*.70,.10*sin(t*1.2)*.4+ft*.03);
 EH.rotation.set(.06*sin(t*2.3)-.10*gl_*sin(t*.8),-.80*lkE+.08*sin(t*1.7),.10*sin(t*1.4)+.14*ss(31.2,32,t));
 eP.forEach((p,i)=>{p.position.set(.010*sin(t*1.3)*(1-f)+(lkE>.7?-.004:0),.004+.004*f*sin(t*40),.0205);p.scale.setScalar(mix(1.25,.72,f))});const bl=pow(max(0,sin(t*1.9+.4)),60);eL.forEach(([e,l])=>{l.rotation.x=mix(mix(-.55,-1.35,f),.3,bl);e.scale.setScalar(mix(1,1.22,f))});
 eB.forEach((b,i)=>{const k=i?1:-1;b.position.y=.098+.022*f;b.rotation.z=PI/2+k*mix(-.12,.42,f)});const talk=.0;mouth.scale.set(mix(1.15,.72,f),mix(.16,1.05,f)*(1+.12*sin(t*23)*f),.5);mouth.position.y=mix(-.072,-.082,f);
 const wind=ss(2,14,t)*(1-ss(23.5,26,t));eHat.forEach((g,i)=>{g.rotation.set((mix(.16,0,wind))*(i?1:.4)-0*wind,0,0);const lz=elf.rotation.y+EH.rotation.y;/* bend toward +z (backwards) in world */const bx=cos(lz),bz=-sin(lz);const am=wind*(.40+.10*sin(t*21+i*1.3))*(i?1:.3)+(1-wind)*(1-gl_)*.10+gl_*.10*sin(t*.9+i*.7);g.rotation.x=am*bx;g.rotation.z=-am*(-sin(lz))*-1});
 earG.forEach((g,i)=>g.rotation.z=(i?1:-1)*(-.35*f+.05*sin(t*8)));
 eArm.forEach(({u,h,k})=>{const e=elf.position;const grip=k<0;const hold=ss(5,6,t)*(1-gl_);let hp=grip?V(e.x-.17,1.12,-1.50):V(e.x+.20,1.12,-1.48).lerp(V(e.x+.16,e.y+.19,e.z+.02),hold);hp=hp.lerp(V(e.x+(grip?-.34:.33),e.y-.02+.05*sin(t*1.1+k),e.z+.10),gl_*ss(0,1.2,ft));const sh=V(e.x+(grip?-.13:.13),e.y-.235,e.z);const el=sh.clone().add(hp).multiplyScalar(.5).add(V((grip?-1:1)*.07,-.05,.04));seg(u,0,sh,el);seg(u,1,el,hp);u.instanceMatrix.needsUpdate=true;h.position.copy(hp)});
 // embers, baubles
 ES.forEach((e,i)=>{const a=((t*3.2+e.p)%1);const on=he>.25&&t<24?1:0;emb.setMatrixAt(i,loc(e.x*(1+a*.6),e.y+a*.3,-9+a*10.5,0,0,0,e.s*on+1e-6,e.s*on+1e-6,e.s*on*9+1e-6))});emb.instanceMatrix.needsUpdate=true;
 OS.forEach((o,i)=>{const on=ss(0,.6,ft);orb.setMatrixAt(i,loc(o.x+o.vx*ft,o.y-.18+o.vy*ft,o.z+o.vz*ft,ft,ft*.5,0,o.r*on+1e-6,o.r*on+1e-6,o.r*on+1e-6))});orb.instanceMatrix.needsUpdate=true;
 pl.visible=he>.01;R.setClearColor('#000000',0);R.render(B,cam);X.drawImage(gl,0,0);
 // bloom + grade
 SX.globalCompositeOperation='source-over';SX.filter='none';SX.globalAlpha=1;SX.drawImage(cvs,0,0,270,480);SX.globalCompositeOperation='multiply';SX.drawImage(sm,0,0);SX.globalCompositeOperation='source-over';
 X.save();X.globalCompositeOperation='screen';X.filter='blur(14px)';X.globalAlpha=.62;X.drawImage(sm,0,0,W,H);X.filter='blur(46px)';X.globalAlpha=.42;X.drawImage(sm,0,0,W,H);X.restore();X.filter='none';
 {const g=X.createRadialGradient(W/2,H*.48,H*.30,W/2,H*.5,H*.66);g.addColorStop(0,'rgba(4,6,18,0)');g.addColorStop(1,'rgba(4,6,18,.50)');X.fillStyle=g;X.fillRect(0,0,W,H)}
 const fl=t>13.8?exp(-(t-13.8)*7):0;if(fl>.01){X.fillStyle=`rgba(235,243,255,${fl*.75})`;X.fillRect(0,0,W,H)}
 return cvs.toDataURL('image/jpeg',q)};window.READY=1;
