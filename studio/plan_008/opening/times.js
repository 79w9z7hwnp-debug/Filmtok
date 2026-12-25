export const B=[.92,3.12,5.6,7.8,10.05,12.3,15.3,17.3,19.6,21.9,22.9,25.2,26.2,28.9,31.0],DUR=38.9,RW=[35.95,35.95];
export const remap=v=>v;
export const era=t=>{if(t>=RW[1])return 0;let n=0;while(n<15&&t>=B[n])n++;return n};
