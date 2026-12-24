import * as T from './three.module.js';
// "Gravity off for 30 seconds": one place, one pair of eyes. Units: metres. t = video time.
const W=1080,H=1920,PI=Math.PI,{sin,cos,min,max,abs,exp,floor,sqrt}=Math;
const cl=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
let sd=11;const rnd=(a=1,b)=>{sd=(sd*16807)%2147483647;const r=sd/2147483647;return b===undefined?r*a:a+(b-a)*r},pick=a=>a[floor(rnd()*a.length)];
const OFF=1.9,ON=31.9,CUT=33.65,LET=16.0,G=9.81;window.DUR=37.1;
const meta=await(await fetch('meta.json')).json();
await Promise.all(['60px Lil','700 30px Rub'].map(f=>document.fonts.load(f)));
const gl=document.createElement('canvas');const R=new T.WebGLRenderer({canvas:gl,antialias:true,preserveDrawingBuffer:true});
R.setSize(W,H,false);R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.0;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const cvs=document.getElementById('c');cvs.width=W;cvs.height=H;const X=cvs.getContext('2d');
const sm=document.createElement('canvas');sm.width=270;sm.height=480;const SX=sm.getContext('2d',{willReadFrequently:false});
const C=h=>new T.Color(h),V=(x,y,z)=>new T.Vector3(x,y,z);
const S=new T.Scene(),cam=new T.PerspectiveCamera(64,W/H,.08,9000);
const SUN=V(.5,.30,-.82).normalize();
const U={t:{value:0},g:{value:0},cold:{value:0},sun:{value:SUN},fogC:{value:C('#d99a72')},fogD:{value:.00042}};
const NOISE=`
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}`;
const END=`\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n`;
/* ---- fog that every standard material shares: warm toward the sun, cold when the air thins ---- */
const fogPatch=m=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,{uSun:U.sun,uFogC:U.fogC,uFogD:U.fogD,uCold:U.cold});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>',`#include <project_vertex>
 vec4 wpF=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 wpF=instanceMatrix*wpF;
 #endif
 vWp=(modelMatrix*wpF).xyz;`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;uniform vec3 uSun,uFogC;uniform float uFogD,uCold;').replace('#include <tonemapping_fragment>',`
 {vec3 d=vWp-cameraPosition;float L=length(d);d/=L;float s=pow(max(dot(d,uSun),0.),6.);vec3 fc=mix(uFogC,uFogC*1.2+vec3(.16,.05,.0)*(1.-uCold),s);
 float f=1.-exp(-L*uFogD-pow(L*uFogD*.55,2.));gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,clamp(f,0.,1.));}
 #include <tonemapping_fragment>`)};return m};
const std=(c,r=.8,m=0,o={})=>fogPatch(new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o}));
const wht=(r=.8,m=0,o={})=>std('#ffffff',r,m,o);
/* ---- light ---- */
const sun=new T.DirectionalLight('#ffd3a0',4.0);sun.position.copy(SUN).multiplyScalar(260).add(V(0,0,-55));sun.target.position.set(0,0,-55);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-75,right:75,top:70,bottom:-70,near:20,far:560});sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-.0004;sun.shadow.normalBias=.06;S.add(sun,sun.target);
const hemi=new T.HemisphereLight('#a9c9ff','#e0a878',1.55);S.add(hemi);
const fill=new T.DirectionalLight('#ffe2cc',.75);fill.position.set(-40,60,80);S.add(fill);
/* ---- sky ---- */
const sky=new T.Mesh(new T.SphereGeometry(7000,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:NOISE+`varying vec3 d;uniform float t,cold;uniform vec3 sun;void main(){vec3 r=normalize(d);float h=max(r.y,0.);
 vec3 z=mix(vec3(.045,.13,.36),vec3(.010,.026,.075),cold),m=mix(vec3(.24,.30,.44),vec3(.07,.13,.23),cold),b=mix(vec3(.86,.38,.15),vec3(.33,.43,.55),cold);
 vec3 c=mix(b,m,smoothstep(0.,.20,h));c=mix(c,z,smoothstep(.14,.75,h));
 float s=max(dot(r,sun),0.);c+=vec3(1.,.42,.14)*pow(s,9.)*.30*(1.-.7*cold);c+=vec3(1.,.62,.30)*pow(s,70.)*.55*(1.-.5*cold);c+=vec3(1.,.9,.7)*smoothstep(.99945,.9997,s)*7.;c+=vec3(1.,.75,.45)*pow(s,900.)*1.2;
 vec2 q=r.xz/(h+.09);float rise=cold*2.2;float n=fb(q*vec2(.55,1.25)+vec2(t*.012,rise));float n3=fb(q*2.3+n*1.3+vec2(t*.02,rise*2.));float cv=smoothstep(.50-.10*cold,.80,n*.72+n3*.36)*smoothstep(.015,.13,h);
 float lit=fb(q*vec2(.55,1.25)+sun.xz*.35+vec2(t*.012,rise));vec3 cc=mix(vec3(.98,.50,.30),vec3(.24,.22,.33),smoothstep(-.12,.14,lit-n+.03));cc=mix(cc,vec3(.36,.44,.55),cold);cc+=vec3(1.,.5,.2)*pow(s,12.)*.5*(1.-cold);
 c=mix(c,cc,cv*.86);
 float st=step(.9985,h2(floor(r.xy*620.)+floor(r.z*310.)))*cold*smoothstep(.15,.6,h);c+=st*.55;
 gl_FragColor=vec4(c,1.);${END}}`}));sky.renderOrder=-10;S.add(sky);
