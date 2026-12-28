import sys
X={'en':[(0,1.3,'The ghost train\njust stopped!'),(1.62,2.95,'And the park\nis closed.'),(3.28,4.7,'Always stay\nin your seat!'),(4.92,5.85,'Or do that.'),(5.98,6.5,'Relax.'),(6.52,8.0,"They're only\ndolls."),(8.35,9.22,'Skeleton.'),(9.3,10.17,'Vampire.'),(10.25,11.12,'Witch.'),(11.38,12.6,"And who's that?"),(12.75,14.75,'In 1976, a film\ncrew grabbed a dummy'),(14.77,16.6,'in a ride\nlike this.'),(16.82,18.1,'It was a\nreal mummy.'),(18.95,20.17,'And yours\njust blinked.'),(20.38,21.45,'Back in the car!'),(21.68,22.3,'Finally!'),(22.32,23.15,"It's moving!"),(23.38,23.95,'Wait.'),(23.97,25.2,"Who's pushing?"),(27.9,29.45,'At least you got\na nice photo.'),(29.65,31.1,'But why are there\nthree of you?')],
'de':[(0,1.15,'Die Geisterbahn\nsteht!'),(1.62,2.95,'Und der Park ist\nschon geschlossen.'),(3.28,4.7,'Immer schön\nsitzen bleiben!'),(4.92,5.85,'Oder halt nicht.'),(5.98,6.6,'Ganz ruhig.'),(6.62,8.0,'Das sind nur\nPuppen.'),(8.35,9.22,'Skelett.'),(9.3,10.17,'Vampir.'),(10.25,11.12,'Hexe.'),(11.38,12.6,'Und wer ist das?'),(12.75,14.55,'1976 hat ein\nFilmteam'),(14.57,16.6,'in so einer Bahn\neine Puppe\nangefasst.'),(16.82,18.1,'Es war eine\nechte Mumie.'),(18.95,20.17,'Und deine hat\ngerade geblinzelt.'),(20.38,21.45,'Zurück in\nden Wagen!'),(21.68,22.2,'Endlich!'),(22.22,23.1,'Es geht weiter!'),(23.38,23.95,'Moment.'),(23.97,25.2,'Wer schiebt\ndenn da?'),(27.9,29.45,'Wenigstens ist\ndas Foto schön.'),(29.65,31.1,'Aber warum seid\nihr zu dritt?')]}
LOW=(0,1.62,18.95,29.65) # these shots have faces or the skull at the top
l=sys.argv[1];F=[];n=0
for a,b,x in X[l]:
    Y=1290 if a in LOW else 215
    for k,z in enumerate(x.split('\n')):
        open(f'x_{l}{n}.txt','w').write(z);fs=108 if len(z)<17 else 98
        F.append(f"drawtext=fontfile=capr.ttf:textfile=x_{l}{n}.txt:fontsize={fs}:fontcolor=white:borderw=7:bordercolor=black@0.75:shadowx=0:shadowy=6:shadowcolor=black@0.4:x=(w-text_w)/2:y={Y+k*120}:enable='between(t,{a},{b})'");n+=1
print(','.join(F))
