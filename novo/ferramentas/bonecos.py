"""Personagens com esqueleto: esculpe por volumes na pose de origem do esqueleto (dados/*.glb), dá
pesos de osso a cada vértice e grava esculturas/bonecos.bin + .json.
uso: python3 bonecos.py [nomes]      (CACHE=arquivo guarda o que não mudou)"""
import sys, os, json, pickle
from multiprocessing import Pool
import numpy as np
from escultor import *
from modelos import estrela5

CREME, OURO = '#fff3dc', '#f7b92e'
ROUPA, SAPATO = 20, 40  # somados à técnica: partes que trocam com a roupa
# juntas na pose de origem (m): nome: (posição, fim)
def esq(d):
    r = {}
    for l, s in (('Left', 1), ('Right', -1)):
        a = [np.array([d['cx'] + s * x, y, z]) for x, y, z in d['braco']]; b = [np.array([d['cx'] + s * x, y, z]) for x, y, z in d['perna']]
        r[l + 'Shoulder'] = (a[0], a[1]); r[l + 'Arm'] = (a[1], a[2]); r[l + 'ForeArm'] = (a[2], a[3]); r[l + 'Hand'] = (a[3], a[3] + (a[3] - a[2]) * .5)
        r[l + 'UpLeg'] = (b[0], b[1]); r[l + 'Leg'] = (b[1], b[2]); r[l + 'Foot'] = (b[2], b[3]); r[l + 'ToeBase'] = (b[3], b[3] + np.array([0, 0, .06]))
    t = [np.array([d['cx'], y, z]) for y, z in d['tronco']]
    for i, n in enumerate(['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head']): r[n] = (t[i], t[i + 1])
    for n, q in d.get('cabelo', {}).items():
        for i in range(3): r[f'Cabelo{n}{i + 1}'] = (np.array(q[i]), np.array(q[i + 1]))
    return r
NARA = esq(dict(cx=.005, tronco=[(.768, -.007), (.852, -.007), (.946, -.007), (1.039, -.015), (1.166, -.003), (1.242, .002), (1.6, .0)],
    braco=[(.042, 1.115, -.024), (.17, 1.132, -.024), (.241, .954, -.01), (.364, .771, .024)], perna=[(.085, .717, -.007), (.085, .386, -.024), (.085, .098, -.041), (.085, .022, .078)],
    cabelo=dict(C=[(.005, 1.344, -.092), (.005, 1.174, -.185), (.005, 1.005, -.202), (.005, .87, -.21)], L=[(.115, 1.344, -.058), (.183, 1.174, -.1), (.191, 1.005, -.109), (.195, .87, -.11)], R=[(-.105, 1.344, -.058), (-.173, 1.174, -.1), (-.181, 1.005, -.109), (-.185, .87, -.11)])))
RAVI = esq(dict(cx=.005, tronco=[(.886, -.041), (.963, -.041), (1.064, -.041), (1.166, -.049), (1.386, -.058), (1.449, -.044), (1.8, -.04)],
    braco=[(.051, 1.302, -.058), (.203, 1.296, -.066), (.326, 1.073, -.073), (.457, .861, -.02)], perna=[(.11, .844, -.041), (.125, .462, -.015), (.127, .086, -.075), (.127, .022, .036)]))
OSSOS = {id(NARA): NARA, id(RAVI): RAVI}

def pesos(E, nomes, pot=7, folga=.012):
    """pesos pela distância a cada osso permitido"""
    def f(p):
        W = {}
        for n in nomes:
            a, b = E[n]; ab = b - a; t = np.clip((p - a) @ ab / (ab @ ab), 0, 1); W[n] = 1 / (np.linalg.norm(p - a - t[:, None] * ab, axis=1) + folga) ** pot
        s = sum(W.values()); return {n: w / s for n, w in W.items()}
    return f
def rigido(n):
    f = lambda p: {n: np.ones(len(p))}
    f.osso = n; return f
