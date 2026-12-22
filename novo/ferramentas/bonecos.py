"""Personagens com esqueleto: esculpe por volumes na pose de origem do esqueleto (dados/*.glb), dá
pesos de osso a cada vértice e grava dados/bonecos.bin + .json.
uso: python3 bonecos.py [nomes]      (CACHE=arquivo guarda o que não mudou)"""
import sys, os, json, pickle
from multiprocessing import Pool
import numpy as np
from escultor import *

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
BRISA = esq(dict(cx=.005, tronco=[(.768, -.007), (.852, -.007), (.946, -.007), (1.039, -.015), (1.166, -.003), (1.242, .002), (1.6, .0)],
    braco=[(.042, 1.115, -.024), (.17, 1.132, -.024), (.241, .954, -.01), (.364, .771, .024)], perna=[(.085, .717, -.007), (.085, .386, -.024), (.085, .098, -.041), (.085, .022, .078)],
    cabelo=dict(C=[(.005, 1.344, -.092), (.005, 1.174, -.185), (.005, 1.005, -.202), (.005, .87, -.21)], L=[(.115, 1.344, -.058), (.183, 1.174, -.1), (.191, 1.005, -.109), (.195, .87, -.11)], R=[(-.105, 1.344, -.058), (-.173, 1.174, -.1), (-.181, 1.005, -.109), (-.185, .87, -.11)])))
RAVI = esq(dict(cx=.005, tronco=[(.886, -.041), (.963, -.041), (1.064, -.041), (1.166, -.049), (1.386, -.058), (1.449, -.044), (1.8, -.04)],
    braco=[(.051, 1.302, -.058), (.203, 1.296, -.066), (.326, 1.073, -.073), (.457, .861, -.02)], perna=[(.11, .844, -.041), (.125, .462, -.015), (.127, .086, -.075), (.127, .022, .036)]))
OSSOS = {id(BRISA): BRISA, id(RAVI): RAVI}

def pesos(E, nomes, pot=7, folga=.012):
    """pesos pela distância a cada osso permitido"""
    def f(p):
        W = {}
        for n in nomes:
            a, b = E[n]; ab = b - a; t = np.clip((p - a) @ ab / (ab @ ab), 0, 1); W[n] = 1 / (np.linalg.norm(p - a - t[:, None] * ab, axis=1) + folga) ** pot
        s = sum(W.values()); return {n: w / s for n, w in W.items()}
    return f
def rigido(n): return lambda p: {n: np.ones(len(p))}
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
def dedos(p, E, l, pele, r=.034, k=1.0, tec=PELE):
    s = 1 if l == 'Left' else -1; h = E[l + 'Hand'][0]; d = E[l + 'Hand'][1] - h; d = d / np.linalg.norm(d); f = np.array([0, 0, 1.]); f = f - d * (f @ d); f /= np.linalg.norm(f); c = np.cross(d, f)
    p.mais(elip(h + d * .035 * k, (r * .95, r * 1.25, r * .95)), pele, .02, tec)
    for i in (-1, 0, 1): b = h + d * .06 * k + f * i * r * .62; p.mais(fita([b, b + d * .03 * k + c * s * -.004, b + d * .055 * k + c * s * -.014], r * .4, r * .33), pele, .008, tec)
    b = h + d * .02 * k + f * r * .8; p.mais(fita([b, b + d * .02 + f * .024, b + d * .045 + f * .03], r * .42, r * .34), pele, .012, tec)
def laco(p, c, e, corL, tec, g=(0, 0, 0), k=.006):
    R = rot(*g); q = lambda v: np.array(c) + R @ (np.array(v, float) * e)
    for s in (-1, 1): p.mais(elip(q((s * .95, .12, 0)), (.78 * e, .52 * e, .3 * e), (g[0], g[1], g[2] + s * 14)), corL, k, tec, 5).mais(caps(q((s * .2, -.15, 0)), q((s * .75, -1.25, .05)), .17 * e, .26 * e), corL, k, tec, 5)
    p.mais(elip(c, (.3 * e, .33 * e, .32 * e)), corL, k, tec, 5)
def cabeca(p, c, r, pele, queixo=.1, boch='#f0705e', nariz=.022, orelha=.05, olho=None):
    x, y, z = c; a, b, d = r
    p.mais(elip(c, r), pele, .02, PELE).mais(elip((x, y - b * .42, z + d * .22), (a * .74, b * .52, d * .7)), pele, queixo, PELE)
    if olho:  # órbita rasa: o olho encaixa
        for s in (-1, 1): p.menos(elip((x + s * olho[0], olho[1], olho[2] + .035), (olho[3] * 1.05, olho[3] * 1.12, .04)), .03)
    p.mais(elip((x, y - b * .2, z + d * 1.02), (nariz, nariz * .82, nariz * 1.05)), pele, .025, PELE)
    for s in (-1, 1): p.mais(elip((x + s * a * .99, y - b * .1, z - .01), (orelha * .55, orelha, orelha * .72)), pele, .015, PELE).tinta(elip((x + s * a * .6, y - b * .4, z + d * .78), (.052, .034, .07)), mistura(pele, boch, .42), PELE, 1, .03)

M = {}
def modelo(f): M[f.__name__] = f; return f

