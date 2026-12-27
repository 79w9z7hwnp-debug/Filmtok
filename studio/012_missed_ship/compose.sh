# $1 language, $2 output, $3... picture files in order
l=$1;o=$2;shift 2; printf "file %s\n" "$@" > l_$l.txt; ffmpeg -y -loglevel error -f concat -i l_$l.txt -c copy base_$l.mp4
ffmpeg -y -loglevel error -i base_$l.mp4 -i mix_$l.wav -filter_complex "[0]$(python3 text.py $l),format=yuv420p[v];[1]loudnorm=I=-14:TP=-1.2,aresample=48000[a]" -map "[v]" -map "[a]" -c:v libx264 -preset medium -crf 21 -maxrate 7M -bufsize 14M -c:a aac -b:a 192k -movflags +faststart -shortest $o