/* ---- sea ---- */
const seaG=new T.PlaneGeometry(1,1,300,360);{const p=seaG.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i)+.5;const z=-104-Math.pow(v,3.2)*6200;p.setXYZ(i,u*(260+(-z)*2.3),0,z)}}
const seaM=new T.ShaderMaterial({uniforms:U,vertexShader:NOISE+`uniform float t,g;varying vec3 w;varying float ht;
 float hh(vec2 p){float d=1.-smoothstep(300.,1500.,-p.y);float a=sin(p.y*.17+t*1.0+n2(p*.03)*5.)*.42+sin(p.y*.09-p.x*.05+t*.7)*.36+n2(p*.22+t*.35)*.5;
 float b=pow(n2(p*.045+vec2(3.,t*.02)),3.)*2.2+pow(n2(p*.13+9.),4.)*1.2;return (a+b*g*(3.+g*13.))*mix(.25,1.,d);}
 void main(){vec3 p=position;float k=smoothstep(-104.,-122.,p.z);p.y=-.55+hh(p.xz)*k*.8;ht=p.y;w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
fragmentShader:NOISE+`uniform float t,g,cold,fogD;uniform vec3 sun,fogC;varying vec3 w;varying float ht;void main(){vec3 d=w-cameraPosition;float L=length(d);d/=L;
 vec3 N0=normalize(cross(dFdx(w),dFdy(w)));if(N0.y<0.)N0=-N0;float far=smoothstep(60.,1400.,L);float sc=mix(1.,.12,far);
 vec2 q=w.xz*vec2(.55,1.2)*sc;float e=.12;float a=fb(q*1.7+t*vec2(.1,.5)),bx=fb(q*1.7+vec2(e,0.)+t*vec2(.1,.5)),bz=fb(q*1.7+vec2(0.,e)+t*vec2(.1,.5));
 vec3 N=normalize(mix(N0,vec3(0.,1.,0.),far*.85)+vec3(-(bx-a),0.,-(bz-a))*mix(2.2,1.2,far)*(1.-.35*g));
 float F=.025+.975*pow(1.-max(dot(-d,N),0.),5.);vec3 r=reflect(d,N);r.y=abs(r.y);
 vec3 sk=mix(mix(vec3(.74,.40,.22),vec3(.20,.29,.46),smoothstep(0.,.35,r.y)),mix(vec3(.30,.39,.50),vec3(.05,.10,.19),smoothstep(0.,.4,r.y)),cold);
 float sh=smoothstep(-104.,-200.,w.z);vec3 dc=mix(vec3(.05,.33,.34),vec3(.006,.075,.125),sh);dc=mix(dc,dc*vec3(.5,.62,.85),cold);dc+=vec3(.05,.28,.24)*smoothstep(.3,3.5,ht)*(1.-far);
 vec3 c=mix(dc,sk,F*.9);float s=pow(max(dot(r,sun),0.),190.);c+=vec3(1.,.68,.38)*s*5.*(1.-.6*cold);c+=vec3(1.,.6,.3)*pow(max(dot(r,sun),0.),14.)*.22*(1.-.5*cold);
 float fo=smoothstep(.56,.74,fb(w.xz*vec2(.12,.5)+t*vec2(.02,.12)))*(1.-smoothstep(-108.,-150.,w.z));float ln=smoothstep(.5,.9,sin(w.z*.42+t*1.0+n2(w.xz*.05)*7.));fo=max(fo*ln,1.-smoothstep(-104.,-107.5,w.z+n2(w.xz*.15+t*.2)*3.));c=mix(c,vec3(.98,.90,.82)*mix(1.,.8,cold),clamp(fo,0.,1.)*.85);
 float si=pow(max(dot(d,sun),0.),6.);vec3 fc=mix(fogC,fogC*1.2+vec3(.16,.05,.0)*(1.-cold),si);float f=1.-exp(-L*fogD*.7);c=mix(c,fc,f);gl_FragColor=vec4(c,1.);${END}}`});
const sea=new T.Mesh(seaG,seaM);sea.frustumCulled=false;S.add(sea);
/* ---- ground: sand, promenade, deck (one shader-textured plane each) ---- */
const tex=(w,h,f,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const grain=(x,w,h,n,a)=>{for(let i=0;i<n;i++){x.fillStyle=`rgba(${rnd()<.5?'255,255,255':'60,40,20'},${rnd(a)})`;const s=rnd(1,3);x.fillRect(rnd(w),rnd(h),s,s)}};
const add=(g,m,x,y,z,o={})=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.castShadow=o.c??true;q.receiveShadow=o.r??true;if(o.ry)q.rotation.y=o.ry;if(o.rx)q.rotation.x=o.rx;(o.p||S).add(q);return q};
const sandT=tex(1024,1024,(x,w,h)=>{x.fillStyle='#e6c79a';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle=`rgba(${rnd()<.5?'160,120,80':'255,236,205'},.07)`;x.beginPath();x.ellipse(rnd(w),rnd(h),rnd(8,60),rnd(4,18),rnd(3),0,7);x.fill()}for(let i=0;i<2600;i++){x.fillStyle='rgba(130,92,58,.20)';x.beginPath();x.ellipse(rnd(w),rnd(h),3.2,2,rnd(3),0,7);x.fill()}grain(x,w,h,30000,.12)},9,2);
{const g=new T.PlaneGeometry(520,64,60,24);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setZ(i,-.9*ss(-18,32,y)+sin(p.getX(i)*.21)*.12+sin(y*.5)*.08)}g.computeVertexNormals();const q=add(g,wht(.95,0,{map:sandT}),0,.02,-82,{c:false});q.rotation.x=-PI/2}
const tileT=tex(1024,1024,(x,w,h)=>{x.fillStyle='#d9c4a6';x.fillRect(0,0,w,h);const n=16;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const v=rnd(-9,9);x.fillStyle=`rgb(${222+v},${202+v},${172+v})`;x.fillRect(i*w/n+1.5,j*h/n+1.5,w/n-3,h/n-3)}grain(x,w,h,20000,.10)},16,6);
add(new T.BoxGeometry(260,1,46),wht(.72,0,{map:tileT}),0,-.5,-23,{c:false});
const roadT=tex(512,512,(x,w,h)=>{x.fillStyle='#5d5a5b';x.fillRect(0,0,w,h);grain(x,w,h,26000,.13);x.fillStyle='#e9e2d4';for(let i=0;i<4;i++)x.fillRect(i*128+16,h/2-6,70,12);x.fillRect(0,14,w,8);x.fillRect(0,h-22,w,8)},22,1);
add(new T.BoxGeometry(520,.3,8),wht(.9,0,{map:roadT}),0,-.13,-56,{c:false});
const paveT=tex(512,512,(x,w,h)=>{x.fillStyle='#efe3d0';x.fillRect(0,0,w,h);x.fillStyle='#3f6f86';for(let i=-1;i<9;i++){x.beginPath();for(let k=0;k<=32;k++)x.lineTo(k*16,i*64+sin(k/32*PI*4)*18);for(let k=32;k>=0;k--)x.lineTo(k*16,i*64+30+sin(k/32*PI*4)*18);x.fill()}grain(x,w,h,16000,.12)},40,1);
add(new T.BoxGeometry(520,.34,4.4),wht(.8,0,{map:paveT}),0,-.1,-62.3,{c:false});add(new T.BoxGeometry(520,.34,6),wht(.8,0,{map:paveT}),0,-.1,-49,{c:false});
add(new T.BoxGeometry(520,.9,.35),std('#f4ead9',.8),0,.25,-64.7);
/* ---- pool ---- */
const poolShape=(k)=>{const s=new T.Shape();const P=[];for(let i=0;i<72;i++){const a=i/72*PI*2;const r=1+.16*sin(a*2+.6)+.07*cos(a*3);P.push([cos(a)*15.5*r+k*cos(a),sin(a)*9.6*r+k*sin(a)])}P.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));return s};
const inPool=(x,z,k=0)=>{const dx=x-1,dz=-(z+25),a=Math.atan2(dz/9.6,dx/15.5),r=1+.16*sin(a*2+.6)+.07*cos(a*3);return Math.hypot(dx/(15.5*r+k),dz/(9.6*r+k))<1};
{const rim=poolShape(.75);rim.holes.push(poolShape(0));const g=new T.ExtrudeGeometry(rim,{depth:.14,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2});const q=add(g,std('#fff6e8',.55),1,0,-25,{c:false});q.rotation.x=-PI/2}
const poolM=new T.ShaderMaterial({uniforms:{...U,lv:{value:0}},vertexShader:NOISE+`uniform float t,g;varying vec3 w;varying float ht;void main(){vec3 p=position;float e=length(p.xy/vec2(15.5,9.6));float dome=max(0.,1.-e*.9);float n=n2(p.xy*.32+t*.12)*n2(p.xy*.17+4.);
 float h=sin(p.x*1.3+t*1.6)*.03+sin(p.y*1.7-t*1.3)*.03;h+=g*(dome*2.6+n*7.*dome*(1.+g*1.2)+sin(p.x*.9+t*1.5)*.5*g*dome);p.z=h+.10-g*1.1*(1.-dome*.8);ht=h;vec4 q=modelMatrix*vec4(p,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
fragmentShader:NOISE+`uniform float t,g,cold;uniform vec3 sun;varying vec3 w;varying float ht;void main(){vec3 d=normalize(w-cameraPosition);vec3 N=normalize(cross(dFdx(w),dFdy(w)));if(N.y<0.)N=-N;vec2 q=w.xz;float a=fb(q*1.5+t*.5);N=normalize(N+vec3(fb(q*1.5+vec2(.15,0.)+t*.5)-a,0.,fb(q*1.5+vec2(0.,.15)+t*.5)-a)*1.6);
 float F=.03+.97*pow(1.-max(dot(-d,N),0.),5.);vec3 r=reflect(d,N);vec3 sk=mix(mix(vec3(1.,.72,.5),vec3(.45,.6,.82),smoothstep(0.,.5,r.y)),vec3(.35,.46,.62),cold);
 vec2 c2=q*.75+vec2(n2(q*.6+t*.4),n2(q*.6-t*.4+7.))*1.1;float k=1.-abs(2.*n2(c2*1.3+t*.35)-1.);float ca=pow(k,7.)*.9;vec2 tl=abs(fract(q*1.1)-.5);float ln=smoothstep(.46,.49,max(tl.x,tl.y))*(1.-g);
 vec3 c=mix(vec3(.02,.42,.50),vec3(.01,.27,.42),smoothstep(-4.,6.,w.x*.3));c=mix(c,c*.8,ln*.5);c+=vec3(.55,.9,.8)*ca*.33*(1.-.6*g);c+=vec3(.05,.22,.2)*clamp(ht*.25,0.,1.);c=mix(c,c*vec3(.55,.68,.85),cold*.8);
 c=mix(c,sk,clamp(F*.85+g*.05,0.,1.));c+=vec3(1.,.75,.45)*pow(max(dot(r,sun),0.),160.)*7.*(1.-.5*cold);gl_FragColor=vec4(c,1.);${END}}`});
const pool=(()=>{const g=new T.PlaneGeometry(40,26,150,100);const idx=[],p=g.attributes.position,I=g.index.array;const ok=i=>{const x=p.getX(i),y=p.getY(i);return inPool(x+1,-y-25,.15)};for(let i=0;i<I.length;i+=3)if(ok(I[i])&&ok(I[i+1])&&ok(I[i+2]))idx.push(I[i],I[i+1],I[i+2]);g.setIndex(idx);const q=new T.Mesh(g,poolM);q.rotation.x=-PI/2;q.position.set(1,0,-25);q.frustumCulled=false;S.add(q);return q})();
/* pool floor for when the water has left */
{const q=add(new T.ShapeGeometry(poolShape(.05),24),std('#2f9fb0',.5),1,-.0,-25,{c:false});q.rotation.x=-PI/2;q.position.y=.012}
/* ---- instancing helper ---- */
const M4=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),P3=V(0,0,0),S3=V(1,1,1),A4=new T.Matrix4(),B4=new T.Matrix4();
const inst=(g,m,n,o={})=>{const q=new T.InstancedMesh(g,m,n);q.instanceMatrix.setUsage(T.DynamicDrawUsage);q.castShadow=o.c??true;q.receiveShadow=o.r??true;q.frustumCulled=false;S.add(q);return q};
const loc=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(sx,sy,sz));
/* free flight: ground -> lift with v0 plus Earth's spin (0.028) plus the draught of escaping air -> back under gravity */
const fly=(o,t)=>{const s=t-OFF-o.d;if(s<=0)return 0;const f=k=>o.v*k+.5*o.a*k*k;const e=ON-OFF-o.d;if(t<=ON)return f(s);const h=f(e),v=o.v+o.a*e,q=t-ON;return max(0,h+v*q-.5*G*q*q)};
const things=[];// every flying thing: {x,z,y,ry,d,v,a,rx..,parts:[[mesh,idx,localMatrix]]}
const lift=(v0,v1,d0,d1)=>({v:rnd(v0,v1),d:rnd(d0,d1),a:rnd(.028,.075),wx:rnd(-.35,.35),wy:rnd(-.3,.3),wz:rnd(-.35,.35),dx:rnd(-.12,.12),dz:rnd(-.16,.08)});
function place(o,t){const h=fly(o,t),s=max(0,min(t,ON)-OFF-o.d);const k=ss(0,1.2,s);const w=min(t,ON)<=OFF+o.d?0:s;E.set((o.rx||0)+o.wx*w*k,(o.ry||0)+o.wy*w*k,(o.rz||0)+o.wz*w*k);Q.setFromEuler(E);P3.set(o.x+o.dx*w*k,(o.y||0)+h,o.z+o.dz*w*k);S3.setScalar(o.s||1);return M4.compose(P3,Q,S3)}
/* ---- people ---- */
const NP=330,skin=['#f1c7a4','#e0a87e','#c68a5e','#9a633f','#6d4329','#f6d6bd'],cloth=['#ff5a4f','#ffd23f','#2ec4b6','#ffffff','#3a86ff','#ff8fab','#8338ec','#1d3557','#fb8500','#06d6a0','#f4f1de','#e63946'],hair=['#2b1a12','#4b2e1c','#8a5a2b','#d8b26a','#1a1a1c','#a33b20'];
const cap=(r,l,s=10)=>new T.CapsuleGeometry(r,l,4,s);
const PG={head:new T.SphereGeometry(.115,14,12),hair:new T.SphereGeometry(.124,14,9,0,PI*2,0,PI*.56),torso:(()=>{const g=cap(.145,.30,12);g.scale(1.12,1,.72);return g})(),hip:(()=>{const g=cap(.135,.09,12);g.scale(1.08,1,.8);return g})(),ua:cap(.043,.22),fa:cap(.036,.23),th:cap(.066,.32),sh:cap(.047,.34),foot:(()=>{const g=new T.BoxGeometry(.085,.06,.22);g.translate(0,0,.05);return g})()};
const pm=wht(.75);const PM={};const mult={head:1,hair:1,torso:1,hip:1,ua:2,fa:2,th:2,sh:2,foot:2};for(const k in PG)PM[k]=inst(PG[k],pm,NP*mult[k]);
const setC=(m,i,c)=>m.setColorAt(i,c instanceof T.Color?c:C(c));
const people=[];
function person(x,z,pose,o={}){if(people.length>=NP)return;const i=people.length,sk=pick(skin),fem=rnd()<.5,top=pick(cloth),swim=o.swim??rnd()<.6;
 const c={head:sk,hair:pick(hair),torso:(swim&&!fem)?sk:top,hip:pick(cloth),ua:sk,fa:sk,th:swim?sk:pick(cloth),sh:sk,foot:swim?sk:pick(['#ffffff','#333333','#c98b5a'])};if(fem&&swim)c.hip=top;
 for(const k in PG)for(let j=0;j<mult[k];j++)setC(PM[k],i*mult[k]+j,c[k]);
 const p={i,x,z,y:o.y||0,ry:o.ry??rnd(PI*2),pose,s:rnd(.9,1.06)*(o.k||1),ph:rnd(9),walk:o.walk||0,...lift(...(o.v||[.5,2.1,.1,3.5]))};if(o.over)Object.assign(p,o.over);people.push(p);return p}
