"""Sound for the 10 s Sketchnote demo → out/mix.wav. No voice: pen and marker foley follow the strokes on screen,
and a few synthesized notes carry the pattern (nothing is sampled or downloaded).
Score: the opening is pen sound only; one kalimba note per first difference, rising; a soft pizzicato per +2;
a held higher kalimba note for +11; a marimba chord with a glockenspiel when 39 is written.
Run from the library root with LIB set:  .venv/bin/python <project>/mix.py"""
import json, os, sys
import numpy as np, soundfile as sf
LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, bp, lp, hp, add, limit, click, whoosh

HERE = os.path.dirname(os.path.abspath(__file__))
EVJ = json.load(open(os.path.join(HERE, 'events.json'))); EV = EVJ['ev']; DUR = float(EVJ['dur'])
N = int((DUR + 0.5) * SR)
CUE = {e['name']: e['t'] for e in EV if e['type'] == 'cue'}
rng = np.random.default_rng(31)
tt = lambda d: np.arange(int(d * SR)) / SR
db = lambda x: 10 ** (x / 20)


def smooth(x, sec):
    k = max(1, int(sec * SR)); return np.convolve(x, np.ones(k) / k, 'same')


# ---------------- pen foley (driven by the strokes on screen) ----------------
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
# camera moves made of paper and air
for t0, d, g, pan in [(0.85, 0.5, 0.05, 0.0), (2.6, 0.45, 0.04, -0.3), (5.62, 0.5, 0.07, 0.4), (6.75, 0.55, 0.05, 0.0), (8.75, 0.8, 0.07, 0.0)]:
    add(foley, lp(whoosh(d, 1.0), 2500) * g, t0, 1.0, pan)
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
def pizz(m, d=0.7, v=1.):   # Karplus-Strong plucked string, damped
    f = hz(m); p = int(SR / f); n = int(d * SR)
    buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.993
    return lp(out, 2600) * np.exp(-np.arange(n) / SR / .22) * .5 * v
def marimba(m, d=2.2, v=1.):
    t = tt(d); f = hz(m)
    x = (np.sin(2 * np.pi * f * t) * np.exp(-t / .55) + .32 * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t / .1))
    return x * np.minimum(1, t / .002) * .5 * v
def glock(m, d=1.8, v=1.):
    t = tt(d); f = hz(m)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t / .7) + .25 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / .2)) * np.minimum(1, t / .001) * .28 * v

mus = np.zeros((N, 2))
for k, m in enumerate([72, 74, 76, 79, 81]):                 # +1 +3 +5 +7 +9: C D E G A, rising
    add(mus, kalimba(m, v=.85 + .05 * k), CUE[f'd{k}'], 1, -.4 + .2 * k)
for k in range(5):                                            # the +2 under each pair: same pizzicato G
    add(mus, pizz(55, v=.8 + .04 * k), CUE[f'w{k}'], 1, -.3 + .15 * k)
add(mus, kalimba(84, 2.0, 1.05), CUE['d5'], 1, .45)             # +11: the next step, a C an octave up
add(mus, kalimba(76, 1.6, .5), CUE['d5'] + .12, 1, .45)
ta = CUE['answer']
for m, g in [(48, .55), (60, .7), (64, .6), (67, .6), (72, .8)]: add(mus, marimba(m, 2.4, g), ta, 1, 0)
add(mus, glock(84, 2.2, .9), ta + .02, 1, .1); add(mus, glock(91, 1.8, .5), ta + .16, 1, .15)
add(mus, glock(96, 1.4, .35), CUE['done'] - .05, 1, .3)
mus = mus * .8 + S.room(mus, size=.3, mix=.3) * .2

def rms(x): y = x[np.abs(x).max(1) > 1e-4]; return float(np.sqrt(np.mean(y ** 2))) if len(y) else 1.
fo_r, mu_r = rms(foley), rms(mus)
mix = foley + mus * (fo_r / mu_r) * db(-1)
mix = np.stack([limit(mix[:, c], .95) for c in range(2)], 1)
fade = int(.25 * SR); mix[int(DUR * SR) - fade:int(DUR * SR)] *= np.linspace(1, 0, fade)[:, None]
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out/mix.wav'), mix[:int(DUR * SR)].astype(np.float32), SR)
print('rms foley/music dB', round(20 * np.log10(fo_r), 1), round(20 * np.log10(mu_r), 1), 'peak', round(float(np.abs(mix).max()), 3))
