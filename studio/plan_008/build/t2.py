F=[]
def dt(txt,a,b,y,s,c='white'):
    open(f'x{len(F)}.txt','w').write(txt); F.append(f"drawtext=fontfile=capr.ttf:textfile=x{len(F)}.txt:fontsize={s}:fontcolor={c}:borderw=3:bordercolor=black@0.6:x=(w-text_w)/2:y={y}:enable='between(t,{a},{b})'")
Y=112
dt('Nicht schnüffeln!',0,1.28,Y,62); dt('Zu spät.',1.3,2.38,Y+66,46)
for t,a,b in(('1.000 Jahre zurück',1.3,3.58),('2.000 Jahre zurück',3.6,5.88),('5.000 Jahre zurück',5.9,9.18),('8.000 Jahre zurück',9.2,10.18),('11.000 Jahre zurück',10.2,11.28),('14.000 Jahre zurück',11.3,15.88)): dt(t,a,b,Y,54)
dt('Bitte nicht an den Stein!',7.6,9.18,Y+66,38)
dt('Die haben auch schon einen.',13.6,15.88,Y+66,38)
dt('Dieses Grab ist echt.',16.6,18.98,Y,50); dt('Bonn-Oberkassel, gefunden 1914',16.9,18.98,Y+62,32)
dt('A  weiter schnüffeln',19.2,20.6,Y,44); dt('B  nach Hause',19.2,20.6,Y+56,44)
print(','.join(F))