@modelo
def brisa():
    E, r, X = BRISA, [], .005; pele, cab, luz = '#9a5a36', '#3b1c14', '#8a4524'; lil, tom = '#b79df0', '#e85d8c'
    h = pe('cabeca', 3600, rigido('Head'), passo=.0065); cabeca(h, (X, 1.45, .015), (.212, .212, .196), pele, .09, '#d9553f', olho=(.088, 1.438, .175, .062))
    for i, (a, b) in enumerate([(.10, .0), (.125, -.012), (.148, .004)]):
        for s in (-1, 1): h.tinta(elip((X + s * a, 1.383 + b, .18), (.005, .005, .05)), '#7a3f22', PELE, 1, .003)
    r.append(h)
    c = pe('cabelo', 5200, pesos(E, ['Head', 'CabeloC1', 'CabeloC2', 'CabeloC3', 'CabeloL1', 'CabeloL2', 'CabeloL3', 'CabeloR1', 'CabeloR2', 'CabeloR3'], 5, .02), passo=.0085)
    w0 = c.w
    def w(p):  # a calota não mexe; só o comprimento balança
        W = w0(p); k = suave(1.42, 1.24, p[:, 1]) * suave(.14, .0, p[:, 2]); W = {n: v * k for n, v in W.items()}; W['Head'] += 1 - k; return W
    c.w = w
    c.mais(elip((X, 1.515, -.038), (.243, .205, .222)), cab, .02, CABELO, 2).menos(elip((X, 1.395, .2), (.182, .165, .15)), .03)
    ang = np.linspace(-1.95, 1.95, 11)
    for i, a in enumerate(ang):  # mechas onduladas atrás
        s, co = np.sin(a), -np.cos(a); q = .5 + .5 * np.sin(i * 2.4); f = 1.02 + .05 * q + .1 * abs(a) / 2; R = .19
        pts = curva([(X + s * R, 1.47, -.03 + co * R * .85), (X + s * R * 1.2, 1.33, -.04 + co * R * 1.02), (X + s * R * (1.02 + .14 * (i % 2)), 1.2, -.05 + co * R * 1.0), (X + s * R * 1.22, f + .05, -.05 + co * R * 1.12), (X + s * R * (1.34 - .2 * (i % 2)), f - .06, -.045 + co * R * 1.0)], 10)
        c.mais(fita(pts, .068, .024), cab, .012, CABELO, 2)
        c.tinta(elip((X + s * R * 1.25, f - .05, -.05 + co * R * 1.05), (.07, .1, .07)), luz, CABELO, 2, .05)
    for a, b, q in [((-.02, 1.7, .04), (-.13, 1.62, .19), (-.2, 1.5, .135)), ((.0, 1.71, .05), (-.05, 1.645, .2), (-.105, 1.565, .2)), ((.03, 1.7, .05), (.06, 1.64, .2), (.135, 1.555, .185)), ((.05, 1.69, .04), (.16, 1.61, .16), (.212, 1.47, .12))]:
        c.mais(fita(curva([a, b, q], 7), .055, .02), cab, .014, CABELO, 2)
    for s in (-1, 1): c.mais(fita(curva([(X + s * .19, 1.53, .1), (X + s * .222, 1.41, .1), (X + s * .2, 1.29, .1), (X + s * .228, 1.2, .085)], 8), .04, .014), cab, .012, CABELO, 2)
    c.tinta(toro((X, 1.6, -.02), .2, .024, (12, 0, 0)), '#7a4028', CABELO, 2, .02)
    r.append(c)
    l = pe('laco', 1100, rigido('Head'), passo=.006); laco(l, (.17, 1.685, .06), .08, tom, VINIL + SAPATO, (-14, 38, -34)); r.append(l)
    t = pe('tronco', 2400, pesos(E, TRONCO, 5), passo=.007)
    t.mais(caps((X, 1.12, -.005), (X, 1.29, .0), .05, .048), pele, .02, PELE)
    t.mais(elip((X, 1.04, -.006), (.112, .11, .09)), lil, .02, BOLINHA + ROUPA, 5).mais(elip((X, .9, -.004), (.098, .12, .084)), lil, .06, BOLINHA + ROUPA, 5)
    t.mais(toro((X, 1.128, -.004), .068, .021, (8, 0, 0), .7), CREME, .008, RENDA, 6).mais(toro((X, .852, -.004), .093, .024, None, .9), tom, .008, VINIL + SAPATO)
    t.tinta(coracao(X + .045, 1.05, .036), CREME, LISO, 1, .001).tinta(coracao(X + .045, 1.05, .029), '#ff4f6d', TRICO, 9, .001)  # o remendo de Ilma
    for y in (.955, .99, 1.025): t.mais(elip((X - .012, y, .092 - abs(y - 1) * .1), (.0095, .0095, .006)), OURO, .002, VINIL)
    r.append(t)
    b = pe('lacoCostas', 900, rigido('Hips'), passo=.007); laco(b, (X, .858, -.118), .07, tom, VINIL + SAPATO, (0, 180, 0)); r.append(b)
    s = pe('saia', 3600, saia(.76, .5), passo=.0075); s.mais(cone_ondas(.545, .865, .272, .09, 9, .02), lil, .01, BOLINHA + ROUPA, 5).mais(cone_ondas(.515, .56, .285, .272, 9, .021, esp=.011, pot=1), CREME, .008, RENDA, 6); r.append(s)
    a = pe('anagua', 900, saia(.76, .5), passo=.011); a.mais(cone_ondas(.5, .84, .232, .08, 7, .012), '#fffaf0', .01, LISO); r.append(a)
    for l in ('Left', 'Right'):
        q = 1 if l == 'Left' else -1; A, F, H = E[l + 'Arm'][0], E[l + 'ForeArm'][0], E[l + 'Hand'][0]
        b = pe('braco' + l, 1900, pesos(E, ['Spine2'] + bracos(l), 6), passo=.0058)
        b.mais(caps(A, F, .041, .036), pele, .01, PELE).mais(caps(F, H, .036, .03), pele, .015, PELE); dedos(b, E, l, pele, .033)
        b.mais(elip(A + np.array([q * .006, -.022, 0]), (.072, .068, .07), (0, 0, q * 20)), lil, .008, BOLINHA + ROUPA, 5).mais(toro(A + (F - A) * .36, .045, .015, (0, 0, q * 21)), CREME, .006, RENDA, 6)
        b.mais(toro(F + (H - F) * .86, .032, .011, (-10, 0, q * 34)), tom, .004, VINIL + SAPATO); r.append(b)
        L, K, P = E[l + 'UpLeg'][0], E[l + 'Leg'][0], E[l + 'Foot'][0]; x = P[0]
        g = pe('perna' + l, 1900, pesos(E, pernas(l), 6), passo=.0068)
        g.mais(caps(L, K, .064, .05), pele, .01, PELE).mais(caps(K, (x, .1, -.03), .05, .042), pele, .015, PELE)
        g.mais(caps((x, .32, -.026), (x, .1, -.03), .053, .047), CREME, .006, LISTRA, 6).mais(toro((x, .325, -.026), .046, .014), tom, .006, TRICO + SAPATO, 6)
        g.mais(caps((x, .15, -.032), (x, .06, -.028), .062, .058), tom, .012, VINIL + SAPATO).mais(elip((x, .048, .035), (.064, .05, .112)), tom, .025, VINIL + SAPATO).mais(toro((x, .158, -.032), .054, .014), CREME, .006, LISO)
        g.mais(caixa((x, .012, .018), (.062, .014, .112), .013), CREME, .005, VINIL); 
        for k in range(3): g.mais(caps((x - .025, .075 + k * .022, .062 - k * .026), (x + .025, .075 + k * .022, .062 - k * .026), .0055), CREME, .003, LISO)
        r.append(g)
    return r

