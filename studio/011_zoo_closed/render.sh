# EN: first pass e0/e1, repaired parts p1..p4 (137-176, 309-354, 528-716, 756-837); DE: full pass with the final scene.js
(python3 film.py r 137 176 p1.mp4; python3 film.py r 309 354 p2.mp4; python3 film.py r 756 837 p4.mp4) >r0.log 2>&1 & python3 film.py r 528 716 p3.mp4 >r1.log 2>&1 ; wait
echo ok > en_ok
export Q='?v=de'
(python3 film.py r 0 420 d0.mp4 >r2.log 2>&1) & (python3 film.py r 420 837 d1.mp4 >r3.log 2>&1) ; wait
echo ok > rendered
