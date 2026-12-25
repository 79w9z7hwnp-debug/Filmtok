import * as T from './three.module.js';
// 006 "A snowball that doubles every 2 seconds". Real metres. World layer (one lit shader for everything, baked terrain light, analytic ball shadow) + sharp foreground layer (terrace, snowman, mitten) + ray traced space shot.
const W=1080,H=1920,PI=Math.PI,{sin,cos,min,max,abs,exp,floor,sqrt,pow}=Math;
const cl=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
let sd=41;const rnd=(a=1,b)=>{sd=(sd*16807)%2147483647;const r=sd/2147483647;return b===undefined?r*a:a+(b-a)*r},pick=a=>a[floor(rnd()*a.length)];
const lin1=(k,t)=>{for(let i=1;i<k.length;i++)if(t<=k[i][0]){const a=k[i-1],b=k[i];return mix(a[1],b[1],cl((t-a[0])/(b[0]-a[0])))}return k[k.length-1][1]};
const keyf=(k,t)=>{for(let i=1;i<k.length;i++)if(t<=k[i][0]){const a=k[i-1],b=k[i];return mix(a[1],b[1],ss(a[0],b[0],t))}return k[k.length-1][1]};
// ---- cuts: [video start, T at start]
export const CUT=[[0,27.0],[3.3,-1.2],[6.2,4.0],[8.7,8.6],[11.1,13.0],[13.5,18.0],[16.7,21.2],[20.0,24.2],[22.6,26.6],[27.0,31.7],[30.3,52.0]];
const shot=v=>{let i=0;while(i<CUT.length-1&&v>=CUT[i+1][0]-1e-6)i++;return i},TT=v=>{const i=shot(v);return CUT[i][1]+(v-CUT[i][0])*(i===0?.55:i===3?.6:1)};
const C=h=>new T.Color(h),V=(x,y,z)=>new T.Vector3(x,y,z);
const R=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,canvas:document.getElementById('c')});R.setSize(W,H,false);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.NoToneMapping;
/* ============ terrain ============ */
const hs=(i,j)=>{let n=(i*374761393+j*668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
const vn=(x,y)=>{const i=floor(x),j=floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return mix(mix(hs(i,j),hs(i+1,j),f),mix(hs(i,j+1),hs(i+1,j+1),f),g)};
const fbm=(x,y,o)=>{let a=.5,s=0;for(let i=0;i<o;i++){s+=a*vn(x,y);const q=1.6*x+1.2*y;y=-1.2*x+1.6*y+3.1;x=q;a*=.5}return s};
const ridge=(x,y,o)=>{let a=.5,s=0,w=1;for(let i=0;i<o;i++){let n=1-abs(vn(x,y)*2-1);n*=n*w;w=cl(n*1.8);s+=a*n;const q=1.6*x+1.2*y;y=-1.2*x+1.6*y+5.7;x=q;a*=.5}return s};
const ZR=-1800,PZ=[[0,-6],[1.2,-16],[4,-52],[6.6,-112],[8,-160],[10.4,-262],[13,-420],[15.4,-585],[18,-775],[20,-1000],[21.2,-1170],[22.6,-1490],[23.4,-1690],[24.2,ZR-20],[24.8,ZR]];
const px=z=>12*sin(z*.013)*ss(-20,-120,z)+60*ss(-500,-1000,z)+20*ss(-1100,-1500,z);
const LK=[60,-1790,980,560]; // lake
function hgt(x,z){const u=cl((-z-7)/1090);let m=600*pow(1-u,1.42);if(z>-7)m=600;const ax=abs(x-px(z)*.8);
 const side=ss(90,620,ax)*(m/600);m-=side*150*(1-.5*fbm(x*.004+3,z*.004,3));
 const am=ss(26,140,ax)*ss(0,.12,u);m+=am*(fbm(x*.012,z*.012,4)-.47)*70*(.25+.75*ss(.0,.5,m/600));m+=(fbm(x*.07,z*.05,3)-.44)*2.6*ss(-16,-50,z);
 const far=ss(-2100,-5600,z),sd_=ss(760,2500,abs(x-60));let k=max(far,sd_);const rr=ridge(x*.00042+1.7,z*.00042+.3,7);let mt=k*(420+1950*rr*(.65+.6*far))*(.55+.45*k);
 if(z>-1100)mt*=ss(300,1700,abs(x));
 let h=m+mt+(6*fbm(x*.006,z*.006,3)+3)*ss(-20,-90,z);const e=((x-LK[0])/LK[2])**2+((z-LK[1])/LK[3])**2;const lk=e+.25*(fbm(x*.004+9,z*.004,3)-.45);h=mix(-9,h,ss(.80,1.12,lk));return h}
const HM=[1024,1536],X0=-9000,XW=18000,Z0=300,ZW=-14300; // baked height, normal and sun
const L=V(-.60,.36,-.72).normalize();
const hd=new Float32Array(HM[0]*HM[1]),hw=(i)=>{const s=i/(HM[0]-1)*2-1;return 9000*Math.sign(s)*(.12*abs(s)+.88*pow(abs(s),2.6))},hz=j=>{const w=j/(HM[1]-1);return Z0+ZW*(.16*w+.84*pow(w,2.4))};
const XS=new Float32Array(HM[0]).map((_,i)=>hw(i)),ZS=new Float32Array(HM[1]).map((_,j)=>hz(j));
for(let j=0;j<HM[1];j++)for(let i=0;i<HM[0];i++)hd[j*HM[0]+i]=hgt(XS[i],ZS[j]);
const inv=(A,v,n)=>{let a=0,b=n-1;const up=A[n-1]>A[0];while(b-a>1){const m=(a+b)>>1;if((A[m]<=v)===up)a=m;else b=m}return a+cl((v-A[a])/(A[b]-A[a]))};
// inverse tables for quick lookup
const IXN=8192,IX=new Float32Array(IXN+1).map((_,k)=>inv(XS,X0+XW*k/IXN,HM[0])),IZ=new Float32Array(IXN+1).map((_,k)=>inv(ZS,Z0+ZW*k/IXN,HM[1]));
const hb=(x,z)=>{const a=cl((x-X0)/XW)*IXN,b=cl((z-Z0)/ZW)*IXN;const i=IX[floor(a)],j=IZ[floor(b)];const i0=min(HM[0]-2,floor(i)),j0=min(HM[1]-2,floor(j)),f=i-i0,g=j-j0,o=j0*HM[0]+i0;return mix(mix(hd[o],hd[o+1],f),mix(hd[o+HM[0]],hd[o+HM[0]+1],f),g)};
const td=new Uint8Array(HM[0]*HM[1]*4);
for(let j=0;j<HM[1];j++)for(let i=0;i<HM[0];i++){const o=j*HM[0]+i,x=XS[i],z=ZS[j],i0=max(0,i-1),i1=min(HM[0]-1,i+1),j0=max(0,j-1),j1=min(HM[1]-1,j+1);
 const dx=(hd[j*HM[0]+i1]-hd[j*HM[0]+i0])/(XS[i1]-XS[i0]),dz=(hd[j1*HM[0]+i]-hd[j0*HM[0]+i])/(ZS[j1]-ZS[j0]),l=1/sqrt(dx*dx+dz*dz+1);
 let s=1,st=6+abs(XS[i1]-XS[i0]),q=st;const y=max(hd[o],0)+1;for(let k=0;k<44&&q<7000;k++){const hh=hb(x+L.x*q,z+L.z*q)-(y+L.y*q);s=min(s,.5-hh/(q*.05+3)*.5);if(s<=0)break;q+=st;st*=1.13}
 td[o*4]=255*(.5-.5*dx*l);td[o*4+1]=255*(.5-.5*dz*l);td[o*4+2]=255*cl(s);td[o*4+3]=255*cl(.5+.5*l)}
const tN=new T.DataTexture(td,HM[0],HM[1]);tN.magFilter=tN.minFilter=T.LinearFilter;tN.needsUpdate=true;
/* ============ shared world shader ============ */
const U={bl:{value:new T.Vector4(0,0,0,.05)},L:{value:L},tN:{value:tN},t:{value:0},TT:{value:0},trz:{value:0}};
// light colours
const LIT=`uniform vec4 bl;uniform vec3 L;uniform float t,TT;
const vec3 SUN=vec3(2.55,1.95,1.36),AMB=vec3(.27,.38,.68),GRD=vec3(.34,.33,.40);
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float bsh(vec3 P){vec3 o=bl.xyz-P;float a=dot(o,L);if(a<0.)return 1.;float d=sqrt(max(0.,dot(o,o)-a*a));float w=a*.035+bl.w*.04+.01;return smoothstep(-w,w,d-bl.w);}
float bao(vec3 P){vec3 o=bl.xyz-P;float d2=dot(o,o)/(bl.w*bl.w);return 1.-.72/max(1.,d2)*step(1.02,d2)*clamp(o.y/(bl.w)+.3,0.,1.);}
vec3 sky(vec3 r){float y=max(r.y,0.);float s=max(dot(normalize(r),L),0.);float hs=max(dot(normalize(vec3(r.x,0.,r.z)+1e-5),normalize(vec3(L.x,0.,L.z))),0.);
 vec3 c=mix(vec3(.72,.66,.78),vec3(.10,.22,.58),1.-exp(-y*3.4));c=mix(c,vec3(1.45,.86,.46),exp(-y*7.5)*(.35+.65*pow(hs,3.)));c+=vec3(1.5,.85,.40)*(pow(s,7.)*.32+pow(s,60.)*.8);return c;}
vec3 haze(vec3 c,vec3 P){vec3 v=P-cameraPosition;float d=length(v);vec3 r=v/d;float y0=cameraPosition.y,y1=P.y;float dy=y1-y0;float H0=620.;float k=abs(dy)<1.?exp(-y0/H0):(exp(-y0/H0)-exp(-y1/H0))*H0/dy;float f=1.-exp(-max(0.,d-150.)*k*.00012-d*.00003);
 float s=max(dot(r,L),0.);vec3 hc=mix(vec3(.46,.55,.84),vec3(1.25,.86,.62),.06+.80*pow(s,5.));hc*=mix(.42,1.,mix(bsh(P*.6+cameraPosition*.4),1.,.45));return mix(c,hc,f);}
vec3 lit(vec3 P,vec3 N,vec3 al,float sh,float wr){float nl=max(0.,(dot(N,L)+wr)/(1.+wr));float b=bsh(P),o=bao(P);vec3 c=al*(SUN*nl*sh*b+(AMB*(.55+.45*N.y)+GRD*(.5-.5*N.y)*mix(.45,1.,b))*o);return c;}
`;
const XZ=`uniform sampler2D tN;vec4 bake(vec2 p){float s=p.x/9000.;float a=abs(s);/*invert .12a+.88a^2.6*/float q=a;for(int i=0;i<5;i++)q-=(.12*q+.88*pow(q,2.6)-a)/(.12+2.288*pow(max(q,1e-4),1.6));float w0=clamp((p.y-300.)/-14300.,0.,1.),w=max(w0,.02);for(int i=0;i<6;i++)w-=(.16*w+.84*pow(w,2.4)-w0)/(.16+2.016*pow(max(w,1e-4),1.4));return texture2D(tN,vec2(.5+.5*sign(s)*q,w));}`;
const S=new T.Scene();
/* sky */
const sk=new T.Mesh(new T.SphereGeometry(20000,32,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,fragmentShader:LIT+`varying vec3 d;void main(){vec3 r=normalize(d);vec3 c=sky(r);float s=dot(r,L);c+=vec3(1.,.82,.55)*smoothstep(.99965,.99985,s)*30.+vec3(1.,.7,.4)*pow(max(s,0.),1400.)*5.;
 vec2 p=r.xz/(r.y+.13);float n=fb(p*vec2(1.3,2.4)+vec2(t*.012,0.)+3.),m=fb(p*vec2(1.3,2.4)+vec2(t*.012,0.)+3.+vec2(-.10,-.13));float a=smoothstep(.50,.78,n)*smoothstep(.02,.14,r.y);c=mix(c,mix(vec3(.62,.52,.66),vec3(1.9,1.25,.82),clamp(.5+(n-m)*4.,0.,1.)),a*.75);
 gl_FragColor=vec4(c,1.);}`}));sk.frustumCulled=false;sk.renderOrder=-5;S.add(sk);
/* terrain mesh */
const pathTex=(()=>{const n=1024,d=new Float32Array(n);for(let i=0;i<n;i++){const z=-1800*i/n;const Tt=lin1(PZ.map(([a,b])=>[-b,a]),-z);d[i]=Tt}const q=new T.DataTexture(d,n,1,T.RedFormat,T.FloatType);q.minFilter=q.magFilter=T.NearestFilter;q.needsUpdate=true;return q})();
U.pt={value:pathTex};
{const nx=460,nz=820,g=new T.PlaneGeometry(1,1,nx,nz),P=g.attributes.position,Nn=g.attributes.normal;let k=0;for(let j=0;j<=nz;j++){const w=j/nz,z=14-14000*(.075*w+.925*pow(w,3.1));for(let i=0;i<=nx;i++,k++){const s=i/nx*2-1,x=9000*Math.sign(s)*(.028*abs(s)+.972*pow(abs(s),3.1));P.setXYZ(k,x,hgt(x,z),z);const e=1+.004*sqrt(x*x+z*z);const a=hgt(x+e,z)-hgt(x-e,z),b=hgt(x,z+e)-hgt(x,z-e),l=1/sqrt(a*a+b*b+4*e*e);Nn.setXYZ(k,-a*l,2*e*l,-b*l)}}
 const m=new T.ShaderMaterial({side:T.BackSide,uniforms:U,vertexShader:`varying vec3 P,N;void main(){P=position;N=normal;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,fragmentShader:LIT+XZ+`uniform sampler2D pt;varying vec3 P,N;
 float pxz(float z){return 12.*sin(z*.013)*smoothstep(-20.,-120.,z)+60.*smoothstep(-500.,-1000.,z)+20.*smoothstep(-1100.,-1500.,z);}
 void main(){vec4 b=bake(P.xz);{float o=length(P-cameraPosition)*.006;if(o>4.)b=(b*2.+bake(P.xz+vec2(o,o))+bake(P.xz+vec2(-o,o))+bake(P.xz+vec2(o,-o))+bake(P.xz-vec2(o,o)))/6.;}vec3 nb=normalize(vec3(b.x*2.-1.,b.a*2.-1.+.02,b.y*2.-1.));float d=length(P-cameraPosition);vec3 n=normalize(mix(normalize(N),nb,smoothstep(500.,1500.,d)));
 float f1=smoothstep(90.,10.,d),f2=smoothstep(600.,60.,d),f3=smoothstep(3500.,400.,d);
 float e=.06;vec2 q=P.xz;
 float a0=fb(q*.9)*f2*.9+n2(q*6.)*f1*.17+fb(q*.06)*6.*f3,ax=fb((q+vec2(e*4.,0.))*.9)*f2*.9+n2((q+vec2(e*4.,0.))*6.)*f1*.17+fb((q+vec2(e*4.,0.))*.06)*6.*f3,az=fb((q+vec2(0.,e*4.))*.9)*f2*.9+n2((q+vec2(0.,e*4.))*6.)*f1*.17+fb((q+vec2(0.,e*4.))*.06)*6.*f3;
 n=normalize(n-vec3(ax-a0,0.,az-a0)/(e*4.)*.75);
 float sl=n.y;float rn=fb(P.xz*.012+P.y*.02)*.6+fb(P.xz*.09)*.4;float hr=smoothstep(40.,500.,P.y);
 float rk=smoothstep(.70,.54,nb.y+(rn-.5)*.42)*smoothstep(120.,380.,abs(P.x)+max(0.,-P.z-2600.));
 vec3 sn=vec3(.80,.83,.88)*(.93+.10*fb(P.xz*.4)*f2+.03);vec3 ro=mix(vec3(.15,.145,.16),vec3(.34,.32,.33),fb(P.xz*.05+P.y*.06));
 // forest cover far away
 float fo=smoothstep(.40,.56,fb(P.xz*.0035+7.))*smoothstep(760.,520.,P.y+140.*rn)*smoothstep(8.,24.,P.y)*smoothstep(.45,.62,nb.y)*smoothstep(900.,1500.,d)*max(smoothstep(150.,260.,abs(P.x-60.)),smoothstep(-2250.,-2400.,P.z));
 vec3 al=mix(sn,ro,rk);float tx=n2(P.xz*.16)*.6+n2(P.xz*.45)*.4;al=mix(al,mix(vec3(.035,.060,.055),vec3(.22,.27,.30),smoothstep(.55,.9,tx)),fo*.92);
 // village meadow streets
 // groove of the ball
 float r=0.;if(P.z<-14.&&P.z>-1500.){float Tz=texture2D(pt,vec2(-P.z/1800.,.5)).r;if(Tz<TT){r=.05*exp2(Tz/2.);float dx=abs(P.x-pxz(P.z));float w=r*.62;float in_=smoothstep(w,w*.86,dx);float ed=smoothstep(w*.35,0.,abs(dx-w));al=mix(al,vec3(.70,.76,.88)*(.82+.25*n2(vec2(dx/w*7.,P.z/w*2.5))),in_);al*=1.+.16*ed;n=normalize(n+vec3(sign(P.x-pxz(P.z))*(in_*-.45*dx/w+ed*.35),0.,(n2(P.xz/w*4.)-.5)*.5*in_));}}
 // ski tracks
 float tr=0.;if(d<500.&&P.z<-9.){for(int i=0;i<4;i++){float fi=float(i);float cx=sin(P.z*.045*(1.+.2*fi)+fi*2.1)*(4.+2.*fi)+(fi-1.5)*9.;float dd=abs(abs(P.x-cx)-.16);tr+=smoothstep(.09,.02,dd)*smoothstep(140.,20.,d);}}al*=1.-.30*min(tr,1.);
 vec3 c=lit(P,n,al,b.z,.10*(1.-rk));
 // sparkle
 float g=h2(floor(P.xz*120.));c+=SUN*b.z*bsh(P)*step(.9965,g)*smoothstep(12.,3.,d)*.9*(1.-rk);
 gl_FragColor=vec4(haze(c,P),1.);}`});const q=new T.Mesh(g,m);q.frustumCulled=false;S.add(q)}
/* lake: dark water with mirror of sky and ball */
{const g=new T.CircleGeometry(1,96);g.rotateX(-PI/2);const q=new T.Mesh(g,new T.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 P;void main(){vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:LIT+`varying vec3 P;void main(){vec3 v=normalize(P-cameraPosition);float d=length(P-cameraPosition);vec2 q=P.xz*.05;float ag=smoothstep(22.2,23.,TT);float rd=length(P.xz-bl.xz);float rg=sin((rd-bl.w*.9)*.09-t*7.)*exp(-max(0.,rd-bl.w*.5)/(260.))*ag;
 vec3 n=normalize(vec3((n2(q+t*.4)-.5)*.10+rg*.10*(P.x-bl.x)/max(rd,1.),1.,(n2(q*1.3-t*.3+9.)-.5)*.10+rg*.10*(P.z-bl.z)/max(rd,1.)));vec3 r=reflect(v,n);r.y=abs(r.y);
 vec3 rc=sky(r);vec3 o=P-bl.xyz;float b=dot(o,r),c_=dot(o,o)-bl.w*bl.w,D=b*b-c_;if(D>0.&&-b-sqrt(D)>0.){vec3 h=P+r*(-b-sqrt(D));vec3 hn=(h-bl.xyz)/bl.w;rc=haze(vec3(.9)*(SUN*max(0.,dot(hn,L))+AMB*(.6+.4*hn.y)+GRD*.35),h);}
 float mt=smoothstep(.0,.16,r.y);rc=mix(vec3(.30,.33,.45),rc,mt);float F=.06+.94*pow(1.-max(0.,dot(-v,n)),4.);vec3 c=mix(vec3(.012,.045,.075)*(.4+.6*bsh(P)),rc,clamp(F+.18,0.,1.));
 float ic=smoothstep(.50,.62,fb(P.xz*.012)+.35*smoothstep(700.,1000.,length((P.xz-vec2(60.,-1790.))*vec2(1.,1.75))));c=mix(c,vec3(.66,.74,.86)*(SUN*.36*bsh(P)+AMB),ic*.8*(1.-ag*smoothstep(500.,300.,rd)));
 c+=vec3(.9)*(AMB+SUN*.3*bsh(P))*smoothstep(.55,1.,rg+n2(P.xz*.1)*.5)*ag*.5;
 gl_FragColor=vec4(haze(c,P),1.);}`}));q.scale.set(1150,1,700);q.position.set(LK[0],0,LK[1]);S.add(q)}
/* ---- generic instanced props: merged geometry with vertex colours ---- */
const merge=l=>{const p=[],n=[],c=[];for(const[g0,col,m]of l){const g=g0.index?g0.toNonIndexed():g0.clone();if(m)g.applyMatrix4(m);const k=C(col),P=g.attributes.position,N=g.attributes.normal;for(let i=0;i<P.count;i++){p.push(P.getX(i),P.getY(i),P.getZ(i));n.push(N.getX(i),N.getY(i),N.getZ(i));c.push(k.r,k.g,k.b)}}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('normal',new T.Float32BufferAttribute(n,3));q.setAttribute('col',new T.Float32BufferAttribute(c,3));return q};
const mt=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(sx,sy,sz));
const box=(a,b,c)=>new T.BoxGeometry(a,b,c),cyl=(a,b,h,s=14)=>new T.CylinderGeometry(a,b,h,s),cone=(r,h,s=9)=>new T.ConeGeometry(r,h,s),sph=(r,a=18,b=12)=>new T.SphereGeometry(r,a,b),cap=(r,l,s=10)=>new T.CapsuleGeometry(r,l,4,s);
const pm=new T.ShaderMaterial({uniforms:U,side:T.DoubleSide,vertexShader:`attribute vec3 col;attribute vec4 tk;varying vec3 P,N,cc;varying float gl;uniform float TT;void main(){mat4 m=modelMatrix*instanceMatrix;float s=(TT>tk.x&&TT<tk.y)?1.:0.;vec4 w=m*vec4(position*s,1.);P=w.xyz;N=normalize(mat3(m)*normal);cc=col;if(col.r>.985&&col.b<.02&&col.g<.02)cc=pow(vec3(tk.z,fract(tk.w),fract(tk.w*7.3)),vec3(1.6));gl=col.g>1.?1.:0.;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:LIT+XZ+`varying vec3 P,N,cc;varying float gl;void main(){vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;float s=1.;if(P.y<560.&&distance(P,bl.xyz)>bl.w*1.6)s=bake(P.xz).z;vec3 c=lit(P,n,cc,s,.15);if(gl>.5)c=cc*vec3(1.6,1.,.55);gl_FragColor=vec4(haze(c,P),1.);}`});
const dm=new T.Matrix4();
const props=(g_,list,mat=pm)=>{const g=g_.clone();const q=new T.InstancedMesh(g,mat,list.length),k=new Float32Array(list.length*4);list.forEach((o,i)=>{q.setMatrixAt(i,o.m||dm);k.set([o.a??-99,o.b??999,o.r??rnd(),o.s??rnd()],i*4)});g.setAttribute('tk',new T.InstancedBufferAttribute(k,4));q.frustumCulled=false;S.add(q);return q};
/* ball position */
const BR=T=>.05*pow(2,max(T,0)/2),pz=T=>keyfS(PZ,T);
function keyfS(k,t){if(t<=k[0][0])return k[0][1];const n=k.length;if(t>=k[n-1][0])return k[n-1][1];let i=1;while(t>k[i][0])i++;const a=k[i-1],b=k[i],h=b[0]-a[0],s=(b[1]-a[1])/h,p=k[max(0,i-2)],q=k[min(n-1,i+1)];const m0=i>1?(b[1]-p[1])/(b[0]-p[0]):s,m1=i<n-1?(q[1]-a[1])/(q[0]-a[0]):0,u=(t-a[0])/h;return a[1]*(1+2*u)*(1-u)**2+m0*h*u*(1-u)**2+b[1]*u*u*(3-2*u)+m1*h*u*u*(u-1)}
const bpos=T=>{const r=BR(T),z=pz(T),x=px(z);let y=max(z<-1330?-6:-99,hgt(x,z));const u=(-z-7)/1090;const sl=u>0&&u<1?600*1.42*pow(1-u,.42)/1090:0;let up=r*sqrt(1+sl*sl)*.97;let Y=y+up;if(T<1.3&&T>=0){const f=T/1.3;Y=mix(601.7,Y,f)+7*f*(1-f)}return V(x,Y,z)};
const ROT=(()=>{const a=[0];let p=bpos(0);for(let i=1;i<=2700;i++){const q=bpos(i/100);a.push(a[i-1]+p.distanceTo(q)/max(.25,BR(i/100)));p=q}return a})(),rot=T=>{const x=cl(T*100,0,2699),i=floor(x);return mix(ROT[i],ROT[i+1],x-i)};
const Tz=z=>{let a=0,b=24;for(let i=0;i<22;i++){const m=(a+b)/2;pz(m)>z?a=m:b=m}return a};
const hitT=(x,z,h=0)=>{ // when does the ball reach (x,z)
 const t0=Tz(min(-1,z));for(let k=max(0,t0-2);k<t0+1.2;k+=.04){const p=bpos(k),r=BR(k);if(Math.hypot(p.x-x,p.z-z)<r*.93+.1)return k}for(let k=24;k<33;k+=.1)if(Math.hypot(80-x,ZR-z)<BR(k)*.45)return k;return 999};
/* trees */
const treeG=(()=>{const l=[[cyl(.05,.09,.35,6),'#3a281c',mt(0,.12,0)]];for(let k=0;k<5;k++){const r=.42*(1-k*.175),y=.30+k*.19;const g=cone(r,.36,9);const P=g.attributes.position;for(let i=0;i<P.count;i++){const a=Math.atan2(P.getZ(i),P.getX(i));if(P.getY(i)<0){const q=1+.16*sin(a*4+k*2);P.setX(i,P.getX(i)*q);P.setZ(i,P.getZ(i)*q);P.setY(i,P.getY(i)-.03*sin(a*4+k*2))}}g.computeVertexNormals();l.push([g,k%2?'#16302a':'#1b3a31',mt(0,y,0)]);l.push([g,'#dfe8f4',mt(.012,y+.045,.0,0,.3,0,.80,.84,.80)])}return merge(l)})();
{const l=[];let g=0;while(l.length<5200&&g++<60000){const near=l.length<900;const z=near?-rnd(60,1000):-rnd(120,1330)*1.0-(rnd()<.35?rnd(0,1500):0),x=near?rnd(-190,190):rnd(-900,980);const d=abs(x-px(z));if(d<(z>-560?17:26)+9*vn(z*.05,3))continue;if(x<-40&&x>-560&&z<-985&&z>-1290)continue;if(x>70&&x<92&&z>-1000&&z<-60)continue;const y=hgt(x,z);if(y<5||y>560)continue;if(fbm(x*.011+5,z*.011,3)<(near?.40:.43))continue;const s=rnd(6,13);l.push({m:mt(x,y-.4,z,0,rnd(6),rnd(-.03,.03),s*.92,s,s*.92),b:hitT(x,z)})}props(treeG,l)}
/* village */
const winC='#ffb84d';const roof=(w,d,h,c,y,o=.5)=>{const s=new T.Shape();s.moveTo(-w/2-o,0);s.lineTo(0,h);s.lineTo(w/2+o,0);s.lineTo(w/2+o,.5);s.lineTo(0,h+.65);s.lineTo(-w/2-o,.5);const g=new T.ExtrudeGeometry(s,{depth:d+1.4,bevelEnabled:false});return[g,c,mt(0,y,-d/2-.7)]};
const gab=(w,d,h,c,y)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(0,h);s.lineTo(w/2,0);return[new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),c,mt(0,y,-d/2)]};
const gw=(l,x,y,z,ry,w=.9,h=1.1)=>{const g=box(w,h,.08);l.push([box(w+.3,h+.3,.06),'#5b3a26',mt(x,y,z,0,ry,0)]);l.push([g,'#ffffff',mt(x+.05*sin(ry),y,z+.05*cos(ry),0,ry,0)]);l[l.length-1][3]=1};
const mergeL=l=>{const q=merge(l);let o=0;const c=q.attributes.col;for(const[g,,,f]of l){const n=g.index?g.index.count:g.attributes.position.count;if(f)for(let i=0;i<n;i++)c.setXYZ(o+i,1.7,1.12,.5);o+=n}return q};
const houseG=[0,1,2].map(k=>{const w=[9,8,11][k],d=[11,9,12][k],l=[[box(w,3,d),['#e9dfd0','#efe6da','#d8cdbd'][k],mt(0,1.5,0)],[box(w,3,d),['#6b4227','#7b4d2d','#553421'][k],mt(0,4.5,0)],gab(w,d,3.4,['#6b4227','#7b4d2d','#553421'][k],6),roof(w,d,3.4,'#eef3fa',6),[box(1.1,2.4,1.1),'#6d5a50',mt(w*.22,9.2,1.5)],[box(1.4,.35,1.4),'#eef3fa',mt(w*.22,10.5,1.5)],[box(w+.6,.18,1.3),'#4a2d1b',mt(0,3.1,d/2+.6)],[box(w+.6,.7,.08),'#5d3a22',mt(0,3.6,d/2+1.2)]];for(const s of[1,-1])for(let i=0;i<3;i++)for(const y of[1.7,4.6])if((i+y+k)%5>.5)gw(l,(i-1)*w*.29,y,s*(d/2+.04),s>0?0:PI);for(const s of[1,-1])for(let i=0;i<3;i++)gw(l,s*(w/2+.04),i%2?4.6:1.7,(i-1)*d*.28,s*PI/2);return mergeL(l)});
const HP=[[],[],[]];{let g=0;const P=[];while(P.length<84&&g++<9000){const x=rnd(-540,-62),z=rnd(-1275,-1000);const y=hgt(x,z);if(y<3||y>70||Math.hypot(x+215,z+1130)<26)continue;if(P.some(p=>Math.hypot(p[0]-x,p[1]-z)<17))continue;P.push([x,z]);HP[P.length%3].push({m:mt(x,y-.5,z,0,pick([0,PI/2,PI,-PI/2])+rnd(-.2,.2),0,rnd(.9,1.15)),b:999})}HP.forEach((l,k)=>props(houseG[k],l))}
{const l=[[box(9,9,18),'#efe9df',mt(0,4.5,-10)],gab(9,18,5,'#efe9df',9),[box(6.4,24,6.4),'#f3eee6',mt(0,12,3)],[cone(5.2,15,4),'#7c3b2c',mt(0,31.5,3,0,PI/4,0)],[box(7,.6,7),'#eef3fa',mt(0,24,3)],[sph(.6),'#f0b64a',mt(0,39.4,3)],[box(.18,2.6,.18),'#f0b64a',mt(0,41,3)],[box(1.3,.18,.18),'#f0b64a',mt(0,41.3,3)]];const r=roof(9,18,5,'#eef3fa',9);r[2]=mt(0,9,-19.7);l.push(r);l[1][2]=mt(0,9,-19);for(const s of[1,-1])for(let i=0;i<4;i++)gw(l,s*4.55,5,-16+i*4,s*PI/2,1.1,3);gw(l,0,17,6.25,0,1.6,2.6);l.push([cyl(1.7,1.7,.1,28),'#fff8ea',mt(0,21,6.25,PI/2,0,0)]);l.push([box(.16,1.3,.1),'#222222',mt(0,21.5,6.34)]);l.push([box(.9,.16,.1),'#222222',mt(.4,21,6.34)]);props(mergeL(l),[{m:mt(-215,hgt(-215,-1130)-.4,-1130,0,.55,0,1.15)}])}
/* ski lift at x = px+... : pylons, cables, chairs with people */
const LX=z=>px(z)+9,PY=[-120,-215,-310,-405,-500,-595,-700,-820,-940].map(z=>({x:LX(z),z,y:hgt(LX(z),z)}));PY.forEach(p=>p.h=hitT(p.x,p.z));
const pylG=merge([[cyl(.32,.5,12,12),'#5c6b78',mt(0,6,0)],[box(7,.4,.5),'#5c6b78',mt(0,12,0)],[box(.5,.5,2.6),'#d64933',mt(-3.2,12.2,0)],[box(.5,.5,2.6),'#d64933',mt(3.2,12.2,0)],[box(7,.14,.6),'#f2f6fb',mt(0,12.28,0)],[cyl(.9,1.1,.8),'#a9b0b6',mt(0,.2,0)]]);
props(pylG,PY.map(p=>({m:mt(p.x,p.y,p.z),b:p.h})));
{const cb=[];for(let i=1;i<PY.length;i++)for(const s of[-3.2,3.2])for(let k=0;k<8;k++){const a=PY[i-1],b=PY[i],f=u=>V(mix(a.x,b.x,u)+s,mix(a.y,b.y,u)+12.4-7*u*(1-u)*1.0,mix(a.z,b.z,u));const p=f(k/8),q=f((k+1)/8),d=q.clone().sub(p),m=new T.Matrix4().compose(p.clone().add(q).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.clone().normalize()),V(1,d.length(),1));cb.push({m,b:min(a.h,b.h)})}props(merge([[cyl(.06,.06,1,5),'#20262c']]),cb)}
const person=(o={})=>{const l=[[cap(.19,.42),'#ff0000',mt(0,1.12,0,.12,0,0,1.15,1,.85)],[sph(.15),'#e2b08c',mt(0,1.66,.03)],[sph(.165,14,8),'#ff0000',mt(0,1.71,.0,0,0,0,1,.85,1)],[box(.22,.07,.08),'#1c2430',mt(0,1.68,.14)]];for(const s of[-1,1]){l.push([cap(.09,.55),'#24303f',mt(s*.11,.48,o.sit?.22:.05,o.sit?-1.1:-.15,0,0)]);l.push([cap(.065,.42),'#ff0000',mt(s*.29,1.15,.13,-.75,0,s*.35)]);l.push([box(.12,.12,.3),'#d9dde2',mt(s*.12,.12,o.sit?.5:.06)]);l.push([box(.10,.035,1.75),s>0?'#ffd23f':'#ffb20f',mt(s*.12,.04,o.sit?.55:.12,o.sit?.12:0,0,0)]);if(!o.sit)l.push([cyl(.013,.013,1.15,5),'#30343a',mt(s*.42,.62,.10,-.35,0,s*.12)])}return l};
const chG=merge([...person({sit:1}).map(([g,c,m])=>[g,c,mt(-.38,-3.0,0).multiply(m)]),...person({sit:1}).map(([g,c,m])=>[g,c,mt(.38,-3.0,0).multiply(m)]),[box(1.7,.12,.5),'#2f3b46',mt(0,-2.42,.08)],[box(1.7,.7,.08),'#2f3b46',mt(0,-2.0,-.18)],[cyl(.045,.045,2.5,6),'#2f3b46',mt(0,-1.2,-.22)],[box(.3,.3,.4),'#2f3b46',mt(0,0,-.1)]]);
const CH=[];for(let i=0;i<54;i++)CH.push({s:i%2?3.2:-3.2,u:i/54*8});const chairs=props(chG,CH);
const chairPos=(c,T)=>{const dir=c.s>0?-1:1,z0=((c.u+dir*T*.022)%8+8)%8,i=min(7,floor(z0)),u=z0-i,a=PY[i],b=PY[i+1];return{p:V(mix(a.x,b.x,u)+c.s,mix(a.y,b.y,u)+12.4-7*u*(1-u),mix(a.z,b.z,u)),h:min(a.h,b.h),d:dir}};
/* skiers who get out of the way */
const SK=[];for(let i=0;i<40;i++){const z=-rnd(70,900),s=rnd()<.5?-1:1;SK.push({z,x:px(z)+s*rnd(1,16),v:rnd(5,9),ph:rnd(6),s,h:0})}SK.forEach(o=>o.h=Tz(o.z));const skiers=props(merge(person()),SK);
/* snowman on the slope, sledge, fence */
const smG=merge([[sph(.62),'#eef3fa',mt(0,.5,0)],[sph(.45),'#eef3fa',mt(0,1.3,0)],[sph(.32),'#eef3fa',mt(0,1.93,0)],[cone(.06,.42,8),'#ff7a1a',mt(0,1.93,.45,PI/2,0,0)],[sph(.045,8,6),'#111111',mt(-.11,2.03,.28)],[sph(.045,8,6),'#111111',mt(.11,2.03,.28)],[cyl(.24,.24,.36,16),'#1b1e26',mt(0,2.34,0,0,0,.08)],[cyl(.38,.38,.04,20),'#1b1e26',mt(0,2.17,0,0,0,.08)],[new T.TorusGeometry(.33,.075,8,20),'#c4202c',mt(0,1.66,0,PI/2,0,0)],[box(.14,.6,.06),'#c4202c',mt(.2,1.4,.36,.1,0,-.1)],[cyl(.02,.025,.9,5),'#5a3a22',mt(-.75,1.5,0,0,0,1.0)],[cyl(.02,.025,.9,5),'#5a3a22',mt(.75,1.5,0,0,0,-1.0)]]);
const SMZ=-228,SMX=px(SMZ),SMT=hitT(SMX,SMZ);props(smG,[{m:mt(SMX,hgt(SMX,SMZ)-.05,SMZ,0,PI+.35,0,1.25),b:SMT}]);
/* ---- the ball ---- */
const ballM=new T.ShaderMaterial({uniforms:{...U,rm:{value:new T.Matrix3()},ks:{value:1}},vertexShader:`varying vec3 P,O;uniform vec4 bl;uniform mat3 rm;
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){O=position;vec3 position=O+vec3(.0137,.0171,.0113);float d=(n3(position*2.3+11.)-.5)*.10+(n3(position*6.1+3.)-.5)*.055+(n3(position*15.+7.)-.5)*.022;vec3 q=O*(1.+d);P=bl.xyz+rm*q*bl.w;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
fragmentShader:LIT+`uniform mat3 rm;varying vec3 P,O;float gD=9.;
float F(vec3 p,float dd){p+=vec3(.0137,.0171,.0113);float s=0.,a=.5;s+=(n3(p*2.3+11.)-.5)*.10+(n3(p*6.1+3.)-.5)*.055+(n3(p*15.+7.)-.5)*.026;s+=(n3(p*34.)-.5)*.014+(n3(p*79.+5.)-.5)*.0075;if(dd>.0)s+=((n3(p*190.)-.5)*.0042+(n3(p*430.+3.)-.5)*.002)*dd;if(dd>.99){float q=smoothstep(1.1,.35,gD);s+=((n3(p.yzx*1300.)-.5)*.0011+(n3(p.zxy*3700.+3.)-.5)*.00042)*q;}return s;}
void main(){vec3 o=normalize(O);float d=length(P-cameraPosition)/bl.w;gD=d;float dd=smoothstep(5.,1.2,d);float e=clamp(d*.0016,.00025,.0022);vec3 a=normalize(cross(o,vec3(.31,.9,.2))),b=cross(o,a);float f=F(o,dd),fa=F(o+a*e,dd),fb_=F(o+b*e,dd);vec3 n=normalize(o-(a*(fa-f)+b*(fb_-f))/e*1.15);vec3 N=normalize(rm*n),G=normalize(rm*o);
 float cav=clamp(.5+f*7.,0.,1.);
 // bands of rolled in dirt, only while small
 float sm=smoothstep(16.,9.,TT)*.8+smoothstep(26.,16.,TT)*.2;float dz=n3(o*vec3(3.,26.,26.)+4.)*n3(o*13.);vec3 al=mix(vec3(.93,.95,.985),vec3(.44,.38,.31),smoothstep(.36,.62,dz)*sm*.6);
 al=mix(al,vec3(.72,.80,.93),smoothstep(.60,.40,n3(o*4.+20.))*.30);al*=mix(.70,1.05,cav);
 float nl=max(0.,(dot(N,L)*.8+dot(G,L)*.2+.10)/1.10)*smoothstep(-.10,.12,dot(G,L));
 float up=.5+.5*G.y;vec3 c=al*(SUN*1.02*nl+AMB*(.40+.75*up)*mix(.72,1.1,cav)*(.8+.35*N.y)+GRD*(1.-up)*.50+vec3(.95,.55,.30)*pow(max(0.,dot(G,normalize(vec3(L.x,-.1,L.z)))),2.)*.25);
 float rim=pow(1.-max(0.,dot(G,normalize(cameraPosition-P))),4.);c+=SUN*rim*.35*smoothstep(-.35,.5,dot(G,L));
 float gr=smoothstep(0.,.45,(P.y-(bl.y-bl.w))/bl.w);c*=mix(.62,1.,gr);
 gl_FragColor=vec4(haze(c,P),1.);}`});
const bg=new T.SphereGeometry(1,260,180);{const P=bg.attributes.position;for(let j=0;j<=180;j++){const a=j*261;P.setXYZ(a+260,P.getX(a),P.getY(a),P.getZ(a))}}const ball=new T.Mesh(bg,ballM);ball.frustumCulled=false;S.add(ball);
// things stuck to it
const mitG=(()=>{const g=sph(1,24,18);const P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i);P.setXYZ(i,x*.055*(1-.12*y),y*.098+.07,z*.034)}g.computeVertexNormals();return merge([[g,'#b3141f'],[sph(1),'#b3141f',mt(-.06,.05,0,0,0,.55,.024,.052,.025)],[new T.TorusGeometry(.043,.024,10,24),'#fff6ea',mt(0,-.03,0,PI/2,0,0)]])})();
const skiG=merge([[box(.1,.03,1.7),'#ffd23f']]),slG=merge([[box(.45,.05,1.1),'#a8642f',mt(0,.22,0)],[box(.05,.05,1.3),'#7a451f',mt(-.18,0,0)],[box(.05,.05,1.3),'#7a451f',mt(.18,0,0)],[box(.05,.22,.05),'#7a451f',mt(-.18,.1,.3)],[box(.05,.22,.05),'#7a451f',mt(.18,.1,-.3)]]);
const D_=(a,b)=>V(cos(b)*cos(a),sin(b),cos(b)*sin(a)); // roll axis is x
const STK=[];const stick=(g,a,b,l,r3,s=1,sink=0)=>{const q=props(g,[{a:l,b:999,r:rnd(),s:rnd()}]);STK.push({q,d:D_(a,b),r3,s,sink})};
stick(mitG,1.2,.25,1.0,[1.2,.4,.3],1.25,.0);stick(skiG,2.6,-.5,9.6,[.6,.2,.4]);stick(skiG,.6,.55,9.9,[1.0,2,.4]);stick(slG,3.9,.3,9.2,[1.9,.3,.5]);stick(smG,5.2,-.35,SMT,[1.0,.5,.3],1.1,.5);
for(let i=0;i<46;i++)stick(treeG,rnd(PI*2),rnd(-1.0,1.0),14.3+i*.09+rnd(.4),[rnd(-.9,.9),rnd(6),rnd(-.9,.9)],rnd(4.5,8.5),.3);
PY.slice(3,8).forEach((p,i)=>stick(pylG,i*1.3+.4,(i%3-1)*.5,p.h,[rnd(-1,1),rnd(6),rnd(-1,1)],1,.3));for(let i=0;i<9;i++)stick(chG,i*.7+.2,(i%4-1.5)*.4,13.4+i*.33,[rnd(-1,1),rnd(6),rnd(-1.4,1.4)],1,-1.5);
/* snow dust */
const puffT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');for(let i=0;i<60;i++){const a=rnd(PI*2),r=rnd(34),R_=rnd(12,28);const g=x.createRadialGradient(64+cos(a)*r,64+sin(a)*r,0,64+cos(a)*r,64+sin(a)*r,R_);const k=.16;g.addColorStop(0,`rgba(255,255,255,${k})`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}return new T.CanvasTexture(c)})();
const NP=420,puff=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,m:{value:puffT}},vertexShader:`attribute float op;varying vec2 u;varying float o;varying vec3 P,Q;void main(){vec4 c=instanceMatrix*vec4(0.,0.,0.,1.);float s=length(instanceMatrix[0].xyz);float a=instanceMatrix[1].x;vec4 v=viewMatrix*c;vec2 p=mat2(cos(op*90.),sin(op*90.),-sin(op*90.),cos(op*90.))*position.xy;v.xy+=p*s;u=uv;o=op;P=c.xyz;Q=vec3(position.xy,0.);gl_Position=projectionMatrix*v;}`,fragmentShader:LIT+`uniform sampler2D m;varying vec2 u;varying float o;varying vec3 P,Q;void main(){float a=texture2D(m,u).a*o*1.7;vec3 c=vec3(.95)*(SUN*(.34+.22*(1.-u.y))*bsh(P)+AMB*1.0+GRD*.4);gl_FragColor=vec4(haze(c,P),clamp(a,0.,.93));}`}),NP);
const pop=new T.InstancedBufferAttribute(new Float32Array(NP),1);puff.geometry.setAttribute('op',pop);puff.frustumCulled=false;puff.renderOrder=5;S.add(puff);
const PR=[];for(let i=0;i<NP;i++)PR.push([rnd(),rnd(-1,1),rnd(),rnd(-1,1),rnd()]);
function dust(T){const life=T<12?.9:T<20?1.6:2.6;for(let i=0;i<NP;i++){const[a,b,c,d,e]=PR[i];let age=((T/life+a)%1)*life,T0=T-age,s=0,o=0,p=V(0,-999,0);
  if(T0>1.3&&T0<26){const r=BR(T0),q=bpos(T0);const u=age/life,spl=T0>22.3?ss(22.3,22.9,T0)*(1-ss(24.2,26,T0)):0,on=T0<22.3?1:spl;p=V(q.x+b*r*(.75+1.1*u),q.y-r*.95+r*(.12+c*.9*(spl?1.5:1))*(u*2.2-u*u*1.5)+r*.05,q.z+d*r*.7+r*.4*(1-u));s=r*(.28+1.05*u)*(.5+.8*e);o=on*(1-u)*(1-u)*ss(0,.12,u)*(.16+.36*e)}
  const q_=T-SMT;if(i<70&&T<12){if(q_>0&&q_<.9){const u=q_/.9;p=V(SMX+b*2.6*u,hgt(SMX,SMZ)+1.2+c*3*u-2*u*u,SMZ+d*2.2*u-1.5*u);s=.5+1.5*u*e+.3;o=(1-u)*.7}}
  else if(T0>=26&&i%3==0){const r=BR(T),an=i*2.4,k=.55+.35*c;p=V(80+cos(an)*r*k,r*.10*e+30,ZR+sin(an)*r*k);s=r*.42*(.7+e);o=.22*sin(age/life*PI)}
  dm.makeScale(s,s,s);dm.setPosition(p);puff.setMatrixAt(i,dm);pop.array[i]=o}puff.instanceMatrix.needsUpdate=true;pop.needsUpdate=true}
/* cloud ring for the giant phase and valley mist */
const NCd=90,cd=new T.InstancedMesh(new T.PlaneGeometry(1,1),puff.material,NCd);cd.geometry.setAttribute('op',new T.InstancedBufferAttribute(new Float32Array(NCd),1));cd.frustumCulled=false;cd.renderOrder=6;S.add(cd);const CD=[];for(let i=0;i<NCd;i++)CD.push([rnd(PI*2),rnd(),rnd(),rnd()]);
function clouds(T){const r=BR(T),k=ss(26.4,28,T);CD.forEach(([a,b,c,d],i)=>{const y=560+260*b,rr=sqrt(max(0,r*r-(y-r)**2));const R_=max(rr+40+260*c,300);const x=80+cos(a+T*.015)*R_,z=ZR+sin(a+T*.015)*R_;const s=170+240*d;dm.makeScale(s*1.5,s,s);dm.setPosition(x,y,z);cd.setMatrixAt(i,dm);cd.geometry.attributes.op.array[i]=k*.30*(.4+d)*(z>-420?0:1)});cd.instanceMatrix.needsUpdate=true;cd.geometry.attributes.op.needsUpdate=true}
/* ============ foreground: terrace, snowman friend, mitten ============ */
const B=new T.Scene();const std=(c,r=.8,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
const tex=(w,h,f,rx=1,ry=1,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const add=(p,g,m,x=0,y=0,z=0,o={})=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);if(o.r)q.rotation.set(...o.r);if(o.s)q.scale.set(...o.s);q.castShadow=o.c??true;q.receiveShadow=true;p.add(q);return q};
const deform=(g,f)=>{const P=g.attributes.position;for(let i=0;i<P.count;i++){const v=V(P.getX(i),P.getY(i),P.getZ(i));f(v);P.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g};
const envS=(()=>{const s=new T.Scene();s.add(new T.Mesh(new T.SphereGeometry(50,24,16),new T.ShaderMaterial({side:T.BackSide,uniforms:U,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:LIT+`varying vec3 d;void main(){vec3 r=normalize(d);gl_FragColor=vec4(r.y>0.?sky(r):vec3(.6,.62,.72),1.);}`})));return new T.PMREMGenerator(R).fromScene(s,.02).texture})();
B.environment=envS;B.environmentIntensity=.62;
const key=new T.DirectionalLight('#ffd09a',5.2);key.position.copy(L).multiplyScalar(12);key.castShadow=true;Object.assign(key.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:1,far:25});key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0006;key.shadow.normalBias=.012;key.shadow.radius=4;B.add(key,key.target);
const fill=new T.DirectionalLight('#ffd9b8',1.1);fill.position.set(1.5,2.5,5);B.add(fill);
const bn=(v,s)=>vn(v.x*s+9,v.y*s+v.z*s*1.7+30);
const snowT=tex(256,256,(x,w,h)=>{x.fillStyle='#808080';x.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=floor(rnd(80,190));x.fillStyle=`rgba(${v},${v},${v},.35)`;x.beginPath();x.arc(rnd(w),rnd(h),rnd(.6,3.2),0,7);x.fill()}},3,2,false);
const snowM=std('#eef3fb',.85,0,{bumpMap:snowT,bumpScale:1.6});
const wood=tex(512,128,(x,w,h)=>{x.fillStyle='#9a6238';x.fillRect(0,0,w,h);for(let i=0;i<150;i++){const y=rnd(h);x.strokeStyle=`rgba(${pick(['60,32,14','190,130,80','90,52,26'])},${rnd(.08,.35)})`;x.lineWidth=rnd(.5,2.5);x.beginPath();x.moveTo(0,y);x.bezierCurveTo(w*.3,y+rnd(-7,7),w*.7,y+rnd(-7,7),w,y);x.stroke()}},1,1),woodM=std('#ffffff',.72,0,{map:wood,bumpMap:wood,bumpScale:1});
const TR=new T.Group();B.add(TR);
{ // rail in front of the viewer, y relative to eye 0
 add(TR,box(4.2,.07,.20),woodM,0,-.56,-1.28);for(const y of[-.86,-1.12])add(TR,box(4.2,.12,.05),woodM,0,y,-1.28);for(const x of[-1.55,-.52,.52,1.55])add(TR,box(.10,1.0,.10),woodM,x,-1.05,-1.28);
 add(TR,box(5,.06,3),woodM,0,-1.62,-.2);
 const sn=deform(new T.BoxGeometry(4.2,.085,.21,220,5,16),v=>{const e=1-pow(abs(v.z)/.105,4)*.55;if(v.y>0)v.y=v.y*e+(bn(V(v.x*3,0,v.z*3),3)-.4)*.035;v.z+=(bn(V(v.x,v.y,0),7)-.5)*.02});
 // gap where the hand took the snow
 deform(sn,v=>{if(v.y>0)v.y=max(v.y-.05*exp(-((v.x+.13)**2)/.012),-.02)});add(TR,sn,snowM,0,-.485,-1.28);}
/* friend: a snowman on the rail side */
const FR=new T.Group();TR.add(FR);const fr={};{const lump=(r,k)=>deform(sph(r,60,44),v=>{const n=v.clone().normalize();v.addScaledVector(n,(bn(n.multiplyScalar(1.6).add(V(k,k,0)),1.2)-.5)*r*.09)});
 add(FR,lump(.24,1),snowM,0,-.46,0);add(FR,lump(.185,4),snowM,0,-.13,0);const h=new T.Group();h.position.set(0,.13,0);FR.add(h);fr.h=h;add(h,lump(.155,7),snowM,0,0,0);
 const coal=std('#14110f',.45),wh=std('#ffffff',.25),or=std('#f07a1c',.6);
 add(h,deform(new T.ConeGeometry(.028,.19,18,8),v=>{v.x+=.006*sin(v.y*40);v.z+=.01*sin(v.y*14)}),or,0,-.012,.225,{r:[PI/2,0,0]});
 fr.e=[];for(const k of[-1,1]){const e=new T.Group();e.position.set(k*.058,.045,.137);h.add(e);const w=add(e,sph(.034,24,18),wh,0,0,0,{s:[1,1.12,.62]}),p=add(e,sph(.018,18,14),coal,0,0,.016,{s:[1,1,.6]});add(e,sph(.0055,8,6),new T.MeshBasicMaterial({color:C('#ffffff').multiplyScalar(1.6)}),-.006,.007,.028);const b=add(h,cap(.0075,.045,8),coal,k*.058,.10,.142,{r:[0,0,PI/2]});fr.e.push({w,p,b,k,e})}
 fr.m=[];for(let i=0;i<7;i++)fr.m.push(add(h,sph(.0115,10,8),coal,0,0,0));
 // knitted hat and scarf
 const kn=(a,b)=>tex(128,128,x=>{x.fillStyle=b;x.fillRect(0,0,128,128);x.lineCap='round';for(let i=0;i<4;i++)for(let j=-1;j<5;j++)for(const k of[-1,1]){x.strokeStyle=a;x.lineWidth=13;x.beginPath();x.moveTo(i*32+16+k*13,j*32);x.lineTo(i*32+16+k*3,j*32+25);x.stroke()}},10,4);
 const hm=std('#ffffff',.95,0,{map:kn('#2f7f8c','#123f49')}),sm=std('#ffffff',.95,0,{map:kn('#e0a526','#7a4e0a')});hm.bumpMap=hm.map;hm.bumpScale=2;sm.bumpMap=sm.map;sm.bumpScale=2;
 const ht=new T.Group();ht.position.set(0,.085,-.01);ht.rotation.set(-.14,0,.10);h.add(ht);add(ht,new T.SphereGeometry(.152,36,18,0,PI*2,0,PI/2),hm,0,0,0,{s:[1,1.0,1]});add(ht,new T.TorusGeometry(.146,.026,14,48),sm,0,.0,0,{r:[PI/2,0,0]});add(ht,deform(sph(.045,24,18),v=>{v.multiplyScalar(.9+.3*bn(v,90))}),sm,0,.172,0);fr.ht=ht;
 add(FR,new T.TorusGeometry(.128,.036,14,48),sm,0,.0,0,{r:[PI/2+.06,0,0]});fr.sc=add(FR,box(.07,.26,.025),sm,.09,-.13,.165,{r:[-.12,0,.12]});for(let i=0;i<3;i++)add(FR,sph(.017,12,8),coal,0,-.08-.075*i,[.186,.187,.176][i]+(i==2?.05:0));
 fr.a=[];for(const k of[-1,1]){const a=new T.Group();a.position.set(k*.16,-.10,.02);const st=std('#5b3d26',.9);add(a,cyl(.009,.013,.30,8),st,0,.15,0);add(a,cyl(.005,.008,.10,6),st,.025,.29,0,{r:[0,0,-.6]});add(a,cyl(.005,.008,.09,6),st,-.02,.28,0,{r:[0,0,.6]});FR.add(a);fr.a.push([a,k])}}
FR.position.set(.36,-.20,-1.02);
function friend(t,fear,lx,ly,joy){const bl=((t+.9)%2.7)<.09?.1:1;const h=fr.h;h.rotation.set(-ly*.35-.02+.02*sin(t*3),lx,.05*sin(t*1.7)+.04*sin(t*31)*fear);h.position.y=.13+.012*fear*abs(sin(t*17));for(const{w,p,b,k,e}of fr.e){const s=1+.38*fear;e.scale.set(s,s*bl,1);p.position.x=-.006*k*0+.011*lx*0;p.position.y=.008*ly;p.scale.set(1-.35*fear,1-.35*fear,.6);b.position.y=.098+.030*fear;b.rotation.z=PI/2+k*(.42*fear-.12*joy)*-1}
 fr.m.forEach((q,i)=>{const u=(i-3)/3;const sm=[u*.062,-.072+.026*u*u*joy];const a=i/7*PI*2;const o=[cos(a)*.026,-.078+sin(a)*.034];const x=mix(sm[0],o[0],fear),y=mix(sm[1],o[1],fear);q.position.set(x,y,sqrt(max(0,.158**2-x*x-y*y))+.002)});for(const[a,k]of fr.a)a.rotation.set(.25,0,-k*(mix(1.25,.35,max(fear,joy*.6))+.10*sin(t*(5+14*fear)+k)));fr.sc.rotation.x=-.12-.10*sin(t*4)*(.3+fear)}
/* mitten with held snowball */
const knit=(a,b,rx,ry,sr=true)=>tex(128,128,x=>{x.fillStyle=b;x.fillRect(0,0,128,128);x.lineCap='round';for(let i=0;i<4;i++)for(let j=-1;j<5;j++)for(const k of[-1,1]){x.strokeStyle=a;x.lineWidth=13;x.beginPath();x.moveTo(i*32+16+k*13,j*32);x.lineTo(i*32+16+k*3,j*32+25);x.stroke();x.strokeStyle='rgba(255,255,255,.18)';x.lineWidth=4;x.beginPath();x.moveTo(i*32+15+k*13,j*32);x.lineTo(i*32+15+k*3,j*32+25);x.stroke()}},rx,ry,sr);
const mitten=(k,sl=true)=>{const g=new T.Group(),rm=std('#ffffff',.95,0,{map:knit('#c01826','#4a0810',6,5),bumpMap:knit('#fff','#000',6,5,false),bumpScale:2.4});add(g,deform(sph(1,56,42),v=>{const f=v.y;v.set(v.x*.055*(1-.12*f),v.y*.098,v.z*.036*(1-.1*f));v.z-=.18*(v.y+.02)**2*5}),rm,0,.07,0);add(g,deform(sph(1,30,24),v=>v.set(v.x*.024,v.y*.052,v.z*.025)),rm,-k*.060,.050,-.010,{r:[0,0,k*.55]});
 add(g,deform(new T.TorusGeometry(.044,.024,26,90),v=>{const n=bn(v,130);v.multiplyScalar(1+.10*(n-.5))}),std('#fff4e4',1,0,{bumpMap:snowT,bumpScale:5}),0,-.032,0,{r:[PI/2,0,0]});if(sl){add(g,cyl(.050,.078,.5,30),std('#23405e',.7,0,{bumpMap:snowT,bumpScale:.6}),0,-.30,0);add(g,new T.TorusGeometry(.053,.009,10,36),std('#23405e',.7),0,-.075,0,{r:[PI/2,0,0]})}return g};
const HL=mitten(-1),HR=mitten(1),HX=mitten(1,false);B.add(HL,HR,HX);const sb=add(B,deform(sph(.05,60,44),v=>{const n=v.clone().normalize();v.multiplyScalar(1+.16*(bn(n,2.2)-.5)+.07*(bn(n,7)-.5))}),snowM);
/* the wall of snow that arrives */
const WL=new T.Group();B.add(WL);{const g=deform(new T.PlaneGeometry(6,9,200,280),v=>{v.z=(fbm(v.x*1.1+7,v.y*1.1+3,5)-.5)*.55+(fbm(v.x*6,v.y*6,3)-.5)*.13-.02*(v.x*v.x+v.y*v.y)});add(WL,g,std('#e3ebfa',.9,0,{bumpMap:snowT,bumpScale:3}),0,0,0,{c:false});const m=mitten(1,false);m.scale.setScalar(1.7);m.position.set(-.09,-.03,.16);m.rotation.set(.12,.15,.35);WL.add(m);const wl=new T.PointLight('#ffdcb0',3.0,5,1.5);wl.position.set(-.8,.75,.55);WL.add(wl);WL.g=m;{const y=new T.Group();y.position.set(.19,-.42,.14);y.rotation.set(.25,-.3,-.35);y.scale.setScalar(1.15);const h1=fr.ht.clone();h1.position.set(0,.05,0);h1.rotation.set(.5,0,.1);y.add(h1);add(y,new T.ConeGeometry(.028,.19,18),std('#f07a1c',.6),-.10,-.13,.08,{r:[1.2,0,.5]});for(const k of[-1,1])add(y,cyl(.008,.012,.3,8),std('#5b3d26',.9),-.02+k*.2,-.08,.05,{r:[.5,0,-k*.9]});WL.add(y);WL.h=y;for(const[a,b,c]of[[-.42,.62,.5],[.40,.75,-.7]])add(WL,box(.09,1.5,.03),std('#ffc21f',.35),a,b,.02,{r:[.35,.1,c]})}for(let i=0;i<0;i++){const q=add(WL,cyl(.004,.004,rnd(.1,.25),5),std('#38281c',1),rnd(-.7,.7),rnd(-1.1,1.1),.1,{r:[rnd(-1,1),0,rnd(-1.5,1.5)]})}}
/* ============ space ============ */
const SPU={t:{value:0},r:{value:.5}},SPM={vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',depthTest:false,depthWrite:false,uniforms:SPU,fragmentShader:`varying vec2 u;uniform float t,r;
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<7;i++){s+=a*n3(p);p=p*2.03+1.7;a*=.5;}return s;}
vec2 hit(vec3 o,vec3 d,vec3 c,float R){o-=c;float b=dot(o,d),q=b*b-dot(o,o)+R*R;return q<0.?vec2(-1.,q):vec2(-b-sqrt(q),q);}
void main(){vec2 p=(u*2.-1.)*vec2(.5625,1.);float z=1.62;vec3 o=vec3(0.,.05,5.9+.30*r),d=normalize(vec3(p,-z));vec3 L=normalize(vec3(-.75,.42,.62));vec3 E=vec3(-.52,-1.28,0.),S=E+normalize(vec3(.42,1.,.05))*(1.+r);
 vec3 c=vec3(0.);vec3 sd=floor(d*210.);float s=h3(sd);c+=step(.9972,s)*pow(h3(sd+3.),3.)*vec3(.9,.95,1.1)*1.5;c+=vec3(.05,.06,.11)*pow(fb(d*3.+4.),3.)*1.6;
 vec2 a=hit(o,d,E,1.),b=hit(o,d,S,r);
 // air
 {vec3 q=E-o;float m=dot(q,d);float dd=length(q-d*m);float g=dot(normalize(o+d*m-E),L);if(a.x<0.)c+=vec3(.16,.42,1.)*exp(-(dd-1.)*26.)*smoothstep(-.45,.5,g)*1.3;}
 if(a.x>0.&&(b.x<0.||a.x<b.x)){vec3 P=o+d*a.x,n=P-E;float y=t*.03+2.35;vec3 q=vec3(n.x*cos(y)+n.z*sin(y),n.y,-n.x*sin(y)+n.z*cos(y));
  float ld=fb(q*1.75+vec3(5.2,1.3,7.7))+.10*fb(q*7.);float l=smoothstep(.535,.548,ld);float al=abs(q.y);vec3 land=mix(vec3(.045,.12,.045),vec3(.34,.25,.13),smoothstep(.40,.62,fb(q*3.4+2.)+.25*(1.-al*2.)*step(.0,1.)));land=mix(land,vec3(.30,.27,.22),smoothstep(.62,.72,ld));land=mix(land,vec3(.85,.9,.95),smoothstep(.72,.84,al+.1*fb(q*6.)));
  vec3 se=mix(vec3(.006,.035,.12),vec3(.02,.15,.26),smoothstep(.47,.535,ld));vec3 col=mix(se,land,l);col=mix(col,vec3(.86,.92,.97),smoothstep(.80,.88,al+.08*fb(q*5.)));
  vec3 w=q*2.6+vec3(0.,t*.01,0.);float cl=fb(w+1.8*fb(w*1.3+3.));float cv=smoothstep(.54,.80,cl);float nl=dot(n,L);
  // shadow of the snowball
  vec3 k=S-P;float ta=dot(k,L);float ds=sqrt(max(0.,dot(k,k)-ta*ta));float sh=ta>0.?smoothstep(r*.94,r*1.06,ds):1.;float D=smoothstep(-.06,.25,nl)*max(nl,.0)*sh;
  vec3 hv=normalize(L-d);float sp=pow(max(dot(n,hv),0.),70.)*(1.-l)*(1.-cv);vec3 lc=col*D*2.5+vec3(1.,.85,.6)*sp*1.2*sh;lc=mix(lc,vec3(.95)*D*2.1+vec3(.012,.018,.035),cv*.92);
  float ci=l*step(.70,n3(q*70.))*smoothstep(.5,.65,fb(q*9.))*(1.-cv);lc+=vec3(1.,.62,.25)*ci*smoothstep(.05,-.12,nl)*1.3;
  float rm=pow(1.-max(0.,dot(n,-d)),2.6);lc+=vec3(.18,.45,1.)*rm*smoothstep(-.25,.5,nl)*1.5*sh;c=lc;}
 if(b.x>0.&&(a.x<0.||b.x<a.x)){vec3 P=o+d*b.x,n=(P-S)/r;float e=.004;vec3 q=n*1.;
  #define F(q) ((n3((q)*2.3+11.)-.5)*.10+(n3((q)*6.1+3.)-.5)*.06+(n3((q)*15.+7.)-.5)*.030+(n3((q)*37.)-.5)*.015+(n3((q)*91.)-.5)*.007)
  vec3 A=normalize(cross(n,vec3(.3,.9,.2))),B=cross(n,A);float f=F(q);vec3 N=normalize(n-(A*(F(q+A*e)-f)+B*(F(q+B*e)-f))/e*.8);float nl=max(0.,dot(N,L)*.85+dot(n,L)*.15)*smoothstep(-.05,.12,dot(n,L));float cav=clamp(.5+f*7.,0.,1.);
  vec3 al=vec3(.93,.95,.99)*mix(.72,1.05,cav);vec3 eb=normalize(E-P);c=al*(vec3(1.95,1.85,1.7)*nl+vec3(.10,.24,.55)*max(0.,dot(N,eb))*.55*smoothstep(3.,.8,distance(P,E))+vec3(.022,.034,.066));}
 gl_FragColor=vec4(c,1.);}`};
/* ============ post ============ */
const hf={type:T.HalfFloatType,depthBuffer:false};const RA=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4}),RB=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4}),D2=new T.WebGLRenderTarget(W/2,H/2,hf),D3=new T.WebGLRenderTarget(W/2,H/2,hf),Q1=new T.WebGLRenderTarget(W/4,H/4,hf),Q2=new T.WebGLRenderTarget(W/4,H/4,hf);
const qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qm=new T.Mesh(new T.PlaneGeometry(2,2));qm.frustumCulled=false;qs.add(qm);
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',pass=(fs,un)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:fs,uniforms:un,depthTest:false,depthWrite:false});
const spM=new T.ShaderMaterial(SPM);
const pC=pass(`uniform sampler2D c;uniform float k;varying vec2 u;void main(){vec3 s=vec3(0.);float w=0.;for(int i=0;i<44;i++){float q=float(i),r=sqrt((q+.5)/44.)*k,a=q*2.39996;s+=min(texture2D(c,u+vec2(cos(a),sin(a))*r/vec2(1080.,1920.)).rgb,vec3(9.));w+=1.;}gl_FragColor=vec4(s/w,1.);}`,{c:{value:RA.texture},k:{value:0}});
const pB=pass(`uniform sampler2D c,f;uniform float g;varying vec2 u;void main(){vec4 a=texture2D(f,u)*g;vec3 s=texture2D(c,u).rgb*(1.-a.a)+a.rgb;s=min(s,vec3(9.));float l=max(s.r,max(s.g,s.b));gl_FragColor=vec4(s*smoothstep(1.6,3.6,l),1.);}`,{c:{value:RA.texture},f:{value:RB.texture},g:{value:1}});
const pG=pass(`uniform sampler2D c;uniform vec2 dr;varying vec2 u;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-12;i<=12;i++){float q=float(i),g=exp(-q*q/50.);s+=texture2D(c,u+dr*q).rgb*g;w+=g;}gl_FragColor=vec4(s/w,1.);}`,{c:{value:null},dr:{value:new T.Vector2()}});
const pF=pass(`uniform sampler2D c,b,f,l;uniform float t,ex,wh,bk,g,bl;varying vec2 u;vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23))+t*7.)*43758.5);}
void main(){vec4 a=texture2D(f,u)*g;vec3 s=mix(texture2D(c,u).rgb,texture2D(b,u).rgb,bl);s=s*(1.-a.a)+a.rgb;s+=texture2D(l,u).rgb*.38;vec2 v=u-.5;s*=ex*(1.-.62*dot(v,v)*1.25);s=aces(s*vec3(1.02,1.,.985)*.62);s=mix(s,s*s*(3.-2.*s),.34);float q=dot(s,vec3(.3,.6,.1));s=mix(vec3(q),s,1.16);s+=vec3(.004,.005,.014)*(1.-q);s=mix(s*12.92,1.055*pow(max(s,1e-4),vec3(1./2.4))-.055,step(.0031308,s));s+=(h(u*vec2(1080.,1920.))-.5)*.02;s=mix(s,vec3(.95,.97,1.),wh);s*=1.-bk;gl_FragColor=vec4(s,1.);}`,{c:{value:RA.texture},b:{value:D2.texture},f:{value:RB.texture},l:{value:Q1.texture},t:{value:0},ex:{value:1},wh:{value:0},bk:{value:0},g:{value:1},bl:{value:0}});
const run=(m,o)=>{qm.material=m;R.setRenderTarget(o);R.render(qs,qc)};
const cam=new T.PerspectiveCamera(62,W/H,1,26000),fc=new T.PerspectiveCamera(62,W/H,.03,40);
const e1=new T.Euler(),RQ=new T.Quaternion(),m4=new T.Matrix4();
const look=(p,q,f,rl=0)=>{cam.position.copy(p);cam.fov=f;cam.up.set(0,1,0);cam.lookAt(q);cam.rotateZ(rl);cam.updateProjectionMatrix()};
const EYE=V(0,601.85,-9);
window.frame=(v,q=.92)=>{const s=shot(v),T_=TT(v),r=BR(T_),bp=bpos(T_),lv=v-CUT[s][0];U.t.value=v;U.TT.value=T_;let fg=0,blur=0,ex=1;
 const sh=(a,f=1)=>a*(sin(v*37*f)+.6*sin(v*61*f+1)+.4*sin(v*23*f+4))/2;
 if(s===10){SPU.t.value=T_;SPU.r.value=pow(2,(T_-53.775)/2);run(spM,RA)}else{
 ball.visible=s===1?T_>=1.0:T_>=0;U.bl.value.set(bp.x,bp.y,bp.z,T_<0?.001:r);if(T_<0)U.bl.value.y=-5000;
 const ang=rot(T_);RQ.setFromEuler(e1.set(-ang,0,.0));m4.makeRotationFromQuaternion(RQ);ballM.uniforms.rm.value.setFromMatrix4(m4);
 for(const k of STK){const d=k.d.clone().applyQuaternion(RQ),n=k.d.clone();const g=new T.Quaternion().setFromUnitVectors(V(0,1,0),n).multiply(new T.Quaternion().setFromEuler(new T.Euler(...k.r3)));g.premultiply(RQ);const big=T_>23?ss(27,25,T_):1;dm.compose(bp.clone().addScaledVector(d,r*1.0-k.sink*k.s*.25),g,V(k.s,k.s,k.s).multiplyScalar(max(big,1e-4)));k.q.setMatrixAt(0,dm);k.q.instanceMatrix.needsUpdate=true}
 CH.forEach((c,i)=>{const o=chairPos(c,T_),hit=ss(o.h-.5,o.h,T_);dm.copy(mt(o.p.x,o.p.y,o.p.z,.22*sin(T_*9+i)*hit,o.d>0?0:PI,.12*sin(T_*2+i)));chairs.setMatrixAt(i,dm);chairs.geometry.attributes.tk.array[i*4+1]=o.h});chairs.instanceMatrix.needsUpdate=true;chairs.geometry.attributes.tk.needsUpdate=true;
 SK.forEach((o,i)=>{const run_=T_>5&&T_<24,dt=T_-o.h,z=o.z-o.v*(T_-o.h)*.6-(dt>-2.2?14*max(0,dt+2.2):0)*.6,w=ss(-1.7,.2,dt);const x=px(z)+(o.x-px(o.z))*(1-w)+o.s*w*(BR(o.h)*1.25+9)+1.6*sin(T_*2+o.ph)*(1-w);const y=hgt(x,z);dm.copy(mt(x,y+.05+.5*max(0,sin(w*PI))*0,z,.30,PI+(.5*cos(T_*2+o.ph)*(1-w)+o.s*-1.1*w*(1-w)*3),.18*sin(T_*2+o.ph),1.1));skiers.setMatrixAt(i,dm)});skiers.instanceMatrix.needsUpdate=true;
 dust(T_);clouds(T_);
 // ---- cameras
 let hv=0,fear=0,joy=1,lx=.3,ly=0;
 if(s===0||s===8||s===9){fg=1;const sk_=s===0?.010:ss(28.5,31.5,T_)*.013;const ty=s===0?mix(560,760,ss(0,3.3,lv)):keyf([[26.6,330],[28.4,470],[31.6,1050]],T_);look(EYE.clone().add(V(sh(sk_),sh(sk_,1.2),0)),V(40,ty,ZR),s===0?62:keyf([[26.6,56],[31.7,64]],T_),.012*sin(v*1.3)+sh(sk_*.5,.8));fear=s===0?1:keyf([[26.6,0],[28.2,.15],[29.6,1]],T_);joy=1-fear;lx=s===0?(-.55+.9*ss(1.2,1.7,lv)):keyf([[26.6,.12],[27.6,.12],[28.0,-.15],[29.4,-.5],[30.0,-.5],[30.4,.15]],T_);ly=s===0?.6*(1-ss(1.2,1.7,lv)):keyf([[28,0],[29.4,.8],[30.0,.8],[30.4,.1]],T_)}
 else if(s===1){fg=1;blur=9*(1-ss(.9,1.5,lv));const go=ss(1.25,2.0,lv),q_=EYE.clone().add(V(sh(.002)-.10*go,sh(.002)+.02*ss(1.0,1.5,lv)+.22*go,-1.75*go));const fa=V(px(-300)*.4+keyf([[0,-30],[1.2,0],[2.9,-14]],lv),mix(505,490,ss(1.1,1.5,lv)),-300).sub(q_).normalize(),fb2=V(-2,hgt(0,min(bp.z,-30)),min(bp.z,-30)).sub(q_).normalize();fa.lerp(fb2,go*.80);look(q_,q_.clone().add(fa),58-14*ss(1.6,2.9,lv),.02*sin(lv*2)-.05*ss(1.0,1.25,lv)*(1-ss(1.3,2,lv)));lx=.1;joy=1}
 else if(s===2){const b=bpos(T_-.10);const k=r*mix(5.6,5.0,ss(0,2.5,lv))+.30;const p=V(b.x-k*.36,b.y+k*.52+.10,b.z+k);p.y=max(p.y,hgt(p.x,p.z)+.25+r*.4);look(p.add(V(sh(r*.05),sh(r*.05,1.3),0)),V(bp.x+r*.2,bp.y+k*.16,bp.z-k),58,.05*sin(lv*2.3)+.02)}
 else if(s===3){const p=V(SMX+2.6,0,SMZ-7.4);p.x+=2.4*ss(SMT-.17,SMT+.07,T_);p.y=hgt(p.x,p.z)+1.9;window.DBG=[p.x,p.y,p.z,SMX,hgt(SMX,SMZ),SMT];const hit=ss(SMT-.1,SMT+.1,T_);const hw_=ss(SMT+.10,SMT+.30,T_);const pp=p.clone().add(V(sh(.05+.10*hit),sh(.05+.10*hit,1.2),-hit*0));look(pp,V(mix(mix(SMX+.2,bp.x,.15),bp.x,hw_),mix(mix(hgt(SMX,SMZ)+1.9,bp.y,.10),bp.y,hw_),mix(SMZ,min(bp.z,p.z-4),hw_)),62,.03*sin(lv*3)+.03*hit)}
 else if(s===4){const z=pz(T_+.25)-r*2.2-13;const p=V(px(z)-r*.6-9,0,z);p.y=hgt(p.x,p.z)+9+r*.8;look(p.add(V(sh(.12),sh(.12,1.2),0)),V(bp.x+r*.2+2,bp.y+r*.1+1,bp.z),64,.05+.02*sin(lv*3))}
 else if(s===5){const b=bpos(T_-.25),k=r*mix(4.0,3.5,lv/3.2)+40;const p=V(b.x+k*.10,b.y+k*.55,b.z+k*.98);p.y=max(p.y,hgt(p.x,p.z)+16);look(p.add(V(sh(r*.018),sh(r*.018,1.2),0)),V(mix(bp.x,-60,.45),bp.y-k*.10,bp.z-k*.8),62,.03*sin(lv*1.6))}
 else if(s===6){const p=V(mix(-330,-300,lv/3.3),0,mix(-985,-1000,lv/3.3));p.y=hgt(p.x,p.z)+mix(58,74,lv/3.3);const j=.5*ss(21.2,21.8,T_)+1.6*exp(-((T_-22.7)**2)*6);look(p.add(V(sh(j*.6),sh(j*.6,1.3),0)),V(mix(60,40,ss(0,1.6,lv)),mix(70,120,ss(1,3,lv)),mix(-1290,-1700,ss(0,1.6,lv))),64,.02)}
 else if(s===7){const p=V(-290,0,-1010);p.y=hgt(p.x,p.z)+mix(9,14,lv/2.6);look(p.add(V(sh(.25),sh(.25,1.3),0)),V(mix(-60,-40,lv/2.6),mix(150,330,ss(0,2.6,lv)),-1700),mix(62,66,lv/2.6),-.03)}
 R.setRenderTarget(RA);R.setClearColor(0,1);R.clear();
 // near plane by shot
 cam.near=s===2?.12:s===3?.3:s===4?1.5:s===7?1:4;cam.far=26000;cam.updateProjectionMatrix();R.render(S,cam);
 if(fg){fc.fov=cam.fov;fc.updateProjectionMatrix();const shd=s===1?1:cl((()=>{const o=bp.clone().sub(EYE),a=o.dot(L),d=sqrt(max(0,o.lengthSq()-a*a)),w=a*.035+r*.04;return ss(-w,w,d-r)})());key.intensity=5.2*shd;B.environmentIntensity=mix(.40,.62,shd);fill.intensity=mix(.6,1.1,shd);
  // foreground keeps its own small camera: eye at 0, same rotation
  fc.position.copy(cam.position).sub(EYE);fc.quaternion.copy(cam.quaternion);TR.position.set(0,0,0);TR.visible=true;
  friend(v,fear,lx,ly,joy);FR.scale.setScalar(.86);FR.position.set(s===1?.30:.215,s===1?-.20:-.235,-1.06);
  HX.visible=false;sb.visible=false;WL.visible=false;const br=.006*sin(v*2.1);
  const place=(g,x,y,z,rx,ry,rz)=>{const p=V(x,y,z).applyQuaternion(fc.quaternion).add(fc.position);g.position.copy(p);g.quaternion.copy(fc.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)))};
  HR.visible=s===1;HL.visible=true;
  if(s===1){const w=ss(.55,.95,lv),th=ss(.98,1.16,lv),fl=max(0,lv-1.13);place(HL,-.24,-.40+br+.03*th,-.62,-.7,-.2,.25);
   const x=mix(.0,.13,w)-.08*th,y=mix(-.115,-.02,w)+.10*th-.05*ss(1.16,1.5,lv),z=mix(-.46,-.30,w)-.36*th;const rx=mix(-.50,.45,w)-1.15*th;place(HR,x,y+br-.9*ss(1.10,1.42,lv),z,rx,mix(.35,.1,w),mix(.20,.05,w));
   const m=HR;m.children.forEach((c,i)=>{c.visible=true});const off=lv>1.13;for(let i=0;i<3;i++)HR.children[i].visible=!off;
   sb.visible=T_<1.0;if(!off){const o=V(-.006,.125,.050).applyQuaternion(HR.quaternion).add(HR.position);sb.position.copy(o)}else{HX.visible=T_<1.0;const f=fl,p=V(.05+.10*f,.10+2.7*f-3.6*f*f,-.70-8.5*f);sb.position.copy(p.applyQuaternion(fc.quaternion).add(fc.position));HX.position.copy(sb.position).add(V(.035,-.05,.03));HX.rotation.set(-1.2-7*f,.4+2*f,.3+5*f)}sb.rotation.set(v*2*(off?4:.1),v*(off?5:.1),0)}
  else place(HL,-.175,-.375+br+(s===8?.0:0)+.10*fear*(s===8?1:.9),-.60,-.55+.45*fear+.03*sin(v*21)*fear,-.2,.22-.12*fear);
  if(s===9){WL.visible=true;WL.h.visible=lv>.36;const d=keyf([[0,-4.2],[.42,-1.30],[.6,-1.16],[2.4,-1.0],[2.95,-.95],[3.3,-.60]],lv);const p=V(0,0,d).applyQuaternion(fc.quaternion).add(fc.position);WL.position.copy(p);WL.quaternion.copy(fc.quaternion);TR.visible=lv<.36;HL.visible=lv<.36;key.intensity=.5;fill.intensity=.45;B.environmentIntensity=.36;WL.g.rotation.z=.10+.42*sin((lv-1.3)*8.5)*ss(1.3,1.5,lv)*(1-ss(2.7,3.0,lv));}
  R.setRenderTarget(RB);R.setClearColor(0,0);R.clear();R.render(B,fc)}
 if(blur>.3){pC.uniforms.k.value=blur;run(pC,D2)}}
 const g=fg?1:0;pB.uniforms.g.value=g;pF.uniforms.g.value=g;pF.uniforms.bl.value=ss(.3,2,blur);
 run(pB,Q1);const gg=(a,b,x,y)=>{pG.uniforms.c.value=a.texture;pG.uniforms.dr.value.set(x,y);run(pG,b)};gg(Q1,Q2,1/270,0);gg(Q2,Q1,0,1/480);gg(Q1,Q2,2.6/270,0);gg(Q2,Q1,0,2.6/480);
 pF.uniforms.t.value=v%7;pF.uniforms.ex.value=s===10?1.25:s===9?1.0:ex;pF.uniforms.wh.value=s===9?ss(3.05,3.3,lv)*.9:s===10?(1-ss(0,.25,lv))*.9:0;pF.uniforms.bk.value=0;R.setRenderTarget(null);qm.material=pF;R.render(qs,qc);return R.domElement.toDataURL('image/jpeg',q)};
window.READY=1;