const HY=.9;function bodyMats(p,t){ // joints: returns nothing, writes instance matrices
 const s=t-OFF-p.d,air=t>ON?1:ss(0,1.1,s),pn=p.ph,T1=t*1.0+pn;const w=p.walk?sin(t*5.2+pn):0;
 // [torso pitch, thighL/R pitch, shinL/R, armL/R pitch, armL/R roll, forearm, bodyY, bodyPitch]
 const pz={stand:[0,.03,-.03,.02,.02,.08*sin(T1),-.05,.12,.12,-.25,HY,0],walk:[.04,.5*w,-.5*w,-.35-.3*w,-.35+.3*w,-.45*w,.45*w,.1,.1,-.35,HY,0],lie:[0,.02,-.12,.05,.45,.2,2.7,.3,.45,-.3,.42,-PI/2],sit:[-.1,1.5,1.45,-1.5,-1.4,.5,.4,.25,.25,-.6,.36,0],phone:[.08,.03,-.03,.02,.02,.8,.15,.05,.15,-1.6,HY,0],swim:[0,.25*sin(t*4+pn),-.25*sin(t*4+pn),-.2,-.2,2.6+.4*sin(t*2+pn),2.6-.4*sin(t*2+pn),.3,.3,-.1,.05,PI/2-.1]}[p.pose];
 const f=[.15*sin(T1*1.1),.55+.45*sin(T1*2.1),.45+.5*sin(T1*1.8+2),-.7-.4*sin(T1*2.3),-.7-.4*sin(T1*1.9+1),.4+.7*sin(T1*2.6),.4+.7*sin(T1*2.2+2),1.25+.5*sin(T1*1.7),1.25+.5*sin(T1*2.0+1),-.6-.3*sin(T1*2),p.pose==='lie'||p.pose==='swim'?pz[10]:HY-.0,pz[11]*(1-.4*air)];
 const q=pz.map((v,i)=>mix(v,f[i],air));
 place(p,t);if(p.walk&&s<0){const L=((t*p.walk+p.ph*7)%60)-30;M4.elements[12]=p.x+cos(p.ry-PI/2)*0+sin(p.ry)*L;M4.elements[14]=p.z+cos(p.ry)*L}else if(p.walk){const L=(((OFF+p.d)*p.walk+p.ph*7)%60)-30+p.walk*min(s,30)*.8;M4.elements[12]+=sin(p.ry)*L;M4.elements[14]+=cos(p.ry)*L}
 const B=A4.copy(M4).multiply(loc(0,q[10],0,q[11],0,0));
 const put=(k,j,m)=>PM[k].setMatrixAt(p.i*mult[k]+j,B4.copy(B).multiply(m));
 put('hip',0,loc(0,.02,0));const To=loc(0,.05,0,q[0]);put('torso',0,To.clone().multiply(loc(0,.27,0)));put('head',0,To.clone().multiply(loc(0,.655,.01)));put('hair',0,To.clone().multiply(loc(0,.668,-.012,-.28)));
 for(let j=0;j<2;j++){const sg=j?1:-1;const th=loc(sg*.085,-.03,0,-q[1+j],0,sg*.06*(1+air*3));put('th',j,th.clone().multiply(loc(0,-.21,0)));const kn=th.multiply(loc(0,-.42,0,-q[3+j]));put('sh',j,kn.clone().multiply(loc(0,-.2,0)));put('foot',j,kn.multiply(loc(0,-.42,0)));
  const ar=To.clone().multiply(loc(sg*.185,.44,0,-q[5+j],0,sg*q[7+j]));put('ua',j,ar.clone().multiply(loc(0,-.13,0)));put('fa',j,ar.multiply(loc(0,-.27,0,q[9])).multiply(loc(0,-.13,0)))}}
