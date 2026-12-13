#!/usr/bin/env bash
# Grilles de frames d'une vidéo de référence, pour que Claude « voie » le motion.
#
# Usage : extract-frames.sh <video> [fps=2] [dossier=frames/<nom>] [--from s] [--to s]
#   1-2 fps : structure d'ensemble. 6-8 fps sur un passage : comprendre une transition.
# Sortie : grid-001.jpg, grid-002.jpg… (4x4 cases, timecode incrusté quand ffmpeg le permet).

set -euo pipefail

VIDEO="${1:-}"
if [[ -z "$VIDEO" || ! -f "$VIDEO" ]]; then
  echo "Usage : extract-frames.sh <video> [fps] [dossier] [--from s] [--to s]" >&2
  exit 1
fi
shift
FPS=2
OUT=""
FROM=""
TO=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --from) FROM="$2"; shift 2 ;;
    --to) TO="$2"; shift 2 ;;
    *) if [[ "$FPS" == 2 && "$1" =~ ^[0-9.]+$ && -z "$OUT" ]]; then FPS="$1"; else OUT="$1"; fi; shift ;;
  esac
done

NAME="$(basename "${VIDEO%.*}")"
OUT="${OUT:-frames/$NAME}"
mkdir -p "$OUT"
rm -f "$OUT"/grid-*.jpg

TRIM=()
[[ -n "$FROM" ]] && TRIM+=(-ss "$FROM")
[[ -n "$TO" ]] && TRIM+=(-to "$TO")
OFFSET="${FROM:-0}"

BASE="fps=${FPS},scale=360:-2"
LABEL="drawtext=text='%{eif\:t+${OFFSET}\:d}s %{eif\:mod((t+${OFFSET})*100\,100)\:d\:2}':x=8:y=8:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6"
TILE="tile=4x4:padding=4:color=white"

# drawtext n'existe pas dans toutes les builds ffmpeg : sans lui, grilles sans timecode.
if ffmpeg -hide_banner -filters 2>/dev/null | grep -q " drawtext "; then
  VF="${BASE},${LABEL},${TILE}"
  NOTE="timecode incrusté"
else
  VF="${BASE},${TILE}"
  NOTE="sans timecode : case n de la grille g = $(echo "$OFFSET") s + ((g-1)*16 + n-1) / ${FPS} s"
fi

ffmpeg -loglevel error -y ${TRIM[@]+"${TRIM[@]}"} -i "$VIDEO" -vf "$VF" -q:v 3 "$OUT/grid-%03d.jpg"

COUNT=$(ls "$OUT"/grid-*.jpg | wc -l | tr -d ' ')
echo "✓ $COUNT grille(s) dans $OUT  (${FPS} fps, 16 frames par grille, $NOTE)"
