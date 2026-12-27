# puts the repaired parts into the first English pass
T(){ echo "trim=start_frame=$1:end_frame=$2,setpts=PTS-STARTPTS"; }
ffmpeg -y -loglevel error -i e0.mp4 -i p1.mp4 -i p2.mp4 -i e1.mp4 -i p3.mp4 -i p4.mp4 -filter_complex "[0]split=3[a][b][c];[a]$(T 0 137)[a1];[b]$(T 176 309)[b1];[c]$(T 354 420)[c1];[3]split=2[d][e];[d]$(T 0 108)[d1];[e]$(T 296 336)[e1];[a1][1][b1][2][c1][d1][4][e1][5]concat=n=9:v=1[v]" -map "[v]" -r 30 -c:v libx264 -preset veryfast -crf 13 -pix_fmt yuv420p f0.mp4
