# picture: (python3 film.py r 0 560 p0.mp4) & (python3 film.py r 560 1167 p1.mp4) ; wait
printf "file p0.mp4\nfile p1.mp4\n" > l.txt; ffmpeg -y -loglevel error -f concat -i l.txt -c copy base.mp4
(python3 film_ov.py r 0 1167 ov_en.mov) & (OV=ov_de python3 film_ov.py r 0 1167 ov_ge.mov) ; wait
for l in "ov_en.mov mix.wav 007_every_blink.mp4" "ov_ge.mov mix_de.wav 007_every_blink_de.mp4"; do set -- $l
ffmpeg -y -loglevel error -i base.mp4 -i $1 -i $2 -filter_complex "[0][1]overlay=format=auto,format=yuv420p[v];[2]loudnorm=I=-14:TP=-1.2,aresample=48000[a]" -map "[v]" -map "[a]" -c:v libx264 -preset medium -crf 21 -maxrate 7.5M -bufsize 15M -c:a aac -b:a 192k -movflags +faststart -shortest $3; done
echo OK > composed
