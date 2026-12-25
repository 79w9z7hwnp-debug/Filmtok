// text layer of 006, transparent, both languages (ov.html = English, ov_de.html = German)
const W=1080,H=1920,{min,max,floor,abs,pow}=Math,DUR=35.2,DE=location.pathname.includes('_de');
const cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const CUT=[[0,27.0],[3.3,-1.2],[6.2,4.0],[8.7,8.6],[11.1,13.0],[13.5,18.0],[16.7,21.2],[20.0,24.2],[22.6,26.6],[27.0,31.7],[30.3,52.0]]; // same table as scene.js
const shot=v=>{let i=0;while(i<CUT.length-1&&v>=CUT[i+1][0]-1e-6)i++;return i},TT=v=>{const i=shot(v);return CUT[i][1]+(v-CUT[i][0])*(i===0?.55:i===3?.6:1)};
const c=document.getElementById('c');c.width=W;c.height=H;const X=c.getContext('2d');
await Promise.all(['italic 60px CapI','60px CapR','600 30px Lab'].map(f=>document.fonts.load(f)));
const meta=await(await fetch(DE?'meta_de.json':'meta.json')).json();
const HK=DE?['Das ist ein Schneeball.','Vor einer halben Minute hat er','noch in deine Hand gepasst.']:['This is a snowball.','30 seconds ago,','it fit in your hand.'];
const LN=DE?[null,'Du hast ihn vom Berg geworfen.\nUnd deinen Handschuh gleich mit.','Alle zwei Sekunden\nwird er doppelt so groß.','Zuerst holt er sich\neinen Schneemann.','Dann den Skilift.','Jetzt ist er höher\nals die Freiheitsstatue.','Das Dorf verfehlt er!\nEr landet im See.','Aber er hört einfach\nnicht auf zu wachsen.','Zum Glück bist du\nhier oben sicher.','Oder?','Ach, schau mal.\nDein Handschuh.','Nach 54 Sekunden\nist er größer als die Erde.','Also.\nSchneeballschlacht?']
:[null,'You threw it off a mountain.\nGlove included.','Every two seconds,\nit doubles.','First, it gets\na snowman.','Then, the ski lift.',"Now it's taller than\nthe Statue of Liberty.",'It misses the village!\nIt lands in the lake.','But nobody told it\nto stop growing.',"Good thing you're\nsafe up here.",'Right?','Oh look.\nYour glove.',"After 54 seconds,\nit's bigger than Earth.",'So.\nSnowball fight?'];
const CMP=DE?[[-9,'PASST IN DEINE HAND'],[3,'ALLE 2 SEKUNDEN DOPPELT SO GROSS'],[8.3,'GRÖSSER ALS DU'],[13,'SO HOCH WIE EIN HAUS'],[18,'15 STOCKWERKE HOCH'],[19.72,'HÖHER ALS DIE FREIHEITSSTATUE'],[23.4,'HÖHER ALS DER EIFFELTURM'],[26.1,'HÖHER ALS JEDES GEBÄUDE'],[28.4,'3 MAL SO HOCH WIE DEIN BERG'],[31.5,'DU BIST HIER'],[51,'GRÖSSER ALS DER MOND'],[53.85,'GRÖSSER ALS DIE ERDE']]
:[[-9,'FITS IN YOUR HAND'],[3,'DOUBLES EVERY 2 SECONDS'],[8.3,'TALLER THAN YOU'],[13,'AS TALL AS A HOUSE'],[18,'15 STORIES TALL'],[19.72,'TALLER THAN THE STATUE OF LIBERTY'],[23.4,'TALLER THAN THE EIFFEL TOWER'],[26.1,'TALLER THAN ANY BUILDING'],[28.4,'3 TIMES AS TALL AS YOUR MOUNTAIN'],[31.5,'YOU ARE HERE'],[51,'BIGGER THAN THE MOON'],[53.85,'BIGGER THAN EARTH']];
const txt=(s,x,y,f,a=1,al='center',sp=0)=>{X.save();X.globalAlpha=a;X.textAlign=al;X.font=f;X.letterSpacing=sp+'px';X.shadowColor='rgba(8,14,32,.85)';X.shadowBlur=30;X.fillStyle='#fffdf8';X.fillText(s,x,y);X.fillText(s,x,y);X.shadowBlur=9;X.fillText(s,x,y);X.fillText(s,x,y);X.restore()};
// soft dark haze behind text, no visible edge
const shade=(x,y,w,h,a)=>{X.save();X.translate(x,y);X.scale(w,h);const g=X.createRadialGradient(0,0,0,0,0,1);for(let i=0;i<=8;i++){const u=i/8;g.addColorStop(u,`rgba(14,24,52,${(a*(1-u*u)*(1-u*u)).toFixed(3)})`)}X.fillStyle=g;X.fillRect(-1,-1,2,2);X.restore()};
const fmt=d=>{const f=(n,k)=>{let s=n.toLocaleString(DE?'de-DE':'en-US',{minimumFractionDigits:k,maximumFractionDigits:k});return s};return d<1?[f(d*100,0),'cm']:d<100?[f(d,1),'m']:d<1000?[f(d,0),'m']:d<1e5?[f(d/1000,2),'km']:[f(d/1000,0),'km']};
window.frame=v=>{X.clearRect(0,0,W,H);const s=shot(v),T=TT(v),out=1-ss(DUR-.22,DUR-.04,v);
 shade(300,410,470,190,(s===10?.62:.42)*out);
 {const a=1-ss(3.15,3.3,v);if(a>0&&v<3.3){shade(W/2,690,620,240,.34*a);HK.forEach((q,i)=>txt(q,W/2,[606,702,784][i],(i?'72px':'92px')+' CapR',a*(i?ss(.95,1.15,v):1)))}}
 const[n,u]=fmt(.1*pow(2,max(T,0)/2));let l3='';for(const[a,q]of CMP)if(T>=a)l3=q;const sec=floor(max(T,0)+1e-6);
 txt(DE?`SCHNEEBALL, ${sec} SEK. ALT`:`SNOWBALL, ${sec} SEC OLD`,84,336,'600 27px Lab',.96*out,'left',4);txt(n,80,436,'108px CapR',out,'left');X.font='108px CapR';const w=X.measureText(n).width;txt(u,80+w+18,436,'italic 54px CapI',out,'left');txt(l3,84,486,'600 24px Lab',.94*out,'left',3);
 LN.forEach((l,i)=>{if(!l)return;const m=meta[i];let e=min(m.b+.7,(meta[i+1]||{a:DUR+.3}).a-.08);const o=ss(m.a-.05,m.a+.2,v)*(1-ss(e-.25,e,v));const y=i===12?1440:640;if(o>0){const k2=l.split('\n').length;shade(W/2,y-22+(k2-1)*40,600,110+k2*50,(s===1||s===10?.62:.40)*o);}if(o>0)l.split('\n').forEach((q,k)=>txt(q,W/2,y+k*80,'italic 70px CapI',o))});
 return c.toDataURL('image/png')};window.READY=1;
