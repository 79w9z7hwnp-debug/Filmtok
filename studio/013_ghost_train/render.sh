export TO=240000
(python3 film.py r 0 486 e0.mp4 >r0.log 2>&1) & (python3 film.py r 486 972 e1.mp4 >r1.log 2>&1) ; wait
echo ok > rendered_en
export Q='?v=de'
(python3 film.py r 0 486 d0.mp4 >r2.log 2>&1) & (python3 film.py r 486 972 d1.mp4 >r3.log 2>&1) ; wait
echo ok > rendered_de
