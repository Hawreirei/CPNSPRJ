"""Sound for the Deret Angka episode → out/mix.wav. No voice. Nothing is sampled or downloaded.
- Pen and marker foley follow the strokes on screen (events.json).
- The hook is pen sound only. From the 'music' cue a soft bed plays: pad and kalimba,
  C - Am - F - G, 96 bpm.
- Pattern notes: kalimba steps rise with each difference; a woodblock for each +2.
- Ticks get a rising two-note kalimba, crosses a low muted pluck, and each boxed answer
  a marimba chord with a glockenspiel.
- Each move to a new panel gets a paper whoosh and a soft glockenspiel ping.
- The pull-back to the whole page ends on a held C chord.
Run with LIB set:  $LIB/.venv/bin/python <project>/mix.py"""
import json, os, sys
import numpy as np, soundfile as sf
LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, bp, lp, hp, add, limit, click, whoosh

HERE = os.path.dirname(os.path.abspath(__file__))
EVJ = json.load(open(os.path.join(HERE, 'events.json'))); EV = EVJ['ev']; DUR = float(EVJ['dur'])
N = int((DUR + 0.5) * SR)
CUES = [(e['t'], e['name']) for e in EV if e['type'] == 'cue']
C1 = {n: t for t, n in CUES}
rng = np.random.default_rng(31)
tt = lambda d: np.arange(int(d * SR)) / SR
db = lambda x: 10 ** (x / 20)


def smooth(x, sec):
    k = max(1, int(sec * SR)); return np.convolve(x, np.ones(k) / k, 'same')


# ---------------- pen foley ----------------
def activity(kind):
    a = np.zeros(N); pw = np.zeros(N)
    for e in EV:
        if e['type'] != kind: continue
        i0 = int(e['t'] * SR); i1 = min(N, int((e['t'] + max(e['d'], 0.03)) * SR))
        if i1 <= i0: continue
        n = i1 - i0; env = np.ones(n); r = min(n // 3, int(0.012 * SR))
        if r > 0: env[:r] = np.linspace(0, 1, r); env[-r:] = np.linspace(1, 0, r)
        a[i0:i1] += env; pw[i0:i1] += env * e.get('pan', 0)
    pan = np.where(a > 1e-6, pw / np.maximum(a, 1e-6), 0)
    return smooth(1 - np.exp(-a * 0.9), 0.02), smooth(pan, 0.02)


def scratch_noise(lo, hi, grain_hz, depth, seed):
    r = np.random.default_rng(seed); x = bp(r.standard_normal(N), lo, hi, 2)
    g = lp(np.abs(r.standard_normal(N)), grain_hz, 1); g = g / (np.percentile(g, 95) + 1e-9)
    return x * ((1 - depth) + depth * g)


def wobble(rate, seed):
    r = np.random.default_rng(seed)
    ph = np.cumsum(rate * (1 + 0.35 * lp(r.standard_normal(N), 3, 1) * 8) / SR) * 2 * np.pi
    return 0.55 + 0.45 * np.abs(np.sin(ph))


def pan_st(x, pan):
    th = (pan + 1) * np.pi / 4; return np.stack([x * np.cos(th), x * np.sin(th)], 1)


foley = np.zeros((N, 2))
for kind, (lo, hi, gh, dep, rate, pw, g, sd) in {
        'pen': (2400, 6500, 900, 0.85, 6, 1.0, 0.14, 1),
        'write': (2000, 6000, 700, 0.9, 11, 1.5, 0.17, 3),
        'marker': (700, 3200, 300, 0.6, 14, 2.0, 0.14, 5)}.items():
    lv, pn = activity(kind)
    foley += pan_st(scratch_noise(lo, hi, gh, dep, sd) * wobble(rate, sd + 1) ** pw * lv, pn * 0.6) * g
for e in EV:
    if e['type'] in ('pen', 'write') and e['d'] >= 0.12:
        add(foley, hp(click(pitch=0.55 + rng.random() * 0.2, v=1.0), 1500) * 0.04, e['t'], 1.0, e.get('pan', 0) * 0.6)
for t, n in CUES:
    if n == 'move': add(foley, lp(whoosh(0.9, 1.0), 2500) * 0.06, t, 1.0, 0.0)
    if n == 'pull': add(foley, lp(whoosh(1.8, 1.0), 2200) * 0.08, t, 1.0, 0.0)
room = lp(rng.standard_normal(N), 500, 2) * 0.004
foley += np.stack([room, np.roll(room, 997)], 1)

# ---------------- synthesized instruments ----------------
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def kalimba(m, d=1.6, v=1.):
    t = tt(d); f = hz(m)
    x = (np.sin(2 * np.pi * f * t) * np.exp(-t / .6) + .22 * np.sin(2 * np.pi * 5.4 * f * t) * np.exp(-t / .05)
         + .08 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / .25))
    k = int(.002 * SR); x[:k] += rng.standard_normal(k) * .25 * np.linspace(1, 0, k)
    return x * np.minimum(1, t / .0015) * .45 * v
