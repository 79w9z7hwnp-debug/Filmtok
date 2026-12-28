export TO=240000
(python3 film.py r 0 456 e0.mp4 >r0.log 2>&1) & (python3 film.py r 456 912 e1.mp4 >r1.log 2>&1) ; wait
export Q='?v=de'
(python3 film.py r 0 456 d0.mp4 >r2.log 2>&1) & (python3 film.py r 456 912 d1.mp4 >r3.log 2>&1) ; wait
echo ok > rendered
