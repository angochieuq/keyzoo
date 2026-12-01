"""Split one voiceover take into its lines at the N-1 longest pauses.
usage: python split_take.py <take.wav> <lines> [--write]   (writes assets/voice/vo/l1..lN.wav with --write)"""
import re
import subprocess
import sys

f, n, write = sys.argv[1], int(sys.argv[2]), "--write" in sys.argv
out = subprocess.run(["ffmpeg", "-i", f, "-af", "silencedetect=noise=-40dB:d=0.2", "-f", "null", "-"], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]
en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).decode())
pauses = sorted([(e - s, s, e) for s, e in zip(st, en) if s > 0.3 and e < dur - 0.3], reverse=True)
cuts = sorted(pauses[: n - 1], key=lambda p: p[1])
lead = en[0] if st and st[0] < 0.05 else 0
bounds = [lead] + [x for p in cuts for x in (p[1], p[2])] + [dur]
print(f"{f}: {dur:.2f}s, shortest cut pause {min(p[0] for p in cuts):.2f}s, longest unused pause {pauses[n - 1][0] if len(pauses) >= n else 0:.2f}s")
for i in range(0, len(bounds), 2):
    a, b = max(0, bounds[i] - 0.04), min(dur, bounds[i + 1] + 0.06)
    print(f"  l{i // 2 + 1} {a:6.2f}-{b:6.2f} ({b - a:.2f}s)")
    if write:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f, "-ss", str(a), "-to", str(b), "-ar", "48000", f"assets/voice/vo/l{i // 2 + 1}.wav"], check=True)
