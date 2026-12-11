#!/usr/bin/env bash
# Prepara il video di sfondo della hero (solo desktop) da foto-originali/video/hero-bosco.mp4 (fuori da git).
# Crea un loop andata-e-ritorno (nessuno scatto alla ripartenza) in MP4 e WebM, senza audio.
# Uso: bash scripts/hero-video.sh   (richiede ffmpeg)
set -euo pipefail
cd "$(dirname "$0")/.."
IN=foto-originali/video/hero-bosco.mp4
OUT=public/video
mkdir -p "$OUT"
FILTRO='[0:v]scale=1280:720:flags=lanczos,fps=24,format=yuv420p,split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1[v]'
ffmpeg -v error -y -i "$IN" -filter_complex "$FILTRO" -map '[v]' -an -c:v libx264 -preset slow -crf 29 -profile:v high -movflags +faststart "$OUT/hero-bosco.mp4"
ffmpeg -v error -y -i "$IN" -filter_complex "$FILTRO" -map '[v]' -an -c:v libvpx-vp9 -crf 38 -b:v 0 -row-mt 1 "$OUT/hero-bosco.webm"
ls -la "$OUT" | awk 'NR>3{print $5, $9}'