@modelo
def ravi():
    E, r, X = RAVI, [], .005; pele, cab = '#d9a27a', '#1d1a2b'; cas, for_, bot = '#1f6b57', '#d6325a', '#3a2036'
    h = pe('cabeca', 3000, rigido('Head'), passo=.0062); cabeca(h, (X, 1.625, -.02), (.148, .172, .152), pele, .07, '#d0705c', .026, .046, olho=(.06, 1.63, .1, .042))
    h.esc = 1.16; r.append(h)
    m = pe('mascara', 2800, rigido('Head'), passo=.0045); m.esc = 1.16  # meia máscara de porcelana
    f = elip((X, 1.622, -.012), (.163, .19, .17)); g = elip((X, 1.622, -.02), (.152, .178, .158))
    def casca(p, f=f, g=g): return np.maximum(np.maximum(f(p), -g(p)), np.maximum(-(p[:, 0] - X - .012 + .012 * np.sin(p[:, 1] * 60)), np.maximum(.03 - p[:, 2], 1.53 - p[:, 1])))
    casca.cx = f.cx; m.mais(casca, '#fff4e2', .004, VINIL)
    for i in range(5): m.tinta(caps((X + .03 + i * .004, 1.755 - i * .022, .12), (X + .062 + i * .004, 1.745 - i * .022, .12), .0035), '#b3123b', LISO, 1, .0015)
    m.mais(toro((X + .062, 1.632, .137), .036, .011, (84, 22, 0)), '#b3123b', .004, VINIL).mais(elip((X + .062, 1.632, .134), (.035, .035, .012), (0, 22, 0)), '#d6203f', .003, VINIL)
    for a in range(4): m.tinta(caps((X + .062 + np.cos(a * 1.571 + .78) * .013, 1.632 + np.sin(a * 1.571 + .78) * .013, .1), (X + .066 + np.cos(a * 1.571 + .78) * .013, 1.632 + np.sin(a * 1.571 + .78) * .013, .2), .006), '#3a0a18', LISO, 1, .001)
    r.append(m)
    c = pe('cabelo', 3400, rigido('Head'), passo=.0075); c.esc = 1.16; c.mais(elip((X, 1.695, -.05), (.168, .135, .16)), cab, .02, CABELO, 2).menos(elip((X, 1.59, .13), (.145, .145, .12)), .02)
    for a, b, q, w, k in [((.05, 1.79, .04), (-.05, 1.9, .1), (-.2, 1.8, .12), .06, 0), ((.06, 1.78, .0), (-.02, 1.92, .0), (-.2, 1.88, .0), .06, 0), ((.09, 1.77, .03), (.07, 1.87, .1), (-.06, 1.82, .19), .05, 1), ((.05, 1.78, -.08), (.06, 1.9, -.12), (-.06, 1.93, -.2), .06, 0), ((.12, 1.74, -.03), (.17, 1.8, -.04), (.2, 1.87, -.1), .045, 0), ((0, 1.72, -.17), (.0, 1.72, -.26), (-.03, 1.82, -.33), .055, 0), ((-.1, 1.66, -.15), (-.13, 1.6, -.2), (-.17, 1.55, -.27), .05, 0), ((.1, 1.66, -.15), (.13, 1.6, -.2), (.17, 1.57, -.27), .05, 0), ((0, 1.62, -.18), (0, 1.55, -.22), (0, 1.48, -.28), .05, 0)]:
        c.mais(fita(curva([a, b, q], 7), w, .008), '#f1e6da' if k else cab, .02, CABELO, 2)
    for s in (-1, 1): c.mais(fita([(X + s * .145, 1.66, .015), (X + s * .15, 1.58, .03), (X + s * .13, 1.52, .05)], .022, .006), cab, .01, CABELO, 2)
    r.append(c)
    t = pe('tronco', 3400, pesos(E, TRONCO, 5), passo=.0085)
    t.mais(caps((X, 1.32, -.055), (X, 1.5, -.045), .05, .05), pele, .02, PELE).mais(elip((X, 1.22, -.045), (.152, .15, .105)), CREME, .03, LISTRA, 5).mais(elip((X, 1.02, -.04), (.118, .16, .092)), CREME, .06, LISTRA, 5)
    j = elip((X, 1.2, -.052), (.176, .172, .124)); k_ = caps((X, 1.12, -.05), (X, .9, -.045), .134, .128)
    def casaco(p): d = np.minimum(j(p), k_(p)); ab = np.abs(p[:, 0] - X) - (.028 + np.clip(p[:, 1] - 1.05, 0, 1) * .22); return np.maximum(d, -np.maximum(ab, .0 - p[:, 2])) 
    casaco.cx = (np.array([X, 1.08, -.05]), .34); t.mais(casaco, cas, .012, JEANS, 4)
    for s in (-1, 1):
        t.mais(fita([(X + s * .115, 1.36, -.04), (X + s * .09, 1.28, .055), (X + s * .045, 1.16, .082), (X + s * .035, 1.06, .085)], .03, .02), for_, .01, VINIL)
        for y in (.95, 1.0, 1.05): t.mais(elip((X + s * .062, y, .083), (.013, .013, .008)), OURO, .002, VINIL)
        t.mais(caps((X + s * .1, 1.372, -.1), (X + s * .15, 1.31, -.06), .034, .045), cas, .03, JEANS, 4)
    t.mais(toro((X, 1.4, -.07), .088, .045, (-16, 0, 0), .75), for_, .02, TRICO, 5).mais(toro((X, .925, -.045), .127, .026), '#7a3b22', .006, VINIL).mais(caixa((X, .925, .088), (.03, .026, .01), .008), OURO, .004, VINIL)
    r.append(t)
    s = pe('abas', 3000, saia(.9, .5, .85, .1), passo=.0095); ab = cone_ondas(.4, .93, .285, .122, 7, .026, .9, -.045, .014, 1.2)
    def aberta(p): return np.maximum(ab(p), .075 * suave(.95, .5, p[:, 1]) + .02 - np.abs(p[:, 0] - X) * np.where(p[:, 2] > -.045, 1, 9))
    aberta.cx = ab.cx; s.mais(aberta, cas, .01, JEANS, 4); fd = cone_ondas(.4, .93, .27, .1, 7, .026, .9, -.045, .012, 1.2); s.tinta(fd, for_, BOLINHA, 4, .004); barra(s, .425, .03, OURO, .004); r.append(s)
    for l in ('Left', 'Right'):
        q = 1 if l == 'Left' else -1; A, F, H = E[l + 'Arm'][0], E[l + 'ForeArm'][0], E[l + 'Hand'][0]
        b = pe('braco' + l, 2000, pesos(E, ['Spine2'] + bracos(l), 6), passo=.007)
        b.mais(elip(A + np.array([0, -.01, 0]), (.075, .07, .072)), cas, .02, JEANS, 4).mais(caps(A, F, .06, .052), cas, .03, JEANS, 4).mais(caps(F, F + (H - F) * .72, .052, .058), cas, .02, JEANS, 4).mais(toro(F + (H - F) * .7, .056, .016, (-14, 0, q * 32)), for_, .006, VINIL)
        b.mais(caps(F + (H - F) * .7, H, .036, .034), bot, .01, VINIL); dedos(b, E, l, bot, .04, 1.15, VINIL)
        f = elip(F + np.array([q * .03, .02, -.04]), .042); b.tinta(f, '#f0842a', XADREZ, 6, .002); r.append(b)
        L, K, P = E[l + 'UpLeg'][0], E[l + 'Leg'][0], E[l + 'Foot'][0]; x = P[0]
        g = pe('perna' + l, 2000, pesos(E, pernas(l), 6), passo=.0085)
        g.mais(caps(L, K, .076, .056), '#4b3566', .01, LISTRA, 4).mais(caps(K, (x, .1, -.065), .056, .044), '#4b3566', .015, LISTRA, 4)
        g.mais(caps((x, .4, -.03), (x, .09, -.068), .07, .056), bot, .008, VINIL).mais(toro((x, .405, -.03), .068, .02), '#7a3b52', .008, VINIL).mais(elip((x, .055, .0), (.062, .055, .13)), bot, .03, VINIL).mais(elip((x, .05, .11), (.04, .032, .05)), bot, .03, VINIL).mais(caixa((x, .013, -.01), (.058, .014, .12), .012), '#1d1024', .005, VINIL)
        for y in (.18, .28): g.mais(toro((x, y, -.052), .063, .009), '#7a3b52', .003, VINIL).mais(elip((x + q * .06, y, -.03), (.012, .016, .016)), OURO, .003, VINIL)
        r.append(g)
    return r

