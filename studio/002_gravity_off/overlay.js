// First look of 002 (owner's choice) with our own sentences, on a transparent layer.
const W=1080,H=1920,{sin,cos,min,max,floor,abs,PI}=Math,OFF=1.9,ON=31.9,CUT=33.65,LET=16,G=9.81;
const cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const c=document.getElementById('c');c.width=W;c.height=H;const X=c.getContext('2d');
await Promise.all(['italic 60px CapI','60px CapR','600 30px Lab'].map(f=>document.fonts.load(f)));
const meta=await(await fetch('meta.json')).json();
const LN=['Your coffee leaves first.','Now take one step.\nCongrats! You can fly.','The pool wants out, too.',"And Earth is still spinning,\nso it's throwing you into the sky.",'Bad news. The air\nis leaving with you.','Minus fifty degrees.\nAnd dropping.','Six seconds left.\nAnd less air than on Everest.',"Oh, and gravity?\nIt's coming back."];
const CAPS=LN.map((l,i)=>[meta[i+1].a,l]);
const txt=(s,x,y,f,c,a=1,al='center',sp=0)=>{X.save();X.globalAlpha=a;X.textAlign=al;X.font=f;X.letterSpacing=sp+'px';X.shadowColor='rgba(8,14,26,.55)';X.shadowBlur=26;X.fillStyle=c;X.fillText(s,x,y);X.shadowBlur=8;X.fillText(s,x,y);X.restore()};
const air=s=>{const k=1-.2*G*s/343;return[Math.pow(k,7)*100,(293*k*k-273.15)*1.8+32]};
function hud(t){const s=cl(t-OFF,0,30);const fade=ss(.0,.25,t)*(1-ss(ON+.9,ON+1.3,t));
 if(t<2.75){const a=1-ss(2.35,2.7,t);txt('What if someone turned',W/2,585,'78px CapR','#fffaf2',a);txt('gravity off for 30 seconds?',W/2,675,'78px CapR','#fffaf2',a)}
 if(t>=2.3&&fade>0){const a=fade*ss(2.4,2.75,t);const left=max(0,30-s);let l1='GRAVITY BACK ON IN',big='0:'+String(Math.ceil(left)).padStart(2,'0'),l3='EVERYTHING FLOATS';const[p,F]=air(s);const cc=max(0,min(t,ON)-LET),h=(1.05*cc*ss(0,2.2,cc)+.045*cc*cc)*3.281;
  if(t>ON){l1='GRAVITY';big='ON';l3='FALLING'}else if(t>25.7)l3=`AIR LEFT ${p.toFixed(0)}%  ·  ${F.toFixed(0)}°F`.replace('-','−');else if(t>18.1)l3=`AIR LEFT ${p.toFixed(0)}%`+(t>21.3?`  ·  ${F.toFixed(0)}°F`.replace('-','−'):'');else if(t>LET+.3)l3=`YOU ARE ${h.toFixed(0)} FT ABOVE THE BALCONY`;
  txt(l1,84,356,'600 27px Lab','#fffaf2',a*.92,'left',4);txt(big,80,456,'108px CapR',left<=5&&t<ON?'#ffd9c2':'#fffaf2',a,'left');txt(l3,84,506,'600 24px Lab','#fffaf2',a*.80,'left',3)}
 CAPS.forEach(([a,c],i)=>{const e=min((meta.find(m=>abs(m.a-a)<.01)||{b:a+2}).b+.75,(CAPS[i+1]||[32.9])[0]-.12);const o=ss(a-.05,a+.28,t)*(1-ss(e-.3,e,t));if(o>0)c.split('\n').forEach((l,k)=>txt(l,W/2,1262+k*74,'italic 65px CapI','#fffaf2',o))})}

function end(t){const o=ss(33.95,34.3,t)*(1-ss(36.75,37.05,t));txt('So, what are you',W/2,900,'82px CapR','#fffaf2',o);txt('grabbing first?',W/2,995,'82px CapR','#fffaf2',o)}
window.frame=t=>{X.clearRect(0,0,W,H);if(t<CUT)hud(t);else end(t);return c.toDataURL('image/png')};window.READY=1;
