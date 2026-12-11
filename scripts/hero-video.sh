#!/usr/bin/env bash
# Prepara il "cammino nel bosco" della hero da foto-originali/video/hero-sentiero.mp4 (fuori da git):
#  - public/video/hero-sentiero.mp4: 1920 px, senza audio, keyframe ogni 4 fotogrammi (si scorre avanti e indietro con lo scroll)
#  - il primo fotogramma diventa l'immagine della hero (public/img/scena/), così il passaggio immagine → video è invisibile
# Uso: bash scripts/hero-video.sh   (richiede ffmpeg)
set -euo pipefail
cd "$(dirname "$0")/.."
IN=foto-originali/video/hero-sentiero.mp4
mkdir -p public/video foto-originali/hero
ffmpeg -v error -y -i "$IN" -an -vf "scale=1920:-2:flags=lanczos,fps=24,format=yuv420p" -c:v libx264 -preset slow -crf 29 -g 4 -keyint_min 4 -sc_threshold 0 -movflags +faststart public/video/hero-sentiero.mp4
ffmpeg -v error -y -i "$IN" -vf "fps=24,select=eq(n\,0)" -frames:v 1 foto-originali/hero/scena-primo-fotogramma.png
node scripts/hero-scena.mjs foto-originali/hero/scena-primo-fotogramma.png
ls -la public/video | awk 'NF>8{print $5, $9}'
