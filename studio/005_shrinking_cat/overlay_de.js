// text layer of 005, transparent
const W=1080,H=1920,{min,max,floor,abs,pow}=Math,DUR=34;
const cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const c=document.getElementById('c');c.width=W;c.height=H;const X=c.getContext('2d');
await Promise.all(['italic 60px CapI','60px CapR','600 30px Lab'].map(f=>document.fonts.load(f)));
const meta=await(await fetch('meta_de.json')).json();
const LN=[null,'Jetzt bist du so groß\nwie eine Maus.','Schnell, unter den Baum!','Die Spielzeugeisenbahn\nist kein Spielzeug mehr.','Dann wird der Teppich\nzum Wald.','Ein Wassertropfen\nist größer als du.','Gute Nachricht: Die Katze\nfindet dich nicht mehr.','Schlechte Nachricht:\nDas ist eine Hausstaubmilbe.','Sie hat keine Augen.','Bemerkt hat sie\ndich trotzdem.'];
const CMP=[[0,'SO GROSS WIE EINE WEINFLASCHE'],[2.2,'KLEINER ALS DIE KATZE'],[4.8,'SO GROSS WIE EINE MAUS'],[8.4,'KÜRZER ALS EIN STREICHHOLZ'],[11,'WIE EINE MODELLBAHNFIGUR'],[15.3,'WIE EIN MARIENKÄFER'],[18.2,'KLEINER ALS EIN REISKORN'],[21.4,'SO GROSS WIE EIN FLOH'],[24.8,'KLEINER ALS EIN MOHNKORN'],[29,'WIE EINE HAUSSTAUBMILBE'],[32.2,'KLEINER ALS EINE MILBE']];
const txt=(s,x,y,f,c,a=1,al='center',sp=0)=>{X.save();X.globalAlpha=a;X.textAlign=al;X.font=f;X.letterSpacing=sp+'px';X.shadowColor='rgba(8,14,26,.75)';X.shadowBlur=26;X.fillStyle=c;X.fillText(s,x,y);X.shadowBlur=9;X.fillText(s,x,y);X.fillText(s,x,y);X.restore()};
window.frame=t=>{X.clearRect(0,0,W,H);const out=1-ss(DUR-.25,DUR-.05,t);
 {const a=1-ss(3.5,3.8,t);if(a>0){txt('Alle 3 Sekunden nur noch halb so groß.',W/2,1440,'64px CapR','#fffaf2',a);txt('Und die Katze hat es gemerkt.',W/2,1528,'64px CapR','#fffaf2',a)}}
 const mm=300*pow(.5,t/3),cm=mm>=10,n=(cm?(mm/10).toFixed(1):mm.toFixed(mm>=1?1:2)).replace('.',',');let l3='';for(const[a,s]of CMP)if(t>=a)l3=s;
 txt('DEINE GRÖSSE',84,336,'600 27px Lab','#fffaf2',.94*out,'left',4);txt(n,80,436,'108px CapR','#fffaf2',out,'left');X.font='108px CapR';const w=X.measureText(n).width;txt(cm?'cm':'mm',80+w+18,436,'italic 54px CapI','#fffaf2',out,'left');txt(l3,84,486,'600 24px Lab','#fffaf2',.9*out,'left',3);
 LN.forEach((l,i)=>{if(!l)return;const m=meta[i],e=min(m.b+.8,(meta[i+1]||{a:DUR}).a-.1);const o=ss(m.a-.05,m.a+.25,t)*(1-ss(e-.3,e,t));if(o>0)l.split('\n').forEach((q,k)=>txt(q,W/2,1425+k*76,'italic 68px CapI','#fffaf2',o))});
 return c.toDataURL('image/png')};window.READY=1;
