"""Synthesise the app's sound effects into assets/sounds/*.wav (stdlib only)."""
import math
import struct
import wave
from pathlib import Path

RATE = 44100
OUT = Path(__file__).resolve().parent.parent / "assets" / "sounds"


def note(freq, dur, vol=0.5, decay=8.0, end_freq=None, delay=0.0):
    """A soft bell-ish tone: fundamental plus a quiet octave, exponential decay."""
    samples = []
    n = int(dur * RATE)
    phase = 0.0
    for i in range(n):
        t = i / RATE
        f = freq if end_freq is None else freq + (end_freq - freq) * (i / n)
        phase += 2 * math.pi * f / RATE
        attack = min(1.0, t / 0.004)
        env = attack * math.exp(-decay * t)
        samples.append(vol * env * (math.sin(phase) + 0.25 * math.sin(2 * phase)))
    return int(delay * RATE), samples


def render(name, notes):
    length = max(start + len(s) for start, s in notes)
    buf = [0.0] * length
    for start, s in notes:
        for i, v in enumerate(s):
            buf[start + i] += v
    peak = max(abs(v) for v in buf) or 1.0
    scale = min(1.0, 0.9 / peak)
    OUT.mkdir(parents=True, exist_ok=True)
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(b"".join(struct.pack("<h", int(v * scale * 32767)) for v in buf))


C6, E6, G6, C7 = 1046.5, 1318.5, 1568.0, 2093.0

# Short soft tick for each stitch.
render("increment", [note(1400, 0.09, vol=0.45, decay=45)])
# Lower, falling blip for undo.
render("decrement", [note(700, 0.14, vol=0.45, decay=22, end_freq=420)])
# Two-note chime every 10.
render("ten", [note(C6, 0.35, decay=9), note(E6, 0.45, decay=7, delay=0.09)])
# Rising arpeggio every 100.
render("hundred", [note(f, 0.7, decay=5, delay=i * 0.09) for i, f in enumerate((C6, E6, G6, C7))])
# Fuller arpeggio with a held chord when the target total is reached.
render(
    "goal",
    [note(f, 0.5, decay=6, delay=i * 0.08) for i, f in enumerate((C6, E6, G6))]
    + [note(f, 1.3, vol=0.35, decay=2.5, delay=0.26) for f in (C6, E6, G6, C7)],
)
