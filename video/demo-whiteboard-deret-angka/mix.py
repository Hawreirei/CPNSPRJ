"""Foley + a few synthesized notes → out/mix.wav. No voice. Every stroke makes its own marker sound,
shaped by the engine's hand-speed curve; pan follows the stroke's screen position.
Music: one marimba note per first difference (rising), a woodblock per +2, a held B for +11, a C-major
chord when 39 is written. A near-silence before the eraser."""
import sys, os, json, numpy as np, soundfile as sf
LIB = os.environ['LIB']; sys.path.insert(0, LIB)
from core.audio.sfx import SR, bp, lp, add, limit
from core.audio import sampler as S
HERE = os.path.dirname(os.path.abspath(__file__))
ev = json.load(open(os.path.join(HERE, 'events.json'))); E = ev['ev']; DUR = ev['dur']
rng = np.random.default_rng(7)
NS = int((DUR + 1) * SR)
fol, mus, room = (np.zeros((NS, 2), np.float32) for _ in range(3))
tt = lambda d: np.arange(int(d * SR)) / SR
db = lambda x: 10 ** (x / 20)

_band = {}
def band(n, lo, hi):
    k = (lo, hi)
    if k not in _band: _band[k] = bp(rng.standard_normal(SR * 6), lo, hi, 2).astype(np.float32)
    b = _band[k]; i = int(rng.integers(0, len(b) - n - 1)); return b[i:i + n]
def marker(dur, length, kind, pen, z=1.):
    d = max(.03, dur); n = int(d * SR); u = np.linspace(0, 1, n)
    v = 1 - .8 * np.cos(2 * np.pi * u)
    a = (v / 1.8) ** .8 * np.minimum(1, u * d / .006) * np.minimum(1, (1 - u) * d / .012)
    br = {'black': 1.0, 'orange': 1.12, 'blue': .92}.get(pen, 1.)
    x = (band(n, 2200 * br, 7500 * br) * (.55 + .45 * v / 1.8) + band(n, 500 * br, 1500 * br) * .45
         + bp((rng.random(n) < .004 * (1 + v)) * rng.standard_normal(n) * .8, 1500, 6000)) * a
    if length > 140 and rng.random() < .35:                       # the dry-erase squeak
        s0 = rng.uniform(.15, .5) * d; sd = min(d - s0, rng.uniform(.06, .14))
        if sd > .03:
            m = int(sd * SR); ts = np.arange(m) / SR; f = rng.uniform(1500, 2600) * br * (1 + .03 * np.sin(2 * np.pi * rng.uniform(7, 13) * ts))
            sq = (np.sin(2 * np.pi * np.cumsum(f) / SR) + .3 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * ts / sd) ** 1.5 * .3
            i0 = int(s0 * SR); x[i0:i0 + m] += sq[:len(x) - i0]
    k = int(.004 * SR); x[:k] += bp(rng.standard_normal(k), 2500, 6500) * np.linspace(1, 0, k) * 1.4
    return x * .32 * min(1.3, z ** .5)
def tap(z=1.):
    n = int(.03 * SR); return bp(rng.standard_normal(n), 1800, 6000) * np.exp(-tt(.03) / .004) * .36 * min(1.3, z ** .5)
def eraser(d):
    n = int(d * SR); t = tt(d)
    x = bp(rng.standard_normal(n), 250, 2600) * .6 + bp(rng.standard_normal(n), 2500, 6000) * .15
    return x * (.45 + .55 * np.abs(np.sin(np.pi * t / d * 5))) * np.minimum(1, t / .04) * np.minimum(1, (d - t) / .06) * .5
def whoosh(d, v=1.):
    t = tt(d); return bp(rng.standard_normal(len(t)), 300, 2400) * np.sin(np.pi * t / d) ** 2 * .3 * v
def cap_on():
    x = np.zeros(int(.2 * SR))
    for k, o in enumerate([0, .045]):
        i = int(o * SR); c = bp(rng.standard_normal(int(.006 * SR)), 2500, 9000) * np.linspace(1, 0, int(.006 * SR)); x[i:i + len(c)] += c * (1 - .4 * k)
        r = np.sin(2 * np.pi * 2600 * tt(.06)) * np.exp(-tt(.06) / .015) * .4; x[i:i + len(r)] += r
    return x * .7