def marimba(m, d=2.2, v=1.):
    t = tt(d); f = hz(m)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / .55) + .32 * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t / .1)
    return x * np.minimum(1, t / .002) * .5 * v
def glock(m, d=1.8, v=1.):
    t = tt(d); f = hz(m)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t / .7) + .25 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / .2)) * np.minimum(1, t / .001) * .28 * v
def woodblock(v=1.):
    t = tt(.12); x = (np.sin(2 * np.pi * 980 * t) + .5 * np.sin(2 * np.pi * 1630 * t)) * np.exp(-t / .018)
    return x * .4 * v
def thud(v=1.):   # the muted low pluck for a cross
    t = tt(.35); f = hz(45)
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / .09) + .3 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / .05)
    x[:int(.004 * SR)] += lp(rng.standard_normal(int(.004 * SR)), 1200) * .6
    return x * .6 * v
def pad(notes, d, v=1.):
    t = tt(d); x = np.zeros(len(t))
    for m in notes:
        for det in (-0.004, 0.004): x += np.sin(2 * np.pi * hz(m) * (1 + det) * t + rng.uniform(0, 6.28))
    env = np.minimum(1, t / 0.9) * np.minimum(1, (d - t) / 1.0)
    return lp(x, 1400) * env * .05 * v

# ---------------- the bed ----------------
bed = np.zeros((N, 2))
BEAT = 60 / 96; BAR = 4 * BEAT
CH = [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]]   # C Am F G
t0, t_end = C1['music'], C1['pull']
k = 0; t = t0
while t < t_end:
    ch = CH[k % 4]; d = min(BAR, t_end - t) + 1.0
    add(bed, pad(ch, d, 1.0), t, 1, 0)
    for b in range(4):                                     # one kalimba note a beat, up and down the chord
        tb = t + b * BEAT
        if tb >= t_end: break
        m = ch[[1, 2, 3, 2][b]] + 12
        add(bed, kalimba(m, 1.2, .32 if b else .4), tb, 1, [-.35, .15, .35, -.1][b])
    t += BAR; k += 1
add(bed, pad([48, 55, 60, 64, 67], DUR - t_end + 0.4, 1.3), t_end, 1, 0)        # the held C at the end

# ---------------- story notes ----------------
ev = np.zeros((N, 2))
PENTA = [72, 74, 76, 79, 81, 84]
for t, n in CUES:
    if n.startswith('note'):
        i = int(n[4:]); j = i % 10
        add(ev, kalimba(PENTA[min(j, 5)] + (0 if i < 10 else 2 if i < 20 else -3), 1.4, .9), t, 1, -.4 + .15 * j)
    elif n.startswith('wood'): add(ev, woodblock(.8), t, 1, -.2 + .1 * (int(n[4:]) % 10))
    elif n == 'check': add(ev, kalimba(76, 1.2, .8), t, 1, .3); add(ev, kalimba(79, 1.5, .9), t + .09, 1, .3)
    elif n == 'cross': add(ev, thud(.9), t, 1, .2)
    elif n == 'answer':
        for m, g in [(60, .6), (64, .5), (67, .5), (72, .7)]: add(ev, marimba(m, 2.2, g), t + .1, 1, 0)
        add(ev, glock(84, 2.0, .8), t + .12, 1, .1); add(ev, glock(91, 1.6, .45), t + .26, 1, .15)
    elif n == 'move': add(ev, glock(91, 1.4, .35), t + .7, 1, .2)
    elif n == 'done': add(ev, glock(84, 2.4, .6), t, 1, 0); add(ev, glock(91, 2.0, .4), t + .18, 1, .1)
bed = bed * .8 + S.room(bed, size=.4, mix=.3) * .2
ev = ev * .8 + S.room(ev, size=.3, mix=.3) * .2

def rms(x): y = x[np.abs(x).max(1) > 1e-4]; return float(np.sqrt(np.mean(y ** 2))) if len(y) else 1.
fo_r, be_r, ev_r = rms(foley), rms(bed), rms(ev)
mix = foley + bed * (fo_r / be_r) * db(-3) + ev * (fo_r / ev_r) * db(1)
mix = np.stack([limit(mix[:, c], .95) for c in range(2)], 1)
fade = int(.6 * SR); mix[int(DUR * SR) - fade:int(DUR * SR)] *= np.linspace(1, 0, fade)[:, None]
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out/mix.wav'), mix[:int(DUR * SR)].astype(np.float32), SR)
print('rms foley/bed/notes dB', *(round(20 * np.log10(x), 1) for x in (fo_r, be_r, ev_r)), 'peak', round(float(np.abs(mix).max()), 3))
