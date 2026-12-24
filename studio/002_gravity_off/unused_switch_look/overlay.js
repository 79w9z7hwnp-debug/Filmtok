// What If Daily look: a real switch, ticks that fly away, words that lose gravity. Drawn on a transparent layer.
const W=1080,H=1920,{sin,cos,min,max,floor,PI}=Math,OFF=1.9,ON=31.9,CUT=33.65,G=9.81;
const cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},bk=x=>{x=cl(x);return 1+2.4*Math.pow(x-1,3)+1.4*Math.pow(x-1,2)},rn=i=>{const v=sin(i*127.1+3.3)*43758.5453;return v-floor(v)};
const c=document.getElementById('c');c.width=W;c.height=H;const X=c.getContext('2d');
await Promise.all(['italic 60px CapI','60px CapR','600 30px Lab'].map(f=>document.fonts.load(f)));
const meta=await(await fetch('meta.json')).json();
const INK='#10162e',YEL='#ffd43b',ICE='#8ff0ff',RED='#ff5a5f';
const word=(s,x,y,z,col,o={})=>{if((o.a??1)<=0)return;X.save();X.globalAlpha=o.a??1;X.translate(x,y);X.rotate(o.r||0);X.scale(o.s||1,o.s||1);X.font=(o.f||'italic {z}px CapI').replace('{z}',z);X.textAlign='center';X.textBaseline='middle';X.shadowColor='rgba(8,14,26,.75)';X.shadowBlur=24;X.fillStyle=col;X.fillText(s,0,0);X.shadowBlur=9;X.fillText(s,0,0);X.fillText(s,0,0);X.restore()};
const REG='{z}px CapR';
const rr=(x,y,w,h,r)=>{X.beginPath();X.roundRect(x,y,w,h,r)};
// lines: [index in meta, rows of words, * marks the key word]
const L=[[1,['Your *coffee','leaves first.']],[2,['Now take *one *step.','Congrats! You can *fly.']],[3,['The *pool wants out, too.']],[4,["Earth is still *spinning,","so it's *throwing you",'into the sky.']],[5,['Bad news. The *air','is leaving with you.']],[6,['*Minus *fifty degrees.','And dropping.']],[7,['*Six *seconds left. And less','air than on *Everest.']],[8,['Oh, and *gravity?',"It's *coming *back."]]];
function lay(rows,z,cy,f0='italic {z}px CapI'){X.font=f0.replace('{z}',z);const sp=z*.24,out=[];rows.forEach((r,i)=>{const w=r.split(' ').map(q=>({k:q[0]==='*',s:q.replace('*','')}));w.forEach(q=>q.w=X.measureText(q.s).width);const tot=w.reduce((a,q)=>a+q.w,0)+sp*(w.length-1);let x=W/2-tot/2;const f=min(1,930/tot);w.forEach(q=>{out.push({...q,x:W/2+(x+q.w/2-W/2)*f,y:cy+(i-(rows.length-1)/2)*z*1.12,z:z*f});x+=q.w+sp})});return out}
function lines(t){const cold=ss(20,24,t);const hot=cold>.5?ICE:YEL;L.forEach(([mi,rows],li)=>{const m=meta[mi],nx=meta[mi+1].a,end=min(m.b+.45,nx-.55);if(t<m.a-.05||t>end+1.3)return;const ws=lay(rows,96,1235);const len=ws.map(q=>q.s.length+2);const tot=len.reduce((a,b)=>a+b,0);let k=0;ws.forEach((q,i)=>{const at=m.a+(m.b-m.a)*k/tot-.04;k+=len[i];if(t<at)return;const p=bk((t-at)/.22),e=max(0,t-end-i*.035),r1=rn(li*17+i),r2=rn(li*31+i*7);let y=q.y,x=q.x,r=(r1-.5)*.05,a=1;
  y-=cl(t-at,0,9)*5;if(e>0){y-=90*e+190*e*e;x+=(r2-.5)*170*e;r+=(r1-.5)*1.7*e;a=1-ss(.45,1.15,e)}
  if(t>ON){const b=t-ON;y+=2300*b*b;r+=(r1-.5)*3*b}
  word(q.s,x,y,q.z,q.k?hot:'#fff',{r,a,s:p})})})}
