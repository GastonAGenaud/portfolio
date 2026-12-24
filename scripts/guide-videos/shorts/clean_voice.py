"""Clean, trim and level the takes of the voice teleprompter, one file per line.

clean_voice.py <day> <folder with toma-NN.wav, mono 48 kHz> <takes folder>
own-voice.json says which take, and which seconds of it, each line uses.
"""

import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import pyloudnorm as pl
import soundfile as sf
from scipy.signal import butter, istft, lfilter, sosfiltfilt, stft
from scipy.special import exp1

R = 48000
day, raws, takes = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3])
PICKS = json.loads((Path(__file__).parent / "own-voice.json").read_text())
out = takes / f"d{int(day):02d}-en"
out.mkdir(parents=True, exist_ok=True)
N, H = 2048, 512
STRETCH = "atempo=1.07"


def db(x):
    return 20 * np.log10(np.sqrt(np.mean(x**2)) + 1e-9)


def denoise(x):
    f, t, Z = stft(x, R, nperseg=N, noverlap=N - H)
    P = np.abs(Z) ** 2
    e = P[(f > 100) & (f < 8000)].sum(0)
    quiet = e <= np.quantile(e, 0.2)  # quietest fifth of the take = the room
    noise = P[:, quiet].mean(1, keepdims=True) * 1.15
    g = np.ones(P.shape[0])
    prev = np.zeros(P.shape[0])
    G = np.empty(P.shape)
    for i in range(P.shape[1]):  # log-MMSE, decision-directed
        post = np.minimum(P[:, i] / noise[:, 0], 1e3)
        prio = np.maximum(0.96 * prev + 0.04 * np.maximum(post - 1, 0), 10 ** (-25 / 10))
        v = prio / (1 + prio) * post
        g = np.minimum(prio / (1 + prio) * np.exp(0.5 * exp1(np.maximum(v, 1e-6))), 1)
        prev = g**2 * post
        G[:, i] = np.maximum(g, 10 ** (-20 / 20))
    k = np.ones(3) / 3
    G = np.apply_along_axis(lambda c: np.convolve(c, k, "same"), 0, G)
    return istft(Z * G, R, nperseg=N, noverlap=N - H)[1][: len(x)]


def shelf(x, f0, gain, high=True):
    A = 10 ** (gain / 40)
    w = 2 * np.pi * f0 / R
    c = np.cos(w)
    s = np.sin(w) / 2 * np.sqrt(2)
    r = 2 * np.sqrt(A) * s
    k = 1 if high else -1
    b = [
        A * ((A + 1) + k * (A - 1) * c + r),
        -2 * k * A * ((A - 1) + k * (A + 1) * c),
        A * ((A + 1) + k * (A - 1) * c - r),
    ]
    a = [(A + 1) - k * (A - 1) * c + r, 2 * k * ((A - 1) - k * (A + 1) * c), (A + 1) - k * (A - 1) * c - r]
    return lfilter(np.array(b) / a[0], np.array(a) / a[0], x)


def bell(x, f0, gain, q):
    A = 10 ** (gain / 40)
    w = 2 * np.pi * f0 / R
    al = np.sin(w) / 2 / q
    c = np.cos(w)
    a0 = 1 + al / A
    return lfilter(
        np.array([1 + al * A, -2 * c, 1 - al * A]) / a0, np.array([a0, -2 * c, 1 - al / A]) / a0, x
    )


def env(x, att, rel):
    y = np.empty(len(x))
    e = 0
    ca, cr = np.exp(-1 / (R * att)), np.exp(-1 / (R * rel))
    for i, a in enumerate(np.abs(x)):
        k = ca if a > e else cr
        e = k * e + (1 - k) * a
        y[i] = e
    return y


def comp(x, thr, ratio):
    l = 20 * np.log10(env(x, 0.006, 0.12) + 1e-9)
    return x * 10 ** (-np.maximum(l - thr, 0) * (1 - 1 / ratio) / 20)


