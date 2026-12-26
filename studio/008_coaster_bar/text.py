import sys
T=[(.25,1.72),(1.8,3.28),(3.35,4.98),(5.1,6.45),(6.9,8.85),(9.4,12.15),(12.4,13.45),(15.35,17.05),(17.2,18.85),(19.85,20.88),(21.7,23)]
X={'de':["Dein Bügel\nist offen!","Und dein Kumpel\nlacht noch.","Hier oben hält\nkeiner mehr an.","Nicht\nruntergucken!","Du fliegst\nfast raus!","Der Looping drückt\ndich in den Sitz.","Schlimm sind\ndie Hügel!","Dein Schuh\nist weg!","Und du\ngleich auch!","Überlebt.","Zweite Runde!"],
'en':["Your bar\njust opened!","And your friend\nis still laughing.","Up here, nobody\nstops the ride.","Don't\nlook down!","You lift off!","The loop pushes\nyou into your seat.","The hills are\nthe bad part!","There goes\nyour shoe!","And you\nare next!","Alive.","Second round!"]}
l=sys.argv[1];F=[];n=0
for (a,b),x in zip(T,X[l]):
    for k,z in enumerate(x.split('\n')):
        open(f'x_{l}{n}.txt','w').write(z)
        F.append(f"drawtext=fontfile=capr.ttf:textfile=x_{l}{n}.txt:fontsize=104:fontcolor=white:borderw=7:bordercolor=black@0.75:shadowx=0:shadowy=6:shadowcolor=black@0.4:x=(w-text_w)/2:y={215+k*116}:enable='between(t,{a},{b})'");n+=1
print(','.join(F))
