"""Prepare the films' sound effects, none of them musical.

usage: python video/tools/sfx.py
- tap: made here from a few milliseconds of filtered noise (a fingertip on glass).
- whoosh, pop, card, unlock, shutter: generated with ElevenLabs Sound Effects (originals in voice/takes/sfx). Each is
  trimmed to its first sound and brought to the same peak level, so js/film.js can place it by when it hits and set
  its loudness with one gain.
Writes video/sfx/<name>.mp3. Needs the imageio-ffmpeg package.
"""
import re
import subprocess
from pathlib import Path

import imageio_ffmpeg

VIDEO = Path(__file__).resolve().parent.parent
OUT = VIDEO / "sfx"
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
PEAK = -3.0
MADE = {
    "tap": "anoisesrc=color=white:duration=0.06:amplitude=0.9:seed=3,highpass=f=1800,lowpass=f=6000,"
           "afade=t=out:d=0.05:curve=exp",
}


def run(*args):
    return subprocess.run([FFMPEG, "-hide_banner", *args], capture_output=True, text=True, check=True).stderr


OUT.mkdir(exist_ok=True)
for name, graph in MADE.items():
    run("-loglevel", "error", "-y", "-f", "lavfi", "-i", graph, "-af", "aresample=48000", "-ac", "1",
        "-c:a", "libmp3lame", "-q:a", "2", str(OUT / f"{name}.mp3"))
    print("made", name)

TRIM = "aresample=48000,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.01"
for source in sorted((VIDEO / "voice" / "takes" / "sfx").glob("*.mp3")):
    loudest = float(re.search(r"max_volume: ([-\d.]+) dB", run("-i", str(source), "-af", f"{TRIM},volumedetect", "-f", "null", "-"))[1])
    run("-loglevel", "error", "-y", "-i", str(source), "-af", f"{TRIM},volume={PEAK - loudest:.2f}dB,afade=t=out:st=0.85:d=0.15",
        "-ac", "1", "-c:a", "libmp3lame", "-q:a", "2", str(OUT / source.name))
    print(f"evened {source.stem} ({loudest:+.1f} dB peak raised by {PEAK - loudest:.1f} dB)")
