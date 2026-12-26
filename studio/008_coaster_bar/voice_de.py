import re
s=open('../tts/p8de/voice_de.py').read()
L=[("Dein Bügel ist offen!",1.12),("Und dein Kumpel lacht noch.",1.16),("Hier oben hält keiner mehr an.",1.18),("Nicht runtergucken!",1.1),("Hier fliegst du fast raus!",1.16),("Im Looping drückt es dich in den Sitz.",1.16),("Schlimm sind die Hügel!",1.12),("Dein Schuh ist weg!",1.12),("Und du gleich auch!",1.12),("Klick. Zu. Überlebt.",1.1),("Zweite Runde!",1.05)]
s=re.sub(r"(?m)^L=.*$",lambda m:"L="+repr(L),s).replace("d='../sherpa","d='../tts/sherpa").replace("'st.json'",'"st.json"')
exec(s.replace('range(9)','range(11)'))