def suave(a, b, v): v = np.clip((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v)
def saia(y0, y1, forca=.75, larg=.09):
    """saia: presa no quadril, embaixo acompanha as pernas"""
    def f(p):
        k = suave(y0, y1, p[:, 1]) * forca; l = suave(-larg, larg, p[:, 0] - .005); m = suave(.42, .2, p[:, 1]) * .7
        return {'Hips': 1 - k, 'LeftUpLeg': k * l * (1 - m), 'RightUpLeg': k * (1 - l) * (1 - m), 'LeftLeg': k * l * m, 'RightLeg': k * (1 - l) * m}
    return f
TRONCO = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck']
def bracos(l): return [l + 'Shoulder', l + 'Arm', l + 'ForeArm', l + 'Hand']
def pernas(l): return [l + 'UpLeg', l + 'Leg', l + 'Foot', l + 'ToeBase']

def cone_ondas(y0, y1, r0, r1, n=9, amp=.018, ach=.88, cz=0., esp=.012, pot=1.4):
    """saia franzida: casca de cone com gomos que crescem para a barra"""
    def f(p):
        q = p - np.array([.005, 0, cz]); q = np.stack([q[:, 0], q[:, 1], q[:, 2] / ach], 1); a = np.arctan2(q[:, 2], q[:, 0]); d = np.hypot(q[:, 0], q[:, 2]); t = np.clip((y1 - q[:, 1]) / (y1 - y0), 0, 1)
        R = r1 + (r0 - r1) * (1 - (1 - t) ** pot) + amp * t * np.cos(a * n); s = np.abs(d - R) * .82 - esp; y = np.maximum(q[:, 1] - y1, y0 - q[:, 1]) - .004
        return np.maximum(s, y) * .85
    f.cx = (np.array([.005, (y0 + y1) / 2, cz]), max(r0 + amp + .03, (y1 - y0) / 2 + .03) * 1.05); return f
def fita(pts, r0, r1, ach=1.0):
    """mecha: cápsulas encadeadas, afinando"""
    P = [np.array(q, float) for q in pts]; n = len(P) - 1; fs = [caps(P[i], P[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n) for i in range(n)]
    def f(p):
        d = fs[0](p)
        for g in fs[1:]: e = g(p); h = np.clip(.5 + .5 * (d - e) / .02, 0, 1); d = d + (e - d) * h - .02 * h * (1 - h)
        return d
    A = np.array(P); f.cx = ((A.min(0) + A.max(0)) / 2, float(np.linalg.norm(A.max(0) - A.min(0)) / 2 + max(r0, r1))); return f
def curva(pts, n=9):
    P = np.array(pts, float); P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); r = []
    for i in range(1, len(P) - 2):
        for k in range(n // (len(P) - 3) + 1):
            t = k / (n // (len(P) - 3) + 1); a, b, c, d = P[i - 1:i + 3]; r.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return r + [P[-2]]
def pe(nome, alvo, w, **k):  # peça com pesos
    p = Peca(nome, alvo, **k); p.w = w; return p
def mistura(a, b, k):
    f = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float); return '#%02x%02x%02x' % tuple(int(v) for v in f(a) * (1 - k) + f(b) * k)
def barra(p, y, h, cor, borda=.002): p.tinta(lambda q: np.abs(q[:, 1] - y) - h, cor, LISO, 1, borda)
def coracao(x, y, r):
    def f(q): X, Y = np.abs(q[:, 0] - x) / r, (q[:, 1] - y) / r; return np.maximum((np.hypot(X, Y * 1.15 - .75 * np.sqrt(X + .02)) - 1) * r * .6, .02 - q[:, 2])
    return f
def costura(p, a, b, n, c=CREME, r=.0032, k=.55):
    a, b = np.array(a, float), np.array(b, float)
    for i in range(n): p.tinta(caps(a + (b - a) * i / n, a + (b - a) * (i + k) / n, r), c, LISO, 1, .0015)
def frente(p, x, y, z0=.6, z1=-.3):
    """z da superfície vista de frente em (x, y)"""
    z = np.linspace(z0, z1, 1800); d = p.campo(np.stack([np.full(1800, x), np.full(1800, y), z], 1)); i = np.argmax(d < 0); return z[i] if d[i] < 0 else 0.
def laco(p, c, e, corL, tec, g=(0, 0, 0), k=.006, pontas=True):
    """laço de pano: duas alças com vinco e boca, pontas e nó"""
    R = rot(*g); q = lambda v: np.array(c) + R @ (np.array(v, float) * e)
    for s in (-1, 1):
        G = (g[0], g[1], g[2] + s * 16)
        p.mais(elip(q((s * .98, .16, 0)), (.86 * e, .56 * e, .34 * e), G), corL, .02 * e, tec, 5).mais(elip(q((s * .5, .06, 0)), (.5 * e, .3 * e, .26 * e), G), corL, .1 * e, tec, 5)
        p.menos(caps(q((s * .35, .1, .36)), q((s * 1.25, .3, .4)), .1 * e, .15 * e), .1 * e)
        if pontas: p.mais(caps(q((s * .15, -.2, -.05)), q((s * .5, -1.0, 0)), .16 * e, .3 * e), corL, .05 * e, tec, 5)
    p.mais(elip(q((0, 0, .06)), (.28 * e, .34 * e, .32 * e), g), corL, k, tec, 5)
def mecha(pts, w, e, eixo, n=16, ponta=.45, vinco=0.):
    """mecha de cabelo achatada: larga na raiz, pontuda no fim, com um vinco no meio. eixo: centro da cabeça"""
    P = np.array(curva(pts, n)); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; L /= L[-1]
    T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; O = P - np.asarray(eixo, float); O[:, 1] *= np.clip((P[:, 1] - eixo[1]) / .1, 0, 1); O -= (O * T).sum(1)[:, None] * T; O /= np.maximum(np.linalg.norm(O, axis=1), 1e-6)[:, None]; B = np.cross(T, O)
    K = np.where(L < ponta, 1 - .25 * np.clip(1 - L / .2, 0, 1) ** 2, 1 - .97 * np.clip((L - ponta) / (1 - ponta), 0, 1) ** 1.7)
    def f(p):
        if len(p) > 9000: return np.concatenate([f(p[i:i + 9000]) for i in range(0, len(p), 9000)])
        a = P[:-1]; ab = P[1:] - a; t = np.clip(np.einsum('pij,ij->pi', p[:, None] - a, ab) / (ab * ab).sum(1), 0, 1); D = np.linalg.norm(p[:, None] - a - t[..., None] * ab, axis=2); i = D.argmin(1); r = np.arange(len(p)); t = t[r, i][:, None]
        m = lambda A: A[i] * (1 - t) + A[i + 1] * t
        q = p - m(P); k = m(K[:, None])[:, 0]; W = w * k + 1e-4; E = e * (.3 + .7 * k) + 1e-4; s = (q * m(B)).sum(1); o = (q * m(O)).sum(1); l = (q * m(T)).sum(1)
        o = o + s * s / W * .22 + vinco * E * np.exp(-(s / (W * .22)) ** 2)
        k0 = np.sqrt((s / W) ** 2 + (o / E) ** 2 + (l / E) ** 2); return (k0 - 1) * np.minimum(E, W) * .8
    f.cx = ((P.min(0) + P.max(0)) / 2, float(np.linalg.norm(P.max(0) - P.min(0)) / 2 + w * 1.1)); return f
def nuca(c, r):
    """ponto na calota do cabelo por azimute (0 = frente, + = esquerda dela) e altura"""
    c, r = np.array(c, float), np.array(r, float); return lambda az, el, k=1.: c + r * k * np.array([np.sin(az) * np.cos(el), np.sin(el), np.cos(az) * np.cos(el)])
def pregas(f, amp, n, y0, y1, fase=0., cx=.005, cz=0.):
    """dobras de pano: vincos em volta do corpo, mais fundos perto de y1"""
    def g(p): a = np.arctan2(p[:, 0] - cx, p[:, 2] - cz); return (f(p) + amp * suave(y0, y1, p[:, 1]) * (np.abs(np.sin(a * n / 2 + fase + .5 * np.sin(p[:, 1] * 19))) - .6)) * .9
    g.cx = (f.cx[0], f.cx[1] + amp * 2); return g
def clareia(p, y0, y1, corA, tec=CABELO, esc=1.6): m = (y0 + y1) / 2; p.tinta(lambda q: q[:, 1] - m, corA, tec, esc, abs(y1 - y0) / 2); return p
def cabeca(p, c, r, pele, olho, nariz=.02, boch='#d9553f', forca=.3, queixo=1., mand=1., orelha=.045, asa=.62, pte=0., ponta=0.):
    """cabeça de cartum: crânio largo, mandíbula, queixo opcional, nariz e orelhas soltos do volume"""
    x, y, z = c; a, b, d = r
    p.mais(elip((x, y + b * .07, z - d * .04), (a, b * .94, d * .96)), pele, .02, PELE).mais(elip((x, y - b * .45, z + d * .08), (a * .8 * mand, b * .5, d * .8)), pele, .1, PELE)
    if ponta: p.mais(elip((x, y - b * (.86 + .12 * ponta), z + d * .42), (a * .2, b * .22, d * .26)), pele, .075, PELE)
    yn = y - b * .36; zn = frente(p, x, yn); p.mais(elip((x, yn, zn + nariz * .3), (nariz * .8, nariz * .62, nariz * (1.05 + pte))), pele, .004, PELE)
    for s in (-1, 1): o = np.array((x + s * a * 1.0, y - b * .16, z - .01)); p.mais(elip(o, (orelha * .5, orelha, orelha * .75), (0, s * -22, s * -10)), pele, .005, PELE)
    return p
def mao(p, E, l, pele, r=.034, k=1.0, tec=PELE):
    """mão com palma, três dedos em dois gomos e polegar"""
    s = 1 if l == 'Left' else -1; h = E[l + 'Hand'][0]; d = E[l + 'Hand'][1] - h; d = d / np.linalg.norm(d); f = np.array([0, 0, 1.]); f = f - d * (f @ d); f /= np.linalg.norm(f); c = np.cross(d, f); u = np.stack([c, d, f], 1)
    q = _elip_eixos(h + d * .034 * k, (r * .62, r * 1.12, r * 1.02), u); p.mais(q, pele, .022, tec)
    for i in (-1, 0, 1): L = (.92 if i else 1.) * k; b = h + d * .056 * k + f * i * r * .66; p.mais(fita([b, b + d * .03 * L + c * s * -.002, b + d * .054 * L + c * s * -.012, b + d * .068 * L + c * s * -.024], r * .39, r * .33), pele, .007, tec)
    b = h + d * .012 * k + f * r * .75; p.mais(fita([b, b + d * .018 + f * .022, b + d * .042 + f * .03 + c * s * -.008], r * .42, r * .36), pele, .012, tec)
def _elip_eixos(c, r, u):
    r = np.array(r, float); c = np.array(c, float)
    def f(p): q = (p - c) @ u; k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / (r * r), axis=1); return k0 * (k0 - 1) / np.maximum(k1, 1e-9)
    f.cx = (c, float(r.max())); return f
def coracaoRelevo(c, r, e=.007, g=None):
    c = np.array(c, float); R = rot(*g) if g else np.eye(3)
    def f(p): q = (p - c) @ R; X, Y = np.abs(q[:, 0]) / r, q[:, 1] / r + .12; h = (np.hypot(X, Y * 1.12 - .72 * np.sqrt(X + .015)) - 1) * r * .55; w = np.stack([h + e * .7, np.abs(q[:, 2]) - e * .3], 1); return np.linalg.norm(np.maximum(w, 0), axis=1) + np.minimum(w.max(1), 0) - e * .7
    f.cx = (c, r * 1.5); return f
def perna(E, l, g, pele, coxa, joelho, canela, torn):
    L, K, P = E[l + 'UpLeg'][0], E[l + 'Leg'][0], E[l + 'Foot'][0]; x = P[0]; g.mais(caps(L, K, coxa, joelho), pele, .01, PELE).mais(caps(K, (x, .1, -.03), joelho * .97, torn), pele, .02, PELE).mais(elip(K * .62 + np.array([x, .1, -.03]) * .38 + np.array([0, 0, -.012]), (canela, .085, canela)), pele, .04, PELE); return x, K

M = {}
def modelo(f): M[f.__name__] = f; return f

@modelo
def nara():
    E, r, X = NARA, [], .005; pele, cab, luz = '#c08a70', '#74401f', '#b06a3c'; lil, tom, esc_ = '#a98bf0', '#ef5a8f', '#7c5fd0'
    C, R = (X, 1.452, .012), (.2, .206, .19)
    h = pe('cabeca', 4600, rigido('Head'), passo=.0056); cabeca(h, C, R, pele, (.083, 1.44), .02, mand=1.12, orelha=.04)
    r.append(h)
    CC, CR = (X, 1.5, -.028), (.226, .206, .218); N = nuca(CC, CR); eixo = (X, 1.45, -.03); w0 = pesos(E, ['Head'] + ['Cabelo' + a + b for a in 'CLR' for b in '123'], 5, .02)
    def w(p):  # a calota não mexe; só o comprimento balança
        W = w0(p); k = suave(1.42, 1.22, p[:, 1]) * suave(.2, .06, p[:, 2]); W = {n: v * k for n, v in W.items()}; W['Head'] += 1 - k; return W
    c = pe('cabelo', 6400, w, passo=.0078); c.mais(elip(CC, np.array(CR) * .965), cab, .01, CABELO, 1.6).menos(elip((X, 1.385, .2), (.176, .172, .16)), .02).mais(elip((X, 1.25, -.1), (.165, .24, .075)), cab, .05, CABELO, 1.6)
    M_ = lambda pts, wd, e=.026, **k: c.mais(mecha(pts, wd, e, eixo, **k), cab, .005, CABELO, 1.6)
    for i, a in enumerate(np.linspace(1.62, 4.66, 6)):  # comprimento em ondas largas, de ponta aguda
        s, co = np.sin(a), np.cos(a); o = (-1) ** i; y = 1.0 + .05 * (i % 2)
        M_([N(.35 + (a - .35) * .55, 1.18, .98), N(a, .7, 1.03), N(a, .1, 1.06), (X + s * .25, 1.31, -.03 + co * .215), (X + s * .235 + o * .02, 1.17, -.05 + co * .21), (X + s * .27 + o * .03, y + .05, -.06 + co * .235), (X + s * .32 + o * .02, y, -.07 + co * .28)], .098, .046, n=18, ponta=.62)
    for s in (-1, 1):  # mechas que emolduram o rosto
        M_([N(s * 1.0, .85, 1.0), N(s * 1.3, .3, 1.07), (X + s * .24, 1.4, .05), (X + s * .225, 1.28, .07), (X + s * .25, 1.16, .07), (X + s * .285, 1.12, .06)], .062, .036, n=16, ponta=.55)
    for a, e_, wd in [(-1.05, -.06, .078), (-.55, .12, .088), (-.02, .2, .08)]:  # franja em três pontas
        M_([N(.42, 1.2, 1.0), N(.42 * .4 + a * .6, .84, 1.08), N(a, e_ + .32, 1.1), N(a - .12, e_ - .04, 1.07)], wd, .036, n=14, ponta=.42)
    M_([N(.45, 1.2, 1.0), N(.78, .8, 1.08), N(.88, .36, 1.1), N(1.08, .0, 1.07)], .08, .036, n=14, ponta=.42)
    r.append(c)
    l = pe('laco', 1500, rigido('Head'), passo=.0052); laco(l, N(.92, .86, 1.17), .088, tom, TRICO + SAPATO, (-22, 38, -30), pontas=False); r.append(l)
    t = pe('tronco', 2800, pesos(E, TRONCO, 5), passo=.0065); t.mais(caps((X, 1.1, -.006), (X, 1.29, .0), .052, .046), pele, .02, PELE); r.append(t)
    v = pe('corpete', 2600, pesos(E, TRONCO, 5), passo=.0062); v.mais(elip((X, 1.045, -.006), (.122, .108, .094)), lil, .02, BOLINHA + ROUPA, 5).mais(elip((X, .93, -.004), (.104, .13, .09)), lil, .06, BOLINHA + ROUPA, 5); v.ops = [(o, pregas(f, .005, 14, .98, .87), *q) for o, f, *q in v.ops]; r.append(v)
    g = pe('gola', 1700, pesos(E, TRONCO, 5), passo=.005)  # golinha de duas pontas
    for s in (-1, 1): g.mais(elip((X + s * .052, 1.106, .062), (.054, .013, .042), (38, s * 24, s * -10)), '#fffaf0', .004, LISO)
    g.mais(toro((X, 1.13, -.006), .066, .017, (10, 0, 0), .8), '#fffaf0', .012, LISO)
    for y in (.96, 1.0, 1.04): g.mais(elip((X, y, frente(v, X, y) + .002), (.0105, .0105, .006)), OURO, .001, VINIL)
    r.append(g)
    b = pe('faixa', 1900, pesos(E, ['Hips', 'Spine', 'Spine1'], 5), passo=.006); b.mais(pregas(toro((X, .862, -.004), .092, .03, None, 1.05), .004, 26, .9, .8), tom, .006, TRICO + SAPATO, 6); laco(b, (X, .87, -.135), .085, tom, TRICO + SAPATO, (0, 180, 0)); r.append(b)
    s = pe('saia', 4200, saia(.76, .5), passo=.007); s.mais(cone_ondas(.545, .87, .285, .085, 10, .024, pot=1.75), lil, .01, BOLINHA + ROUPA, 5); r.append(s)
    f = pe('barrado', 2600, saia(.76, .5), passo=.0062); f.mais(cone_ondas(.52, .553, .294, .286, 10, .0245, esp=.012, pot=1), '#fffaf0', .004, LISO); f.mais(cone_ondas(.574, .586, .288, .284, 10, .0235, esp=.0125, pot=1), tom, .002, VINIL + SAPATO); r.append(f)
    k = pe('estrela', 1300, saia(.76, .5), passo=.0042); z = frente(s, X + .1, .7); k.mais(estrela5((X + .1, .7, z + .004), .06, .009, (-26, 24, 0), .56), '#fffaf0', .002, LISO).mais(estrela5((X + .1015, .702, z + .009), .046, .009, (-26, 24, 0), .56), '#ffc62e', .001, VINIL); r.append(k)
    a = pe('anagua', 1100, saia(.76, .5), passo=.01); a.mais(cone_ondas(.505, .84, .245, .08, 10, .016), '#fffaf0', .01, LISO); r.append(a)
    for l in ('Left', 'Right'):
        q = 1 if l == 'Left' else -1; A, F, H = E[l + 'Arm'][0], E[l + 'ForeArm'][0], E[l + 'Hand'][0]; wb = pesos(E, ['Spine2'] + bracos(l), 6)
        b = pe('braco' + l, 2100, wb, passo=.0054); b.mais(caps(A, F, .043, .036), pele, .01, PELE).mais(caps(F, H, .037, .028), pele, .02, PELE); mao(b, E, l, pele, .034, 1.08); r.append(b)
        m = pe('manga' + l, 1500, wb, passo=.0058); c0 = A + np.array([q * .012, -.02, 0]); m.mais(pregas(elip(c0, (.079, .073, .077), (0, 0, q * 20)), .007, 12, 1.2, 1.06, 0, c0[0], c0[2]), lil, .008, BOLINHA + ROUPA, 5); r.append(m)
        m = pe('punho' + l, 900, wb, passo=.005); m.mais(toro(A + (F - A) * .42, .05, .0135, (0, 0, q * 21)), '#fffaf0', .004, LISO).mais(toro(F + (H - F) * .84, .031, .0105, (-10, 0, q * 34)), tom, .004, TRICO + SAPATO, 7).mais(toro(F + (H - F) * .92, .029, .007, (-10, 0, q * 34)), OURO, .002, VINIL); r.append(m)
        g = pe('perna' + l, 1500, pesos(E, pernas(l), 6), passo=.0066); x, K = perna(E, l, g, pele, .064, .047, .051, .036); r.append(g)
        g = pe('meia' + l, 1300, pesos(E, pernas(l), 6), passo=.006); g.mais(caps((x, .325, -.03), (x, .1, -.03), .059, .05), '#fffaf0', .006, LISO).mais(toro((x, .325, -.03), .051, .017, None, 1.3), '#fffaf0', .008, TRICO, 6).mais(toro((x, .275, -.03), .0545, .0075), tom, .002, TRICO + SAPATO, 6).mais(toro((x, .25, -.03), .0535, .0075), tom, .002, TRICO + SAPATO, 6); r.append(g)
        g = pe('bota' + l, 2300, pesos(E, pernas(l)[1:], 6), passo=.0056); g.mais(caps((x, .165, -.034), (x, .065, -.026), .058, .06), tom, .012, JEANS + SAPATO, 5).mais(elip((x, .058, .032), (.066, .05, .1)), tom, .03, JEANS + SAPATO, 5).menos(caps((x, .19, -.034), (x, .3, -.034), .044, .05), .006); r.append(g)
        g = pe('sola' + l, 1900, pesos(E, pernas(l)[1:], 6), passo=.0052); g.mais(elip((x, .05, .104), (.058, .042, .052)), '#fffaf0', .004, VINIL); g.mais(caixa((x, .015, .022), (.068, .017, .116), .0165), '#fffaf0', .004, VINIL).mais(toro((x, .172, -.034), .053, .0125), '#fffaf0', .004, LISO)
        for k in range(4): y = .075 + k * .024; z = .066 - k * .02; g.mais(caps((x - .024, y, z + .002), (x + .024, y + (k % 2) * .004, z + .002), .0062), '#fffaf0', .002, LISO)
        laco(g, (x, .166, .03), .026, '#fffaf0', LISO, (-14, 0, 0)); r.append(g)
    return r

@modelo
def ravi():
    E, r, X = RAVI, [], .005; pele, cab, fio = '#e3b99b', '#6d4c8c', '#5a4a86'; cas, casE, vin, bot, creme = '#1f7560', '#155244', '#c9305a', '#4a2740', '#f7ead6'
    C, R = (X, 1.622, -.02), (.142, .166, .148); cc = np.array([.005, 1.5, -.045])
    h = pe('cabeca', 4600, rigido('Head'), passo=.0052); cabeca(h, C, R, pele, (.057, 1.632), .02, '#d0705c', 0, 1.06, .9, .036, .55, .5, ponta=1.); r.append(h)
    base = pe('_', 1, None); cabeca(base, C, R, pele, (.057, 1.632), .002, '#d0705c', 0, 1.06, .9, .001, ponta=1.)
    def meia(p, folga):  # meia máscara de louça, de borda redonda: testa, olho e maçã do rosto de um lado
        d = base.campo(p); x, y = p[:, 0] - X, p[:, 1]; u = np.abs((x - .078) / .082) ** 2.5 + np.abs((y - 1.642 + (x - .078) * .25) / .108) ** 2.5; b = (np.maximum(u, 1e-6) ** .4 - 1) * .075 + folga
        return np.maximum(np.maximum(np.abs(d - .0085) - .0025, b), .005 - p[:, 2]) - .0035
    lou = lambda p: meia(p, .006); lou.cx = (np.array([X + .06, 1.65, .07]), .2); m = pe('mascara', 3000, rigido('Head'), passo=.0042); m.mais(lou, '#fff6e8', .004, VINIL)
    r.append(m); z = frente(m, X + .06, 1.636); o = np.array([X + .06, 1.636, z + .003]); m = pe('mascaraOlho', 1800, rigido('Head'), passo=.0036)  # lua minguante pintada em relevo, no lugar do olho
    lua, vao = elip(o, (.04, .04, .011), (0, 24, 0)), elip(o + [.017, .009, .0], (.032, .032, .05), (0, 24, 0)); m.mais(lua, '#e0263f', .002, VINIL).menos(vao, .002); r.append(m)
    CC, CR = (X, 1.665, -.045), (.163, .158, .162); N = nuca(CC, CR); eixo = (X, 1.62, -.05); c = pe('cabelo', 6200, rigido('Head'), passo=.0066)
    c.mais(elip(CC, np.array(CR) * .95), cab, .02, CABELO, 1.6).menos(elip((X, 1.585, .125), (.135, .15, .13)), .02).mais(elip((X, 1.55, -.1), (.12, .12, .08)), cab, .04, CABELO, 1.6)
    M_ = lambda pts, wd, e=.026, cor_=cab, **k: c.mais(mecha(pts, wd, e, eixo, **k), cor_, .004, CABELO, 1.6)
    for y, wd, fim in [(0, .075, 1.72), (-.6, .085, 1.95), (-1.3, .085, 1.8)]:  # topete em onda, jogado para um lado
        M_([N(1.3 - y * .9, .15, .98), N(1.0 - y * .8, .75, 1.14), N(-.2 + y * .5, 1.12 + y * .1, 1.36), N(-1.15 + y * .4, .92 + y * .12, 1.5), N(-1.45 + y * .4, .72 + y * .1, fim)], wd, .05, n=18, ponta=.5)
    for a, wd in [(np.pi, .07), (np.pi - .65, .066), (np.pi + .65, .066)]: M_([N(a, .5, .98), N(a, 0, 1.08), N(a, -.45, 1.16), N(a, -.62, 1.5)], wd, .036, n=12, ponta=.45)
    for s in (-1, 1): M_([N(s * 1.35, .35, 1.0), N(s * 1.32, -.1, 1.05), N(s * 1.2, -.5, 1.02)], .024, .014, n=10, ponta=.4)
    r.append(c)
    c = pe('mecha', 1200, rigido('Head'), passo=.0066); c.mais(mecha([N(.9, .35, 1.06), N(.5, .85, 1.24), N(-.35, .98, 1.36), N(-.9, .5, 1.32), N(-1.02, .0, 1.24), N(-.86, -.3, 1.24)], .036, .022, eixo, n=18, ponta=.5), '#efe6f7', .004, CABELO, 1.6); r.append(c)
    t = pe('camisa', 2200, pesos(E, TRONCO, 5), passo=.0075); t.mais(caps((X, 1.32, -.055), (X, 1.5, -.045), .048, .046), pele, .01, PELE).mais(elip((X, 1.22, -.045), (.15, .15, .1)), creme, .01, LISTRA, 5).mais(elip((X, 1.02, -.04), (.118, .16, .092)), creme, .06, LISTRA, 5); r.append(t)
    w0 = pesos(E, TRONCO, 5); w1 = saia(.92, .5, .85, .1)
    def wc(p):  # casaco inteiro: em cima segue o tronco, embaixo as pernas
        a, b, k = w0(p), w1(p), suave(.98, .88, p[:, 1]); d = {n: v * (1 - k) for n, v in a.items()}
        for n, v in b.items(): d[n] = d.get(n, 0) + v * k
        return d
    j = elip((X, 1.225, -.052), (.182, .16, .126)); k_ = caps((X, 1.14, -.05), (X, .96, -.045), .138, .122); ab = cone_ondas(.4, .97, .3, .118, 7, .03, .9, -.045, .015, 1.35)
    def corte(p): y = p[:, 1]; return np.where(p[:, 2] > -.045, np.abs(p[:, 0] - X) - (.02 + np.clip(y - 1.02, 0, 1) * .27 + .085 * suave(.93, .45, y)), 9.)
    def cima(p): return np.maximum(np.minimum(j(p), k_(p)), -corte(p))
    def baixo(p): return np.maximum(ab(p), -corte(p))
    cima.cx = (np.array([X, 1.14, -.05]), .32); baixo.cx = ab.cx; c = pe('casaco', 5600, wc, passo=.0085); c.mais(cima, cas, .01, JEANS, 4).mais(baixo, cas, .02, JEANS, 4)
    for s in (-1, 1): c.mais(caps((X + s * .07, 1.39, -.075), (X + s * .165, 1.335, -.06), .036, .05), cas, .03, JEANS, 4)
    r.append(c)
    fo = pe('forro', 2400, wc, passo=.0095); fd = cone_ondas(.41, .95, .283, .1, 7, .03, .9, -.045, .008, 1.35); f_ = lambda p: np.maximum(fd(p), -corte(p) + .004); f_.cx = fd.cx; fo.mais(f_, vin, .01, BOLINHA, 4); r.append(fo)
    b_ = cone_ondas(.392, .436, .307, .294, 7, .031, .9, -.045, .0205, 1); f2 = lambda p: np.maximum(b_(p), -corte(p)); f2.cx = b_.cx; ba = pe('barrado', 2000, wc, passo=.0085); ba.mais(f2, OURO, .004, VINIL); r.append(ba)
    d = pe('detalhes', 3600, wc, passo=.0058)
    for s in (-1, 1):
        d.mais(mecha([(X + s * .085, 1.4, -.02), (X + s * .105, 1.32, .055), (X + s * .078, 1.2, .098), (X + s * .034, 1.05, .1)], .036, .012, (X, 1.2, -.05), n=12, ponta=.45, vinco=0), casE, .004, JEANS, 4)
        for y in (1.0, 1.045, 1.09): z = frente(c, X + s * .068, y); d.mais(elip((X + s * .068, y, z + .002), (.0125, .0125, .007)), OURO, .001, VINIL)
        d.mais(elip((X + s * .165, 1.352, -.06), (.062, .02, .062), (0, 0, s * -20)), OURO, .006, VINIL)
        for k in range(5): a = -1.1 + k * .55; d.mais(caps((X + s * (.165 + .052 * np.cos(a)), 1.342 - .017 * np.cos(a), -.06 + .055 * np.sin(a)), (X + s * (.172 + .056 * np.cos(a)), 1.302 - .012 * np.cos(a), -.06 + .058 * np.sin(a)), .0075, .009), OURO, .002, VINIL)
        zb = frente(c, X + s * .1, .83); d.mais(caixa((X + s * .105, .83, zb + .001), (.042, .017, .009), .008, (-14, s * 24, 0)), casE, .003, JEANS, 4)
    d.mais(toro((X, .945, -.045), .128, .021, None, 1.1), '#7a3b22', .004, VINIL).mais(caixa((X, .945, .078), (.031, .026, .01), .008), OURO, .003, VINIL).menos(caixa((X, .945, .09), (.016, .012, .01), .004), .003); r.append(d)
    l = pe('lenco', 1700, w0, passo=.0068); l.mais(pregas(toro((X, 1.412, -.068), .085, .043, (-16, 0, 0), .8), .008, 14, 1.0, 1.01, 0, X, -.06), vin, .02, TRICO, 5).mais(elip((X - .035, 1.36, .045), (.034, .03, .026)), vin, .01, TRICO, 5); r.append(l)
    for l in ('Left', 'Right'):
        q = 1 if l == 'Left' else -1; A, F, H = E[l + 'Arm'][0], E[l + 'ForeArm'][0], E[l + 'Hand'][0]; wb = pesos(E, ['Spine2'] + bracos(l), 6); D = H - F
        b = pe('braco' + l, 2000, wb, passo=.0068); b.mais(elip(A + np.array([0, -.012, 0]), (.073, .07, .072)), cas, .02, JEANS, 4).mais(caps(A, F, .06, .052), cas, .03, JEANS, 4).mais(caps(F, F + D * .7, .051, .058), cas, .02, JEANS, 4).mais(elip(F + np.array([q * .01, 0, -.02]), .05), cas, .03, JEANS, 4); r.append(b)
        b = pe('punho' + l, 1100, wb, passo=.0058); b.mais(caps(F + D * .56, F + D * .74, .064, .07), casE, .008, JEANS, 4).mais(toro(F + D * .76, .062, .0085, (-14, 0, q * 32)), OURO, .003, VINIL); r.append(b)
        b = pe('luva' + l, 1700, wb, passo=.0056); b.mais(caps(F + D * .7, H, .038, .035), bot, .01, VINIL); mao(b, E, l, bot, .041, 1.16, VINIL); r.append(b)
        L, K, P = E[l + 'UpLeg'][0], E[l + 'Leg'][0], E[l + 'Foot'][0]; x = P[0]; wp = pesos(E, pernas(l), 6)
        g = pe('perna' + l, 1300, wp, passo=.0085); g.mais(caps(L, K, .076, .056), '#5b4480', .01, LISTRA, 4).mais(caps(K, (x, .1, -.065), .056, .046), '#5b4480', .015, LISTRA, 4); r.append(g)
        g = pe('bota' + l, 2600, wp, passo=.0068); g.mais(caps((x, .4, -.03), (x, .25, -.045), .072, .066), bot, .02, VINIL).mais(caps((x, .25, -.045), (x, .09, -.066), .066, .055), bot, .02, VINIL).mais(elip((x, .058, .0), (.062, .054, .12)), bot, .035, VINIL).mais(elip((x, .048, .09), (.046, .036, .06)), bot, .03, VINIL); g.ops = [(o_, onda(f, .0022, 26, 3), *z) for o_, f, *z in g.ops]; r.append(g)
        g = pe('botaDet' + l, 1700, wp, passo=.0058); g.mais(toro((x, .405, -.03), .067, .019), '#7a3b5a', .006, VINIL).mais(caixa((x, .014, .008), (.06, .016, .138), .014), '#2a1626', .004, VINIL)
        for y in (.17, .28): g.mais(toro((x, y, -.056 if y < .2 else -.044), .064 if y < .2 else .069, .0085), '#7a3b5a', .002, VINIL).mais(caixa((x + q * .045, y, -.005 if y < .2 else .012), (.012, .014, .008), .005, (0, q * 45, 0)), OURO, .002, VINIL)
        r.append(g)
    return r

def braco_simples(r, E, l, pele, manga, tec, esc, rb=.045, longa=False, m_=.035, punho=None):
    q = 1 if l == 'Left' else -1; A, F, H = E[l + 'Arm'][0], E[l + 'ForeArm'][0], E[l + 'Hand'][0]; D = H - F; w = pesos(E, ['Spine2'] + bracos(l), 6)
    b = pe('braco' + l, 1900, w, passo=.0062); b.mais(caps(A, F, rb, rb * .88), pele, .01, PELE).mais(caps(F, H, rb * .92, rb * .7), pele, .02, PELE); mao(b, E, l, pele, m_, 1.08); r.append(b)
    m = pe('manga' + l, 1500, w, passo=.0066)
    if longa: m.mais(elip(A + np.array([0, -.012, 0]), rb * 1.68), manga, .01, tec, esc).mais(caps(A, F, rb * 1.5, rb * 1.38), manga, .03, tec, esc).mais(caps(F, F + D * .78, rb * 1.36, rb * 1.5), manga, .02, tec, esc); e, R, T = F + D * .78, rb * 1.42, .6
    else: m.mais(elip(A + np.array([q * .006, -.018, 0]), (rb * 1.75, rb * 1.62, rb * 1.7)), manga, .01, tec, esc).mais(caps(A, A + (F - A) * .5, rb * 1.52, rb * 1.42), manga, .02, tec, esc); e, R, T = A + (F - A) * .52, rb * 1.34, .4
    m.ops = [(o, onda(f, .0025, 22, 5), *z) for o, f, *z in m.ops]; r.append(m)
    p = pe('punho' + l, 700, w, passo=.0056); p.mais(toro(e, R, rb * .3, (-10 * longa, 0, q * (34 if longa else 21))), punho or manga, .004, TRICO if punho else tec, 6); r.append(p); return A, F, H, q

@modelo
def bento():
    E, r, X = NARA, [], .005; pele, ver, azul, ama, creme = '#b07c60', '#22a596', '#ee7a3c', '#ffc62e', '#fffaf0'
    C, R = (X, 1.462, .012), (.216, .208, .198); h = pe('cabeca', 4600, rigido('Head'), passo=.0058); cabeca(h, C, R, pele, (.088, 1.447), .026, mand=1.2, orelha=.062)
    r.append(h); eixo = (X, 1.45, -.03); N = nuca((X, 1.5, -.035), (.232, .2, .214))
    c = pe('cabelo', 5000, rigido('Head'), passo=.0082); c.mais(elip((X, 1.5, -.035), (.222, .19, .205)), '#5a3324', .02, CABELO, 2).menos(elip((X, 1.375, .19), (.19, .18, .155)), .02); g = np.random.default_rng(4)
    for i in range(52):  # cachos por baixo do boné
        a = g.uniform(1.02, 5.26); e_ = g.uniform(-.75, .3); p = N(a, e_, g.uniform(.98, 1.07)); s = g.uniform(.026, .038); c.mais(toro(p, s * .62, s * .55, (g.uniform(0, 180), g.uniform(0, 180), 0)), '#5a3324', .006, CABELO, 2)
    for i in range(15): a = -.78 + i * .112; c.mais(toro(N(a, .42 + .07 * (i % 2) - .12 * abs(a), 1.02), .022, .019, (70 + i * 13, i * 40, 0)), '#5a3324', .006, CABELO, 2)
    r.append(c)
    b = pe('bone', 3400, rigido('Head'), passo=.0072); f = elip((X, 1.565, -.05), (.25, .195, .235), (16, 0, 0))  # boné virado para trás
    def copa(p): return np.maximum(f(p), 1.585 - p[:, 1] + (p[:, 2]) * .3)
    def gomo(p): a = np.arctan2(p[:, 0] - X, p[:, 2] + .06); return copa(p) + .0045 * np.exp(-(np.sin(a * 3) / .1) ** 2)
    gomo.cx = f.cx; b.mais(gomo, ver, .01, JEANS, 5); r.append(b)
    b = pe('aba', 2600, rigido('Head'), passo=.0062); ab = elip((X, 1.5, -.27), (.16, .045, .16), (-20, 0, 0)); ab2 = elip((X, 1.482, -.265), (.172, .045, .172), (-20, 0, 0)); fa = lambda p: np.maximum(np.maximum(ab(p), -ab2(p)), .2 + p[:, 2]) - .007; fa.cx = (ab.cx[0], ab.cx[1] + .01); b.mais(fa, ama, .006, JEANS, 5)
    b.mais(elip((X, 1.752, -.1), (.025, .016, .025)), ama, .004, VINIL); z = frente(r[-1], X + .1, 1.665); q = (X + .1, 1.665, z); b.mais(coracaoRelevo((q[0], q[1], z + .002), .036, .009, (-34, 24, 0)), creme, .002, LISO).mais(coracaoRelevo((q[0] + .002, q[1] + .001, z + .008), .027, .009, (-34, 24, 0)), '#ff5a6e', .001, TRICO, 8); r.append(b)
    t = pe('camiseta', 2200, pesos(E, TRONCO, 5), passo=.0074); t.mais(elip((X, 1.035, -.005), (.13, .112, .104)), creme, .02, LISTRA, 6).mais(elip((X, .9, .002), (.134, .14, .118)), creme, .06, LISTRA, 6); r.append(t)
    t = pe('gola', 1200, pesos(E, TRONCO, 5), passo=.0062); t.mais(caps((X, 1.1, 0), (X, 1.29, 0), .054, .05), pele, .01, PELE).mais(toro((X, 1.128, 0), .064, .02, None, .9), ver, .004, TRICO, 6); r.append(t)
    j = pe('jardineira', 3200, pesos(E, ['Hips', 'Spine', 'Spine1', 'LeftUpLeg', 'RightUpLeg'], 6), passo=.0072); j.mais(elip((X, .79, .0), (.15, .11, .13)), azul, .012, JEANS, 4).mais(caps((X, .84, 0), (X, .87, .0), .142, .138), azul, .02, JEANS, 4); r.append(j)
    d = pe('peito', 2600, pesos(E, TRONCO, 5), passo=.0056); d.mais(caixa((X, .955, .104), (.08, .075, .017), .014, (-7, 0, 0)), azul, .01, JEANS, 4).mais(caixa((X, .945, .121), (.044, .037, .008), .0075, (-7, 0, 0)), ama, .002, CHITA, 7).mais(toro((X, .888, .0), .136, .0115), '#c95a24', .004, JEANS, 4)
    for s in (-1, 1): d.mais(fita(curva([(X + s * .062, 1.012, .11), (X + s * .082, 1.1, .075), (X + s * .084, 1.142, -.0), (X + s * .07, 1.07, -.095), (X + s * .045, .9, -.118)], 9), .0165, .0165), azul, .004, JEANS, 4).mais(elip((X + s * .061, 1.01, .124), (.0145, .0145, .009)), OURO, .001, VINIL)
    r.append(d)
    for l in ('Left', 'Right'):
        braco_simples(r, E, l, pele, creme, LISTRA, 6, .043, punho=ver); L, K, P = E[l + 'UpLeg'][0], E[l + 'Leg'][0], E[l + 'Foot'][0]; x = P[0]; w = pesos(E, ['Hips'] + pernas(l), 6); s = 1 if l == 'Left' else -1
        g = pe('perna' + l, 1200, w, passo=.0068); perna(E, l, g, pele, .06, .05, .054, .04); g.mais(caixa(K + np.array([0, -.035, .046]), (.026, .012, .006), .005, (0, 0, s * 24)), '#ffdcb8', .001, LISO); r.append(g)
        g = pe('bermuda' + l, 1700, w, passo=.0075); g.mais(caps(L, (x, .43, -.02), .088, .083), azul, .01, JEANS, 4); g.ops = [(o, onda(f, .003, 20, 2), *z) for o, f, *z in g.ops]; g.mais(toro((x, .425, -.02), .071, .0215, None, 1.25), '#ffb27a', .005, JEANS, 4); r.append(g)
        g = pe('tenis' + l, 2300, pesos(E, pernas(l)[1:], 6), passo=.0058); g.mais(caps((x, .19, -.032), (x, .09, -.03), .049, .05), creme, .004, TRICO, 6).mais(caps((x, .105, -.034), (x, .062, -.026), .064, .063), ver, .012, JEANS, 5).mais(elip((x, .056, .036), (.07, .052, .108)), ver, .03, JEANS, 5); r.append(g)
        g = pe('sola' + l, 1700, pesos(E, pernas(l)[1:], 6), passo=.0054); g.mais(elip((x, .046, .115), (.06, .042, .05)), creme, .004, VINIL).mais(caixa((x, .015, .026), (.073, .017, .124), .0165), creme, .004, VINIL)
        for k in range(3): g.mais(caps((x - .025, .088 + k * .017, .078 - k * .024), (x + .025, .09 + k * .017, .078 - k * .024), .0066), creme, .002, LISO)
        r.append(g)
    return r

@modelo
def celeste():
    E, r, X = NARA, [], .005; pele, cab, ver, verde, creme = '#a87459', '#f0ebf5', '#dc2f56', '#2f9f8a', '#fffaf0'
    C, R = (X, 1.442, .015), (.19, .194, .182); h = pe('cabeca', 4600, rigido('Head'), passo=.0055); cabeca(h, C, R, pele, (.078, 1.44), .028, mand=1.02, orelha=.042)
    r.append(h)
    o = pe('oculos', 2600, rigido('Head'), passo=.0042)
    for s in (-1, 1): z = frente(h, X + s * .08, 1.436) + .02; o.mais(toro((X + s * .08, 1.44, z), .071, .0085, (86, s * 14, 0)), OURO, .002, VINIL).mais(caps((X + s * .142, 1.445, z - .018), (X + s * .188, 1.452, .03), .005), OURO, .002, VINIL).mais(elip((X + s * .19, 1.37, .008), (.013, .02, .013)), OURO, .003, VINIL).mais(elip((X + s * .19, 1.345, .008), .0125), verde, .001, VINIL)
    o.mais(fita(curva([(X - .02, 1.45, z + .008), (X, 1.458, z + .012), (X + .02, 1.45, z + .008)], 5), .0055, .0055), OURO, .002, VINIL); r.append(o)
    CC, CR = (X, 1.49, -.03), (.21, .196, .204); N = nuca(CC, CR); eixo = (X, 1.45, -.03); c = pe('cabelo', 5200, rigido('Head'), passo=.0074); c.mais(elip(CC, np.array(CR) * .96), cab, .02, CABELO, 1.6).menos(elip((X, 1.385, .18), (.168, .17, .15)), .02)
    topo = np.array([X, 1.69, -.06]); M_ = lambda pts, w, e=.024, **k: c.mais(mecha(pts, w, e, eixo, **k), cab, .005, CABELO, 1.6)
    for i, a in enumerate(np.linspace(0, 2 * np.pi, 16, endpoint=False)):  # tudo puxado para o coque
        e_ = .3 if np.cos(a) > .5 else .02 if np.cos(a) > -.2 else -.4; M_([N(a, e_, .97), N(a, e_ + .4, 1.05), N(a, 1.05, 1.06), topo + [np.sin(a) * .05, -.02, np.cos(a) * .05]], .052, .024, n=12, ponta=.9)
    for i in range(7): a = i * .9; M_([topo + [np.sin(a) * .1, .01, np.cos(a) * .1], topo + [np.sin(a + .7) * .115, .07, np.cos(a + .7) * .115], topo + [np.sin(a + 1.5) * .06, .135, np.cos(a + 1.5) * .06]], .05, .035, n=10, ponta=.8)
    c.mais(elip(topo + [0, .055, 0], (.095, .078, .095)), cab, .02, CABELO, 1.6)
    for s in (-1, 1): M_([N(s * 1.2, .25, 1.0), (X + s * .205, 1.45, .07), (X + s * .2, 1.38, .075), (X + s * .185, 1.34, .095)], .014, .01, n=10, ponta=.4)
    r.append(c)
    f = pe('flor', 2000, rigido('Head'), passo=.0052); f.mais(toro(topo + [0, -.004, 0], .083, .017), ver, .004, VINIL); q0 = np.array([X + .145, 1.645, .1])
    for a in range(6): f.mais(elip(q0 + [np.cos(a * 1.047) * .03, np.sin(a * 1.047) * .03, .004 - np.cos(a * 1.047) * .018], (.019, .019, .009), (0, 32, 0)), '#ffd23f', .003, LISO)
    f.mais(elip(q0 + [.004, 0, .01], (.016, .016, .012), (0, 32, 0)), '#ff7a3c', .002, TRICO, 7); r.append(f)
    t = pe('tronco', 2400, pesos(E, TRONCO, 5), passo=.0076); t.mais(caps((X, 1.1, 0), (X, 1.29, .006), .056, .05), pele, .01, PELE).mais(elip((X, 1.03, .008), (.158, .12, .128)), ver, .01, CHITA, 3).mais(elip((X, .9, .01), (.166, .15, .148)), ver, .06, CHITA, 3); r.append(t)
    x = pe('xale', 4200, pesos(E, ['Spine1', 'Spine2', 'LeftShoulder', 'RightShoulder', 'Neck'], 4), passo=.0068); sh = elip((X, 1.035, .004), (.216, .134, .196)); sh2 = elip((X, .985, .004), (.2, .132, .17))
    def xale(p): a = np.arctan2(p[:, 0] - X, p[:, 2]); ba = .985 - .06 * np.cos(a) + .008 * np.sin(a * 14); return np.maximum(np.maximum(sh(p), -sh2(p) - .012), ba - p[:, 1])
    xale.cx = (np.array([X, 1.04, 0]), .25); x.mais(pregas(xale, .004, 18, 1.12, .95), '#ffc845', .008, TRICO, 5).mais(toro((X, 1.128, -.004), .085, .03, (8, 0, 0), .8), '#ffc845', .025, TRICO, 5); r.append(x)
    n = pe('no', 1500, pesos(E, TRONCO, 5), passo=.0058); z = frente(x, X, 1.03); laco(n, (X, 1.04, z + .006), .05, '#f2a91e', TRICO, (-12, 0, 0)); r.append(n)
    s = pe('saia', 4200, saia(.78, .3, .8), passo=.0092); s.mais(cone_ondas(.12, .87, .335, .155, 12, .026, .95, .01, .014, 1.75), ver, .012, CHITA, 3); r.append(s)
    b = pe('barrado', 2400, saia(.78, .3, .8), passo=.0082); b.mais(cone_ondas(.085, .125, .348, .337, 12, .027, .95, .01, .015, 1), creme, .004, LISO).mais(cone_ondas(.16, .175, .339, .335, 12, .026, .95, .01, .0165, 1), OURO, .002, VINIL); r.append(b)
    a = pe('avental', 2800, saia(.78, .3, .8), passo=.0074); b_ = cone_ondas(.25, .86, .347, .172, 12, .026, .95, .012, .011, 1.75)
    def av(p): return np.maximum(b_(p), np.maximum(.02 - p[:, 2], np.abs(p[:, 0] - X) - .18 + np.clip(.42 - p[:, 1], 0, 1) ** 2 * 1.1))
    av.cx = b_.cx; a.mais(av, '#a5ecd9', .01, BOLINHA, 5); r.append(a)
    d = pe('faixa', 3000, saia(.78, .3, .8), passo=.0064); d.mais(toro((X, .862, .012), .168, .024, None, 1.05), verde, .006, TRICO, 6); laco(d, (X, .87, -.16), .085, verde, TRICO, (0, 180, 0)); z = frente(a, X, .6); d.mais(caixa((X, .6, z + .002), (.075, .052, .012), .011, (-14, 0, 0)), verde, .003, BOLINHA, 6)
    r.append(d)
    for l in ('Left', 'Right'):
        braco_simples(r, E, l, pele, ver, CHITA, 3, .049, m_=.035, punho=OURO); x_ = E[l + 'Foot'][0][0]
        g = pe('pe' + l, 1100, pesos(E, pernas(l), 6), passo=.0072); g.mais(caps((x_, .3, -.025), (x_, .08, -.03), .05), creme, .004, TRICO, 6).mais(elip((x_, .052, .035), (.064, .046, .11)), '#8a3f5c', .02, VINIL).mais(caixa((x_, .012, .024), (.064, .013, .114), .012), '#4a2036', .004, VINIL); r.append(g)
    return r

@modelo
def jatoba():
    E, r, X = NARA, [], .005; pele, am, azul, bar, creme = '#e6b698', '#5cab52', '#8a5636', '#fffaf2', '#fff3dc'
    C, R = (X, 1.446, .012), (.188, .192, .178); h = pe('cabeca', 4600, rigido('Head'), passo=.0055); cabeca(h, C, R, pele, (.072, 1.458), .05, mand=1.15, orelha=.05); r.append(h)
    b = pe('barba', 5200, rigido('Head'), passo=.0068); eixo = (X, 1.4, -.05); b.mais(elip((X, 1.33, .06), (.165, .1, .115)), bar, .02, CABELO, 1.6).menos(elip((X, 1.42, .2), (.085, .075, .1)), .02); B_ = lambda pts, w, e=.024, **k: b.mais(mecha(pts, w, e, eixo, **k), bar, .005, CABELO, 1.6)
    for x, y0, y1, z0, z1 in [(-.16, 1.42, 1.23, .05, .1), (-.085, 1.33, 1.15, .15, .15), (0, 1.31, 1.07, .17, .18), (.085, 1.33, 1.15, .15, .15), (.16, 1.42, 1.23, .05, .1)]:
        B_([(X + x, y0, z0), (X + x * 1.1, (y0 + y1) / 2 + .02, z0 + .024), (X + x * .95, y1 + .03, z1 + .012), (X + x * .8, y1, z1)], .072, .036, n=12, ponta=.4)
    for a in np.linspace(1.75, 4.53, 8): B_([(X + np.sin(a) * .18, 1.525, -.02 + np.cos(a) * .175), (X + np.sin(a) * .205, 1.45, -.02 + np.cos(a) * .2), (X + np.sin(a) * .2, 1.36, -.02 + np.cos(a) * .195), (X + np.sin(a) * .17, 1.27, -.02 + np.cos(a) * .18)], .066, .024, n=12, ponta=.6)
    for s in (-1, 1):
        B_([(X + s * .18, 1.52, .0), (X + s * .197, 1.45, .02), (X + s * .19, 1.39, .035), (X + s * .165, 1.32, .07)], .036, .024, n=12, ponta=.8)
        z = frente(h, X + s * .04, 1.372); B_([(X + s * .004, 1.386, z + .02), (X + s * .05, 1.38, z + .02), (X + s * .1, 1.362, z - .008), (X + s * .142, 1.385, z - .05)], .026, .02, n=14, ponta=.45)
    r.append(b)
    c = pe('chapeu', 3400, rigido('Head'), passo=.0072); f = elip((X, 1.56, -.02), (.212, .178, .206))
    def copa(p): a = np.arctan2(p[:, 0] - X, p[:, 2] + .02); return np.maximum(f(p) + .004 * np.exp(-(np.sin(a * 2) / .1) ** 2), 1.552 - p[:, 1])
    copa.cx = f.cx; ab = elip((X, 1.545, -.03), (.34, .1, .37))
    def aba(p): r_ = np.hypot(p[:, 0] - X, (p[:, 2] + .035) / 1.1); u = np.maximum(r_ - .19, 0); y = 1.6 - .2 * u - 1.6 * u * u + .1 * p[:, 2]; return np.maximum(np.maximum(np.abs(p[:, 1] - y) * .85 - .003, r_ - .285), .17 - r_) - .009
    aba.cx = ab.cx; c.mais(copa, '#efc878', .01, PALHA, 5).mais(aba, '#efc878', .02, PALHA, 5); r.append(c)
    c = pe('fitaChapeu', 1100, rigido('Head'), passo=.0068); c.mais(pregas(toro((X, 1.635, -.022), .197, .0165, None, 1.6), .001, 30, 0, 0.1), '#d8484a', .004, TRICO, 6); r.append(c)
    w0 = pesos(E, TRONCO, 5); w1 = saia(.8, .4, .85)
    def wc(p):
        a, b, k = w0(p), w1(p), suave(.88, .76, p[:, 1]); d = {n: v * (1 - k) for n, v in a.items()}
        for n, v in b.items(): d[n] = d.get(n, 0) + v * k
        return d
    t = pe('blusa', 1500, w0, passo=.0085); t.mais(elip((X, 1.0, .0), (.155, .15, .13)), azul, .01, LISTRA, 5); r.append(t)
    c = pe('capa', 5600, wc, passo=.0085); j = elip((X, 1.035, .0), (.178, .12, .142)); k_ = elip((X, .9, .008), (.186, .17, .162)); ab_ = cone_ondas(.34, .9, .262, .172, 6, .014, .94, .006, .016, 1.1)
    def corte(p): y = p[:, 1]; return np.where(p[:, 2] > .02, np.abs(p[:, 0] - X) - np.maximum(np.clip(y - .98, 0, 1) * .55, np.clip(.62 - y, 0, 1) * .22) + .003, 9.)
    u = lambda p: np.maximum(np.minimum(np.minimum(j(p), k_(p)), 9), .8 - p[:, 1]); u.cx = (np.array([X, .97, 0]), .24)
    v = lambda p: np.maximum(u(p), -corte(p)); v.cx = u.cx; s_ = lambda p: np.maximum(ab_(p), -corte(p)); s_.cx = ab_.cx; c.mais(onda(v, .002, 16, 1), am, .02, VINIL).mais(onda(s_, .002, 16, 1), am, .05, VINIL); r.append(c)
    d = pe('detalhes', 3600, wc, passo=.0062); d.mais(cone_ondas(.33, .352, .264, .262, 6, .0145, .94, .006, .019, 1), '#3f8a48', .003, VINIL).menos(caps((X, .2, .25), (X, .45, .25), .06), .004)
    for y in (.72, .82, .92): z = frente(c, X + .03, y); d.mais(caps((X - .012, y, z + .007), (X + .052, y, z + .005), .0085), '#7a4a2a', .002, MADEIRA, 5).mais(elip((X + .02, y, z + .008), (.01, .015, .011)), creme, .002, TRICO, 8)
    for s in (-1, 1):
        z = frente(c, X + s * .125, .6); d.mais(caixa((X + s * .125, .585, z), (.052, .052, .013), .012, (-7, s * 27, 0)), am, .004, VINIL).mais(caixa((X + s * .125, .632, z + .004), (.056, .016, .014), .012, (-7, s * 27, 0)), '#3f8a48', .003, VINIL)
        d.mais(mecha([(X + s * .06, 1.15, -.03), (X + s * .1, 1.115, .06), (X + s * .07, 1.05, .125), (X + s * .025, .985, .15)], .036, .013, (X, 1.0, 0), n=12, ponta=.5, vinco=0), '#3f8a48', .003, VINIL)
    r.append(d); l = pe('gola', 1200, w0, passo=.0072); l.mais(pregas(toro((X, 1.14, -.004), .088, .038, (8, 0, 0), .8), .006, 14, 1.0, .99), '#d8484a', .02, TRICO, 5); r.append(l)
    for l in ('Left', 'Right'):
        braco_simples(r, E, l, pele, am, VINIL, 1, .047, True, .038, azul); K, P = E[l + 'Leg'][0], E[l + 'Foot'][0]; x = P[0]; w = pesos(E, pernas(l), 6)
        g = pe('perna' + l, 1000, w, passo=.0085); g.mais(caps(E[l + 'UpLeg'][0], K, .075, .066), '#4a6186', .01, JEANS, 4).mais(caps(K, (x, .1, -.03), .062, .055), '#4a6186', .015, JEANS, 4); r.append(g)
        g = pe('bota' + l, 2000, w, passo=.0066); g.mais(caps((x, .29, -.026), (x, .07, -.03), .075, .064), azul, .008, VINIL).mais(elip((x, .056, .035), (.074, .054, .116)), azul, .035, VINIL); r.append(g)
        g = pe('sola' + l, 1000, w, passo=.006); g.mais(toro((x, .295, -.026), .067, .0165), creme, .003, VINIL).mais(caixa((x, .015, .024), (.074, .017, .126), .015), creme, .003, VINIL); r.append(g)
    return r

def fofo(f, amp=.006, fr=70, s=0): return onda(f, amp, fr, s)  # pelo de roupa de Natal: gominhos macios
def gorro(h, c, R, r_, alt, lado, verm, bran, incl=-12, z0=-.03):
    """gorro de Natal: copa que tomba para o lado, faixa felpuda e pompom"""
    X, y, _ = c; n = rot(incl, 0, 0) @ np.array([0, 1., 0]); d = elip((X, y - .05, z0), (R * 1.0, alt, R * .98))
    def copa(p): return np.maximum(d(p), -((p - np.array([X, y, z0])) @ n))
    copa.cx = d.cx; t = [(X + lado * .02, y + alt * .62, z0), (X + lado * .1, y + alt * 1.06, z0 - .02), (X + lado * .21, y + alt * 1.04, z0 - .05), (X + lado * .3, y + alt * .66, z0 - .06), (X + lado * .325, y + alt * .3, z0 - .05)]
    h.mais(copa, verm, .01, LISO).mais(fita(curva(t, 12), R * .62, .034), verm, .09, LISO)
    h.mais(fofo(toro((X, y + .004, z0), R * .985, r_, (incl, 0, 0), 1.15)), bran, .008, LISO).mais(fofo(elip((X + lado * .33, y + alt * .16, z0 - .045), .062), .008, 60, 2), bran, .006, LISO); return h

@modelo
def naranoel():  # Nara vestida de Papai Noel: mesma cabeça, mesmo cabelo, roupa nova
    E, X = NARA, .005; VE, VS, BR, PR = '#d8283a', '#b01c30', '#fffaf2', '#2c2230'
    r = [p for p in nara() if p.nome in ('cabeca', 'cabelo', 'tronco', 'bracoLeft', 'bracoRight', 'pernaLeft', 'pernaRight')]
    g = pe('gorro', 3600, rigido('Head'), passo=.0074); gorro(g, (X, 1.56, 0), .283, .04, .262, 1, VE, BR, -9, -.035); r.append(g)
    v = pe('casaco', 2600, pesos(E, TRONCO, 5), passo=.0064); v.mais(elip((X, 1.04, -.006), (.131, .114, .103)), VE, .02, LISO).mais(elip((X, .93, -.004), (.113, .13, .098)), VE, .06, LISO); r.append(v)
    g = pe('gola', 2400, pesos(E, TRONCO, 5), passo=.0058); g.mais(fofo(toro((X, 1.128, -.006), .083, .032, (10, 0, 0), .85), .005, 80), BR, .01, LISO)
    for y in np.linspace(.9, 1.1, 7): g.mais(elip((X, y, frente(v, X, y) - .002), (.021, .021, .014)), BR, .012, LISO)
    for l in (-1, 1): g.mais(elip((X + l * .014, 1.085, .108), (.012, .012, .009)), OURO, .001, VINIL)
    g.mais(elip((X, 1.074, .112), (.017, .017, .014)), OURO, .003, VINIL); r.append(g)   # guizo
    b = pe('faixa', 1500, pesos(E, ['Hips', 'Spine', 'Spine1'], 5), passo=.0058); b.mais(toro((X, .862, -.004), .1, .0265, None, 1.25), PR, .006, LISO).mais(estrela5((X, .864, .121), .046, .011, None, .56), OURO, .002, VINIL); r.append(b)
    s = pe('saia', 4000, saia(.76, .5), passo=.007); s.mais(cone_ondas(.55, .87, .29, .092, 9, .022, pot=1.75), VE, .01, LISO); r.append(s)
    f = pe('barraSaia', 3400, saia(.76, .5), passo=.0076); f.mais(fofo(cone_ondas(.522, .562, .299, .289, 9, .0235, esp=.024, pot=1), .005, 64), BR, .006, LISO); r.append(f)
    k = pe('estrela', 1100, saia(.76, .5), passo=.0044); z = frente(s, X + .1, .69); k.mais(estrela5((X + .1, .69, z + .006), .055, .011, (-26, 24, 0), .56), '#ffc62e', .001, VINIL); r.append(k)
    a = pe('anagua', 1100, saia(.76, .5), passo=.01); a.mais(cone_ondas(.51, .84, .245, .08, 10, .016), VS, .01, LISO); r.append(a)
    for l in ('Left', 'Right'):
        q = 1 if l == 'Left' else -1; A, F, H = E[l + 'Arm'][0], E[l + 'ForeArm'][0], E[l + 'Hand'][0]; wb = pesos(E, ['Spine2'] + bracos(l), 6)
        m = pe('manga' + l, 2400, wb, passo=.006); m.mais(elip(A + np.array([q * .008, -.012, 0]), (.066, .062, .064), (0, 0, q * 20)), VE, .01, LISO).mais(caps(A, F, .056, .05), VE, .03, LISO).mais(caps(F, F + (H - F) * .8, .05, .05), VE, .02, LISO).mais(fofo(toro(F + (H - F) * .8, .046, .0215, (-10, 0, q * 34), 1.2), .004, 90), BR, .005, LISO); r.append(m)
        x = E[l + 'Foot'][0][0]; w = pesos(E, pernas(l), 6)
        g = pe('meia' + l, 1300, w, passo=.006); g.mais(caps((x, .46, -.02), (x, .22, -.03), .066, .06), BR, .006, LISO)
        for i in range(5): barra(g, .45 - i * .056, .013, VE)
        r.append(g)
        g = pe('bota' + l, 2300, pesos(E, pernas(l)[1:], 6), passo=.006); g.mais(caps((x, .25, -.032), (x, .065, -.026), .066, .062), PR, .012, LISO).mais(elip((x, .058, .034), (.068, .052, .104)), PR, .03, LISO).mais(fofo(toro((x, .265, -.032), .058, .025, None, 1.15), .004, 80), BR, .005, LISO); r.append(g)
        g = pe('sola' + l, 1000, pesos(E, pernas(l)[1:], 6), passo=.0058); g.mais(caixa((x, .015, .024), (.07, .017, .118), .0165), '#7a4a2a', .004, LISO).mais(toro((x, .12, -.026), .064, .011), OURO, .002, VINIL); r.append(g)
    return r

@modelo
def noel():  # Papai Noel: barrigudo, barba de nuvem, cinto de estrela
    E, r, X = NARA, [], .005; pele, VE, VS, BR, PR, VD = '#d79a78', '#d8283a', '#b01c30', '#fffaf2', '#2c2230', '#3f8f56'
    C, R = (X, 1.446, .012), (.196, .194, .182); h = pe('cabeca', 4600, rigido('Head'), passo=.0055); cabeca(h, C, R, pele, (.074, 1.452), .046, mand=1.18, orelha=.044); r.append(h)
    b = pe('barba', 6000, rigido('Head'), passo=.007); eixo = (X, 1.4, -.05); b.mais(elip((X, 1.32, .065), (.19, .115, .125)), BR, .02, CABELO, 1.6).menos(elip((X, 1.425, .2), (.09, .078, .1)), .02); B_ = lambda pts, w, e=.024, **k: b.mais(mecha(pts, w, e, eixo, **k), BR, .006, CABELO, 1.6)
    for x, y0, y1, z0, z1 in [(-.18, 1.42, 1.2, .05, .1), (-.115, 1.33, 1.135, .14, .17), (-.04, 1.31, 1.085, .17, .2), (.04, 1.31, 1.085, .17, .2), (.115, 1.33, 1.135, .14, .17), (.18, 1.42, 1.2, .05, .1)]:
        o = -1 if x < 0 else 1; B_([(X + x, y0, z0), (X + x * 1.12, (y0 + y1) / 2 + .02, z0 + .035), (X + x * 1.0, y1 + .05, z1 + .022), (X + x * .8 + o * .012, y1, z1 + .03)], .08, .044, n=12, ponta=.45)
    for a in np.linspace(1.6, 4.68, 8): B_([(X + np.sin(a) * .185, 1.53, -.02 + np.cos(a) * .18), (X + np.sin(a) * .22, 1.44, -.02 + np.cos(a) * .21), (X + np.sin(a) * .225, 1.34, -.02 + np.cos(a) * .21), (X + np.sin(a) * .2, 1.24, -.02 + np.cos(a) * .2)], .076, .03, n=12, ponta=.6)
    for s in (-1, 1):
        B_([(X + s * .187, 1.52, .0), (X + s * .207, 1.45, .02), (X + s * .205, 1.38, .035), (X + s * .18, 1.3, .07)], .042, .028, n=12, ponta=.8)
        z = frente(h, X + s * .04, 1.372); B_([(X + s * .004, 1.386, z + .022), (X + s * .06, 1.384, z + .026), (X + s * .122, 1.356, z + .0), (X + s * .18, 1.386, z - .045)], .034, .027, n=14, ponta=.5)
    r.append(b)
    g = pe('gorro', 3600, rigido('Head'), passo=.0074); gorro(g, (X, 1.572, 0), .218, .037, .2, -1, VE, BR, -7, -.02); r.append(g)
    o = pe('oculos', 1000, rigido('Head'), passo=.0052)
    for s in (-1, 1): z = frente(h, X + s * .074, 1.455); o.mais(toro((X + s * .074, 1.456, z + .014), .062, .0062, (84, s * 20, 0)), OURO, .003, VINIL).mais(caps((X + s * .134, 1.462, z - .004), (X + s * .19, 1.47, z - .1), .005), OURO, .003, VINIL)
    o.mais(caps((X - .016, 1.452, frente(h, X, 1.455) + .014), (X + .016, 1.452, frente(h, X, 1.455) + .014), .0056), OURO, .004, VINIL); r.append(o)
    w0 = pesos(E, TRONCO, 5); w1 = saia(.8, .4, .85)
    def wc(p):
        a, b_, k = w0(p), w1(p), suave(.88, .74, p[:, 1]); d = {n: v * (1 - k) for n, v in a.items()}
        for n, v in b_.items(): d[n] = d.get(n, 0) + v * k
        return d
    c = pe('capa', 5200, wc, passo=.009); c.mais(elip((X, 1.05, -.002), (.186, .115, .145)), VE, .02, LISO).mais(elip((X, .9, .038), (.222, .2, .205)), VE, .06, LISO).mais(cone_ondas(.54, .84, .292, .215, 7, .012, .95, .02, .02, 1.1), VE, .04, LISO); r.append(c)
    d = pe('pelica', 4600, wc, passo=.0085); d.mais(fofo(cone_ondas(.52, .565, .3, .294, 7, .0125, .95, .02, .03, 1), .006, 60), BR, .006, LISO)
    for y in np.linspace(.57, 1.1, 14): d.mais(elip((X, y, frente(c, X, y) - .002), (.034, .03, .02)), BR, .02, LISO)
    r.append(d)
    g = pe('gola', 1700, w0, passo=.0075); g.mais(fofo(toro((X, 1.135, -.004), .105, .043, (8, 0, 0), .85), .006, 60), BR, .02, LISO); r.append(g)
    f = pe('faixa', 2400, wc, passo=.0072)  # cinto largo por cima da barriga
    y0 = .815
    def cinto(p): d = np.hypot(p[:, 0] - X, (p[:, 2] - .026) / .97); return np.maximum(np.abs(d - .248) - .014, np.abs(p[:, 1] - y0) - .032) * .9 - .004
    cinto.cx = (np.array([X, y0, .026]), .28); f.mais(cinto, PR, .004, LISO); z = frente(f, X, y0); f.mais(estrela5((X, y0 + .004, z + .012), .078, .017, (6, 0, 0), .56), OURO, .003, VINIL); r.append(f)
    for l in ('Left', 'Right'):
        q = 1 if l == 'Left' else -1; A, F, H = E[l + 'Arm'][0], E[l + 'ForeArm'][0], E[l + 'Hand'][0]; wb = pesos(E, ['Spine2'] + bracos(l), 6)
        b = pe('luva' + l, 1700, wb, passo=.006); b.mais(caps(F, H, .04, .036), VD, .01, LISO); mao(b, E, l, VD, .04, 1.1, LISO); r.append(b)
        m = pe('manga' + l, 2400, wb, passo=.0075); m.mais(caps(A, F, .078, .066), VE, .02, LISO).mais(caps(F, F + (H - F) * .74, .066, .066), VE, .03, LISO).mais(fofo(toro(F + (H - F) * .76, .058, .029, (-10, 0, q * 34), 1.2), .005, 70), BR, .006, LISO); r.append(m)
        K, P = E[l + 'Leg'][0], E[l + 'Foot'][0]; x = P[0]; w = pesos(E, pernas(l), 6)
        g = pe('calca' + l, 1000, w, passo=.0085); g.mais(caps(E[l + 'UpLeg'][0], K, .09, .076), VS, .01, LISO).mais(caps(K, (x, .2, -.03), .076, .066), VS, .015, LISO); r.append(g)
        g = pe('bota' + l, 2300, w, passo=.0068); g.mais(caps((x, .3, -.026), (x, .07, -.03), .078, .068), PR, .008, LISO).mais(elip((x, .058, .038), (.078, .057, .12)), PR, .035, LISO).mais(fofo(toro((x, .315, -.026), .068, .029, None, 1.15), .005, 66), BR, .006, LISO); r.append(g)
        g = pe('sola' + l, 900, w, passo=.0062); g.mais(caixa((x, .015, .026), (.078, .017, .13), .015), '#7a4a2a', .003, LISO).mais(toro((x, .14, -.028), .069, .012), OURO, .002, VINIL); r.append(g)
    return r

CABECA = dict(nara=(1.4, 1.225, .0), bento=(1.42, 1.235, .035), celeste=(1.34, 1.23, .035), jatoba=(1.34, 1.23, .03), ravi=(1.62, 1.44, .0), noel=(1.36, 1.23, .03), naranoel=(1.4, 1.225, .0))  # escala, altura do pescoço, quanto desce
FINO = dict(nara=(.74, .66), bento=(.74, .72), celeste=(.78, .8), jatoba=(.88, .85), ravi=(.8, .72), noel=(1., 1.), naranoel=(.74, .66))  # grossura de braços e pernas
def cartum(n, p, V):
    k, y0, dy = CABECA[n]; E = RAVI if n == 'ravi' else NARA
    if getattr(p.w, 'osso', '') == 'Head' or p.nome == 'cabelo': c = np.array([.005, y0, -.02 if n != 'ravi' else -.05]); return c + (V - c) * k - np.array([0, dy, 0])
    for l in ('Left', 'Right'):
        if not p.nome.endswith(l) or n == 'noel': continue
        br = p.nome.startswith(('braco', 'manga', 'punho', 'luva'))
        if not br and not p.nome.startswith(('perna', 'meia', 'bermuda')): return V
        f = FINO[n][0 if br else 1]; f = f + (1 - f) * .6 if p.nome.startswith(('manga', 'bermuda')) else f; seg = [E[l + b] for b in (('Arm', 'ForeArm', 'Hand') if br else ('UpLeg', 'Leg'))]; D, Q = [], []
        for a, b in seg: ab = b - a; u = np.clip((V - a) @ ab / (ab @ ab), 0, 1); q = a + u[:, None] * ab; D.append(np.linalg.norm(V - q, axis=1)); Q.append(q)
        q = np.array(Q)[np.argmin(D, 0), np.arange(len(V))]; F = np.full(len(V), f)
        if br: h, e = E[l + 'Hand']; u = (V - h) @ (e - h) / np.linalg.norm(e - h); F = f + (1.12 - f) * suave(-.03, .03, u)
        return q + (V - q) * F[:, None]
    return V
MIUDO = ('gola', 'detalhes', 'punho', 'sola', 'coracao', 'mascaraOlho', 'flor', 'no', 'botaDet', 'fitaChapeu', 'peito', 'barrado', 'meia', 'oculos', 'xale', 'faixa')  # contorno mais fino
def uma(a):
    n, i = a; ps = M[n](); p = ps[i]; p.alvo = int(p.alvo * .66); outros = [q for j, q in enumerate(ps) if j != i]; d = p.malha(); V, N = d['V'], d['N']
    ao = np.zeros(len(V))  # sombra de contato entre as peças (cabelo no rosto, gola no pescoço)
    for q in outros:
        lo = np.min([f.cx[0] - f.cx[1] for o, f, *_ in q.ops if o == '+'], 0); hi = np.max([f.cx[0] + f.cx[1] for o, f, *_ in q.ops if o == '+'], 0); m = ((V > lo - .07) & (V < hi + .07)).all(1)
        if m.any() and not (q.nome.startswith('braco') or p.nome.startswith('braco')):
            for h in (.018, .04, .07): ao[m] = np.maximum(ao[m], np.clip(1 - q.campo(V[m] + N[m] * h) / h, 0, 1) * .62)
    d['AO'] = np.clip(d['AO'], .45, 1) * (1 - ao)
    W = p.w(V); d['V'] = cartum(n, p, V)
    nm = sorted(W); A = np.stack([np.broadcast_to(W[k], len(V)) for k in nm], 1); A = np.pad(A, ((0, 0), (0, max(0, 4 - A.shape[1])))); nm = nm + [nm[0]] * max(0, 4 - len(nm)); o = np.argsort(-A, 1, kind='stable')[:, :4]; w = np.take_along_axis(A, o, 1); w = w / w.sum(1, keepdims=True)
    d['L'] = np.full(len(V), 110 if p.nome.startswith(MIUDO) else 255)
    d['osso'] = np.array(nm)[o]; d['peso'] = w; return n, i, d

if __name__ == '__main__':
    aqui = os.path.dirname(os.path.abspath(__file__)); cache = os.environ.get('CACHE', '/tmp/bonecos.pkl'); tudo = pickle.load(open(cache, 'rb')) if os.path.exists(cache) else {}
    nomes = sys.argv[1:] or list(M); lista = [(n, i) for n in nomes for i in range(len(M[n]()))]
    for n in nomes: tudo[n] = {}
    with Pool(4) as pool:
        for n, i, d in pool.imap_unordered(uma, lista): tudo[n][i] = d
    pickle.dump(tudo, open(cache, 'wb')); blob, idx = bytearray(), {}; pb, pj = os.path.join(aqui, '../esculturas/bonecos.bin'), os.path.join(aqui, '../esculturas/bonecos.json')
    if sys.argv[1:] and os.path.exists(pj):  # com nomes: os outros ficam byte a byte como estão
        ant, dados = json.load(open(pj)), open(pb, 'rb').read(); ord_ = sorted(ant, key=lambda n: ant[n]['o']); lim = {n: (ant[ord_[k + 1]]['o'] if k + 1 < len(ord_) else len(dados)) for k, n in enumerate(ord_)}
        for n in ord_:
            if n in nomes: continue
            while len(blob) % 4: blob += b'\0'
            o = len(blob); q = ant[n]; blob += dados[q['o']:lim[n]]; idx[n] = {**q, 'i': q['i'] - q['o'] + o, 'o': o}
    for n in M:
        if n not in tudo or n in idx: continue
        ps = [tudo[n][i] for i in sorted(tudo[n])]; J = lambda k: np.concatenate([p[k] for p in ps]); V = J('V'); W = J('peso'); O = J('osso'); nv = len(V); e = float(np.abs(V).max()); nm = sorted(set(O.ravel())); k4 = O.shape[1]
        v = np.zeros(nv, dtype=[('p', '<i2', 4), ('n', 'i1', 4), ('c', 'u1', 4), ('t', 'u1', 4), ('o', 'u1', 4), ('w', 'u1', 4)]); T = J('T').astype(int)
        v['p'][:, :3] = np.round(V / e * 32767); v['n'][:, :3] = np.round(J('N') * 127); v['c'][:, :3] = np.round(np.sqrt(J('C')) * 255); v['c'][:, 3] = np.round(J('AO') * 255); v['t'][:, 0] = T % 20; v['t'][:, 1] = np.clip(np.round(J('E') * 25), 0, 255); v['t'][:, 2] = T // 20; v['t'][:, 3] = J('L')
        ix = {b: i for i, b in enumerate(nm)}; v['o'][:, :k4] = np.vectorize(ix.get)(O); w = np.round(W * 255).astype(int); w[:, 0] += 255 - w.sum(1); v['w'][:, :k4] = w
        F, b = [], 0
        for p in ps: F.append(p['F'] + b); b += len(p['V'])
        F = np.concatenate(F); assert nv < 65536
        while len(blob) % 4: blob += b'\0'
        o = len(blob); blob += v.tobytes(); oi = len(blob); blob += F.astype('<u2').tobytes(); idx[n] = dict(o=o, v=nv, i=oi, f=len(F) * 3, e=round(e, 5), cab=len(ps[0]['F']) * 3, ossos=nm, cabeca=CABECA[n]); print(n, len(F), 'triângulos', nv, 'vértices')
    open(os.path.join(aqui, '../esculturas/bonecos.bin'), 'wb').write(blob); json.dump(idx, open(os.path.join(aqui, '../esculturas/bonecos.json'), 'w'), separators=(',', ':')); print(len(blob) // 1024, 'KB')
