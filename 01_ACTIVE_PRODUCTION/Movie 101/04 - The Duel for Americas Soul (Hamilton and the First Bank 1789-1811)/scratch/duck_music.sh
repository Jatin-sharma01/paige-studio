#!/bin/bash
# Music under the voice: -16 dB base, sidechain-compressed by the voice (about -14 dB more while someone speaks). Raw WAVs stay in audio/music/.
cd "$(dirname "$0")/.."
V="$1"
names=(01_cold_open 02_ch1 03_ch2 04_ch3 05_ch4 06_ch5 07_ch6 08_ch7)
frames=(0 1955 9685 18592 25703 34111 42504 50815)
for i in 0 1 2 3 4 5 6 7; do
  s=$(python -c "print(${frames[$i]}/24)")
  ffmpeg -v error -y -i "audio/music/${names[$i]}.wav" -ss $s -i "$V" -filter_complex \
   "[0:a]volume=-16dB[m];[1:a]aresample=48000,aformat=channel_layouts=stereo[k];[m][k]sidechaincompress=threshold=0.02:ratio=8:attack=30:release=500:makeup=1[o]" \
   -map "[o]" -c:a pcm_s24le "audio/music/ducked/${names[$i]}.wav"
done