/* ---- props: umbrellas, loungers, palms, towels ---- */
const prop=(defs)=>{const max_=defs.n,L=defs.parts.map(([g,m,l,c])=>({q:inst(g,m,max_),l,c}));let n=0;return{add(o){if(n>=max_)return;const i=n++;L.forEach(p=>{if(p.c)setC(p.q,i,p.c(o))});o.set=(m)=>L.forEach(p=>p.q.setMatrixAt(i,B4.copy(m).multiply(p.l)));things.push(o);return o},done(){L.forEach(p=>{p.q.count=n})}}};
const umT=(()=>{const N=16,pos=[],col=[],nor=[];const a=C('#ffffff'),b=C('#777777');for(let i=0;i<N;i++){const a0=i/N*PI*2,a1=(i+1)/N*PI*2,c=i%2?a:b;const R0=1.55,y0=.0,yt=.62;const seg=4;for(let k=0;k<seg;k++){const r0=k/seg,r1=(k+1)/seg,h=r=>yt*(1-r*r*.92)+y0;const v=(r,an)=>[cos(an)*R0*r,h(r),sin(an)*R0*r];const q=[v(r0,a0),v(r1,a1),v(r1,a0),v(r0,a0),v(r0,a1),v(r1,a1)];q.forEach(p=>{pos.push(...p);col.push(c.r,c.g,c.b)})}
 const f=[[cos(a0)*R0,.05,sin(a0)*R0],[cos(a1)*R0,.05,sin(a1)*R0],[cos(a1)*R0,-.16,sin(a1)*R0],[cos(a0)*R0,.05,sin(a0)*R0],[cos(a1)*R0,-.16,sin(a1)*R0],[cos(a0)*R0,-.16,sin(a0)*R0]];f.forEach(p=>{pos.push(...p);col.push(c.r,c.g,c.b)})}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g})();
/* white panels stay white, grey panels take the instance colour */
const umM=std('#ffffff',.8,0,{side:T.DoubleSide,vertexColors:true});{const old=umM.onBeforeCompile;umM.onBeforeCompile=s=>{old(s);s.vertexShader=s.vertexShader.replace('#include <color_vertex>',`vColor=color.r>.9?vec3(1.,.97,.92):instanceColor.rgb;`)}}
const umb=prop({n:120,parts:[[umT,umM,loc(0,2.25,0),o=>o.col],[new T.CylinderGeometry(.03,.03,2.7,8),std('#f3efe6',.5),loc(0,1.4,0)]]});
const lounge=prop({n:110,parts:[[new T.BoxGeometry(.66,.07,1.3),wht(.8),loc(0,.36,.32),o=>o.col],[new T.BoxGeometry(.66,.07,.78),wht(.8),loc(0,.58,-.62,-.62),o=>o.col],[new T.BoxGeometry(.72,.05,1.95),std('#c79a6b',.7),loc(0,.29,0)],[new T.BoxGeometry(.06,.29,.06),std('#a87b4f',.7),loc(-.3,.14,.85)],[new T.BoxGeometry(.06,.29,.06),std('#a87b4f',.7),loc(.3,.14,.85)],[new T.BoxGeometry(.6,.1,.06),std('#a87b4f',.7),loc(0,.14,-.8)]]});
const towel=prop({n:110,parts:[[new T.BoxGeometry(.95,.025,1.9),wht(.95),loc(0,.02,0),o=>o.col],[new T.BoxGeometry(.95,.03,.22),wht(.95),loc(0,.022,.5)]]});
const ball=prop({n:70,parts:[[new T.SphereGeometry(.2,16,12),wht(.4),loc(0,.2,0),o=>o.col]]});
const ringT=prop({n:26,parts:[[new T.TorusGeometry(.42,.17,12,26),wht(.35),loc(0,.16,0,PI/2),o=>o.col]]});
const table=prop({n:26,parts:[[new T.CylinderGeometry(.42,.42,.04,22),std('#fff7ea',.5),loc(0,.74,0)],[new T.CylinderGeometry(.03,.05,.74,8),std('#8d6b4a',.6),loc(0,.37,0)],[new T.CylinderGeometry(.05,.04,.16,10),std('#ff9f43',.2),loc(.12,.84,.05)],[new T.CylinderGeometry(.05,.04,.16,10),std('#ff5d73',.2),loc(-.14,.84,-.08)]]});
const free=(x,z)=>!inPool(x,z,1.7);const UC=['#ff4d4d','#1f9ec4','#ffb703','#ff7b9c','#2a9d8f'];
for(let r=0;r<3;r++)for(let i=0;i<20;i++){const x=-38+i*4+rnd(-.5,.5),z=[-10.5,-38.8,-44][r]+rnd(-.4,.4);if(!free(x,z)||rnd()<.12)continue;const uc=pick(UC);umb.add({x,z,ry:rnd(3),col:C(uc),...lift(.25,.9,1.2,7)});
 for(const k of[-1,1]){const ry=PI+rnd(-.12,.12)+(r?PI:0);const lx=x+k*.95,lz=z+.3;const L=lift(.12,.45,.8,5);lounge.add({x:lx,z:lz,ry,col:C(pick(['#ffffff','#ffffff','#ffe5b4','#bfe6ee'])),...L});if(rnd()<.62)person(lx,lz+(r?-.1:.1),'lie',{ry:ry+PI,y:.02,swim:true,v:[.3,1.2,.6,4]})}if(rnd()<.35)table.add({x,z:z-1.2,ry:0,col:null,...lift(.2,.7,.5,5)})}
for(const s of[-1,1])for(let i=0;i<7;i++){const x=s*(20.5+rnd(1)),z=-16-i*3.3;if(!free(x,z))continue;umb.add({x,z,ry:rnd(3),col:C(pick(UC)),...lift(.25,.9,1.2,7)});lounge.add({x:x+s*.9,z:z+.2,ry:s*PI/2,col:C('#fff'),...lift(.12,.45,.8,5)});if(rnd()<.7)person(x+s*.9,z+.2,'lie',{ry:s*PI/2+PI,y:.02,swim:true,v:[.3,1.2,.6,4]})}
/* beach */
for(let i=0;i<66;i++){const x=rnd(-62,62),z=rnd(-98,-68),c=C(pick(cloth));if(rnd()<.62)umb.add({x,z,ry:rnd(3),col:C(pick(UC)),rz:rnd(-.12,.12),...lift(.25,1.0,1.2,8)});for(const k of[-1,1]){if(rnd()<.8)towel.add({x:x+k*.9,z:z+rnd(-.4,.4),ry:rnd(-.4,.4),col:C(pick(cloth)),...lift(.1,.6,.6,7)});if(rnd()<.7)person(x+k*.9,z+rnd(-.4,.4),pick(['lie','sit','sit']),{swim:true,v:[.4,1.7,.4,5]})}}
for(let i=0;i<62;i++)person(rnd(-60,60),rnd(-101,-67),pick(['stand','walk','walk','phone']),{swim:true,walk:rnd()<.6?rnd(.5,1.2):0,v:[.8,3.0,.0,2.2]});
/* pool people, deck people, promenade */
for(let i=0;i<60;i++){const x=rnd(-13,15),z=rnd(-34,-16);if(inPool(x,z,-1.4)&&people.filter(p=>p.pose==='swim').length<22)person(x,z,'swim',{y:.0,swim:true,v:[.5,1.5,.2,3]})}
for(let i=0;i<120;i++){const x=rnd(-34,34),z=rnd(-46,-7.5);if(free(x,z)&&people.length<268)person(x,z,pick(['stand','walk','phone','stand']),{walk:0,v:[.8,2.9,.0,2.4]})}
for(let i=0;i<60;i++)person(rnd(-50,50),pick([-49,-48,-62.3,-61.8,-50]),'walk',{ry:pick([PI/2,-PI/2]),swim:false,walk:rnd(.9,1.5),y:.08,v:[.8,2.8,.0,1.5]});
/* hero people close to the balcony: the first ones who step up */
for(let i=0;i<34;i++)ball.add({x:rnd(-45,45),z:rnd(-98,-10),ry:0,col:C(pick(['#ff4d4d','#ffd23f','#3a86ff','#fff','#06d6a0'])),...lift(.6,2.6,.0,2)});
for(let i=0;i<40;i++){const x=rnd(-13,15),z=rnd(-34,-16);if(inPool(x,z,-1.6)&&rnd()<.5)ringT.add({x,z,ry:rnd(3),col:C(pick(['#ff7b9c','#ffd23f','#fff','#7bdff2'])),...lift(.4,1.3,.2,2.5)})}
/* ---- palms ---- */
{const n=34,tr=[],pts=[];for(let i=0;i<=10;i++){const k=i/10;pts.push(new T.Vector2(.21*(1-k*.45)+.02*(i%2),k*8.2))}const g=new T.LatheGeometry(pts,9);{const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/8.2;p.setX(i,p.getX(i)+y*y*1.1)}g.computeVertexNormals()}
 const lf=(()=>{const pos=[],N=16;for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N;const c=k=>[k*3.3,.75*sin(k*2.0)-1.75*k*k*k,0],w=k=>.5*Math.pow(sin(PI*min(1,k*.93+.05)),.7);const A=c(a),B=c(b);for(const s of[-1,1]){const d=.62*(1-.25*a);pos.push(...A,...B,B[0]-.10,B[1]-w(b)*.42,s*w(b)*d*1.7);if(i%1===0)pos.push(...A,B[0]-.10,B[1]-w(b)*.42,s*w(b)*d*1.7,A[0]-.22,A[1]-w(a)*.42,s*w(a)*d*1.4)}}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pos,3));q.computeVertexNormals();return q})();
 const T1=inst(g,std('#a07a55',.95),n),L1=inst(lf,wht(.62,0,{side:T.DoubleSide}),n*17);window.palms=[];let k=0;const put=(x,z,s)=>{if(k>=n)return;const o={x,z,ry:rnd(6),s,i:k};window.palms.push(o);T1.setMatrixAt(k,loc(x,0,z,0,o.ry,0,s,s,s));for(let j=0;j<17;j++)setC(L1,k*17+j,C('#5f9440').lerp(C(pick(['#3f7034','#86a843','#4b8a3d'])),rnd()));k++};
 [[-16.5,-12.5,1.02],[18.5,-11.5,1.1],[-21,-33,1],[21.5,-35,1.05],[-9,-41.5,.95],[10,-42,1]].forEach(p=>put(...p));for(let i=0;i<14;i++)put(-58+i*9+rnd(-1,1),-47.2,rnd(.85,1.1));for(let i=0;i<14;i++)put(-62+i*9.4+rnd(-1,1),-66.3,rnd(.8,1.05));
 window.palmLeaves=(t)=>{const g_=cl((t-OFF)/30)*(t<ON?1:0),up=ss(0,2.2,t-OFF)*(t<ON?1:max(0,1-(t-ON)*3));for(const o of window.palms)for(let j=0;j<17;j++){const a=j/17*PI*2+j*.4,w=sin(t*1.5+j+o.i)*.05;A4.copy(loc(o.x,0,o.z,0,o.ry,0,o.s,o.s,o.s)).multiply(loc(1.1,8.15,0,0,a,(j%3)*.20-.12+w+up*.55,1,1,1));L1.setMatrixAt(o.i*17+j,A4)}L1.instanceMatrix.needsUpdate=true}}
