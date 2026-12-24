// text layer of 003, transparent
const W=1080,H=1920,{min,max,floor,abs,pow}=Math,GO=27.56,DUR=36.2;
const cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const c=document.getElementById('c');c.width=W;c.height=H;const X=c.getContext('2d');
await Promise.all(['italic 60px CapI','60px CapR','600 30px Lab'].map(f=>document.fonts.load(f)));
const meta=await(await fetch('meta.json')).json();
const LN=[null,'Every three seconds,\nits speed doubles.','The elf just stopped smiling.',"Don't worry. The reindeer\ndo this every year.","Sound barrier. They'll hear you\nafter you're gone.",'Mach three.\nAnd there go the presents.','This is hotter than lava.','No more air.\nSo, no more sound.','And now they just let go.',"Congrats.\nYou're in orbit.",'So, who knows\nhow to land this thing?'];
const txt=(s,x,y,f,c,a=1,al='center',sp=0)=>{X.save();X.globalAlpha=a;X.textAlign=al;X.font=f;X.letterSpacing=sp+'px';X.shadowColor='rgba(8,14,26,.75)';X.shadowBlur=26;X.fillStyle=c;X.fillText(s,x,y);X.shadowBlur=9;X.fillText(s,x,y);X.fillText(s,x,y);X.restore()};
const vel=t=>30*pow(2,min(t,GO)/3);
window.frame=t=>{X.clearRect(0,0,W,H);const out=1-ss(DUR-.25,DUR-.05,t);
 {const a=1-ss(2.75,3.05,t);if(a>0){txt("You're in Santa's sleigh.",W/2,650,'82px CapR','#fffaf2',a);txt("And it won't slow down.",W/2,744,'82px CapR','#fffaf2',a)}}
 const v=vel(t),k=ss(12,21,t),T0=mix(263,223,k),snd=mix(727,671,k),M=v/snd,F=(T0*(1+.2*M*M)-273.15)*1.8+32;
 const h=Math.exp(t<=24?mix(Math.log(9),Math.log(70),ss(21,24,t)):mix(Math.log(70),Math.log(400),ss(24,28.5,t)))*.6214;
 let l3='DOUBLES EVERY 3 SECONDS';if(t>GO+.2)l3='IN ORBIT  ·  ONE LAP: 90 MINUTES';else if(t>23.4)l3=`${h.toFixed(0)} MILES UP`;else if(t>21)l3=`MACH ${M.toFixed(1)}  ·  HOTTER THAN LAVA`;else if(t>16.6)l3=`MACH ${M.toFixed(1)}  ·  ${(Math.round(F/5)*5).toLocaleString('en-US')}°F UP FRONT`;else if(t>10.3)l3=`MACH ${M.toFixed(2)}`;
 const n=v<1000?v.toFixed(0):(Math.round(v/10)*10).toLocaleString('en-US');X.font='108px CapR';
 txt('SLEIGH SPEED',84,356,'600 27px Lab','#fffaf2',.94*out,'left',4);txt(n,80,456,'108px CapR',t>GO?'#cfe6ff':'#fffaf2',out,'left');X.font='108px CapR';const w=X.measureText(n).width;txt('mph',80+w+18,456,'italic 54px CapI','#fffaf2',out,'left');txt(l3,84,506,'600 24px Lab','#fffaf2',.84*out,'left',3);
 LN.forEach((l,i)=>{if(!l)return;const m=meta[i],e=min(m.b+.8,(meta[i+1]||{a:DUR}).a-.1);const o=ss(m.a-.05,m.a+.25,t)*(1-ss(e-.3,e,t));if(o>0)l.split('\n').forEach((q,k)=>txt(q,W/2,(i>=9?1410:660)+k*76,'italic 68px CapI','#fffaf2',o))});
 return c.toDataURL('image/png')};window.READY=1;
