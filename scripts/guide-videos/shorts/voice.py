"""Build the bilingual voice track, score, mouth timing and WebVTT."""
import json
import os
import textwrap
import wave
from pathlib import Path

import numpy as np
from kokoro_onnx import Kokoro

RATE = 24000
FPS = 24
STORY = json.loads(Path(__file__).with_name("story.json").read_text())
MODELS = Path(os.environ["VOICE_MODELS"])
SOUNDS = Path(os.environ["SOUND_CACHE"])
OUTPUT = Path("public/publications/qa-ai/shorts")
OUTPUT.mkdir(parents=True, exist_ok=True)
SOUNDS.mkdir(parents=True, exist_ok=True)


def stamp(seconds):
    ms = round(seconds * 1000)
    return f"00:{ms // 60000:02d}:{ms // 1000 % 60:02d}.{ms % 1000:03d}"


def render(lang, speaker):
    script = STORY[lang]
    track = np.zeros(int(RATE * 0.5))
    cues = []
    captions = "WEBVTT\n\n"
    for i, line in enumerate(script):
        start = len(track) / RATE
        cues.append(round(start, 3))
        clip, rate = voice.create(line, voice=speaker, lang="es" if lang == "es" else "en-us", speed=.98)
        assert rate == RATE
        clip *= .86 / max(.12, np.max(np.abs(clip)))
        track = np.concatenate([track, clip, np.zeros(int(RATE * 0.42))])
        end = len(track) / RATE
        parts = textwrap.wrap(line, width=72, break_long_words=False)
        if len(parts) > 1:
            cut = min((j for j, c in enumerate(line) if c == ' '),
                      key=lambda j: abs(j-len(line)/2) - (10 if line[j-1] in '.?,!' else 0))
            parts = [line[:cut], line[cut+1:]]
        for part in parts:
            stop = start + (end - cues[-1]) * len(part) / len(line)
            captions += f"{stamp(start)} --> {stamp(stop - .025)}\n{part}\n\n"
            start = stop

    track = np.concatenate([track, np.zeros(RATE)])
    end = len(track) / RATE
    levels = [round(min(1., np.mean(np.abs(track[int(f*RATE/FPS):int((f+1)*RATE/FPS)]))*16), 2)
              for f in range(int(end*FPS))]
    track *= 0.82

    def tone(at, hz, length, volume, sweep=0):
        pos = round(at * RATE)
        t = np.arange(min(int(length*RATE), len(track)-pos)) / RATE
        shape = np.sin(np.pi*np.minimum(t/.035, 1)/2) * np.exp(-4*t/length)
        track[pos:pos+len(t)] += volume * np.sin(2*np.pi*(hz*t+sweep*t*t)) * shape

    # A quiet plucked synth ostinato and two distinct checkout sounds.
    for n, at in enumerate(np.arange(.08, end-1.4, .625)):
        root = [146.83, 110, 130.81, 98][n//8 % 4]
        if n % 4 == 0:
            tone(at, root, 2.45, .031)
        tone(at, root * [2, 3, 4, 5, 3, 4, 5, 6][n % 8], .7, .012)
    for at in [0, cues[2]-.2, cues[7]-.25]:
        tone(at, 235, .22, .064, 870)
    for at in [cues[5], cues[6], end-1.15]:
        for i, freq in enumerate([523, 784, 1046]):
            tone(at-.25+.105*i, freq, .55, .064)
    with wave.open(str(SOUNDS / (lang + ".wav")), "wb") as wav:
        wav.setparams((1, 2, RATE, 0, "NONE", "NONE"))
        wav.writeframes((np.clip(track, -1, 1) * 32767).astype("<i2").tobytes())
    (SOUNDS / (lang + ".json")).write_text(json.dumps(dict(cues=cues, levels=levels, fps=FPS)))
    (OUTPUT / f"d01-{lang}.vtt").write_text(captions.rstrip() + "\n")
    print(lang, end, cues)


voice = Kokoro(str(MODELS / "kokoro-v1.0.int8.onnx"), str(MODELS / "voices-v1.0.bin"))
render("es", "em_alex")
render("en", "am_michael")