/* ---- cars ---- */
const cars=[];{const body=(()=>{const s=new T.Shape();const P=[[-2.15,.35],[-2.2,.75],[-2.05,.98],[-1.35,1.04],[-.75,1.52],[.75,1.55],[1.42,1.05],[2.05,.92],[2.2,.7],[2.15,.35]];P.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const g=new T.ExtrudeGeometry(s,{depth:1.56,bevelEnabled:true,bevelSize:.09,bevelThickness:.12,bevelSegments:3});g.translate(0,0,-.78);return g})();
 const glass=(()=>{const s=new T.Shape();[[-1.22,1.06],[-.7,1.47],[.7,1.5],[1.27,1.07]].forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));const g=new T.ExtrudeGeometry(s,{depth:1.82,bevelEnabled:false});g.translate(0,0,-.91);return g})();
 const wh=new T.CylinderGeometry(.34,.34,.24,20),parts=[[body,wht(.28,.25),loc(0,0,0),o=>o.col],[glass,std('#15222c',.08,.4),loc(0,0,0)],[new T.BoxGeometry(.08,.14,1.3),std('#fff4d6',.3,0,{emissive:'#ffdf9e',emissiveIntensity:.8}),loc(2.24,.74,0)],[new T.BoxGeometry(.08,.14,1.3),std('#a31818',.3,0,{emissive:'#ff2a1a',emissiveIntensity:.6}),loc(-2.24,.78,0)]];
 for(const x of[-1.38,1.38])for(const z of[-.82,.82])parts.push([wh,std('#17181b',.8),loc(x,.34,z,PI/2)]);
 const car=prop({n:24,parts});const CC=['#e63946','#f1faee','#457b9d','#ffb703','#2a9d8f','#222831','#f4f1ea','#ff7b00'];
 for(let i=0;i<11;i++){const x=-56+i*10.5+rnd(-1.5,1.5);const o={x,z:-53.3,ry:PI,col:C(pick(CC)),y:.02,sp:0,...lift(.4,.85,.05,1.0)};car.add(o);cars.push(o)}for(let i=0;i<9;i++){const o={x:-52+i*12+rnd(-2,2),z:-57.7,ry:0,col:C(pick(CC)),y:.02,sp:4.5,...lift(.4,.8,.05,.5)};car.add(o);cars.push(o)}for(let i=0;i<4;i++){const o={x:-40+i*26,z:-54.9,ry:PI,col:C(pick(CC)),y:.02,sp:-4.5,...lift(.4,.8,.05,.5)};car.add(o);cars.push(o)}
 for(const o of cars){o.wx*=.5;o.wz*=.8;o.wy*=.6}car.done();}
umb.done();lounge.done();towel.done();ball.done();ringT.done();table.done();for(const k in PG)PM[k].count=people.length*mult[k];
/* lamps + bar */
{const n=16,a=inst(new T.CylinderGeometry(.05,.08,4.4,8),std('#2f3a40',.5,.5),n),b=inst(new T.SphereGeometry(.24,14,10),std('#fff2d8',.4,0,{emissive:'#ffd48a',emissiveIntensity:.9}),n);for(let i=0;i<n;i++){const x=-66+i*8.8;a.setMatrixAt(i,loc(x,2.2,-51.6));b.setMatrixAt(i,loc(x,4.55,-51.6))}
 const bx=-24,bz=-24;for(const[x,z]of[[-3,-2],[3,-2],[-3,2],[3,2]])add(new T.CylinderGeometry(.09,.09,2.8,8),std('#8a623c',.8),bx+x,1.4,bz+z);add(new T.ConeGeometry(5.4,2.1,18,3),std('#c9a064',1),bx,3.7,bz);add(new T.BoxGeometry(5.6,1.05,.5),std('#b07b4a',.7),bx,.52,bz+1.9);add(new T.BoxGeometry(6,.08,.8),std('#f3e2c4',.5),bx,1.08,bz+1.9);for(let i=0;i<7;i++)add(new T.CylinderGeometry(.06,.07,.3,8),std(pick(['#2a9d8f','#e76f51','#e9c46a','#fff']),.2),bx-2.4+i*.8,1.27,bz+1.9)}