def corpo_simples(r, E, l, pele, manga, tecM, escM, rb=.045, longa=False, mao=.035):
    q = 1 if l == 'Left' else -1; A, F, H = E[l + 'Arm'][0], E[l + 'ForeArm'][0], E[l + 'Hand'][0]
    b = pe('braco' + l, 1500, pesos(E, ['Spine2'] + bracos(l), 6), passo=.0068); b.mais(caps(A, F, rb, rb * .9), pele, .01, PELE).mais(caps(F, H, rb * .9, rb * .75), pele, .015, PELE); dedos(b, E, l, pele, mao)
    if longa: b.mais(elip(A + np.array([0, -.01, 0]), rb * 1.65), manga, .01, tecM, escM).mais(caps(A, F, rb * 1.5, rb * 1.4), manga, .03, tecM, escM).mais(caps(F, F + (H - F) * .8, rb * 1.4, rb * 1.55), manga, .02, tecM, escM)
    else: b.mais(elip(A + np.array([q * .004, -.02, 0]), (rb * 1.75, rb * 1.65, rb * 1.7)), manga, .01, tecM, escM).mais(caps(A, A + (F - A) * .5, rb * 1.5, rb * 1.45), manga, .02, tecM, escM)
    r.append(b); return b

@modelo
def bento():
    E, r, X = BRISA, [], .005; pele, ver, azul = '#8a4b2c', '#ef4136', '#3b7fc9'
    h = pe('cabeca', 3000, rigido('Head'), passo=.0072); cabeca(h, (X, 1.47, .015), (.235, .225, .212), pele, .1, '#d9553f', .026, .06, olho=(.094, 1.455, .19, .062)); r.append(h)
    c = pe('cabelo', 2600, rigido('Head'), passo=.0085); c.mais(elip((X, 1.53, -.05), (.25, .2, .215)), '#2a1512', .02, CABELO, 2).menos(elip((X, 1.42, .2), (.2, .19, .16)), .02)
    g = np.random.default_rng(4)
    for i in range(34):  # cachinhos por baixo do boné
        a = g.uniform(-2.3, 2.3); y = g.uniform(1.4, 1.52); c.mais(elip((X + np.sin(a) * .235, y, -.045 - np.cos(a) * .2), g.uniform(.032, .046)), '#3a1d16', .012, CABELO, 2)
    r.append(c)
    b = pe('bone', 2400, rigido('Head'), passo=.0085); f = elip((X, 1.555, -.03), (.262, .195, .235), (-10, 0, 0))
    def copa(p): return np.maximum(f(p), 1.545 - p[:, 1] - (p[:, 2]) * -.12)
    copa.cx = f.cx; b.mais(copa, ver, .01, VINIL).mais(elip((X, 1.575, .24), (.165, .022, .15), (10, 0, 0)), '#ffc62e', .012, VINIL).mais(elip((X, 1.745, -.05), (.026, .018, .026)), '#ffc62e', .005, VINIL)
    for a in (0, 1.05, 2.1): b.tinta(lambda p, a=a: np.abs((p[:, 0] - X) * np.cos(a) + (p[:, 2] + .04) * np.sin(a)) - .004, '#b3202a', LISO, 1, .002)
    b.mais(elip((X, 1.62, .195), (.05, .045, .02), (-35, 0, 0)), CREME, .004, VINIL).tinta(elip((X, 1.622, .205), (.026, .026, .03)), '#3b7fc9', VINIL, 1, .002); r.append(b)
    t = pe('tronco', 2200, pesos(E, TRONCO, 5), passo=.0078); t.mais(caps((X, 1.1, 0), (X, 1.3, 0), .05), pele, .02, PELE).mais(elip((X, 1.03, -.005), (.125, .115, .1)), CREME, .02, LISTRA, 6).mais(elip((X, .9, -.004), (.128, .13, .108)), CREME, .06, LISTRA, 6).mais(toro((X, 1.13, 0), .058, .018), ver, .008, TRICO, 6)
    t.mais(elip((X, .79, -.005), (.135, .1, .112)), azul, .012, JEANS, 4).mais(caixa((X, .935, .092), (.075, .065, .018), .014, (-6, 0, 0)), azul, .012, JEANS, 4).mais(caixa((X, .925, .112), (.036, .03, .008), .008, (-6, 0, 0)), '#ffc62e', .004, CHITA, 7)
    for s in (-1, 1): t.mais(fita([(X + s * .06, .985, .1), (X + s * .078, 1.1, .062), (X + s * .078, 1.135, -.02), (X + s * .06, 1.05, -.1), (X + s * .04, .87, -.115)], .016, .016), azul, .006, JEANS, 4).mais(elip((X + s * .06, .985, .113), (.013, .013, .008)), OURO, .002, VINIL)
    r.append(t)
    for l in ('Left', 'Right'):
        q = 1 if l == 'Left' else -1; corpo_simples(r, E, l, pele, CREME, LISTRA, 6, .04); L, K, P = E[l + 'UpLeg'][0], E[l + 'Leg'][0], E[l + 'Foot'][0]; x = P[0]
        g = pe('perna' + l, 1900, pesos(E, ['Hips'] + pernas(l), 6), passo=.0075); g.mais(caps(L, (x, .42, -.02), .082, .078), azul, .01, JEANS, 4).mais(toro((x, .41, -.022), .068, .02), '#7fb4e6', .008, JEANS, 4).mais(caps(K, (x, .1, -.03), .046, .04), pele, .01, PELE).mais(caps((x, .2, -.03), (x, .1, -.03), .05), CREME, .005, LISTRA, 8)
        g.mais(elip(K + np.array([0, -.03, .042]), (.025, .02, .012)), '#ffd9b0', .003, LISO)  # curativo no joelho
        g.mais(caps((x, .12, -.032), (x, .06, -.028), .062), ver, .012, VINIL).mais(elip((x, .05, .035), (.068, .052, .118)), ver, .025, VINIL).mais(elip((x, .045, .115), (.055, .038, .045)), CREME, .01, VINIL).mais(caixa((x, .012, .02), (.066, .014, .118), .013), CREME, .005, VINIL); r.append(g)
    return r

