// text layer of 007, transparent, both languages (ov.html = English, ov_de.html = German)
import {B,DUR,RW,era} from './times.js';
const W=1080,H=1920,{min,max,floor,round,pow}=Math,DE=location.pathname.includes('_de');
const cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const c=document.getElementById('c');c.width=W;c.height=H;const X=c.getContext('2d');
await Promise.all(['italic 60px CapI','60px CapR','600 30px Lab'].map(f=>document.fonts.load(f)));
const meta=await(await fetch(DE?'meta_de.json':'meta.json')).json();
// total time skipped: 1 hour, then ten times more every blink, added up
const f=(n,k)=>n.toLocaleString(DE?'de-DE':'en-US',{minimumFractionDigits:k,maximumFractionDigits:k});
const U=DE?['Stunde','Stunden','Tage','Jahre','Mio. Jahre','Mrd. Jahre']:['hour','hours','days','years','million years','billion years'];
const NUM=n=>{const h=(pow(10,n)-1)/9,d=h/24,y=h/8766;return n===0?['0',U[1]]:n===1?['1',U[0]]:n===2?['11',U[1]]:n===3?[f(d,1),U[2]]:n===4?[f(d,0),U[2]]:n===5?[f(y,1),U[3]]:n===6?[f(y,1),U[3]]:y<1e6?[f(round(y),0),U[3]]:y<1e9?[f(y/1e6,y<1e7?2:y<1e8?1:0),U[4]]:[f(y/1e9,y<1e10?2:1),U[5]]};
const HK=DE?'Nicht blinzeln.':"Don't blink.";
const LN=DE?[null,'Zu spät.\nEine Stunde weg.','Jedes Blinzeln springt\nzehnmal weiter.','Fünf Tage. Er hat\ndeinen Schuh gefressen.','Woche sieben.\nEr ist gewachsen.','Ein Jahr.\nGuter Junge.','Zwölf Jahre.\nBitte, nicht blinzeln.','Sogar das Haus ist weg.','Das ist nicht mehr\nunser Polarstern.','Ein fremder Stern fliegt\nan der Sonne vorbei.','Auf seinem Platz sitzt\njetzt jemand Neues.','Die Meere sind weg.','Und jetzt auch die Sonne.','Fünfzehn Mal blinzeln.\nDas dauert nur eine Minute.','Also schau ihn noch\nein bisschen länger an.']
:[null,'Too late.\nYou just skipped an hour.','Every blink skips\nten times further.','Five days.\nHe ate your shoe.','Week seven.\nHe got bigger.','One year.\nGood boy.',"Twelve years.\nPlease, don't blink.",'Even the house is gone.',"That's not our\nNorth Star anymore.",'A strange star\nflies past the sun.','Somebody new\nsits in his spot.','The oceans are gone.','And now the sun is gone, too.',"Fifteen blinks.\nThat's about a minute.",'So look at him\na little longer.'];
const Y={3:592,4:1450,5:600,6:1490,10:1470,14:592};
const txt=(s,x,y,f,a=1,al='center',sp=0)=>{X.save();X.globalAlpha=a;X.textAlign=al;X.font=f;X.letterSpacing=sp+'px';X.shadowColor='rgba(12,8,14,.85)';X.shadowBlur=30;X.fillStyle='#fffdf8';X.fillText(s,x,y);X.fillText(s,x,y);X.shadowBlur=9;X.fillText(s,x,y);X.fillText(s,x,y);X.restore()};
const shade=(x,y,w,h,a)=>{X.save();X.translate(x,y);X.scale(w,h);const g=X.createRadialGradient(0,0,0,0,0,1);for(let i=0;i<=8;i++){const u=i/8;g.addColorStop(u,`rgba(26,16,26,${(a*(1-u*u)*(1-u*u)).toFixed(3)})`)}X.fillStyle=g;X.fillRect(-1,-1,2,2);X.restore()};
window.frame=v=>{X.clearRect(0,0,W,H);const n=era(v),fin=v>=RW[1],out=1-ss(DUR-.22,DUR-.06,v);
 if(v<B[0]+.05){const a=1-ss(B[0]-.08,B[0]+.03,v);shade(W/2,420,640,210,.55*a);txt(HK,W/2,460,'150px CapR',a)}
 else{const a=out*ss(B[0]+.05,B[0]+.2,v);shade(300,410,480,200,.46*a);const[m,u]=NUM(fin?0:n);txt(DE?'ÜBERSPRUNGEN':'YOU SKIPPED',84,336,'600 27px Lab',.96*a,'left',4);
  // the number pops a little after every blink
  const k=v-(fin?RW[1]:B[n-1]),z=1+.16*(1-ss(.05,.45,k));X.save();X.translate(80,436);X.scale(z,z);txt(m,0,0,'108px CapR',a,'left');X.font='108px CapR';const w=X.measureText(m).width;txt(u,w+18,0,'italic 54px CapI',a,'left');X.restore();
  txt(fin?(DE?'ER WARTET NOCH':'HE IS STILL WAITING'):(DE?`BLINZLER ${n} VON 15`:`BLINK ${n} OF 15`),84,486,'600 24px Lab',.94*a,'left',3)}
 LN.forEach((l,i)=>{if(!l)return;const m=meta[i];let e=min(m.b+.6,(meta[i+1]||{a:DUR+.3}).a-.08);for(const b of B)if(b>m.b-.02&&b<e)e=b+.02;if(m.b<RW[0])e=min(e,RW[0]-.1);const o=ss(m.a-.05,m.a+.18,v)*(1-ss(e-.2,e,v));if(o<=0)return;const y=Y[i]||640,q=l.split('\n'),k=q.length;shade(W/2,y-22+(k-1)*40,620,120+k*52,(i===11||i===7||i===3?.52:.44)*o);q.forEach((s,j)=>txt(s,W/2,y+j*80,'italic 70px CapI',o))});
 return c.toDataURL('image/png')};window.READY=1;
