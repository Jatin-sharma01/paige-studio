#!/usr/bin/env bash
# Render every globe shot in motion_graphics/globe/shots.js into the project's assets/clips/ (skips ones already there).
# Run from this scratch folder:  bash render_globes.sh [shot ids to re-render...]
cd "$(dirname "$0")/../motion_graphics/globe" || exit 1
ROOT="../../../../.."
OUT="$ROOT/noesis_studio/projects/ep04_duel/assets/clips"
RENDER="$ROOT/.claude/skills/asset-download-and-render/scripts/render.mjs"
python -c "
import json; t=open('shots.js',encoding='utf-8').read(); d=json.loads(t[t.index('=')+1:].rstrip().rstrip(';'))
print('\n'.join(f'{k} {v[\"frames\"]}' for k,v in d.items()))" | while read -r id frames; do
  if [ -f "$OUT/globe_$id.mp4" ] && [[ " $* " != *" $id "* ]]; then continue; fi
  echo "$id $(node "$RENDER" "globe.html?shot=$id" --frames "$frames" --out "$OUT/globe_$id.mp4" --workers 2 --preset veryfast --crf 18 2>&1 | tail -1)"
done