@modelo
def celeste():
    E, r, X = BRISA, [], .005; pele, cab, ver = '#7d4429', '#efe9f6', '#e02c55'
    h = pe('cabeca', 3000, rigido('Head'), passo=.0068); cabeca(h, (X, 1.44, .02), (.2, .198, .188), pele, .11, '#d9553f', .031, .052, olho=(.08, 1.44, .175, .05))
    for s in (-1, 1): h.mais(toro((X + s * .082, 1.438, .208), .066, .0085, (86, s * 10, 0)), OURO, .002, VINIL).mais(elip((X + s * .2, 1.37, .015), (.018, .024, .018)), OURO, .004, VINIL)
    h.mais(caps((X - .02, 1.446, .222), (X + .02, 1.446, .222), .007), OURO, .002, VINIL); r.append(h)
    c = pe('cabelo', 3400, rigido('Head'), passo=.0085); c.mais(elip((X, 1.505, -.035), (.222, .19, .2)), cab, .02, CABELO, 1.6).menos(elip((X, 1.405, .19), (.172, .17, .15)), .02)
    for i in range(9): a = (i - 4) * .3; c.mais(elip((X + np.sin(a) * .17, 1.595 - abs(a) * .07, .015 + np.cos(a) * .15), .046), cab, .02, CABELO, 1.6)
    c.mais(elip((X, 1.715, -.06), (.115, .095, .11)), cab, .015, CABELO, 1.6).mais(toro((X, 1.65, -.055), .075, .02), ver, .01, VINIL)
    for a in range(5): c.mais(elip((X + .15 + np.cos(a * 1.257) * .032, 1.625 + np.sin(a * 1.257) * .032, .12), (.025, .025, .014)), '#ffd23f', .004, VINIL)
    c.mais(elip((X + .15, 1.625, .128), .017), '#ff7a3c', .003, VINIL).mais(caps((X - .13, 1.8, -.05), (X + .13, 1.68, -.04), .009), OURO, .004, VINIL).mais(elip((X - .14, 1.805, -.05), .026), '#2f9f8a', .004, VINIL); r.append(c)
    t = pe('tronco', 2600, pesos(E, TRONCO, 5), passo=.0085); t.mais(caps((X, 1.1, 0), (X, 1.3, .01), .056), pele, .02, PELE).mais(elip((X, 1.03, .01), (.165, .125, .14)), ver, .02, CHITA, 3).mais(elip((X, .88, .015), (.18, .15, .165)), ver, .06, CHITA, 3)
    t.mais(fita(curva([(X - .16, 1.13, -.02), (X - .09, 1.11, .11), (X + .02, .99, .165), (X + .05, .9, .17)], 9), .045, .035), OURO, .02, TRICO, 5).mais(fita(curva([(X + .16, 1.13, -.02), (X + .09, 1.11, .11), (X + .0, 1.0, .165), (X - .06, .9, .17)], 9), .045, .035), OURO, .02, TRICO, 5).mais(toro((X, 1.12, -.02), .135, .045, (12, 0, 0), .8), OURO, .03, TRICO, 5); r.append(t)
    s = pe('saia', 3200, saia(.78, .3, .8), passo=.0098); s.mais(cone_ondas(.13, .86, .33, .165, 11, .022, .95, .01, .015, 1.7), ver, .012, CHITA, 3).mais(cone_ondas(.09, .15, .345, .335, 11, .024, .95, .01, .013, 1), CREME, .008, RENDA, 5); r.append(s)
    a = pe('avental', 1900, saia(.78, .3, .8), passo=.0085); b_ = cone_ondas(.26, .85, .347, .19, 11, .022, .95, .012, .012, 1.7)
    def av(p): return np.maximum(b_(p), np.maximum(.02 - p[:, 2], np.abs(p[:, 0] - X) - .17 + np.clip(.4 - p[:, 1], 0, 1) ** 2 * 1.6))
    av.cx = b_.cx; a.mais(av, '#9fe6d6', .01, BOLINHA, 5).mais(toro((X, .845, .012), .178, .02), '#2f9f8a', .008, VINIL); a.mais(elip((X + .02, .6, .305), (.075, .055, .02), (-16, 0, 0)), '#2f9f8a', .01, BOLINHA, 6).mais(caps((X + .05, .63, .32), (X + .075, .74, .3), .006), OURO, .003, VINIL); r.append(a)
    for l in ('Left', 'Right'):
        q = 1 if l == 'Left' else -1; corpo_simples(r, E, l, pele, ver, CHITA, 3, .05); x = E[l + 'Foot'][0][0]
        g = pe('pe' + l, 700, pesos(E, pernas(l), 6), passo=.009); g.mais(caps((x, .3, -.025), (x, .08, -.03), .05), CREME, .01, LISO).mais(elip((x, .05, .035), (.066, .05, .115)), '#7a3b52', .02, VINIL).mais(caixa((x, .012, .02), (.062, .013, .112), .012), '#3a2036', .005, VINIL); r.append(g)
    return r

