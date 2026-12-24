# Trilha, efeitos e mixagem do filme: python3 filme_som.py planos.json voz.wav saida.wav
# Tudo é sintetizado aqui: caixinha de música, cordas, sanfona, zabumba e os sons de cada cena.
import json, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
F = json.load(open(sys.argv[1])); SR = 48000; ini = {}; t = 0
for n, d, *_ in F['planos']: ini[n] = t; t += d
TOT = t; N = int((TOT + .5) * SR); mus = np.zeros((N, 2)); efe = np.zeros((N, 2)); rng = np.random.default_rng(5); hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def poe(b, s, t0, v=1, pan=0):
    i = int(t0 * SR)
    if i < 0: s = s[-i:]; i = 0
    s = s[:max(0, N - i)]
    b[i:i + len(s), 0] += s * v * np.sqrt((1 - pan) / 2) * 1.41; b[i:i + len(s), 1] += s * v * np.sqrt((1 + pan) / 2) * 1.41
T = lambda d: np.arange(int(d * SR)) / SR
filt = lambda s, f, tipo='lowpass', o=2: sosfilt(butter(o, f, tipo, fs=SR, output='sos'), s)
env = lambda n, a, r: np.minimum(1, np.minimum(np.arange(n) / SR / a, (n - np.arange(n)) / SR / r))
def caixinha(n, d=2.2): x = T(d); f = hz(n); return (np.sin(6.283 * f * x) * np.exp(-x * 2.6) + .35 * np.sin(6.283 * f * 3.01 * x) * np.exp(-x * 7) + .16 * np.sin(6.283 * f * 6.2 * x) * np.exp(-x * 16)) * np.minimum(1, x / .003)
def cordas(n, d, a=.5, r=.7, corte=1700): x = T(d); f = hz(n); s = sum(((x * f * (1 + k) + p) % 1) * 2 - 1 for k, p in ((-.0032, .1), (0, .5), (.0036, .8))) / 3; return filt(s * (1 + .08 * np.sin(6.283 * 5.2 * x)), corte) * env(len(x), a, r)
def sanfona(n, d): x = T(d); f = hz(n); s = np.sign(np.sin(6.283 * f * x)) * .5 + np.sign(np.sin(6.283 * f * 1.006 * x)) * .5; return filt(s, 2400) * env(len(x), .02, .06) * (.85 + .15 * np.sin(6.283 * 6 * x))
def pluca(n, d=.9): x = T(d); f = hz(n); return sum(np.sin(6.283 * f * k * x) / k ** 1.3 * np.exp(-x * (3.5 + k * 1.6)) for k in range(1, 7)) * np.minimum(1, x / .002)
def zab(v=1): x = T(.4); return np.sin(6.283 * (52 * x + 46 / 22 * (1 - np.exp(-22 * x)))) * np.exp(-x * 9)
def ruido(d, a, b, r=8): x = T(d); return filt(rng.standard_normal(len(x)), (a, b), 'bandpass') * np.exp(-x * r)
def sopro(d, f0, f1): # varrida de vento
    n = int(d * SR); s = rng.standard_normal(n); o = np.zeros(n); k = 12
    for i in range(k): f = f0 * (f1 / f0) ** (i / (k - 1)); w = np.clip(1 - np.abs(np.linspace(0, k - 1, n) - i), 0, 1); o += filt(s, (f * .7, f * 1.4), 'bandpass') * w
    return o * np.sin(np.linspace(0, np.pi, n)) ** 1.5