/* ---- hills, village, lighthouse, boats ---- */
const hill=(x,z,rx,h,rz,c)=>{const g=new T.SphereGeometry(1,64,24,0,PI*2,0,PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getZ(i),y=p.getY(i);const n=.5+.5*sin(a*5.1+x)*cos(b*4.3+z)+.22*sin(a*13+b*11+x)+.1*sin(a*31-b*27);const k=.86+.2*n*(1-y*.4);p.setXYZ(i,a*k,y*(.8+.28*n),b*k)}g.computeVertexNormals();const q=add(g,std(c,.95),x,-2,z,{c:false,r:false});q.scale.set(rx,h,rz);return q};
hill(-330,-560,230,95,190,'#6f7d4e');hill(-520,-820,300,150,260,'#7d8560');hill(520,-900,300,120,240,'#7f8a6a');hill(860,-1700,520,190,420,'#8b937c');hill(-900,-1900,560,230,420,'#87907a');
{const n=260,wT=tex(256,256,(x,w,h)=>{x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=rnd()<.3?'#ffcf7a':'#5d7a8c';x.fillRect(18+i*62,20+j*62,28,36)}});const a=inst(new T.BoxGeometry(1,1,1),wht(.85,0,{map:wT}),n,{c:false,r:false}),b=inst(new T.ConeGeometry(.8,.5,4),std('#c8643c',.9),n,{c:false,r:false});let k=0;for(let i=0;i<4000&&k<n;i++){const u=rnd(-.98,.98),v=rnd(-.2,.95);if(u*u+v*v>.93)continue;const x=-330+u*215,z=-560+v*178,y=95*sqrt(max(0,1-u*u-v*v))*.86-6;if(y>74||x<-470)continue;const w=rnd(8,14),h=rnd(8,15);a.setMatrixAt(k,loc(x,y+h/2-3,z,0,rnd(-.4,.4),0,w,h,w));setC(a,k,pick(['#fff','#fff4e2','#ffe3c9','#f7d3b5','#fdf0f0']));b.setMatrixAt(k,loc(x,y+h-3+w*.24,z,0,PI/4,0,w*.92,w*.95,w*.92));k++}}
{const lx=128,lz=-330;add(new T.BoxGeometry(190,3,9),std('#9c8f82',.95),lx+88,-.2,lz,{c:false});add(new T.CylinderGeometry(3.1,4.6,30,22),std('#fff8ee',.7),lx,16,lz,{c:false});for(const y of[9,18])add(new T.CylinderGeometry(4.25-y*.052,4.4-y*.052,4,22),std('#d6402f',.7),lx,y,lz,{c:false});add(new T.CylinderGeometry(2.2,2.2,4,16),std('#fff1c2',.3,0,{emissive:'#ffd27a',emissiveIntensity:1.6}),lx,33,lz,{c:false});add(new T.ConeGeometry(3.4,3.4,16),std('#d6402f',.7),lx,36.6,lz,{c:false})}
const boats=[];{const hull=(()=>{const g=new T.BoxGeometry(6,1.5,2.1,10,2,4);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/3,y=p.getY(i);const k=1-Math.pow(max(0,x),2.4)*.96;p.setZ(i,p.getZ(i)*k*(y<0?.62:1));if(y>0)p.setY(i,y+max(0,x)*.35)}g.computeVertexNormals();return g})();const sail=(()=>{const g=new T.BufferGeometry();const v=[];const N=8;const f=(u,w)=>{const x=-.2-u*(1-w)*2.9,y=w*8.2+.8;return[x,y,sin(u*PI)*.55*(1-w)]};for(let i=0;i<N;i++)for(let j=0;j<N;j++){const a=f(i/N,j/N),b=f((i+1)/N,j/N),c=f((i+1)/N,(j+1)/N),d=f(i/N,(j+1)/N);v.push(...a,...b,...c,...a,...c,...d)}g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();return g})();
 const bt=prop({n:26,parts:[[hull,wht(.4),loc(0,.5,0),o=>o.col],[sail,std('#fff7ea',.8,0,{side:T.DoubleSide,emissive:'#6b4a30',emissiveIntensity:.25}),loc(0,.6,0)],[new T.CylinderGeometry(.06,.08,9.6,6),std('#d9c7a8',.6),loc(-.1,5.2,0)],[new T.BoxGeometry(1.9,.7,1.2),std('#fff',.5),loc(-1,1.5,0)]]});
 for(let i=0;i<26;i++){const z=-135-Math.pow(rnd(),1.6)*520;const o={x:rnd(-1,1)*(-z*.40),z,ry:rnd(PI*2),s:rnd(.9,1.5),col:C(pick(['#fff','#1d3557','#e63946','#fff','#2a9d8f'])),...lift(.7,1.5,.4,3)};o.wx*=.35;o.wz*=.35;bt.add(o);boats.push(o)}bt.done()}
/* cruise ship */
const ship=new T.Group();{const w=std('#fdf6ec',.6),d=std('#1f3a5a',.6);const hu=new T.BoxGeometry(150,15,22,20,1,4);{const p=hu.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)/75,y=p.getY(i);p.setZ(i,p.getZ(i)*(1-Math.pow(max(0,x),3)*.95));if(y>0)p.setX(i,p.getX(i)+max(0,x)*10)}hu.computeVertexNormals()}add(hu,d,0,5,0,{p:ship,c:false});const wt=tex(512,64,(x,a,b)=>{x.fillStyle='#fffaf2';x.fillRect(0,0,a,b);for(let i=0;i<32;i++){x.fillStyle=rnd()<.6?'#ffd48a':'#6a8296';x.fillRect(i*16+4,18,8,26)}},3,1);for(let k=0;k<6;k++)add(new T.BoxGeometry(122-k*11,4,20-k),wht(.6,0,{map:wt}),-6-k*1.5,14.5+k*4,0,{p:ship,c:false});add(new T.CylinderGeometry(4,5,12,16),std('#e4572e',.6),-38,43,0,{p:ship,c:false});ship.position.set(-120,0,-1150);ship.rotation.y=.35;ship.scale.setScalar(1.15);S.add(ship)}
/* ---- water blobs from the pool + droplets ---- */
const blobM=new T.ShaderMaterial({uniforms:U,transparent:true,vertexShader:NOISE+`uniform float t;varying vec3 w,n;attribute float ph;void main(){vec3 p=position;float a=sin(p.x*2.6+t*2.1+ph)*sin(p.y*2.9-t*1.7+ph*2.)*sin(p.z*2.3+t*1.3+ph);p*=1.+.20*a+.05*sin(t*3.+ph*3.);vec4 q=instanceMatrix*vec4(p,1.);w=q.xyz;n=normalize(mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}`,
fragmentShader:NOISE+`uniform float t,cold;uniform vec3 sun;varying vec3 w,n;void main(){vec3 d=normalize(w-cameraPosition);vec3 N=normalize(cross(dFdx(w),dFdy(w)));if(dot(N,d)>0.)N=-N;N=normalize(mix(N,normalize(n),.6));if(dot(N,d)>0.)N=normalize(N-d*dot(N,d)*1.02);float F=.04+.96*pow(1.-max(dot(-d,N),0.),4.);vec3 r=reflect(d,N);
 vec3 sk=mix(mix(vec3(.95,.55,.30),vec3(.30,.44,.72),smoothstep(-.1,.5,r.y)),vec3(.42,.54,.70),cold);if(r.y<-.1)sk=mix(sk,vec3(.55,.45,.36),.6);vec3 f=refract(d,N,.75);vec3 in_=mix(vec3(.34,.50,.55),vec3(.03,.36,.46),smoothstep(.35,-.5,f.y));in_=mix(in_,in_*vec3(.75,.85,1.)+vec3(.10,.13,.17),cold);
 vec3 c=mix(in_,sk,F);c+=vec3(1.,.82,.55)*pow(max(dot(r,sun),0.),60.)*5.*(1.-.4*cold);c+=vec3(1.,.7,.4)*pow(max(dot(f,sun),0.),8.)*.8*(1.-.5*cold);gl_FragColor=vec4(c,clamp(.40+.75*F+dot(c,vec3(.12)),0.,1.));${END}}`});
