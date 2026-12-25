def dt(txt,a,b,y,s): 
    open(f'x{len(F)}.txt','w').write(txt); F.append(f"drawtext=fontfile=capr.ttf:textfile=x{len(F)}.txt:fontsize={s}:fontcolor=white:borderw=3:bordercolor=black@0.55:x=(w-text_w)/2:y={y}:enable='between(t,{a},{b})'")
F=[]
dt('Nicht schnüffeln!',0,1.28,150,64)
dt('Zu spät.',1.3,2.3,300,64)
for t,a,b in(('1.000 Jahre zurück',1.3,3.58),('2.000 Jahre zurück',3.6,5.88),('5.000 Jahre zurück',5.9,6.8)): dt(t,a,b,170,56)
print(','.join(F))
