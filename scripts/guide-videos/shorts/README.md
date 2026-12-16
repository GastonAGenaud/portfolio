# El caso del cupón

El corto del día 1 tiene dos ediciones, español e inglés. El guion de `story.json` también se usa para la transcripción en la página. La clase completa sigue en `public/publications/qa-ai/videos`.

## Render local

Desde la raíz, con Node 22, Python 3.11, FFmpeg con libx264 y la fuente Arial disponible, descargá [los archivos del modelo Kokoro v1.0](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0) en un directorio temporal. Se usan `kokoro-v1.0.int8.onnx` y `voices-v1.0.bin`. Las voces sintéticas son `em_alex` y `am_michael`.

```bash
set -euo pipefail
export VOICE_MODELS=/tmp/gg4voices
export SOUND_CACHE="$(mktemp -d)"
python3.11 -m venv "$SOUND_CACHE/env"
"$SOUND_CACHE/env/bin/pip" install kokoro-onnx==0.6.1
npm install --prefix "$SOUND_CACHE" @napi-rs/canvas@1.2.1
export NODE_PATH="$SOUND_CACHE/node_modules"
"$SOUND_CACHE/env/bin/python" scripts/guide-videos/shorts/voice.py
node scripts/guide-videos/shorts/film.cjs --preview
node scripts/guide-videos/shorts/film.cjs
```

`voice.py` sintetiza cada frase, mide la amplitud para animar la boca y compone la música y los efectos. `film.cjs` dibuja las escenas cuadro a cuadro a 24 fps. El modo de vista previa guarda una captura por escena en el directorio temporal y actualiza las portadas. Si cambiás los tiempos, revisá las duraciones que muestran FeaturedGuide y GuideVideo. Los únicos archivos multimedia necesarios en producción son los MP4, JPG y VTT de `public/publications/qa-ai/shorts`.
