#!/usr/bin/env bash
# One-time setup: three.js, Playwright, CC0 sound effects, free Hindi voice. Everything goes into ~/.saurabh-3d
set -e
H="${S3D_HOME:-$HOME/.saurabh-3d}"; mkdir -p "$H"; cd "$H"
command -v node >/dev/null || { echo "Install Node 20 or newer first"; exit 1; }
command -v ffmpeg >/dev/null || { echo "Install ffmpeg first"; exit 1; }
[ -f package.json ] || echo '{"private":true,"type":"module"}' > package.json
[ -d node_modules/three ] && [ -d node_modules/playwright ] || npm i --no-audit --no-fund --silent three@0.186.1 playwright@1.66.1
command -v google-chrome >/dev/null || [ -d "/Applications/Google Chrome.app" ] || npx playwright install chromium
if [ ! -d sfx/package/sounds ]; then mkdir -p sfx && (cd sfx && npm pack --silent @fastmotion/sfx@0.7.0 >/dev/null && tar xzf fastmotion-sfx-0.7.0.tgz && rm fastmotion-sfx-0.7.0.tgz); fi
P="python3 -m pip install -q"; python3 -c "import numpy,scipy,soundfile,cv2" 2>/dev/null || $P numpy scipy soundfile opencv-python-headless 2>/dev/null || $P --break-system-packages numpy scipy soundfile opencv-python-headless
if [ "$1" != "--no-voice" ]; then   # free stand-in voice, about 350 MB
  python3 -c "import kokoro_onnx" 2>/dev/null || $P kokoro-onnx 2>/dev/null || $P --break-system-packages kokoro-onnx
  B=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
  for f in kokoro-v1.0.onnx voices-v1.0.bin; do [ -s $f ] || { curl -fL --retry 3 -o $f.part $B/$f && mv $f.part $f; }; done
fi
echo "All set: $H"
