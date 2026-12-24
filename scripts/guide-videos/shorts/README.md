# Cortos de las 31 guías

Cada guía tiene un corto en español y otro en inglés. El guion del día 1 está en `story.json`. Los días 2 a 31 están en `episodes.json`, con una frase por escena. El sitio usa esos mismos textos para la transcripción. Las clases completas se conservan en `public/publications/qa-ai/videos`.

## Regenerar un corto

Desde la raíz del repositorio, con Node 22, Python 3.11, FFmpeg con libx264, ffprobe y la fuente Arial. Descargá [los archivos de Kokoro v1.0](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) y guardá `kokoro-v1.0.int8.onnx` y `voices-v1.0.bin` en la carpeta indicada por `VOICE_MODELS`. Las voces sintéticas son `em_alex` y `am_michael`.

```bash
set -euo pipefail
export VOICE_MODELS="$HOME/.cache/kokoro"
export SOUND_CACHE="$(mktemp -d)"
python3.11 -m venv "$SOUND_CACHE/env"
"$SOUND_CACHE/env/bin/pip" install kokoro-onnx==0.6.1
npm install --prefix "$SOUND_CACHE" @napi-rs/canvas@1.2.1
export NODE_PATH="$SOUND_CACHE/node_modules"
shorts=scripts/guide-videos/shorts
"$SOUND_CACHE/env/bin/python" "$shorts/voice.py" 2
node "$shorts/film.cjs" 2 --preview
node "$shorts/film.cjs" 2
node "$shorts/verify.mjs" --write
```

Los dos generadores aceptan uno o más días. Para procesar toda la serie pasá `{1..31}` en Bash. En macOS podés usar `VIDEO_ENCODER=videotoolbox` para codificar en H.264 por hardware.

- `voice.py` sintetiza cada frase, mide la amplitud para animar la boca, compone la música y los efectos, y genera los subtítulos.
- `boards.json` asocia cada frase con un dibujo y dos rótulos, uno por idioma. El signo `~` separa las líneas y la barra `/` separa elementos de listas.
- `film.cjs` dibuja cada cuadro a 24 fps. Con `--preview` guarda una captura por escena en la carpeta temporal y actualiza las portadas. Sin ese parámetro también genera los MP4.
- `verify.mjs` comprueba los 62 videos y compara los subtítulos con el guion. Con `--write` también actualiza las duraciones del catálogo en `src/lib/content/publications/qa-ai-series/short-durations.json`.

## Usar una voz grabada

El corto 1 en inglés lleva la voz de Gastón. Las tomas salen de `tools/voice-teleprompter`, que las descarga en un zip. Pasalas a WAV mono de 48 kHz (`toma-NN.wav`) y anotá en `own-voice.json` la toma y los segundos de cada frase. Los scripts necesitan `numpy`, `scipy`, `soundfile` y `pyloudnorm`.

```bash
set -euo pipefail
export VOICE_TAKES="$SOUND_CACHE/takes"
python "$shorts/clean_voice.py" 1 "$SOUND_CACHE/wav" "$VOICE_TAKES"
python "$shorts/own_voice.py" 1
node "$shorts/film.cjs" 1 --en
node "$shorts/verify.mjs" --write
```

Sumá el día en `recorded`, dentro de `qa-ai-series/shorts.ts`, para que el sitio muestre «Con mi voz».