function title(t){if(t>3.4)return;const ws=lay(['What if someone','turned *gravity *off','for 30 seconds?'],112,690,REG);ws.forEach((q,i)=>{const e=max(0,t-OFF-.12-rn(i+3)*.22);const r1=rn(i+50),r2=rn(i+80);word(q.s,q.x+(r2-.5)*260*e,q.y-60*e-330*e*e,q.z,q.k?YEL:'#fff',{r:(r1-.5)*2*e,a:1-ss(.55,1.25,e),f:REG})})}
function sw(t){const inn=bk((t-.0)/.01);const off=ss(OFF-.02,OFF+.13,t)*(1-ss(ON-.01,ON+.09,t));const kick=(t>OFF?Math.exp(-(t-OFF)*7)*sin((t-OFF)*45):0)+(t>ON?Math.exp(-(t-ON)*5)*sin((t-ON)*50)*2:0);const a=1-ss(CUT-.25,CUT-.05,t);if(a<=0)return;const cy=300;X.save();X.globalAlpha=a;X.translate(W/2,cy);X.rotate(kick*.035);X.translate(-W/2,-cy);
 // plate
 X.shadowColor='rgba(16,22,46,.35)';X.shadowBlur=30;X.shadowOffsetY=10;X.fillStyle='rgba(16,22,46,.80)';rr(160,cy-76,760,152,76);X.fill();X.shadowColor='transparent';
 X.font='600 46px Lab';X.letterSpacing='5px';X.textBaseline='middle';X.textAlign='left';X.fillStyle='#fff';X.fillText('GRAVITY',214,cy+4);X.letterSpacing='0px';
 const sx=500,w=196,h=96;const g=off;X.fillStyle=g>.5?RED:'#3ddc84';rr(sx,cy-h/2,w,h,h/2);X.fill();X.font='600 38px Lab';X.fillStyle='#fff';X.textAlign='center';if(g>.5)X.fillText('OFF',sx+w-66,cy+3);else X.fillText('ON',sx+62,cy+3);
 X.fillStyle='#fff';X.shadowColor='rgba(0,0,0,.35)';X.shadowBlur=10;X.beginPath();X.arc(sx+(g>.5?h/2:w-h/2)+(g>.5?1:-1)*0,cy,38,0,7);X.fill();X.shadowColor='transparent';
 const left=t<OFF?30:t<ON?Math.ceil(30-(t-OFF)):0;const pul=t>OFF&&t<ON?Math.exp(-((t-OFF)%1)*6)*(left<=6?.28:.08):0;X.save();X.translate(806,cy+4);X.scale(1+pul,1+pul);X.font='104px CapR';X.fillStyle=left<=6&&t>OFF?YEL:'#fff';X.fillText(left,0,0);X.restore();X.restore();
 // thirty ticks, one flies off every second
 for(let i=0;i<30;i++){const x=184+i*24.55,gone=t-(OFF+(29-i)+1);let y=cy+112,r=0,al=a;if(gone>0){y-=0;const e=gone;y-=70*e+120*e*e;r=(rn(i)-.5)*7*e;al*=1-ss(.5,1.4,e)}if(t>ON)al=0;if(al<=0)continue;X.save();X.globalAlpha=al;X.translate(x+(gone>0?(rn(i+9)-.5)*120*gone:0),y);X.rotate(r);X.fillStyle=INK;rr(-9,-20,18,40,9);X.fill();X.fillStyle=(29-i)>=24?YEL:'#fff';rr(-5.5,-16.5,11,33,5.5);X.fill();X.restore()}
 // facts as stickers
 const s=cl(t-OFF,0,30),k=1-.2*G*s/343,p=Math.pow(k,7)*100,F=(293*k*k-273.15)*1.8+32;const st=[];if(t>18.6&&t<CUT-.2)st.push([18.6,'AIR LEFT '+p.toFixed(0)+'%',t<ON?ICE:'#fff',-.035]);if(t>22.3&&t<CUT-.2)st.push([22.3,F.toFixed(0).replace('-','−')+'°F','#fff',.04]);
 const ws=[330,230],gap=26,tot=st.reduce((q,_,i)=>q+ws[i],0)+gap*(st.length-1);let x=W/2-tot/2;st.forEach(([at,tx,col,r],i)=>{const q=bk((t-at)/.25);X.save();X.globalAlpha=a;X.translate(x+ws[i]/2,cy+196);X.rotate(r);X.scale(q,q);X.fillStyle=INK;rr(-ws[i]/2,-38,ws[i],76,20);X.fill();X.lineWidth=5;X.strokeStyle=col;rr(-ws[i]/2+5,-33,ws[i]-10,66,16);X.stroke();X.font='600 34px Lab';X.textAlign='center';X.textBaseline='middle';X.fillStyle=col;X.fillText(tx,0,3);X.restore();x+=ws[i]+gap})}
function end(t){if(t<CUT+.3)return;const ws=lay(['So, what are you','*grabbing *first?'],118,930,REG);ws.forEach((q,i)=>{const at=CUT+.32+i*.075,e=t-at;if(e<0)return;const T=.30;let y=q.y,r=(rn(i+5)-.5)*.10;if(e<T)y=q.y-900*(1-(e/T)*(e/T));else{const b=e-T;y-=Math.abs(sin(b*14))*34*Math.exp(-b*7)}word(q.s,q.x,y,q.z,q.k?YEL:'#fff',{r,a:1-ss(36.85,37.05,t),f:REG})})}
window.frame=(t)=>{X.clearRect(0,0,W,H);if(t<CUT){sw(t);title(t);lines(t)}end(t);return c.toDataURL('image/png')};window.READY=1;
