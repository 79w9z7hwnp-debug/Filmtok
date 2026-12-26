# $1 language, $2 $3 picture halves, $4 output
printf "file $2\nfile $3\n" > l_$1.txt; ffmpeg -y -loglevel error -f concat -i l_$1.txt -c copy base_$1.mp4
ffmpeg -y -loglevel error -i base_$1.mp4 -i mix_$1.wav -filter_complex "[0]$(python3 text.py $1),format=yuv420p[v];[1]loudnorm=I=-14:TP=-1.2,aresample=48000[a]" -map "[v]" -map "[a]" -c:v libx264 -preset medium -crf 21 -maxrate 7M -bufsize 14M -c:a aac -b:a 192k -movflags +faststart -shortest $4
