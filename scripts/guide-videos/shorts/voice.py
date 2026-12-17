"""Build the bilingual voice track, score, mouth timing and WebVTT."""
import json
import os
import textwrap
import sys
import wave
from pathlib import Path

import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro

RATE = 24000
FPS = 24
HERE = Path(__file__).parent
STORIES = {"1": json.loads((HERE / "story.json").read_text()),
           **json.loads((HERE / "episodes.json").read_text())}
MODELS = Path(os.environ["VOICE_MODELS"])
SOUNDS = Path(os.environ["SOUND_CACHE"])
OUTPUT = Path("public/publications/qa-ai/shorts")
OUTPUT.mkdir(parents=True, exist_ok=True)
SOUNDS.mkdir(parents=True, exist_ok=True)


def stamp(seconds):
    ms = round(seconds * 1000)
    return f"00:{ms // 60000:02d}:{ms // 1000 % 60:02d}.{ms % 1000:03d}"


def render(day, lang, speaker):
    script = STORIES[day][lang]
    name = f"d{int(day):02d}-{lang}"
    track = np.zeros(int(RATE * 0.5))
    cues = []
    captions = "WEBVTT\n\n"
    for i, line in enumerate(script):
        start = len(track) / RATE
        cues.append(round(start, 3))
        spoken = line
        if lang == "es":
            for term, reading in {"Playwright": "pléiraít", "Promptfoo": "prómpt fu", "k6": "ka seis", "API": "api", "GitHub": "guít jab", "JSON": "yéison"}.items():
                spoken = spoken.replace(term, reading)
        clip, rate = voice.create(spoken, voice=speaker, lang="es" if lang == "es" else "en-us", speed=.98)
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
        root = [146.83, 110, 130.81, 98][(n//8 + int(day) - 1) % 4]
        if n % 4 == 0:
            tone(at, root, 2.45, .031)
        tone(at, root * [2, 3, 4, 5, 3, 4, 5, 6][n % 8], .7, .012)
    for at in [0, cues[2]-.2, cues[min(7, len(cues)-1)]-.25]:
        tone(at, 235, .22, .064, 870)
    for at in [cues[5], cues[6] if day=="1" else cues[3], end-1.15]:
        for i, freq in enumerate([523, 784, 1046]):
            tone(at-.25+.105*i, freq, .55, .064)
    with wave.open(str(SOUNDS / (name + ".wav")), "wb") as wav:
        wav.setparams((1, 2, RATE, 0, "NONE", "NONE"))
        wav.writeframes((np.clip(track, -1, 1) * 32767).astype("<i2").tobytes())
    (SOUNDS / (name + ".json")).write_text(json.dumps(dict(cues=cues, levels=levels, fps=FPS)))
    (OUTPUT / f"{name}.vtt").write_text(captions.rstrip() + "\n")
    print(name, round(end, 2), flush=True)


options = ort.SessionOptions()
options.intra_op_num_threads = 4
session = ort.InferenceSession(str(MODELS / "kokoro-v1.0.int8.onnx"), options, providers=["CPUExecutionProvider"])
voice = Kokoro.from_session(session, str(MODELS / "voices-v1.0.bin"))
for day in sys.argv[1:] or ["1"]:
    render(day, "es", "em_alex")
    render(day, "en", "am_michael")