@modelo
def tome():
    E, r, X = BRISA, [], .005; pele, am, azul, bar = '#dc9c74', '#ffc21f', '#2b6ea6', '#fbf6ec'
    h = pe('cabeca', 3000, rigido('Head'), passo=.0068); cabeca(h, (X, 1.44, .015), (.195, .195, .182), pele, .1, '#e06a52', .042, .054, olho=(.074, 1.462, .165, .045)); h.tinta(elip((X, 1.4, .215), (.045, .036, .05)), '#e06a52', PELE, 1, .014); r.append(h)
    b = pe('barba', 2600, rigido('Head'), passo=.0078); b.mais(elip((X, 1.325, .075), (.17, .115, .13)), bar, .02, CABELO, 1.6).menos(elip((X, 1.41, .2), (.075, .05, .1)), .02)
    for i, (x, y, z) in enumerate([(0, 1.13, .17), (-.07, 1.17, .15), (.07, 1.17, .15), (-.12, 1.23, .1), (.12, 1.23, .1)]): b.mais(fita(curva([(X + x * 1.2, 1.32, .1), (X + x * 1.25, 1.24, z), (X + x * .8, y, z + .01)], 6), .062, .016), bar, .02, CABELO, 1.6)
    for s in (-1, 1): b.mais(fita(curva([(X + s * .01, 1.378, .222), (X + s * .075, 1.368, .215), (X + s * .14, 1.4, .165)], 6), .032, .009), '#ffffff', .01, CABELO, 1.6).mais(fita([(X + s * .185, 1.47, .02), (X + s * .19, 1.38, .035), (X + s * .15, 1.31, .07)], .035, .03), bar, .02, CABELO, 1.6)
    r.append(b)
    c = pe('chapeu', 2400, rigido('Head'), passo=.0088); f = elip((X, 1.55, -.012), (.225, .185, .215))
    def copa(p): return np.maximum(f(p), 1.545 - p[:, 1])
    copa.cx = f.cx; c.mais(copa, am, .01, VINIL)
    aba = elip((X, 1.555, -.045), (.32, .03, .345), (-11, 0, 0)); c.mais(aba, am, .025, VINIL).tinta(lambda p: np.abs(p[:, 1] - 1.598 - p[:, 2] * -.05) - .02, azul, VINIL, 1, .002); r.append(c)
    t = pe('tronco', 2600, pesos(E, TRONCO, 5), passo=.0085); t.mais(elip((X, 1.04, .0), (.17, .12, .135)), am, .02, VINIL).mais(elip((X, .88, .01), (.178, .16, .152)), am, .07, VINIL).mais(toro((X, 1.135, -.005), .1, .042, (10, 0, 0), .8), azul, .02, TRICO, 5)
    for y in (.8, .9, 1.0): t.mais(elip((X + .015, y, .158 - abs(y - .88) * .18), (.02, .02, .011)), azul, .003, VINIL)
    r.append(t); s = pe('capa', 2600, saia(.78, .35, .85), passo=.0098); s.mais(cone_ondas(.27, .84, .265, .168, 5, .014, .95, .005, .015, 1.2), am, .012, VINIL)
    for q in (-1, 1): s.mais(caixa((X + q * .13, .6, .19), (.055, .05, .018), .015, (-10, q * 30, 0)), am, .008, VINIL)
    r.append(s)
    for l in ('Left', 'Right'):
        corpo_simples(r, E, l, pele, am, VINIL, 1, .046, True, .037); K, P = E[l + 'Leg'][0], E[l + 'Foot'][0]; x = P[0]
        g = pe('perna' + l, 1300, pesos(E, pernas(l), 6), passo=.0085); g.mais(caps(E[l + 'UpLeg'][0], K, .075, .066), '#3b4f6e', .01, JEANS, 4).mais(caps(K, (x, .1, -.03), .062, .055), '#3b4f6e', .015, JEANS, 4).mais(caps((x, .29, -.026), (x, .07, -.03), .074, .064), azul, .008, VINIL).mais(toro((x, .295, -.026), .066, .018), '#fff0b0', .006, VINIL).mais(elip((x, .055, .035), (.074, .056, .122)), azul, .025, VINIL).mais(caixa((x, .013, .02), (.07, .015, .12), .013), '#16314d', .005, VINIL); r.append(g)
    return r

