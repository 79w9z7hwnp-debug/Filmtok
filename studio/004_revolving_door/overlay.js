// text layer of 003, transparent
const W=1080,H=1920,{min,max,floor,abs,pow}=Math,STOP=27.2,DUR=33.6;
const cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const c=document.getElementById('c');c.width=W;c.height=H;const X=c.getContext('2d');
await Promise.all(['italic 60px CapI','60px CapR','600 30px Lab'].map(f=>document.fonts.load(f)));
const meta=await(await fetch('meta.json')).json();
const LN=[null,'Every lap\nis a little faster.',"He still thinks it's funny.",'One G.\nNow sideways is down.','Two G. Goodbye, hat.',"Four.\nThat's a roller coaster.",'And now the door is a fan.','Nine G.\nFighter pilot territory.','Oh. Somebody\nfound the button.','And all you wanted\nwas the pharmacy.'];
const txt=(s,x,y,f,c,a=1,al='center',sp=0)=>{X.save();X.globalAlpha=a;X.textAlign=al;X.font=f;X.letterSpacing=sp+'px';X.shadowColor='rgba(8,14,26,.75)';X.shadowBlur=26;X.fillStyle=c;X.fillText(s,x,y);X.shadowBlur=9;X.fillText(s,x,y);X.fillText(s,x,y);X.restore()};
const rpm=t=>t<STOP?9*pow(2,max(0,t-1.2)/7.6):0,gee=t=>pow(rpm(t)*2*Math.PI/60,2)*1.5/9.81;
window.frame=t=>{X.clearRect(0,0,W,H);const out=1-ss(DUR-.25,DUR-.05,t);
 {const a=1-ss(3.3,3.6,t);if(a>0){txt('You step into a revolving door.',W/2,1425,'72px CapR','#fffaf2',a);txt("It doesn't let you out.",W/2,1511,'72px CapR','#fffaf2',a)}}
 const n=rpm(t).toFixed(0),g=gee(t);const l3=t>STOP?'PLEASE EXIT CAREFULLY':t<7?'SHOULD BE 4':`SIDEWAYS FORCE  ·  ${g.toFixed(1)} G`;
 txt('DOOR SPEED',84,356,'600 27px Lab','#fffaf2',.94*out,'left',4);txt(n,80,456,'108px CapR','#fffaf2',out,'left');X.font='108px CapR';const w=X.measureText(n).width;txt('rpm',80+w+18,456,'italic 54px CapI','#fffaf2',out,'left');txt(l3,84,506,'600 24px Lab','#fffaf2',.88*out,'left',3);
 LN.forEach((l,i)=>{if(!l)return;const m=meta[i],e=min(m.b+.8,(meta[i+1]||{a:DUR}).a-.1);const o=ss(m.a-.05,m.a+.25,t)*(1-ss(e-.3,e,t));if(o>0)l.split('\n').forEach((q,k)=>txt(q,W/2,1425+k*76,'italic 68px CapI','#fffaf2',o))});
 return c.toDataURL('image/png')};window.READY=1;
