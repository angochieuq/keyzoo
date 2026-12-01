"""Rebuild the scene hosts and every <audio> clip of index.html from one table.

Scenes run back to back; each lasts its base length or its voice line + 0.5 s, whichever is longer.
Sound effects are listed per scene in local seconds (the moment the picture happens) and placed so the
sound's peak lands one frame after the picture. Run: python build_timeline.py
"""
import io
import re
import subprocess

F = 1 / 30
VOICE_LEAD = 0.15
SCENES = [  # id, base length (s), voice line file
    ("s1", 3.0, "l1"), ("sname", 4.6, "l2"), ("ssound", 9.3, "l3"), ("s2", 3.4, "l4"), ("s3", 4.0, None), ("s4", 3.0, "l5"),
    ("s5", 4.1, "l6"), ("s6", 4.7, "l7"), ("s7", 3.0, "l8"), ("s8", 4.6, "l9"), ("s9", 4.2, "l10"), ("s10", 4.2, "l11"),
]
# name: (file, peak in file, play length, volume, media-start)
SFX = {
    "key": ("k", .049, .1, .55, 0), "slam": ("enter", .049, .1, .9, 0), "bs": ("backspace", .049, .1, .9, 0),
    "pop": ("pop", .064, .3, .6, .7), "click": ("mouse_down0", .049, .07, 1, 0), "whip": ("whip", .1, .53, 1, 0),
    "swish": ("swish", .055, .33, .7, 0), "bell": ("bell", .193, .8, 2.5, 0), "whoosh": ("whoosh", .162, .57, .8, 0),
    "impact": ("impact", .073, 2.1, .9, 0), "oo": ("pack-oo", .03, .7, 1, 0), "crack": ("pack-crack", .01, .4, 1, 0),
    "boing": ("pack-boing", .03, .7, 1, 0), "ppop": ("pack-pop", .01, .3, 1, 0), "meo": ("pack-meo", .05, .5, 1, 0),
    "dkey": ("k", .049, .1, 1.9, 0), "doo": ("pack-oo", .03, .22, 2.4, 0), "dcrack": ("pack-crack", .01, .22, 2.5, 0),
    "dboing": ("pack-boing", .03, .22, 2.3, 0), "dpop": ("pack-pop", .01, .22, 1.9, 0), "dmeo": ("pack-meo", .05, .22, 1.9, 0),
}
EVENTS = {
    "s1": [("key", t / 10) for t in range(0, 16, 2)] + [("pop", 1.65)],
    "sname": [("key", 0.5 + i * .12) for i in range(5)] + [("pop", 1.15)] + [("key", 1.5 + i * .12) for i in range(5)]
             + [("click", 2.4), ("click", 2.9), ("pop", 3.1)],
    # listening test: each pack three times, louder than in the rest of the film (peaks about -3 dB)
    "ssound": [(n, 2.55 + i * 1.1 + j * 0.25) for i, n in enumerate(["dkey", "doo", "dcrack", "dboing", "dpop", "dmeo"]) for j in range(4)],
    "s2": [("key", t / 10) for t in range(0, 9, 2)] + [("slam", .46), ("slam", .66), ("pop", 1.05)],
    "s3": [("key", t / 10) for t in range(0, 12, 2)] + [("slam", .34), ("slam", .5), ("slam", .88), ("pop", 1.3)],
    "s4": [("bs", t) for t in (.3, .5, .67, .81, .93, 1.03)] + [("pop", 1.3)],
    "s5": [("click", .45), ("click", .62), ("swish", .75), ("whip", .88), ("pop", 1.25)],
    "s6": [("bell", .25), ("click", 2.7), ("pop", 3.0)],
    "s7": [("pop", .3)],
    "s8": [("bell", .15), ("click", 1.65), ("whoosh", 2.0), ("pop", 2.55)],
    "s9": [("whoosh", 0.0), ("whoosh", 2.0), ("pop", 2.15)],
    "s10": [("impact", .57)],
}


def length(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]).decode())


start, t = {}, 0.0
hosts, voice = [], []
for sid, base, line in SCENES:
    vlen = length(f"assets/voice/vo/{line}.wav") if line else 0
    dur = round(max(base, VOICE_LEAD + vlen + 0.35), 2)
    start[sid] = round(t, 3)
    hosts.append(f'      <div id="{sid}" data-composition-id="{sid}" data-composition-src="compositions/{sid}.html" data-start="{start[sid]:g}" '
                 f'data-duration="{dur:g}" data-track-index="1" data-track-kind="graphics" data-width="1080" data-height="1920"></div>')
    if line: voice.append(f'      <audio id="vo-{sid}" class="clip" src="assets/voice/vo/{line}.wav" data-start="{round(t + VOICE_LEAD, 3):g}" '
                 f'data-duration="{round(vlen, 3):g}" data-track-index="4" data-volume="1"></audio>')
    t += dur
total = round(t, 2)

fx, lanes, ki = [], {}, 0
evs = sorted(((start[s] + lt, n) for s, lst in EVENTS.items() for n, lt in lst))
for i, (at, n) in enumerate(evs):
    f, pk, d, vol, ms = SFX[n]
    if n in ("key", "dkey"):
        f, ki = f"k{ki % 8}", ki + 1
    st = round(max(0, at - pk + F), 3)
    lane = 2
    while lanes.get(lane, -1) > st:
        lane += 1
    lanes[lane] = st + d
    fx.append(f'      <audio id="fx{i:02d}-{n}" class="clip" src="assets/sfx/{f}.{"wav" if f.startswith("pack-") else "mp3"}" data-start="{st:g}" '
              f'data-duration="{d:g}" data-track-index="{lane}" data-volume="{vol:g}"' + (f' data-media-start="{ms:g}"' if ms else "") + "></audio>")

music = (f'      <audio id="music" class="clip" src="assets/music/monkeys.mp3" data-start="0" data-duration="{total:g}" data-track-index="6" '
         f'data-volume="0.16" data-fade-out="1.5"></audio>')
block = ("\n".join(hosts) + "\n"
         + '      <!-- voiceover: DTA Voice Studio (Gemini TTS, voice Puck, style "Châm biếm"), one take split into lines -->\n' + "\n".join(voice) + "\n"
         + '      <!-- music: "Monkeys Spinning Monkeys" by Kevin MacLeod (incompetech.com), CC BY 4.0 -->\n' + music + "\n"
         + "      <!-- sound effects: KuroCat key and mouse sounds (MIT, see assets/sfx/LICENSE-KuroCat.txt); whip, swish, pop, bell from "
           "freesound.org (CC0); whoosh, impact bundled; pack-* generated by KeyZoo's own Web Audio code -->\n" + "\n".join(fx) + "\n")

p = "index.html"
s = io.open(p, encoding="utf-8").read()
a = s.index('      <div id="s1" data-composition-id="s1"')
b = s.index("    </div>\n    <script>\n      window.__timelines = window.__timelines || {};")
s = s[:a] + block + s[b:]
s = re.sub(r'(id="root" data-composition-id="main" data-start="0" data-duration=")[\d.]+', lambda m: m.group(1) + f"{total:g}", s)
io.open(p, "w", encoding="utf-8", newline="\n").write(s)
print("total", total, {k: v for k, v in start.items()}, len(fx), "effects, lanes", sorted(lanes))