def uma(a):
    n, i = a; ps = M[n](); p = ps[i]; outros = [q for j, q in enumerate(ps) if j != i]; d = p.malha(); V, N = d['V'], d['N']
    ao = np.zeros(len(V))  # sombra de contato entre as peças (cabelo no rosto, gola no pescoço)
    for q in outros:
        lo = np.min([f.cx[0] - f.cx[1] for o, f, *_ in q.ops if o == '+'], 0); hi = np.max([f.cx[0] + f.cx[1] for o, f, *_ in q.ops if o == '+'], 0); m = ((V > lo - .07) & (V < hi + .07)).all(1)
        if m.any() and not (q.nome.startswith('braco') or p.nome.startswith('braco')):
            for h in (.018, .04, .07): ao[m] = np.maximum(ao[m], np.clip(1 - q.campo(V[m] + N[m] * h) / h, 0, 1) * .62)
    d['AO'] = np.clip(d['AO'], .45, 1) * (1 - ao)
    if hasattr(p, 'esc'): c = np.array([.005, 1.5, -.045]); V = d['V'] = c + (V - c) * p.esc
    W = p.w(V); nm = sorted(W); A = np.stack([np.broadcast_to(W[k], len(V)) for k in nm], 1); A = np.pad(A, ((0, 0), (0, max(0, 4 - A.shape[1])))); nm = nm + [nm[0]] * max(0, 4 - len(nm)); o = np.argsort(-A, 1, kind='stable')[:, :4]; w = np.take_along_axis(A, o, 1); w = w / w.sum(1, keepdims=True)
    d['osso'] = np.array(nm)[o]; d['peso'] = w; return n, i, d