def deess(x):
    s = sosfiltfilt(butter(2, [5200, 9500], "band", fs=R, output="sos"), x)
    l = 20 * np.log10(env(s, 0.002, 0.05) + 1e-9)
    return x - s * (1 - 10 ** (-np.clip(l + 31, 0, 6) / 20))


def activity(x):
    b = sosfiltfilt(butter(4, [150, 7000], "band", fs=R, output="sos"), x)
    h = 480
    r = np.array([db(b[i : i + h]) for i in range(0, len(b) - h, h)])
    return np.convolve(r, np.ones(3) / 3, "same")


def spans(x):
    r = activity(x)
    top = np.percentile(r, 95)
    on = r > top - 21
    out = []
    s = None
    for i, o in enumerate(list(on) + [False]):
        if o and s is None:
            s = i
        if not o and s is not None:
            out.append([s * 0.01, i * 0.01])
            s = None
    m = []
    for a, b in out:
        if m and a - m[-1][1] < 0.20:
            m[-1][1] = b
        else:
            m.append([a, b])
    m = [q for q in m if q[1] - q[0] > 0.09]  # clicks out
    lo = r > top - 28
    i = int(m[0][0] * 100)
    j = int(m[-1][1] * 100)  # soft first and last consonants
    while i > 0 and lo[i - 1] and m[0][0] * 100 - i < 15:
        i -= 1
    while j < len(lo) - 1 and lo[j] and j - m[-1][1] * 100 < 20:
        j += 1
    m[0][0] = i * 0.01
    m[-1][1] = j * 0.01
    return m


met = pl.Meter(R, block_size=0.4)
total = 0
for n, (tk, a, b) in enumerate(PICKS[day], 1):
    raw, _ = sf.read(raws / f"toma-{tk}.wav")
    x = sosfiltfilt(butter(3, 80, "high", fs=R, output="sos"), raw)
    x = denoise(x)
    w = x[int(a * R) : int(b * R)]
    sp = spans(w)
    LEAD, TAIL, KEEP = 0.05, 0.10, 0.24
    parts = []
    for i, (s, e) in enumerate(sp):
        s0 = s - (LEAD if i == 0 else min((s - sp[i - 1][1]) / 2, KEEP / 2))
        e0 = e + (TAIL if i == len(sp) - 1 else min((sp[i + 1][0] - e) / 2, KEEP / 2))
        c = w[max(0, int(s0 * R)) : int(e0 * R)].copy()
        k = int(0.012 * R)
        r = np.sin(np.linspace(0, np.pi / 2, k)) ** 2
        c[:k] *= r
        c[-k:] *= r[::-1]
        parts.append(c)
    y = np.concatenate(parts)
    pipe = subprocess.run(
        ["ffmpeg", *"-v error -f f32le -ar 48000 -ac 1 -i - -af".split(), STRETCH, "-f", "f32le", "-"],
        input=y.astype("<f4").tobytes(),
        capture_output=True,
        check=True,
    ).stdout
    y = np.frombuffer(pipe, "<f4").astype(float)
    y = shelf(bell(shelf(y, 140, -1.5, False), 350, -2, 1), 4500, 3.0)
    y = deess(y * 10 ** ((-20 - met.integrated_loudness(y)) / 20))
    y = comp(y, -22, 2.5)
    y *= 10 ** ((-18 - met.integrated_loudness(y)) / 20)
    y = np.tanh(y * 1.0 / 0.8) * 0.8 if np.abs(y).max() > 0.8 else y
    sf.write(out / f"{n:02d}.wav", y, R, subtype="FLOAT")
    total += len(y) / R
    # the same quiet stretch, before and after
    q0 = raw[int(0.7 * R) : int(1.6 * R)]
    q1 = x[int(0.7 * R) : int(1.6 * R)]
    print(f"line {n}: take {tk}, {len(y) / R:.2f} s, room {db(q0):.1f} -> {db(q1):.1f} dB")
print("voice", round(total, 2), "s, short", round(total + 0.5 + 4.2 + 1, 2), "s")