const NB=420,bg=new T.IcosahedronGeometry(1,5),blob=new T.InstancedMesh(bg,blobM,NB);blob.frustumCulled=false;bg.setAttribute('ph',new T.InstancedBufferAttribute(new Float32Array(NB).map(()=>rnd(20)),1));S.add(blob);const blobs=[];
while(blobs.length<NB){const x=rnd(-17,19),z=rnd(-36,-14);if(!inPool(x,z,-1))continue;const big=blobs.length<46;blobs.push({x,z,y:0,r:big?rnd(.5,1.5):Math.pow(rnd(),2.2)*.42+.05,...lift(big?.45:.4,big?1.25:2.1,6.2,big?15:17)})}
/* sea droplets thrown up by the waves */
const ND=700,drop=new T.InstancedMesh(new T.IcosahedronGeometry(1,2),blobM.clone(),ND);drop.material.uniforms=U;drop.geometry.setAttribute('ph',new T.InstancedBufferAttribute(new Float32Array(ND).map(()=>rnd(20)),1));drop.frustumCulled=false;S.add(drop);const drops=[];for(let i=0;i<ND;i++){const z=-108-Math.pow(rnd(),1.5)*330;drops.push({x:rnd(-1,1)*(40-z*.42),z,y:.2,r:Math.pow(rnd(),2)*1.7+.12+(-z-108)*.0022,...lift(.5,2.3,5,17)})}
/* sand + ice crystals: points */
const pts=(n,f,size,col,op)=>{const g=new T.BufferGeometry(),p=new Float32Array(n*3),q=new Float32Array(n*4);for(let i=0;i<n;i++){const o=f(i);p.set(o.slice(0,3),i*3);q.set(o.slice(3),i*4)}g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('k',new T.BufferAttribute(q,4));const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,sz:{value:size},col:{value:C(col)},op:{value:op},tt:{value:0}},vertexShader:`attribute vec4 k;uniform float t,tt,sz;varying float a;void main(){vec3 p=position;float s=max(0.,tt-k.x);p.y+=k.y*s+.5*k.z*s*s;p.xz+=vec2(sin(t*.5+k.w*9.),cos(t*.4+k.w*7.))*.25*min(s,4.);vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(sz*(.5+k.w)*900./-v.z,1.,26.);a=smoothstep(0.,1.5,s)*(.55+.45*sin(t*6.*k.w+k.w*40.));}`,fragmentShader:`uniform vec3 col;uniform float op;varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(col,(1.-r*r)*op*a);${END}}`});const o=new T.Points(g,m);o.frustumCulled=false;S.add(o);return o};
const sandP=pts(5200,()=>[rnd(-60,60),.05,rnd(-101,-66),rnd(1,14),rnd(.2,1.5),.05,rnd()],.03,'#f0cf9e',.75);
const iceP=pts(5200,()=>{const z=-rnd(1.5,85);return[rnd(-1,1)*(3-z*.75),rnd(2,62),z,rnd(17.5,25),rnd(-.05,.35),.02,rnd()]},.016,'#eaf6ff',.9);
/* ---- balcony: rail, floor, cup, phone, glasses ---- */
const BY=15;{const m=std('#fbf3e6',.55),d=std('#2d3338',.35,.6);add(new T.BoxGeometry(9,.045,.19),std('#a9764c',.6),0,BY+1.035,-1.18);for(let i=0;i<46;i++)add(new T.BoxGeometry(.022,.98,.022),d,-4.5+i*.2,BY+.5,-1.18);add(new T.BoxGeometry(9,.04,.05),d,0,BY+.08,-1.18);add(new T.BoxGeometry(9,.3,2.4),m,0,BY-.15,-.35)}
const cup=new T.Group(),coffee=new T.InstancedMesh(new T.IcosahedronGeometry(1,3),std('#5a2f16',.12),9),phone=new T.Group(),shades=new T.Group();{const w=std('#ffffff',.25);const L=[[.0,0],[.030,0],[.034,.008],[.041,.05],[.043,.092],[.0405,.092],[.038,.05],[.031,.012],[0,.012]].map(p=>new T.Vector2(...p));add(new T.LatheGeometry(L,36),w,0,0,0,{p:cup});add(new T.TorusGeometry(.024,.0062,10,24,PI*1.25),w,.043,.05,0,{p:cup}).rotation.z=-PI*.62;add(new T.CylinderGeometry(.0385,.0385,.002,28),std('#4a2511',.15),0,.082,0,{p:cup});cup.liquid=cup.children[2];
 add(new T.BoxGeometry(.074,.152,.009),std('#16181c',.2,.5),0,0,0,{p:phone});add(new T.PlaneGeometry(.068,.144),new T.MeshBasicMaterial({map:tex(256,540,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5b3df0');g.addColorStop(1,'#ff7a59');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#fff';x.textAlign='center';x.font='74px Lil';x.fillText('18:42',w/2,170);x.font='700 24px Rub';x.fillText('Thursday',w/2,92)})}),0,0,.0052,{p:phone,c:false});
 const k=std('#1a1210',.15,.3);for(const s of[-1,1]){add(new T.TorusGeometry(.024,.0032,8,28),k,s*.032,0,0,{p:shades});add(new T.CircleGeometry(.023,26),std('#2a1a12',.05,.6,{side:T.DoubleSide}),s*.032,0,0,{p:shades});const a=add(new T.BoxGeometry(.003,.004,.13),k,s*.057,.004,-.065,{p:shades})}add(new T.BoxGeometry(.018,.004,.004),k,0,.006,0,{p:shades});S.add(cup,coffee,phone,shades)}coffee.frustumCulled=false;
/* birds */
const birdG=(()=>{const v=[];const w=(s)=>{v.push(0,0,.16, 0,0,-.16, s*.55,.0,.02, 0,0,-.0, s*.55,0,.02, s*1.1,-.02,-.16)};w(1);w(-1);v.push(-.06,0,-.1,.06,0,-.1,0,0,.34);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();return g})();const NBd=46,bird=inst(birdG,std('#4a4750',.9,0,{side:T.DoubleSide}),NBd,{c:false,r:false});const birds=[];for(let i=0;i<NBd;i++)birds.push({x:rnd(-80,80),y:rnd(24,62),z:-rnd(60,240),r:rnd(6,30),w:rnd(.15,.4)*pick([-1,1]),p:rnd(9),s:rnd(.9,1.7)});
/* hot-air balloon */
const bal=new T.Group();{const g=new T.SphereGeometry(6,32,24);{const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<0){const k=1-.55*Math.pow(-y/6,1.6);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);p.setY(i,y*1.25)}}g.computeVertexNormals()}const tx=tex(512,32,(x,w,h)=>{['#ff4d4d','#fff3df','#ffb703','#fff3df','#1f9ec4','#fff3df','#ff7b00','#fff3df'].forEach((c,i)=>{x.fillStyle=c;x.fillRect(i*64,0,64,h)})},2,1);add(g,wht(.7,0,{map:tx,emissive:'#ff9a50',emissiveIntensity:.12}),0,0,0,{p:bal,c:false});add(new T.BoxGeometry(1.7,1.3,1.7),std('#7a5230',.9),0,-10.6,0,{p:bal,c:false});bal.position.set(-52,86,-300);S.add(bal)}
/* ---- frame ---- */
const COLD=t=>t<ON?ss(OFF+13,OFF+28,t):1;
const zoom=V(0,0,0);
function setup(t){U.t.value=t;const s=max(0,min(t,ON)-OFF),back=max(0,t-ON);const co=COLD(t);U.cold.value=co;U.g.value=t<ON?ss(OFF+3.5,OFF+26,t)*(.25+.75*ss(OFF+5,OFF+24,t)):max(0,1-back*1.1);
 poolM.uniforms.g=U.g;U.fogC.value.set('#cf8d66').lerp(C('#8fa6c0'),co);U.fogD.value=mix(.00042,.0030,co*co);
 sun.color.set('#ffcf98').lerp(C('#dfe9ff'),co*.85);sun.intensity=mix(4.6,1.9,co);hemi.intensity=mix(1.05,.95,co);hemi.color.set('#a9c9ff').lerp(C('#8fb2e6'),co);hemi.groundColor.set('#e0a878').lerp(C('#8a97a8'),co);R.toneMappingExposure=mix(.92,.80,co);
 for(const p of people)bodyMats(p,t);for(const k in PG)PM[k].instanceMatrix.needsUpdate=true;
 for(const o of cars){const run=min(t,OFF+o.d);place(o,t);M4.elements[12]+=o.sp*(run-OFF)+o.sp*.75*max(0,min(t,ON)-OFF-o.d);o.set(M4)}
 for(const o of things){if(o.sp!==undefined)continue;place(o,t);if(boats.includes(o)&&t<OFF+o.d){M4.elements[13]+=sin(t*.9+o.x)*.25}o.set(M4)}S.traverse(q=>{if(q.isInstancedMesh)q.instanceMatrix.needsUpdate=true});
 window.palmLeaves(t);
 ship.position.y=t<ON?26*ss(OFF+4,ON+6,t):max(0,26*ss(OFF+4,ON+6,ON)-5*back*back);ship.rotation.z=.05*ss(OFF+4,ON,t);bal.position.set(66+t*.5,86+t*.3+s*s*.03,-300);
 blobs.forEach((o,i)=>{const h=fly(o,t),a=max(0,min(t,ON)-OFF-o.d);const k=ss(0,2.6,a)*(t>ON&&h<=.05?0:1);place(o,t);const r=max(1e-4,o.r*k);const st=t>ON?1+back*.8:1;blob.setMatrixAt(i,B4.compose(P3.set(M4.elements[12],M4.elements[13]+.2+(t<ON?0:0),M4.elements[14]),Q.identity(),S3.set(r/sqrt(st),r*st,r/sqrt(st))))});blob.instanceMatrix.needsUpdate=true;
 drops.forEach((o,i)=>{const h=fly(o,t),a=max(0,min(t,ON)-OFF-o.d);const r=max(1e-4,o.r*ss(0,3,a)*(t>ON&&h<=.05?0:1));drop.setMatrixAt(i,B4.compose(P3.set(o.x+o.dx*a,o.y+h,o.z+o.dz*a),Q.identity(),S3.set(r,r,r)))});drop.instanceMatrix.needsUpdate=true;
 sandP.material.uniforms.tt.value=s;iceP.material.uniforms.tt.value=s;iceP.material.uniforms.op.value=.9*(t<ON?1:.5);
 const flap=1-ss(OFF+16,OFF+24,t);birds.forEach((b,i)=>{const a=b.p+t*b.w;const y=b.y+sin(t*.7+b.p)*1.2+s*s*.02;const f=sin(t*(9*flap+1)+b.p*5)*.5;bird.setMatrixAt(i,loc(b.x+cos(a)*b.r,y,b.z+sin(a)*b.r*.6,f*.3+(1-flap)*sin(t+b.p),-a-(b.w>0?PI:0),f*.6+(1-flap)*t*.7,b.s,b.s*(1+f),b.s))});bird.instanceMatrix.needsUpdate=true;
 // things on the rail lift first: they tell the viewer that it began
 const r=BY+1.058;const u=(d)=>max(0,s-d);let q=u(.25);cup.position.set(-.27+q*.006,r+.045*q+.002*q*q,-1.17-.004*q);cup.rotation.set(q*.10,q*.12,q*.16);cup.liquid.visible=q<1.1;for(let i=0;i<9;i++){const k=u(1.1+i*.12);const e=k>0?ss(0,.7,k):0;const a=i*2.4;const br=(i<3?.020:.009+.003*(i%3))*e+1e-5;coffee.setMatrixAt(i,loc(-.27+cos(a)*.010*k*(i>2?1.5:.3)+.006*q,r+.092+.045*q+.030*k+(i%4)*.006*k,-1.17+sin(a)*.008*k,t,i,t*.7,br*(1+.16*sin(t*4+i)),br*(1-.16*sin(t*4+i)),br))}coffee.instanceMatrix.needsUpdate=true;
 q=u(.7);phone.position.set(.30-.004*q,r+.008+.032*q,-1.18-.006*q);phone.rotation.set(-PI/2+q*.17,.0+q*.05,.25+q*.09);q=u(.45);shades.position.set(.06+.004*q,r+.026+.052*q,-1.16);shades.rotation.set(-.10-q*.22,.35+q*.08,q*.14);
 // camera
 const hv=(f,a,p)=>sin(t*f+p)*a+sin(t*f*2.13+p*2)*a*.45;let y=BY+1.62,z=.18,x=0,pi=-.112,ro=0,ya=0;const c=max(0,min(t,ON)-LET);
 const e=ss(0,2.2,c);y+=1.05*c*e+.045*c*c;z-=.62*c*e;x+=.10*c*e;pi-=.10*ss(.5,7,c)+.24*ss(6,16,c);ro=.10*ss(.5,8,c)*sin(c*.35+.3);ya=.10*ss(1,12,c)*sin(c*.27);
 const vy=1.05+.09*(ON-LET);if(t>ON){y+=vy*back-.5*G*back*back*1.0;pi-=.80*ss(0,1.4,back);ro+=.5*ss(.1,1.9,back)}
 const jolt=exp(-max(0,t-OFF)*5)*(t>OFF?1:0)*.012+(t>ON?.03*min(1,back*1.3):0);
 cam.position.set(x+hv(.7,.012,1),y+hv(.9,.012,2),z);cam.rotation.order='YXZ';cam.rotation.set(pi+hv(.6,.0028,0)+jolt*sin(t*47),ya+hv(.5,.003,4)+jolt*sin(t*39),ro+hv(.4,.0025,3)+jolt*.6*sin(t*31));
 cam.fov=mix(64,70,ss(0,8,c))+(t>ON?14*ss(0,1.6,back):0);cam.updateProjectionMatrix();sky.position.copy(cam.position);window.HGT=y-1.62}
/* ---- overlay ---- */
const gr=document.createElement('canvas');gr.width=gr.height=256;{const x=gr.getContext('2d'),d=x.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){const v=rnd()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0)}
const txt=(s,x,y,f,c,a=1,al='center',sp=0)=>{X.save();X.globalAlpha=a;X.textAlign=al;X.font=f;X.letterSpacing=sp+'px';X.shadowColor='rgba(8,14,26,.55)';X.shadowBlur=26;X.fillStyle=c;X.fillText(s,x,y);X.shadowBlur=8;X.fillText(s,x,y);X.restore()};
const CAPS=[[2.9,'Nothing falls anymore.'],[5.3,"One step, and you don't\ncome back down."],[9.6,'Then the water lets go.'],[13.3,'The Earth keeps spinning.\nSo it throws you off.'],[18.3,'Even the air is leaving.'],[21.7,'And as it thins, it freezes.'],[25.7,"There's less of it now\nthan on top of Everest."],[29.9,'And then, it comes back.']];
const air=s=>{const k=1-.2*G*s/343;return[Math.pow(k,7)*100,(293*k*k-273.15)*1.8+32]};
function hud(t){const s=cl(t-OFF,0,30);const fade=ss(.0,.25,t)*(1-ss(ON+.9,ON+1.3,t));
 if(t<2.75){const a=1-ss(2.35,2.7,t);txt('What if gravity switched off',W/2,585,'78px CapR','#fffaf2',a);txt('for 30 seconds?',W/2,675,'78px CapR','#fffaf2',a)}
 if(t>=2.3&&fade>0){const a=fade*ss(2.4,2.75,t);const left=max(0,30-s);let l1='GRAVITY RETURNS IN',big='0:'+String(Math.ceil(left)).padStart(2,'0'),l3='EVERYTHING FLOATS';const[p,F]=air(s);const h=max(0,(window.HGT-BY)*3.281);
  if(t>ON){l1='GRAVITY';big='ON';l3='FALLING'}else if(t>25.7)l3=`AIR LEFT ${p.toFixed(0)}%  ·  ${F.toFixed(0)}°F`.replace('-','−');else if(t>18.1)l3=`AIR LEFT ${p.toFixed(0)}%`+(t>21.3?`  ·  ${F.toFixed(0)}°F`.replace('-','−'):'');else if(t>LET+.3)l3=`YOU ARE ${h.toFixed(0)} FT ABOVE THE BALCONY`;
  txt(l1,84,356,'600 27px Lab','#fffaf2',a*.92,'left',4);txt(big,80,456,'108px CapR',left<=5&&t<ON?'#ffd9c2':'#fffaf2',a,'left');txt(l3,84,506,'600 24px Lab','#fffaf2',a*.80,'left',3)}
 CAPS.forEach(([a,c],i)=>{const e=min((meta.find(m=>abs(m.a-a)<.01)||{b:a+2}).b+.75,(CAPS[i+1]||[32.9])[0]-.12);const o=ss(a-.05,a+.28,t)*(1-ss(e-.3,e,t));if(o>0)c.split('\n').forEach((l,k)=>txt(l,W/2,1262+k*74,'italic 65px CapI','#fffaf2',o))})}