if __name__ == '__main__':
    aqui = os.path.dirname(os.path.abspath(__file__)); cache = os.environ.get('CACHE', '/tmp/bonecos.pkl'); tudo = pickle.load(open(cache, 'rb')) if os.path.exists(cache) else {}
    nomes = sys.argv[1:] or list(M); lista = [(n, i) for n in nomes for i in range(len(M[n]()))]
    for n in nomes: tudo[n] = {}
    with Pool(4) as pool:
        for n, i, d in pool.imap_unordered(uma, lista): tudo[n][i] = d
    pickle.dump(tudo, open(cache, 'wb')); blob, idx = bytearray(), {}
    for n in M:
        if n not in tudo: continue
        ps = [tudo[n][i] for i in sorted(tudo[n])]; J = lambda k: np.concatenate([p[k] for p in ps]); V = J('V'); W = J('peso'); O = J('osso'); nv = len(V); e = float(np.abs(V).max()); nm = sorted(set(O.ravel())); k4 = O.shape[1]
        v = np.zeros(nv, dtype=[('p', '<i2', 4), ('n', 'i1', 4), ('c', 'u1', 4), ('t', 'u1', 4), ('o', 'u1', 4), ('w', 'u1', 4)]); T = J('T').astype(int)
        v['p'][:, :3] = np.round(V / e * 32767); v['n'][:, :3] = np.round(J('N') * 127); v['c'][:, :3] = np.round(np.sqrt(J('C')) * 255); v['c'][:, 3] = np.round(J('AO') * 255); v['t'][:, 0] = T % 20; v['t'][:, 1] = np.clip(np.round(J('E') * 25), 0, 255); v['t'][:, 2] = T // 20
        ix = {b: i for i, b in enumerate(nm)}; v['o'][:, :k4] = np.vectorize(ix.get)(O); w = np.round(W * 255).astype(int); w[:, 0] += 255 - w.sum(1); v['w'][:, :k4] = w
        F, b = [], 0
        for p in ps: F.append(p['F'] + b); b += len(p['V'])
        F = np.concatenate(F); assert nv < 65536
        while len(blob) % 4: blob += b'\0'
        o = len(blob); blob += v.tobytes(); oi = len(blob); blob += F.astype('<u2').tobytes(); idx[n] = dict(o=o, v=nv, i=oi, f=len(F) * 3, e=round(e, 5), ossos=nm); print(n, len(F), 'triângulos', nv, 'vértices')
    open(os.path.join(aqui, '../dados/bonecos.bin'), 'wb').write(blob); json.dump(idx, open(os.path.join(aqui, '../dados/bonecos.json'), 'w'), separators=(',', ':')); print(len(blob) // 1024, 'KB')
