"""Speak a film's narration with an Arabic neural voice and record each line's length.

usage: python video/tools/voice.py ad|tour [--take=FILE | --from=DIR | --engine=edge|eleven] [--voice=NAME] [--sample=DIR]
Reads video/script/<film>.json and writes video/voice/<film>/<id>.mp3 plus video/voice/<film>.js, which the film page
loads to time its scenes.

Four sources for the narration:
- --take=FILE: one recording of every line in script order (the takes in voice/takes/), split at its pauses. Of
  the pauses long enough to part two lines, it keeps the set that gives every line the most even speaking rate.
- --engine=eleven: ElevenLabs Eleven v3 speaks each line's "eleven" text (audio tags in brackets) with the script's
  eleven_voice. The account's API key is read from the ELEVENLABS_API_KEY environment variable.
- --from=DIR: takes recordings made elsewhere (the ElevenLabs site, or a real voice), one file per line named after
  the line's id (kingdom.mp3, lock.wav, ...), trims their silence and evens their loudness.
- default (edge): Microsoft's read-aloud voices speak each line in parts, each with its own pitch and rate, joined
  with the script's pauses and warmed with light equalisation, compression and a short room.
A line may list "drop": [[from, to], ...], spans in seconds of its finished file to cut out (a laugh or breath the
take should not keep), joined with a short crossfade. Either online service receives the narration text. --sample=DIR writes only the first three lines, joined into
DIR/<film>-<voice>.mp3, to compare voices. Needs imageio-ffmpeg, plus edge-tts for the default source.
"""
import asyncio
import itertools
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import urllib.error
import urllib.request

import imageio_ffmpeg

VIDEO = Path(__file__).resolve().parent.parent
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
ELEVEN_API = "https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_192"
# Recorded or ElevenLabs lines only need even loudness; the read-aloud voices also get warmth and a small room
LEVEL = "highpass=f=60,loudnorm=I=-17:TP=-1.5:LRA=9,aresample=48000,alimiter=limit=0.89"
# Warmth around 180 Hz, presence around 3 kHz, softer sibilants, gentle levelling and a small room
POLISH = ("highpass=f=70,equalizer=f=180:t=q:w=1:g=2.5,equalizer=f=3200:t=q:w=1.4:g=1.5,deesser=i=0.35,"
          "acompressor=threshold=-21dB:ratio=2.4:attack=6:release=140:makeup=2,aecho=0.9:0.55:23|41:0.10|0.06,alimiter=limit=0.89")
TRIM = ("silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.02,areverse,"
        "silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.04,areverse")


def ffmpeg(*args):
    subprocess.run([FFMPEG, "-hide_banner", "-loglevel", "error", "-y", *args], check=True)


