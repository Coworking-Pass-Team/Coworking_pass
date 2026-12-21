"""Make the films' sound effects from filtered noise: a soft whoosh for scene changes and a short tap for presses.

usage: python video/tools/sfx.py
Writes video/sfx/whoosh.mp3 and video/sfx/tap.mp3. Both are noise shaped by filters and fades, with no tone or rhythm,
so the films stay free of music. Needs the imageio-ffmpeg package.
"""
import subprocess
from pathlib import Path

import imageio_ffmpeg

OUT = Path(__file__).resolve().parent.parent / "sfx"
SOUNDS = {
    # Air moving past: pink noise in the mid band, swelling in and dying away
    "whoosh": "anoisesrc=color=pink:duration=0.9:amplitude=0.6:seed=7,highpass=f=280,lowpass=f=2600,"
              "afade=t=in:d=0.5:curve=exp,afade=t=out:st=0.5:d=0.4:curve=log",
    # A fingertip on glass: a few milliseconds of bright noise with a quick decay
    "tap": "anoisesrc=color=white:duration=0.06:amplitude=0.9:seed=3,highpass=f=1800,lowpass=f=6000,"
           "afade=t=out:d=0.05:curve=exp",
}

OUT.mkdir(exist_ok=True)
for name, graph in SOUNDS.items():
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i", graph,
                    "-af", "aresample=48000", "-ac", "1", "-c:a", "libmp3lame", "-q:a", "2", str(OUT / f"{name}.mp3")], check=True)
    print("wrote", OUT / f"{name}.mp3")