# ── synthesized wooden instruments (no samples to download)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def marimba(m, d=1.4, v=1.):
    t = tt(d); f = hz(m)
    x = (np.sin(2 * np.pi * f * t) * np.exp(-t / .55) + .32 * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t / .1)
         + .1 * np.sin(2 * np.pi * 9.2 * f * t) * np.exp(-t / .03))
    k = int(.003 * SR); x[:k] += rng.standard_normal(k) * .3 * np.linspace(1, 0, k)
    return x * np.minimum(1, t / .002) * .5 * v
def glock(m, d=1.6, v=1.):
    t = tt(d); f = hz(m)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t / .7) + .25 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / .2)) * np.minimum(1, t / .001) * .28 * v
def woodblock(v=1.):
    t = tt(.12); x = (np.sin(2 * np.pi * 980 * t) + .5 * np.sin(2 * np.pi * 1630 * t)) * np.exp(-t / .018)
    x[:int(.002 * SR)] += rng.standard_normal(int(.002 * SR)) * .5
    return x * .45 * v

for e in E:
    ty, t, pan, z = e['type'], e['t'], e.get('pan', 0), e.get('z', 1)
    if ty in ('stroke', 'write', 'dash'): add(fol, marker(e['dur'], e['len'], ty, e.get('pen'), z), t, .8 if ty == 'write' else 1., pan)
    elif ty == 'tap': add(fol, tap(z), t, 1, pan)
    elif ty == 'erase': add(fol, eraser(e['dur']), t, 1.15, .25); add(fol, whoosh(.4, .5), t - .4, 1, .4)
    elif ty == 'capOn': add(fol, cap_on(), t, 1, .35)
    elif ty == 'note':
        m = [72, 74, 76, 79, 81, 83][e['k']]
        add(mus, marimba(m, v=.9 if e['k'] < 5 else 1.1), t, 1, -.3 + .12 * e['k'])
    elif ty == 'wood': add(mus, woodblock(.8 + .05 * e['k']), t, 1, -.2 + .1 * e['k'])
    elif ty == 'answer':
        ta = t + .32
        for m, g in [(60, .7), (64, .6), (67, .6), (72, .8)]: add(mus, marimba(m, 2.2, g), ta, 1, 0)
        add(mus, glock(84, 2.2, .9), ta + .02, 1, .1); add(mus, glock(91, 1.8, .5), ta + .14, 1, .15)
# pens arriving from their park spots
by = {}
for e in E:
    if e['type'] in ('stroke', 'write', 'tap'): by.setdefault(e['pen'], []).append(e)
for L in by.values():
    L.sort(key=lambda e: e['t'])
    add(fol, whoosh(.42, .4), L[0]['t'] - .42, 1, .4)
    for a, b in zip(L, L[1:]):
        if b['t'] - (a['t'] + a['dur']) > .75: add(fol, whoosh(.42, .4), b['t'] - .42, 1, .4)
# camera pushes and pulls: a soft air pass
for t0, d, v in [(0.45, .7, .5), (7.0, .45, .45), (8.85, .8, .55)]: add(fol, whoosh(d, v), t0, 1, 0)

# room tone, and the held breath 7.0–7.2 (music and foley tails dip)
tone = lp(rng.standard_normal(NS), 900) * .008 + lp(rng.standard_normal(NS), 180) * .01
room[:, 0] += tone; room[:, 1] += np.roll(tone, 311)
mus = mus * .8 + S.room(mus, size=.3, mix=.3) * .2
i0, i1 = int(6.98 * SR), int(7.2 * SR); f = int(.12 * SR)
for buf in (mus,): buf[i0:i0 + f] *= np.linspace(1, .15, f)[:, None]; buf[i0 + f:i1] *= .15

def rms(x): y = x[np.abs(x).max(1) > 1e-4]; return float(np.sqrt(np.mean(y ** 2))) if len(y) else 1.
fo_r, mu_r = rms(fol), rms(mus)
mix = fol + mus * (fo_r / mu_r) * db(-1) + room
mix = np.stack([limit(mix[:, c], .95) for c in range(2)], 1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out/mix.wav'), mix[:int(DUR * SR)].astype(np.float32), SR)
print('rms foley/music dB', round(20 * np.log10(fo_r), 1), round(20 * np.log10(mu_r), 1), 'peak', round(float(np.abs(mix).max()), 3))