def speech_span(path):
    """Seconds from the first to the last audible moment, ignoring padding."""
    out = subprocess.run([FFMPEG, "-hide_banner", "-i", str(path), "-af", "silencedetect=noise=-45dB:d=0.08", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    total = re.search(r"Duration: (\d+):(\d+):([\d.]+)", out)
    total = int(total[1]) * 3600 + int(total[2]) * 60 + float(total[3])
    starts = [float(v) for v in re.findall(r"silence_start: ([\d.]+)", out)]
    ends = [float(v) for v in re.findall(r"silence_end: ([\d.]+)", out)]
    lead = ends[0] if starts and starts[0] < 0.01 and ends else 0.0
    tail = starts[-1] if starts and (len(ends) < len(starts) or ends[-1] >= total - 0.01) else total
    return round(lead, 3), round(tail, 3), round(total, 3)


def finish(raw, out):
    """Trim a whole recorded line, even its loudness and give it the same lead-in and tail as the spoken parts."""
    ffmpeg("-i", str(raw), "-af", f"aresample=48000,{TRIM},{LEVEL},adelay=200:all=1,apad=pad_dur=0.6,asetpts=N/SR/TB",
           "-ac", "1", "-c:a", "libmp3lame", "-q:a", "2", str(out))


def eleven_line(line, voice, out, work):
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        sys.exit("Set ELEVENLABS_API_KEY to the ElevenLabs account's API key first.")
    body = json.dumps({"text": line["eleven"], "model_id": "eleven_v3", "language_code": "ar",
                       "voice_settings": {"stability": 0.5, "similarity_boost": 0.8}}).encode("utf-8")
    request = urllib.request.Request(ELEVEN_API.format(voice=voice), data=body, method="POST",
                                     headers={"xi-api-key": key, "Content-Type": "application/json", "Accept": "audio/mpeg"})
    raw = work / f"{line['id']}-eleven.mp3"
    try:
        with urllib.request.urlopen(request, timeout=120) as response:
            raw.write_bytes(response.read())
    except urllib.error.HTTPError as error:
        sys.exit(f"ElevenLabs refused line {line['id']}: {error.code} {error.read().decode('utf-8', 'replace')[:300]}")
    finish(raw, out)


def recorded_line(line, folder, out):
    found = sorted(Path(folder).glob(f"{line['id']}.*"))
    if not found:
        sys.exit(f"No recording for line {line['id']} in {folder} (expected {line['id']}.mp3, .wav or .m4a)")
    finish(found[0], out)


def split_take(take, lines, work):
    """Cut a recording of all the lines into one file per line, at the pauses that best fit the lines' lengths."""
    need = len(lines) - 1
    # Pauses of at least .35 s part the lines of most takes; a brisk take falls back to shorter ones
    for shortest in (0.35, 0.25, 0.15):
        log = subprocess.run([FFMPEG, "-hide_banner", "-i", str(take), "-af", f"silencedetect=noise=-40dB:d={shortest}", "-f", "null", "-"],
                             capture_output=True, text=True).stderr
        total = re.search(r"Duration: (\d+):(\d+):([\d.]+)", log)
        total = int(total[1]) * 3600 + int(total[2]) * 60 + float(total[3])
        pauses = [(float(end) - float(length) / 2, float(length))
                  for end, length in re.findall(r"silence_end: ([\d.]+) \| silence_duration: ([\d.]+)", log) if float(end) < total - 0.05]
        if len(pauses) >= need:
            break
    if len(pauses) < need:
        sys.exit(f"{take} has {len(pauses)} pauses but {len(lines)} lines: leave a clear pause between lines")
    pauses = sorted(sorted(pauses, key=lambda p: -p[1])[:3 * need + 3])
    letters = [len(re.sub(r"\[[^\]]*\]|[^\u0600-\u06FF]", "", line.get("eleven") or line.get("say") or "")) or 1 for line in lines]
    best = None
    for chosen in itertools.combinations(pauses, need):
        edges = [0] + [p[0] for p in chosen] + [total]
        rates = [n / max(edges[k + 1] - edges[k], .1) for k, n in enumerate(letters)]
        mean = sum(rates) / len(rates)
        score = sum((r - mean) ** 2 for r in rates) / len(rates) - 4 * sum(p[1] for p in chosen)
        if best is None or score < best[0]:
            best = (score, edges)
    pieces = {}
    for k, line in enumerate(lines):
        piece = work / f"{line['id']}-take.wav"
        ffmpeg("-i", str(take), "-ss", f"{best[1][k]:.3f}", "-to", f"{best[1][k + 1]:.3f}", "-c:a", "pcm_s16le", str(piece))
        pieces[line["id"]] = piece
    return pieces


async def speak_line(line, voice, out, work):
    import edge_tts
    parts = line.get("parts") or [{"say": line["say"]}]
    inputs, chains = [], []
    for n, part in enumerate(parts):
        raw = work / f"{line['id']}-{n}.mp3"
        await edge_tts.Communicate(part["say"], voice, rate=part.get("rate", "+0%"), pitch=part.get("pitch", "+0Hz")).save(str(raw))
        inputs += ["-i", str(raw)]
        chains.append(f"[{n}:a]aresample=48000,{TRIM},apad=pad_dur={part.get('pause', 0)}[p{n}]")
    joined = "".join(f"[p{n}]" for n in range(len(parts)))
    graph = ";".join(chains) + f";{joined}concat=n={len(parts)}:v=0:a=1,{POLISH},adelay=200:all=1,apad=pad_dur=0.6[out]"
    ffmpeg(*inputs, "-filter_complex", graph, "-map", "[out]", "-ac", "1", "-c:a", "libmp3lame", "-q:a", "2", str(out))


def drop_spans(path, spans, work):
    """Cut the given spans (seconds) out of a finished line, crossfading each join over 20 ms."""
    _, _, total = speech_span(path)
    edges = [0.0] + [t for span in spans for t in span] + [total]
    keep = list(zip(edges[::2], edges[1::2]))
    parts = "".join(f"[0:a]atrim={a:.3f}:{b:.3f},asetpts=N/SR/TB[p{i}];" for i, (a, b) in enumerate(keep))
    chain, last = parts, "p0"
    for i in range(1, len(keep)):
        chain += f"[{last}][p{i}]acrossfade=d=0.02:c1=tri:c2=tri[j{i}];"
        last = f"j{i}"
    cut = work / f"{path.stem}-cut.mp3"
    ffmpeg("-i", str(path), "-filter_complex", chain.rstrip(";"), "-map", f"[{last}]", "-ac", "1", "-c:a", "libmp3lame", "-q:a", "2", str(cut))
    shutil.move(str(cut), str(path))


async def make_line(line, options, voice, out, work):
    if options.get("pieces"):
        finish(options["pieces"][line["id"]], out)
        if line.get("drop"):
            drop_spans(out, line["drop"], work)
    elif options.get("from"):
        recorded_line(line, options["from"], out)
    elif options.get("engine") == "eleven":
        eleven_line(line, voice, out, work)
    else:
        await speak_line(line, voice, out, work)


async def main(film, options):
    script = json.loads((VIDEO / "script" / f"{film}.json").read_text(encoding="utf-8"))
    eleven = options.get("engine") == "eleven"
    voice = options.get("voice") or (script["eleven_voice"] if eleven else script["voice"])
    source = (f"the take {Path(options['take']).name}" if options.get("take")
              else f"recordings in {options['from']}" if options.get("from") else voice)
    sample = options.get("sample")
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp)
        if options.get("take"):
            options["pieces"] = split_take(Path(options["take"]), script["lines"], work)
        if sample:
            files = []
            for line in script["lines"][:3]:
                out = work / f"{line['id']}.mp3"
                await make_line(line, options, voice, out, work)
                files += ["-i", str(out)]
            Path(sample).mkdir(parents=True, exist_ok=True)
            target = Path(sample) / f"{film}-{'recorded' if options.get('from') or options.get('take') else voice}.mp3"
            ffmpeg(*files, "-filter_complex", f"concat=n={len(files) // 2}:v=0:a=1", "-c:a", "libmp3lame", "-q:a", "2", str(target))
            print("sample", target)
            return
        folder = VIDEO / "voice" / film
        folder.mkdir(parents=True, exist_ok=True)
        for old in folder.glob("*.mp3"):
            old.unlink()
        lines = {}
        for line in script["lines"]:
            path = folder / f"{line['id']}.mp3"
            await make_line(line, options, voice, path, work)
            lead, tail, total = speech_span(path)
            lines[line["id"]] = {"file": f"voice/{film}/{line['id']}.mp3", "lead": lead, "speech": round(tail - lead, 3), "length": total}
            print(f"{line['id']:>10}  speech {tail - lead:5.2f}s  (file {total:5.2f}s)")
    (VIDEO / "voice" / f"{film}.js").write_text(
        f"/* Generated by tools/voice.py from script/{film}.json ({source}): when each narration line is audible inside its file */\n"
        f"window.FilmVoice = {json.dumps(lines, ensure_ascii=False, indent=2)};\n", encoding="utf-8")


if __name__ == "__main__":
    options = dict(a[2:].split("=", 1) for a in sys.argv[2:] if a.startswith("--") and "=" in a)
    asyncio.run(main(sys.argv[1], options))