window.frame=(t,q=.93)=>{
 if(t>=CUT){X.fillStyle='#000';X.fillRect(0,0,W,H);if(window.NOHUD)return cvs.toDataURL('image/jpeg',q);const o=ss(34.0,34.4,t)*(1-ss(36.75,37.05,t));txt('What would you',W/2,900,'82px CapR','#fffaf2',o);txt('have held on to?',W/2,995,'82px CapR','#fffaf2',o);return cvs.toDataURL('image/jpeg',q)}
 setup(t);R.render(S,cam);X.globalCompositeOperation='source-over';X.globalAlpha=1;X.drawImage(gl,0,0);
 SX.globalCompositeOperation='source-over';SX.filter='brightness(.60) contrast(2.9) blur(7px)';SX.drawImage(gl,0,0,270,480);SX.filter='none';X.globalCompositeOperation='lighter';X.globalAlpha=.34;X.drawImage(sm,0,0,W,H);
 X.globalCompositeOperation='source-over';X.globalAlpha=1;const co=COLD(t);
 X.globalCompositeOperation='soft-light';X.globalAlpha=.30;const g=X.createLinearGradient(0,0,0,H);g.addColorStop(0,co>.5?'#26406e':'#3a63b8');g.addColorStop(.5,co>.5?'#9ab8d8':'#ffb27a');g.addColorStop(1,co>.5?'#1e2c44':'#5a3a2a');X.fillStyle=g;X.fillRect(0,0,W,H);
 X.globalCompositeOperation='multiply';X.globalAlpha=1;const v=X.createRadialGradient(W/2,H*.46,H*.30,W/2,H*.5,H*.66);v.addColorStop(0,'#fff');v.addColorStop(1,co>.5?'#8f9db8':'#b9a49b');X.fillStyle=v;X.fillRect(0,0,W,H);
 if(co>.02){X.globalCompositeOperation='screen';const f=X.createRadialGradient(W/2,H*.48,H*.26,W/2,H*.5,H*.62);f.addColorStop(0,'rgba(190,215,240,0)');f.addColorStop(1,`rgba(190,215,240,${.30*co})`);X.fillStyle=f;X.fillRect(0,0,W,H)}
 X.globalCompositeOperation='overlay';X.globalAlpha=.055;const ox=floor(t*30)*97%256,oy=floor(t*30)*57%256;for(let i=-1;i<5;i++)for(let j=-1;j<8;j++)X.drawImage(gr,i*256+ox,j*256+oy);
 X.globalCompositeOperation='source-over';X.globalAlpha=1;
 if(t>OFF&&t<OFF+.35){X.fillStyle=`rgba(255,250,240,${.22*(1-(t-OFF)/.35)})`;X.fillRect(0,0,W,H)}if(t>ON&&t<ON+.25){X.fillStyle=`rgba(255,255,255,${.35*(1-(t-ON)/.25)})`;X.fillRect(0,0,W,H)}
 if(!window.NOHUD)hud(t);return cvs.toDataURL('image/jpeg',q)};
window.NOHUD=1;window.READY=1;
