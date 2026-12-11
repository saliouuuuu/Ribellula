#!/usr/bin/env bash
# Prepara la scena della hero da foto-originali/video/hero-scena.mp4 (fuori da git):
#  - video 1080p in loop andata-e-ritorno (MP4 + WebM, senza audio) in public/video/
#  - immagine di partenza (primo fotogramma) AVIF/WebP in public/img/scena/
# Uso: bash scripts/hero-scena.sh   (richiede ffmpeg e le dipendenze npm)
set -euo pipefail
cd "$(dirname "$0")/.."
IN=foto-originali/video/hero-scena.mp4
mkdir -p public/video public/img/scena
FILTRO='[0:v]fps=24,format=yuv420p,split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1[v]'
ffmpeg -v error -y -i "$IN" -filter_complex "$FILTRO" -map '[v]' -an -c:v libx264 -preset slow -crf 30 -profile:v high -g 48 -movflags +faststart public/video/hero-scena.mp4
ffmpeg -v error -y -i "$IN" -filter_complex "$FILTRO" -map '[v]' -an -c:v libvpx-vp9 -crf 41 -b:v 0 -row-mt 1 public/video/hero-scena.webm
ffmpeg -v error -y -i "$IN" -vf "select=eq(n\,0)" -frames:v 1 foto-originali/video/scena-primo-fotogramma.png
node --input-type=module -e "
import sharp from 'sharp';
for (const w of [800, 1600, 1920]) {
  const r = sharp('foto-originali/video/scena-primo-fotogramma.png').resize({ width: w });
  await r.clone().webp({ quality: 74 }).toFile('public/img/scena/hero-scena-'+w+'.webp');
  await r.clone().avif({ quality: 46, effort: 5 }).toFile('public/img/scena/hero-scena-'+w+'.avif');
}"
ls -la public/video public/img/scena | awk 'NF>8{print $5, $9}'
