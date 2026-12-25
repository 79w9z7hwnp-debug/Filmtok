# film.py r 0 264 s0.mp4 ; 264 501 s1 ; 501 780 s2 ; 780 1056 s3. sB (99 to 186) and sC (304 to 333) are repaired parts; a fresh render with the final scene.js does not need them
# picture once, then two text layers and two mixes
ffmpeg -y -loglevel error -i s0.mp4 -i sB.mp4 -i s1.mp4 -i s2.mp4 -i s3.mp4 -i sC.mp4 -filter_complex "[0]split[a][b];[a]trim=end_frame=99,setpts=PTS-STARTPTS[a1];[b]trim=start_frame=186,setpts=PTS-STARTPTS[b1];[2]split[c][d];[c]trim=end_frame=40,setpts=PTS-STARTPTS[c1];[d]trim=start_frame=69,setpts=PTS-STARTPTS[d1];[a1][1][b1][c1][5][d1][3][4]concat=n=8:v=1[v]" -map "[v]" -r 30 -c:v libx264 -preset veryfast -crf 13 -pix_fmt yuv420p base.mp4
(python3 film_ov.py r 0 1056 ov_en.mov) & (OV=ov_de python3 film_ov.py r 0 1056 ov_ge.mov) ; wait
for l in "ov_en.mov mix.wav 006_snowball.mp4" "ov_ge.mov mix_de.wav 006_snowball_de.mp4"; do set -- $l
ffmpeg -y -loglevel error -i base.mp4 -i $1 -i $2 -filter_complex "[0][1]overlay=format=auto,format=yuv420p[v];[2]loudnorm=I=-14:TP=-1.2,aresample=48000[a]" -map "[v]" -map "[a]" -c:v libx264 -preset medium -crf 21 -maxrate 8M -bufsize 16M -c:a aac -b:a 192k -movflags +faststart -shortest $3; done