def acorde(ns, t0, d, v=.055, corte=1700, a=.5): [poe(mus, cordas(n, d + .5, a, .8, corte), t0, v, p) for n, p in zip(ns, (-.5, .1, .5, -.2, .3))]
b0 = 60 / 88
# encanto: caixinha de música em ré maior
fim1 = ini['ravi']; prog = [[50, 57, 62, 66], [55, 62, 67, 71], [57, 61, 64, 69], [50, 57, 62, 66]]; c = b0 * 3; i = 0
while i * c < fim1 - .2: acorde(prog[i % 4], i * c, min(c, fim1 - i * c)); i += 1
mel = [81, 0, 78, 74, 0, 78, 79, 0, 83, 86, 0, 83, 81, 0, 85, 88, 0, 85, 86, 0, 0]; [poe(mus, caixinha(n), .25 + k * b0 / 1.5, .15, (k % 3 - 1) * .4) for k, n in enumerate(mel) if n and .25 + k * b0 / 1.5 < fim1 - .3]
# noite: baixo grave e notas soltas que descem
a, b = ini['ravi'], ini['acorda']; d = b - a; acorde([38, 45, 50, 53], a, d * .5, .085, 700, .25); acorde([34, 41, 50, 55], a + d * .5, d * .5, .075, 800); x = T(d); poe(mus, np.sin(6.283 * hz(26) * x) * env(len(x), .3, .8), a, .13)
[poe(mus, caixinha(n, 2.8), a + .9 + k * (d - 1.4) / 9, .10, (-1) ** k * .5) for k, n in enumerate([86, 82, 81, 77, 74, 73, 74, 70, 69])]
# praia, avó e irmão: cordas mornas
ps = [('acorda', [43, 55, 58, 62]), ('ninguem', [41, 53, 57, 60]), ('avo', [45, 52, 55, 61]), ('bento', [50, 57, 62, 66]), ('mao', [55, 59, 62, 67])]
for (n, ac), prox in zip(ps, ('ninguem', 'avo', 'bento', 'mao', 'verm')): acorde(ac, ini[n], ini[prox] - ini[n], .065)
[poe(mus, pluca(n), ini['acorda'] + .3 + k * .42, .09, .3) for k, n in enumerate([62, 67, 70, 74, 70, 67, 65, 69, 72, 69, 65]) if .3 + k * .42 < ini['avo'] - ini['acorda']]
[poe(mus, caixinha(n), ini['bento'] + .1 + k * b0 / 2, .13, (k % 3 - 1) * .4) for k, n in enumerate([74, 78, 81, 86, 0, 85, 83, 81, 83, 0, 79, 74, 79, 83, 86, 91]) if n and .1 + k * b0 / 2 < ini['verm'] - ini['bento'] - .2]
# aventura: baião
a, b = ini['verm'], ini['quem']; q = 60 / 126 / 4; ac = [[50, 62, 66, 69], [55, 62, 67, 71], [57, 61, 64, 69], [50, 62, 66, 69], [47, 59, 62, 66], [55, 62, 67, 71], [57, 61, 64, 69]]; ml = [74, 0, 78, 81, 0, 79, 78, 0, 76, 0, 74, 0, 76, 78, 0, 0, 79, 0, 83, 86, 0, 83, 81, 0, 79, 0, 78, 0, 76, 0, 0, 0]
for k in range(int((b - a - .15) / q)):
    t0 = a + k * q; s = k % 16; A = ac[k // 16 % 7]; duro = t0 >= ini['duelo']; A = [n - (12 if duro and n == A[0] else 0) for n in A]
    if s in (0, 3, 8, 11): poe(mus, zab(), t0, .42 if s in (0, 8) else .26)
    poe(mus, ruido(.09 if s % 4 == 2 else .035, 6500, 11000, 40), t0, .10 if s % 4 == 2 else .045, .4)
    if s % 4 == 2: [poe(mus, sanfona(n, q * 1.5), t0, .035, -.3) for n in A[1:]]
    if s in (0, 6, 10): poe(mus, pluca(A[0] - 12, .5), t0, .22)
    m = ml[k % 32]
    if m: poe(mus, sanfona(m, q * 2.1), t0, .055, .15); poe(mus, pluca(m, .5), t0, .10, .15)
for j, A in enumerate(ac):
    if a + j * 16 * q < b: acorde(A, a + j * 16 * q, min(16 * q, b - a - j * 16 * q), .035, 2200, .08)
# quem ela é: a banda some e fica só um acorde que sobe, com a caixinha girando junto das estrelas
a, d = ini['quem'], ini['lado'] - ini['quem']; acorde([43, 55, 59, 62, 66], a, d, .075, 2100, .12); [poe(mus, caixinha(n, 2.4), a + .08 + k * d / 11, .10 + k * .004, (k % 3 - 1) * .6) for k, n in enumerate([67, 71, 74, 78, 79, 83, 86, 90, 91, 95])]; poe(mus, pluca(31, 2), a, .3)
# final: tema grande e calmo, resolve no título
a, tt = ini['lado'], ini['juntos'] + F['titulo']; tit = tt - a; d = tit / 2; acorde([47, 54, 59, 62, 66], a, d, .055); acorde([55, 59, 62, 67, 71], a + d, d, .06); acorde([50, 57, 62, 66, 74], tt, TOT - tt - .6, .075, 2400, .3); poe(mus, pluca(38, 2.5), tt, .3)
[poe(mus, caixinha(n, 2.8), a + .3 + k * (tit - .3) / 9, .13, (k % 3 - 1) * .4) for k, n in enumerate([74, 78, 83, 81, 78, 79, 83, 86, 85])]; [poe(mus, caixinha(n, 3.5), tt + k * .13, .15, (k % 3 - 1) * .5) for k, n in enumerate([74, 78, 81, 86, 90, 93])]
# efeitos
plin = lambda t0, n=86, v=.16, p=0: (poe(efe, caixinha(n, 1.6), t0, v, p), poe(efe, caixinha(n + 7, 1.4), t0 + .07, v * .7, p))
D = {n: d for n, d, *_ in F['planos']}; plin(ini['ceu'] + .55, 86, .22); c = ini['ceu'] + 1.15; w = D['ceu'] - 1.15 - .62; poe(efe, sopro(w, 2400, 500), c, .10)
[poe(efe, caixinha(98 - k * 2 + (k % 2) * 5, .9), c + k * w / 14, .035 + k * .003, (k % 3 - 1) * .5) for k in range(14)]; plin(c + w, 81, .24); poe(efe, zab(), c + w, .3)
# emendas entre planos: cada passagem tem o seu som
for (n, d, *r) in F['planos']:
    e, m = (r + ['', 0])[:2]; o = ini[n] + d; m /= 24
    if e == 'estrela': poe(efe, sopro(m + .25, 500, 3200), o - .05, .26); plin(o + m * .4, 88, .13)
    if e == 'tinta': poe(efe, sopro(m + .1, 900, 3000), o - .04, .34); poe(efe, ruido(m, 700, 2600, 5), o, .10)
    if e == 'chicote': poe(efe, sopro(m + .16, 700, 4200), o - .05, .42)
    if e == 'corte': x = T(1.1); poe(efe, sopro(.3, 1500, 6500), o - .06, .5); poe(efe, sum(np.sin(6.283 * f * x) * np.exp(-x * k) for f, k in ((2890, 6), (4310, 8), (6120, 11))) * .3, o + .03, .16); poe(efe, zab(), o + .05, .5)
    if e == 'clarao': poe(efe, sopro(m + .5, 400, 1500), o - .1, .12)
r = ini['ravi']; poe(efe, sopro(.5, 700, 4200), r + .62, .55); poe(efe, zab(), r + .85, .5)
for k in range(16): o = r + .9 + k * (D['ravi'] - 2.1) / 16; x = T(.35); poe(efe, np.sin(6.283 * (900 + 60 * (k * 7 % 5)) * x * (1 - x * .9)) * np.exp(-x * 13), o, .075, (k * 5 % 7 - 3) / 4)
for k in range(4): o = ini['nomes'] + .55 + k * (D['nomes'] - 1.5) / 4; poe(efe, sopro(.6, 2600, 700), o, .10, -.2); poe(efe, caixinha(74 - k * 2, 1.2), o, .10)
for k in range(3): poe(efe, sopro(2.6, 500, 1500), ini['acorda'] - .3 + k * 1.4, .10, (-1) ** k * .5)
poe(efe, caixinha(79, 1.2), ini['acorda'] + .82, .08)
b = ini['bento']; [poe(efe, ruido(.07, 300, 1400, 45), b + k * .17, .22) for k in range(int(D['bento'] * .55 / .17))]; plin(b + D['bento'] * .55, 81, .12)
m = ini['mao'] + .45; w = min(1.7, D['mao'] * .55); [poe(efe, ruido(.10, 2200, 6000, 14), m + k * .125, .13 * (.6 + .4 * (k % 2))) for k in range(int(w / .125))]; plin(m + w, 83, .12)
v = ini['verm']; [poe(efe, ruido(.06, 250, 1200, 50), v + k * .16, .25) for k in range(int((D['verm'] - .75) / .16))]; poe(efe, sopro(.4, 500, 2200), v + D['verm'] - .78, .22); plin(v + D['verm'] - .43, 86, .2)
poe(efe, sopro(D['azul'], 500, 1300), ini['azul'], .16); plin(ini['azul'] + D['azul'] - .4, 88, .15)
g = ini['amar']; poe(efe, sopro(.34, 1200, 5200), g + .2, .5); poe(efe, zab(), g + .42, .7); poe(efe, ruido(.3, 500, 3000, 14), g + .42, .5); plin(g + .62, 90, .2)
u = ini['duelo']; tc = u + D['duelo'] * .4; poe(efe, sopro(.45, 800, 4200), tc - .4, .4); x = T(1.6); poe(efe, sum(np.sin(6.283 * f * x) * np.exp(-x * k) for f, k in ((2130, 5), (3170, 6), (4480, 8), (5930, 11), (1240, 7))) * .3, tc, .22); poe(efe, zab(), tc, .9); poe(efe, ruido(.25, 1500, 7000, 18), tc, .5)
for k in range(12): poe(efe, caixinha(81 + [0, 2, 5, 7, 9, 12][k % 6], 1.3), ini['lado'] + .5 + k * (D['lado'] - .9) / 12, .055, (k * 5 % 7 - 3) / 3.5)
[poe(efe, ruido(.12, 2000, 5200, 12), tt + k * .14, .07) for k in range(14)]
# sala: eco curto na trilha e nos efeitos
x = T(1.5); ir = np.stack([rng.standard_normal(len(x)) * np.exp(-x * 4.2) for _ in (0, 1)], 1); ir = np.stack([filt(ir[:, c], (250, 5200), 'bandpass') for c in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); molha = lambda b, k: b + k * np.stack([fftconvolve(b[:, c], ir[:, c])[:N] for c in (0, 1)], 1); mus = molha(mus, .32); efe = molha(efe, .22)
# voz: limpa o grave, aproxima os níveis e abre espaço na trilha enquanto ele fala
vz, sr = sf.read(sys.argv[2]); vz = vz if vz.ndim == 1 else vz.mean(1); vz = resample_poly(vz, SR, sr) if sr != SR else vz; vz = filt(vz, 75, 'highpass'); vz = vz + .08 * filt(vz, (2200, 5200), 'bandpass', 1); V = np.zeros(N); V[:min(N, len(vz))] = vz[:N]
nivel = lambda s, a: np.sqrt(np.maximum(1e-9, fftconvolve(s ** 2, np.ones(int(a * SR)) / (a * SR), 'same'))); g = nivel(V, .35); ref = np.percentile(g[g > g.max() * .15], 60); V *= np.where(g > ref * .12, (ref / np.maximum(g, ref * .35)) ** .15, 1); V *= .135 / np.sqrt((V[g > ref * .3] ** 2).mean())
fala = np.clip(fftconvolve((nivel(V, .05) > .02).astype(float), np.hanning(int(.5 * SR)) / np.hanning(int(.5 * SR)).sum(), 'same'), 0, 1); mus *= (1.2 - .72 * fala)[:, None]; efe *= (1.1 - .45 * fala)[:, None]
s = mus + efe + V[:, None] * 1.0 + .035 * np.stack([fftconvolve(V, ir[:, c])[:N] for c in (0, 1)], 1); k = int(.55 * SR); fim = int(TOT * SR); s[fim - k:fim] *= np.linspace(1, 0, k)[:, None] ** 1.5; s = s[:fim]
m = np.abs(s); s = np.where(m > .6, np.sign(s) * (.6 + .35 * np.tanh((m - .6) / .35)), s); # só os picos são segurados
s *= .89 / np.abs(s).max(); sf.write(sys.argv[3], s, SR, subtype='PCM_16'); print('som', round(TOT, 2), 's; pico', round(np.abs(s).max(), 2))
