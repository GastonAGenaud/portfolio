"""Lay the recorded voice over the English short: score, mouth timing and WebVTT.

Reads <takes>/dNN-en/01.wav ... one cleaned file per line of the script.
"""
import json
import os
import sys
import textwrap
import wave
from pathlib import Path

import numpy as np
import soundfile

RATE = 48000
FPS = 24
GAP = 0.42
HERE = Path(__file__).parent
STORIES = {"1": json.loads((HERE / "story.json").read_text()),
           **json.loads((HERE / "episodes.json").read_text())}
TAKES = Path(os.environ["VOICE_TAKES"])
SOUNDS = Path(os.environ["SOUND_CACHE"])
OUTPUT = Path("public/publications/qa-ai/shorts")
SOUNDS.mkdir(parents=True, exist_ok=True)


def stamp(seconds):
    ms = round(seconds * 1000)
    return f"00:{ms // 60000:02d}:{ms // 1000 % 60:02d}.{ms % 1000:03d}"


def silence(seconds):
    return np.zeros(round(RATE * seconds))


def render(day):
    script = STORIES[day]["en"]
    name = f"d{int(day):02d}-en"
    track = silence(0.5)
    cues = []
    captions = "WEBVTT\n\n"
    for i, line in enumerate(script):
        clip, rate = soundfile.read(TAKES / name / f"{i + 1:02d}.wav")
        assert rate == RATE and clip.ndim == 1, f"{name} line {i + 1}: mono 48 kHz expected"
        start = len(track) / RATE
        cues.append(round(start, 3))
        track = np.concatenate([track, clip, silence(GAP)])
        end = len(track) / RATE
        parts = textwrap.wrap(line, width=72, break_long_words=False)
        if len(parts) > 1:
            cut = min((j for j, c in enumerate(line) if c == " "),
                      key=lambda j: abs(j - len(line) / 2) - (10 if line[j - 1] in ".?,!" else 0))
            parts = [line[:cut], line[cut + 1:]]
        for part in parts:
            stop = start + (end - cues[-1]) * len(part) / len(line)
            captions += f"{stamp(start)} --> {stamp(stop - .025)}\n{part}\n\n"
            start = stop

    track = np.concatenate([track, silence(1)])
    end = len(track) / RATE
    frames = [np.mean(np.abs(track[int(f * RATE / FPS):int((f + 1) * RATE / FPS)])) for f in range(int(end * FPS))]
    loud = np.percentile([x for x in frames if x > .005], 85)
    levels = [round(min(1., float(x / loud) * .8), 2) if x > .005 else 0 for x in frames]

    def tone(at, hz, length, volume, sweep=0):
        pos = round(at * RATE)
        t = np.arange(min(int(length * RATE), len(track) - pos)) / RATE
        shape = np.sin(np.pi * np.minimum(t / .035, 1) / 2) * np.exp(-4 * t / length)
        track[pos:pos + len(t)] += volume * np.sin(2 * np.pi * (hz * t + sweep * t * t)) * shape

    # The same score as voice.py, placed on the new cues.
    for n, at in enumerate(np.arange(.08, end - 1.4, .625)):
        root = [146.83, 110, 130.81, 98][(n // 8 + int(day) - 1) % 4]
        if n % 4 == 0:
            tone(at, root, 2.45, .031)
        tone(at, root * [2, 3, 4, 5, 3, 4, 5, 6][n % 8], .7, .012)
    for at in [0, cues[2] - .2, cues[min(7, len(cues) - 1)] - .25]:
        tone(at, 235, .22, .064, 870)
    for at in [cues[5], cues[6] if day == "1" else cues[3], end - 1.15]:
        for i, freq in enumerate([523, 784, 1046]):
            tone(at - .25 + .105 * i, freq, .55, .064)
    with wave.open(str(SOUNDS / (name + ".wav")), "wb") as wav:
        wav.setparams((1, 2, RATE, 0, "NONE", "NONE"))
        wav.writeframes((np.clip(track, -1, 1) * 32767).astype("<i2").tobytes())
    (SOUNDS / (name + ".json")).write_text(json.dumps(dict(cues=cues, levels=levels, fps=FPS)))
    (OUTPUT / f"{name}.vtt").write_text(captions.rstrip() + "\n")
    print(name, round(end, 2), "s", flush=True)


for day in sys.argv[1:] or ["1"]:
    render(day)
