"""Guarda-roupa: peças soltas (cabelos, chapéus, roupas, sapatos, acessórios) no esqueleto e na cabeça da
Nara, que o jogo combina na hora. Grava esculturas/pecas.bin + .json.
uso: python3 pecas.py [vaga/nome ...]      (CACHE=arquivo guarda o que não mudou)"""
import sys, os, json, pickle
from multiprocessing import Pool
import numpy as np
from escultor import *
from modelos import estrela5
import bonecos as B
from bonecos import *

E, X = NARA, .005
G = {}   # 'vaga/nome': (função, dados extras)
def peca(vaga, **extra):
    def d(f): G[vaga + '/' + f.__name__.strip('_')] = (f, extra); return f
    return d
def de(modelo, *nomes): return [p for p in B.M[modelo]() if p.nome in nomes]
def lr(*n): return [a + l for a in n for l in ('Left', 'Right')]
BR = '#fffaf2'

# --- corpo: a cabeça vem primeiro (o rosto se apoia nela) ---
@peca('corpo')
def corpo():
    r = de('nara', 'cabeca', 'tronco', *lr('braco', 'perna'))
    t = r[1]; t.alvo = 1500; t.mais(elip((X, 1.045, -.006), (.112, .1, .086)), '#c08a70', .02, PELE).mais(elip((X, .92, -.004), (.096, .13, .082)), '#c08a70', .05, PELE)
    return [r[0]] + r[1:]

# --- cabelos ---
CC, CR = (X, 1.5, -.028), (.226, .206, .218); N = nuca(CC, CR); EIXO = (X, 1.45, -.03); CB = '#74401f'
def calota(alvo=5200, passo=.0078, w=None, k=.965, rosto=True):
    c = pe('cabelo', alvo, w or rigido('Head'), passo=passo); c.mais(elip(CC, np.array(CR) * k), CB, .01, CABELO, 1.6)
    if rosto: c.menos(elip((X, 1.385, .2), (.176, .172, .16)), .02)
    return c
def balanca(y0=1.4, y1=1.2, z=None):
    w0 = pesos(E, ['Head'] + ['Cabelo' + a + b for a in 'CLR' for b in '123'], 5, .02)
    def w(p):
        W = w0(p); k = suave(y0, y1, p[:, 1]); k = k if z is None else np.maximum(k, suave(z[0], z[1], p[:, 2])); W = {n: v * k for n, v in W.items()}; W['Head'] += 1 - k; return W
    return w
def mx(c): return lambda pts, wd, e=.026, eixo=EIXO, **k: c.mais(mecha(pts, wd, e, eixo, **k), CB, .005, CABELO, 1.6)

@peca('cabelo')
def ondas(): return de('nara', 'cabelo')
@peca('cabelo', vol=1.27)
def black():
    c = calota(6400, .0092); g = np.random.default_rng(3); bola = elip((X, 1.545, -.045), (.315, .29, .285)); c.mais(fofo(bola, .013, 34, 1), CB, .02, CABELO, 1.6)
    for i in range(46):
        a, e_ = g.uniform(.75, 5.53), g.uniform(-.55, 1.3); p = np.array([X + .315 * np.sin(a) * np.cos(e_), 1.545 + .29 * np.sin(e_), -.045 + .285 * np.cos(a) * np.cos(e_)]); c.mais(elip(p, g.uniform(.034, .055)), CB, .02, CABELO, 1.6)
    c.menos(elip((X, 1.37, .24), (.19, .2, .2)), .03); return [c]
@peca('cabelo')
def trancas():
    c = calota(7200, .0076, balanca(1.38, 1.22)); M_ = mx(c)
    for s in (-1, 1):
        for a, e_, wd in [(.16, .3, .08), (.62, .16, .08), (1.1, -.05, .075)]: M_([N(s * .02, 1.25, 1.0), N(s * a * .7, .85, 1.07), N(s * a, e_ + .2, 1.09), N(s * (a + .2), e_ - .16, 1.05)], wd, .034, n=14, ponta=.5)
        for a in (1.75, 2.35, 2.95): M_([N(s * .1, 1.3, 1.0), N(s * a, .75, 1.05), N(s * a, .1, 1.06), N(s * 1.9, -.45, 1.08)], .085, .03, n=14, ponta=.8)
        P = curva([(X + s * .205, 1.4, -.06), (X + s * .262, 1.31, -.02), (X + s * .272, 1.2, .03), (X + s * .262, 1.08, .06), (X + s * .27, 1.0, .07)], 9)
        for i, q in enumerate(P[:-1]): c.mais(elip(np.array(q) + [((-1) ** i) * .013, 0, .004], (.046 - i * .0022, .031, .042 - i * .002), (0, 0, s * 28 * (-1) ** i)), CB, .008, CABELO, 1.6)
        q = np.array(P[-1]); c.mais(toro(q + [0, .012, 0], .024, .013), '#ef5a8f', .003, TRICO + SAPATO, 6); M_([q + [0, .01, 0], q + [s * .006, -.045, .004], q + [s * .016, -.1, .012]], .036, .028, n=9, ponta=.3)
    return [c]
@peca('cabelo')
def coque():
    c = calota(6000, .0076); M_ = mx(c); topo = np.array([X, 1.715, -.06])
    for a in np.linspace(0, 2 * np.pi, 16, endpoint=False):
        e_ = .3 if np.cos(a) > .5 else .02 if np.cos(a) > -.2 else -.42; M_([N(a, e_, .97), N(a, e_ + .4, 1.05), N(a, 1.05, 1.06), topo + [np.sin(a) * .05, -.02, np.cos(a) * .05]], .056, .025, n=12, ponta=.9)
    for i in range(7): a = i * .9; M_([topo + [np.sin(a) * .1, .01, np.cos(a) * .1], topo + [np.sin(a + .7) * .12, .075, np.cos(a + .7) * .12], topo + [np.sin(a + 1.5) * .06, .145, np.cos(a + 1.5) * .06]], .052, .036, n=10, ponta=.8)
    c.mais(elip(topo + [0, .06, 0], (.1, .085, .1)), CB, .02, CABELO, 1.6).mais(toro(topo + [0, -.004, 0], .088, .018), '#ef5a8f', .004, TRICO + SAPATO, 6)
    for s in (-1, 1): M_([N(s * 1.1, .3, 1.03), (X + s * .215, 1.44, .08), (X + s * .205, 1.35, .09), (X + s * .185, 1.29, .1)], .022, .016, n=12, ponta=.4)
    return [c]
@peca('cabelo')
def curto():
    c = calota(6200, .0076); M_ = mx(c)
    for i, a in enumerate(np.linspace(1.35, 4.93, 11)):
        o = (-1) ** i; M_([N(a * .8 + .6, 1.2, 1.0), N(a, .55, 1.06), N(a, .0, 1.1), N(a + o * .06, -.45, 1.16 + .05 * (i % 2))], .075, .034, n=13, ponta=.5)
    for a, e_, wd in [(-1.02, .02, .07), (-.62, .22, .075), (-.18, .3, .078), (.26, .28, .075), (.66, .14, .07), (1.04, -.02, .066)]: M_([N(.5, 1.25, 1.02), N(a * .5 + .2, .92, 1.1), N(a, e_ + .32, 1.13), N(a - .22, e_, 1.06)], wd, .036, n=14, ponta=.42)
    for a in (.4, 2.0, 3.4, 5.0): M_([N(a, 1.1, .95), N(a + .1, 1.35, 1.12), N(a - .5, 1.4, 1.24)], .05, .03, n=10, ponta=.35)
    return [c]
@peca('cabelo')
def rabo():
    c = calota(6800, .0078, balanca(1.38, 1.2, (-.26, -.34))); M_ = mx(c); q = np.array([X, 1.63, -.235])
    for a in np.linspace(.35, 5.93, 15): e_ = .28 if np.cos(a) > .5 else -.02 if np.cos(a) > -.3 else -.42; M_([N(a, e_, .97), N(a, e_ + .35, 1.05), N(a * .5 + 1.57, .75, 1.05), q], .06, .024, n=13, ponta=.92)
    for i, (dx, y, z, wd) in enumerate([(0, 1.08, -.42, .1), (-.07, 1.14, -.4, .075), (.075, 1.12, -.39, .075), (.02, 1.2, -.48, .07)]): M_([q, q + [dx * .5, .055, -.09], q + [dx, -.1, -.2], (X + dx * 1.1, 1.32, -.42), (X + dx * 1.6, y, z)], wd, .05, eixo=(X, 1.2, -.1), n=17, ponta=.45)
    c.mais(toro(q + [0, .012, -.02], .05, .021, (66, 0, 0)), '#ef5a8f', .004, TRICO + SAPATO, 6)
    for s in (-1, 1): M_([N(s * .05, .95, 1.06), N(s * .55, .55, 1.1), N(s * .95, .1, 1.08), (X + s * .21, 1.4, .08)], .05, .028, n=14, ponta=.45)
    return [c]
@peca('cabelo')
def chanel():
    c = calota(6400, .0078, balanca(1.36, 1.24)); M_ = mx(c)
    for i, a in enumerate(np.linspace(1.3, 4.98, 13)): s, co = np.sin(a), np.cos(a); M_([N(a, 1.2, .98), N(a, .6, 1.05), N(a, .05, 1.09), (X + s * .26, 1.33, -.03 + co * .235), (X + s * .255, 1.25 + .012 * (i % 2), -.03 + co * .235)], .074, .036, n=14, ponta=.88)
    for a in np.linspace(-.92, .92, 7): M_([N(a * .5, 1.2, 1.0), N(a, .8, 1.09), N(a, .4, 1.11), N(a, .14, 1.08)], .054, .03, n=13, ponta=.9)
    return [c]
@peca('cabelo')
def moicano():
    c = calota(5200, .0076, k=.905); M_ = mx(c)
    for i, e_ in enumerate(np.linspace(.42, 3.0, 9)): p = np.array([X, CC[1] + CR[1] * .9 * np.sin(e_), CC[2] + CR[2] * .92 * np.cos(e_)]); n = np.array([0, np.sin(e_), np.cos(e_)]); L = .17 + .05 * np.sin(i / 8 * 3.14); M_([p - n * .03, p + n * L * .5 + [0, .01, -.01], p + n * L + [0, .015, -.045]], .07, .036, eixo=(X - 3, 0, p[2]), n=10, ponta=.35)
    return [c]
@peca('cabelo', vol=1.09)
def cachos():
    w = balanca(1.36, 1.2); c = calota(9200, .0084, w); g = np.random.default_rng(8)
    for i in range(64): a, e_ = g.uniform(1.0, 5.28), g.uniform(-.6, 1.3); p = N(a, e_, g.uniform(1.0, 1.1)); s = g.uniform(.034, .048); c.mais(toro(p, s * .62, s * .55, (g.uniform(0, 180), g.uniform(0, 180), 0)), CB, .008, CABELO, 1.6)
    for i in range(44): a = g.uniform(1.25, 5.03); y = g.uniform(1.1, 1.42); R_ = .235 + (1.42 - y) * .12; c.mais(toro((X + np.sin(a) * R_, y, -.05 + np.cos(a) * R_ * .92), .028, .024, (g.uniform(40, 140), g.uniform(0, 180), 0)), CB, .012, CABELO, 1.6)
    c.mais(elip((X, 1.27, -.12), (.2, .17, .09)), CB, .04, CABELO, 1.6)
    for i in range(11): a = -.85 + i * .17; c.mais(toro(N(a, .46 + .06 * (i % 2) - .14 * abs(a), 1.06), .027, .023, (70 + i * 17, i * 40, 0)), CB, .008, CABELO, 1.6)
    return [c]

# --- chapéus. cobre: elipse (centro, raios), altura da aba e inclinação: o cabelo acima da aba encolhe para caber dentro ---
def H_(nome, alvo, passo=.0068): return pe(nome, alvo, rigido('Head'), passo=passo)
def flor(p, q, n, r, cor, miolo='#ffd23f'):
    n = np.array(n, float); n /= np.linalg.norm(n); u = np.cross(n, [0, 1, .01]); u /= np.linalg.norm(u); v = np.cross(n, u)
    for a in range(5): d = u * np.cos(a * 1.2566) + v * np.sin(a * 1.2566); p.mais(elip(np.array(q) + d * r * .62 + n * r * .1, r * .46), cor, .003, LISO)
    p.mais(elip(np.array(q) + n * r * .3, r * .36), miolo, .002, LISO)
@peca('chapeu')
def laco_(): return de('nara', 'laco')
@peca('chapeu', cobre=[X, 1.585, -.05, .262, .2, .25, 1.6, .25])
def bone():
    b = H_('bone', 3200); f = elip((X, 1.585, -.05), (.268, .2, .256), (8, 0, 0))
    def copa(p): return np.maximum(f(p), 1.585 - p[:, 1] + p[:, 2] * .22)
    def gomo(p): a = np.arctan2(p[:, 0] - X, p[:, 2] + .06); return copa(p) + .0045 * np.exp(-(np.sin(a * 3) / .1) ** 2)
    gomo.cx = f.cx; b.mais(gomo, '#22a596', .01, JEANS + ROUPA, 5).mais(elip((X, 1.785, -.06), (.026, .016, .026)), '#ffc62e', .004, VINIL + SAPATO)
    a = H_('aba', 2400, .006); ab = elip((X, 1.6, .2), (.185, .05, .2), (6, 0, 0)); ab2 = elip((X, 1.576, .2), (.2, .054, .21), (6, 0, 0)); fa = lambda p: np.maximum(np.maximum(ab(p), -ab2(p)), .15 - p[:, 2]) - .007; fa.cx = ab.cx; a.mais(fa, '#ffc62e', .006, JEANS + SAPATO, 5)
    z = frente(b, X, 1.68); a.mais(estrela5((X, 1.68, z + .006), .045, .01, (-30, 0, 0), .56), '#fffaf0', .002, LISO); return [b, a]
def aba_palha(R0, R1, y0, cai=1.6):
    def aba(p): r_ = np.hypot(p[:, 0] - X, (p[:, 2] + .035) / 1.05); u = np.maximum(r_ - R0, 0); y = y0 - .16 * u - cai * u * u + .06 * p[:, 2]; return np.maximum(np.maximum(np.abs(p[:, 1] - y) * .85 - .003, r_ - R1), R0 - .03 - r_) - .009
    aba.cx = (np.array([X, y0, -.03]), R1 + .06); return aba
def copa_palha(y=1.6, r=(.25, .185, .242)):
    f = elip((X, y, -.035), r)
    def copa(p): return np.maximum(f(p), y - .01 - p[:, 1])
    copa.cx = f.cx; return copa
PALHA_COBRE = [X, 1.6, -.035, .25, .185, .242, 1.61, .04]
@peca('chapeu', cobre=[X, 1.605, -.035, .25, .2, .242, 1.61, .02])
def detetive():  # chapéu da agência: copa amassada, aba caída na frente, fita azul e um lápis espetado
    co = '#bd8145'; f = elip((X, 1.605, -.035), (.254, .232, .246)); c = H_('chapeu', 4000, .0072)
    def copa(p): return np.maximum(f(p), 1.6 - p[:, 1])
    def aba(p):
        dx, dz = p[:, 0] - X, (p[:, 2] + .035) / 1.05; r_ = np.hypot(dx, dz); u = np.maximum(r_ - .235, 0); lado = (dx / np.maximum(r_, 1e-6)) ** 2; y = 1.622 - .22 * u - (.9 - 3.1 * lado) * u * u; return np.maximum(np.maximum(np.abs(p[:, 1] - y) * .85 - .004, r_ - .375), .205 - r_) - .009
    copa.cx = f.cx; aba.cx = (np.array([X, 1.62, -.03]), .43); c.mais(copa, co, .012, JEANS + ROUPA, 4).menos(elip((X, 1.875, -.045), (.045, .085, .19)), .05)
    for s in (-1, 1): c.menos(elip((X + s * .165, 1.8, .135), (.05, .05, .06)), .05)
    c.mais(aba, co, .02, JEANS + ROUPA, 4); d = H_('fitaChapeu', 2200, .0056); d.mais(toro((X, 1.655, -.035), .243, .021, None, 1.9), '#2b49b8', .003, LISO + SAPATO)
    a = 1.02; q = np.array([X + np.sin(a) * .262, 1.665, -.035 + np.cos(a) * .254]); e = np.array([.03, .16, -.1]); e /= np.linalg.norm(e); P = lambda k: q + e * k
    d.mais(caps(P(-.075), P(.115), .0145), '#ffc62e', .002, VINIL).mais(caps(P(.118), P(.135), .0148), '#c9cbe0', .001, VINIL).mais(caps(P(.14), P(.152), .0145), '#ef5a8f', .001, LISO).mais(caps(P(-.085), P(-.108), .0125, .004), '#f3dcae', .001, LISO).mais(caps(P(-.106), P(-.116), .0052, .003), '#2c2230', .001, LISO); return [c, d]
@peca('chapeu', cobre=PALHA_COBRE)
def palha():
    c = H_('chapeu', 4200, .0074); c.mais(copa_palha(), '#efc878', .01, PALHA + ROUPA, 5).mais(aba_palha(.235, .37, 1.625), '#efc878', .02, PALHA + ROUPA, 5)
    f = H_('fitaChapeu', 1100); f.mais(toro((X, 1.655, -.035), .24, .018, None, 1.5), '#d8484a', .004, TRICO + SAPATO, 6); return [c, f]
@peca('chapeu', cobre=PALHA_COBRE)
def fitas():  # chapéu de fitas do arraial: palha coberta de flores com fitas compridas que balançam
    c = H_('chapeu', 3600, .0078); c.mais(copa_palha(), '#efc878', .01, PALHA, 5).mais(aba_palha(.235, .32, 1.625, 1.2), '#efc878', .02, PALHA, 5); f = H_('flor', 3000, .0074); cores = ['#e0353f', '#ffc62e', '#2f7fd8', '#ffffff', '#f06ab0', '#2faa5a']
    for i in range(9): a = i / 9 * 6.283; flor(f, (X + np.sin(a) * .236, 1.665, -.035 + np.cos(a) * .228), (np.sin(a), .5, np.cos(a)), .058, cores[i % 6], '#fff3b0' if i % 6 != 1 else '#ff7a3c')
    for i in range(5): a = i / 5 * 6.283 + .4; flor(f, (X + np.sin(a) * .13, 1.755, -.035 + np.cos(a) * .13), (np.sin(a) * .5, 1, np.cos(a) * .5), .055, cores[(i + 3) % 6], '#fff3b0')
    flor(f, (X, 1.785, -.035), (0, 1, .05), .05, '#e0353f'); w = balanca(1.6, 1.2); t = pe('cabelo', 5200, w, passo=.0068)
    for i, a in enumerate(np.linspace(1.15, 5.13, 15)):
        s, co = np.sin(a), np.cos(a); y = 1.02 + .07 * (i % 3); t.mais(mecha([(X + s * .29, 1.605, -.035 + co * .29), (X + s * .325, 1.53, -.035 + co * .325), (X + s * .32, 1.3, -.045 + co * .32), (X + s * .335, y, -.06 + co * .335)], .021, .0085, EIXO, n=13, ponta=.97), cores[i % 6], .001, LISO)
    return [c, f, t]
@peca('chapeu')
def gorro_():
    g = H_('gorro', 3600, .0074); gorro(g, (X, 1.56, 0), .283, .04, .262, 1, '#d8283a', BR, -9, -.035); G['chapeu/gorro'][1]['cobre'] = [X, 1.53, -.035, .265, .23, .262, 1.6, .15]; return [g]
@peca('chapeu', cobre=[X, 1.53, -.035, .265, .23, .262, 1.6, .15])
def saci():
    g = H_('gorro', 3400, .0074); n = rot(-9, 0, 0) @ np.array([0, 1., 0]); d = elip((X, 1.53, -.035), (.28, .24, .275)); copa = lambda p: np.maximum(d(p), -((p - np.array([X, 1.57, -.035])) @ n)); copa.cx = d.cx
    g.mais(copa, '#d8283a', .01, TRICO + ROUPA, 4).mais(fita(curva([(X, 1.68, -.06), (X + .02, 1.82, -.08), (X + .1, 1.93, -.1), (X + .21, 1.93, -.12), (X + .29, 1.84, -.13)], 12), .19, .03), '#d8283a', .1, TRICO + ROUPA, 4).mais(toro((X, 1.575, -.03), .272, .027, (-9, 0, 0), 1.1), '#d8283a', .008, TRICO + ROUPA, 7); return [g]
@peca('chapeu', cobre=[X, 1.58, -.035, .25, .19, .245, 1.6, .05])
def cangaco():  # chapéu de couro de aba virada, com estrelas e moedas
    c = H_('chapeu', 4600, .0076); co = '#9a6236'; c.mais(copa_palha(1.585, (.255, .185, .25)), co, .01, LISO + ROUPA)
    for z, k, inc in ((.175, 1, 10), (-.255, .96, -10)):
        f = elip((X, 1.635, z), (.36 * k, .215 * k, .05), (inc, 0, 0)); f2 = elip((X, 1.62, z + (.05 if z > 0 else -.05)), (.42, .26, .055), (inc, 0, 0)); g = lambda p, f=f: np.maximum(f(p), 1.61 - p[:, 1]); g.cx = f.cx; c.mais(g, co, .02, LISO + ROUPA)
    d = H_('detalhes', 2800, .0058)
    for x_, y, r in ((0, 1.735, .062), (-.15, 1.7, .044), (.15, 1.7, .044)): z = frente(c, X + x_, y); d.mais(estrela5((X + x_, y, z + .004), r, .012, (-10, 0, 0), .5), '#ffd23f' if not x_ else '#fff3dc', .002, VINIL + (SAPATO if not x_ else 0))
    for x_ in np.linspace(-.27, .27, 9): z = frente(c, X + x_, 1.638); d.mais(elip((X + x_, 1.638, z + .002), (.015, .015, .008)), OURO, .001, VINIL)
    for x_ in (-.235, .235): z = frente(c, X + x_, 1.69); d.mais(coracaoRelevo((X + x_, 1.69, z + .004), .024, .009, (-10, 0, 0)), '#d8283a', .001, LISO)
    return [c, d]
@peca('chapeu')
def flores():
    f = H_('flor', 3800, .0066); f.mais(toro((X, 1.6, -.02), .238, .014, (-10, 0, 0)), '#3f9a4a', .004, LISO); cores = ['#e0353f', '#ffffff', '#ffc62e', '#f06ab0', '#8a6be0']
    for i in range(11):
        a = i / 11 * 6.283 - .15; n = np.array([np.sin(a), .5, np.cos(a)]); q = np.array([X + np.sin(a) * .245, 1.603 + .042 * np.cos(a), -.02 + np.cos(a) * .245]); flor(f, q + n * .008, n, .056 if i % 2 == 0 else .044, cores[i % 5], '#ffd23f' if i % 5 != 2 else '#ff7a3c'); b = a + .28; f.mais(elip((X + np.sin(b) * .25, 1.59 + .042 * np.cos(b), -.02 + np.cos(b) * .25), (.026, .014, .026)), '#57b04a', .003, LISO)
    return [f]
@peca('chapeu', cobre=[X, 1.6, -.035, .24, .185, .235, 1.61, .04])
def boto():  # chapéu branco do boto, aquele que esconde o furo na cabeça
    f = elip((X, 1.6, -.035), (.242, .2, .235)); v = elip((X, 1.84, -.03), (.05, .09, .22)); c = H_('chapeu', 4000, .0074)
    def copa(p): return np.maximum(f(p), 1.595 - p[:, 1])
    copa.cx = f.cx; c.mais(copa, BR, .01, LISO + ROUPA).menos(v, .05).mais(aba_palha(.23, .355, 1.62, .3), BR, .02, LISO + ROUPA); b = H_('fitaChapeu', 1100); b.mais(toro((X, 1.645, -.035), .233, .02, None, 1.7), '#2c2230', .003, LISO + SAPATO); return [c, b]
@peca('chapeu')
def coroa():
    c = H_('coroa', 3200, .006); c.mais(toro((X, 1.655, -.03), .2, .018, (-8, 0, 0), 1.5), OURO, .003, VINIL + ROUPA)
    for i in range(7): a = i / 7 * 6.283; s, k = np.sin(a), np.cos(a); q = np.array([X + s * .2, 1.665 + .028 * k, -.03 + k * .2]); L = .11 if i == 0 else .08; c.mais(caps(q, q + [s * .02, L, k * .02], .026, .008), OURO, .02, VINIL + ROUPA).mais(elip(q + [s * .022, L + .012, k * .022], .017 if i else .024), '#ff5a6e' if i % 2 else '#5ac8f0', .002, VINIL + SAPATO)
    return [c]
@peca('chapeu')
def onca():  # tiara de onça-pintada
    c = H_('orelhas', 3400, .0062); c.mais(toro((X, 1.52, -.03), .242, .012, (90, 0, 0)), '#f0a63a', .003, LISO + ROUPA)
    for s in (-1, 1):
        q = np.array([X + s * .16, 1.745, -.02]); c.mais(elip(q, (.082, .088, .042), (0, 0, s * -28)), '#f0a63a', .02, LISO + ROUPA).menos(elip(q + [0, .004, .045], (.048, .052, .03), (0, 0, s * -28)), .008).mais(elip(q + [0, .0, .012], (.046, .05, .016), (0, 0, s * -28)), '#ffd9c0', .002, LISO)
        for dx, dy, r in ((-.045, .055, .016), (.01, .078, .015), (.055, .045, .016)): c.tinta(elip(q + [dx, dy, 0], (r, r, .06)), '#3a2230', LISO, 1, .002)
    return [c]
@peca('chapeu', cobre=[X, 1.5, -.05, .27, .27, .25, 1.0, 0])
def capacete():
    c = H_('capacete', 5200, .0082); f = elip((X, 1.5, -.03), (.335, .325, .315)); d = elip((X, 1.5, -.03), (.3, .29, .28)); j = elip((X, 1.47, .28), (.245, .225, .25))
    def casca(p): return np.maximum(np.maximum(f(p), -d(p)), 1.24 - p[:, 1])
    casca.cx = f.cx; c.mais(casca, BR, .01, LISO + ROUPA).menos(j, .01)
    e_ = H_('detalhes', 3000, .0064)
    pts = [];
    for i in range(29): a = i / 28 * 6.283; pts.append((X + np.sin(a) * .243, 1.472 + np.cos(a) * .218, .125 + .035 * (1 - abs(np.sin(a))) - .02 * np.cos(a)))
    e_.mais(fita(pts, .017, .017), OURO, .004, VINIL + SAPATO)
    for s in (-1, 1): e_.mais(elip((X + s * .33, 1.5, -.05), (.03, .06, .06)), '#ff7a3c', .006, VINIL + SAPATO).mais(elip((X + s * .352, 1.5, -.05), (.018, .03, .03)), OURO, .003, VINIL)
    e_.mais(caps((X + .33, 1.55, -.05), (X + .345, 1.76, -.07), .007), '#8a8fa6', .003, VINIL).mais(elip((X + .346, 1.775, -.072), .022), '#ff5a6e', .002, VINIL); return [c, e_]

# --- roupas ---
def quadril(cor, tec, esc=4, curto=True, r=(.122, .1, .108), pernaR=(.084, .078), y=.43, tag=ROUPA):
    j = pe('quadril', 2400, pesos(E, ['Hips', 'Spine', 'LeftUpLeg', 'RightUpLeg'], 6), passo=.0068); j.mais(elip((X, .79, .0), r), cor, .012, tec + tag, esc).mais(caps((X, .84, 0), (X, .865, .0), r[0] * .92), cor, .02, tec + tag, esc); q = [j]
    for l in ('Left', 'Right'):
        L, P = E[l + 'UpLeg'][0], E[l + 'Foot'][0]; x = P[0]; g = pe('bermuda' + l, 1700, pesos(E, ['Hips'] + pernas(l), 6), passo=.007)
        if curto: g.mais(caps(L, (x, y, -.02), *pernaR), cor, .01, tec + tag, esc); g.ops = [(o, onda(f, .003, 20, 2), *z) for o, f, *z in g.ops]; g.mais(toro((x, y - .005, -.02), pernaR[1] * .86, .018, None, 1.25), cor, .005, tec + tag, esc)
        else: g.mais(caps(L, E[l + 'Leg'][0], *pernaR), cor, .01, tec + tag, esc).mais(caps(E[l + 'Leg'][0], (x, .13, -.03), pernaR[1], pernaR[1] * .98), cor, .02, tec + tag, esc); g.ops = [(o, onda(f, .003, 16, 2), *z) for o, f, *z in g.ops]
        q.append(g)
    return q
def tronco(nome, alvo, cor, tec, esc=5, r1=(.13, .114, .1), r2=(.12, .135, .1), passo=.0066, tag=ROUPA): v = pe(nome, alvo, pesos(E, TRONCO, 5), passo=passo); v.mais(elip((X, 1.042, -.006), r1), cor, .02, tec + tag, esc).mais(elip((X, .925, -.004), r2), cor, .06, tec + tag, esc); return v
def mangas(cor, tec, esc=5, longa=True, punho=None, rb=.043, tag=ROUPA, ptag=SAPATO):
    q = []
    for l in ('Left', 'Right'):
        s = 1 if l == 'Left' else -1; A, F, H = E[l + 'Arm'][0], E[l + 'ForeArm'][0], E[l + 'Hand'][0]; D = H - F; w = pesos(E, ['Spine2'] + bracos(l), 6); m = pe('manga' + l, 1900, w, passo=.0062)
        if longa: m.mais(elip(A + np.array([s * .006, -.012, 0]), rb * 1.55), cor, .01, tec + tag, esc).mais(caps(A, F, rb * 1.36, rb * 1.24), cor, .03, tec + tag, esc).mais(caps(F, F + D * .8, rb * 1.22, rb * 1.3), cor, .02, tec + tag, esc); e, R, inc = F + D * .8, rb * 1.12, s * 34
        else: m.mais(elip(A + np.array([s * .006, -.018, 0]), (rb * 1.62, rb * 1.5, rb * 1.58)), cor, .01, tec + tag, esc).mais(caps(A, A + (F - A) * .5, rb * 1.42, rb * 1.36), cor, .02, tec + tag, esc); e, R, inc = A + (F - A) * .52, rb * 1.26, s * 21
        m.mais(toro(e, R, rb * .32, (-10 * longa, 0, inc)), punho or cor, .003, (TRICO + ptag) if punho else tec + tag, 6); q.append(m)
    return q
@peca('roupa')
def vestido(): return de('nara', 'corpete', 'gola', 'faixa', 'saia', 'barrado', 'estrela', 'anagua', *lr('manga', 'punho'))
@peca('roupa')
def detetive():  # casaco da agência por cima do vestido: gola levantada, cinto, bolsa do caderno e a lupa pendurada
    co, es, ma = '#cb9450', '#a3683a', '#6e3d24'; t = tronco('casaco', 1900, co, JEANS, 4, (.136, .12, .106), (.13, .14, .108)); w = saia(.76, .44)
    s = pe('saia', 3400, w, passo=.0076); s.mais(cone_ondas(.505, .875, .262, .11, 7, .011, pot=1.45), co, .01, JEANS + ROUPA, 4).menos(caps((X, .4, .3), (X, .7, .17), .075, .006), .012)
    b = pe('barrado', 2300, saia(.76, .4), passo=.0074); b.mais(cone_ondas(.43, .8, .232, .11, 11, .015, pot=1.4), '#a98bf0', .01, BOLINHA + SAPATO, 5)
    g = pe('gola', 2700, pesos(E, TRONCO, 5), passo=.0054); g.mais(cone_ondas(1.085, 1.185, .088, .128, 5, .0, .96, esp=.0105, pot=1), es, .01, JEANS, 5).menos(elip((X, 1.15, .13), (.06, .075, .08)), .012)
    for k in (-1, 1): g.mais(mecha([(X + k * .062, 1.135, -.02), (X + k * .084, 1.115, .052), (X + k * .062, 1.045, .104), (X + k * .012, .95, .118)], .042, .012, (X, 1.0, 0), n=12, ponta=.55), es, .003, JEANS, 5)
    c = pe('peito', 3300, pesos(E, TRONCO, 5), passo=.0056); c.mais(toro((X, .864, -.004), .114, .0215, None, 1.5), ma, .004, LISO).mais(caixa((X, .864, .124), (.03, .026, .009), .008, (-3, 0, 0)), OURO, .002, VINIL).mais(caixa((X, .864, .131), (.015, .012, .008), .005, (-3, 0, 0)), ma, .001, LISO)
    for k in (-1, 1):
        for y in (.915, .985): z = frente(t, X + k * .045, y); c.mais(elip((X + k * .045, y, z + .002), (.0125, .0125, .008)), ma, .001, VINIL)
    P = curva([(X + .085, 1.125, -.04), (X + .088, 1.11, .058), (X + .03, 1.02, .116), (X - .07, .915, .108), (X - .128, .86, .03)], 12); c.mais(fita(P, .0135, .0135), ma, .004, LISO)
    d = pe('detalhes', 3300, w, passo=.0054); d.mais(caixa((X - .19, .765, .02), (.03, .062, .058), .018, (0, 0, -14)), ma, .006, LISO).mais(caixa((X - .206, .79, .02), (.024, .034, .062), .016, (0, 0, -14)), '#94562f', .004, LISO).mais(elip((X - .23, .762, .03), (.009, .012, .012)), OURO, .001, VINIL)
    q = np.array([X + .192, .725, .08]); G = (0, 62, 20); R_ = rot(*G); v = lambda a: q + R_ @ np.array(a, float); d.mais(fita([v((.062 * np.cos(i / 14 * 6.2832), .062 * np.sin(i / 14 * 6.2832), 0)) for i in range(15)], .0125, .0125), OURO, .002, VINIL).mais(elip(q, (.056, .056, .007), G), '#bfe9f5', .002, VINIL).mais(caps(v((0, -.074, 0)), v((0, -.16, 0)), .0135, .017), '#2b49b8', .003, VINIL).mais(caps(v((0, .068, 0)), (X + .13, .85, .06), .007), ma, .002, LISO)
    return [t, s, b, g, c, d] + mangas(co, JEANS, 4, True, es, .046, ptag=0)
@peca('roupa')
def noel():
    r = de('naranoel', 'casaco', 'gola', 'faixa', 'saia', 'barraSaia', 'estrela', 'anagua', *lr('manga')); return r
@peca('roupa')
def jardineira():
    t = tronco('camiseta', 2200, '#fffaf0', LISTRA, 6, tag=SAPATO); g = pe('gola', 700, pesos(E, TRONCO, 5), passo=.0062); g.mais(toro((X, 1.128, -.004), .062, .017, None, .9), '#22a596', .004, TRICO, 6)
    d = pe('peito', 2600, pesos(E, TRONCO, 5), passo=.0056); az = '#ee7a3c'; d.mais(caixa((X, .955, .096), (.074, .072, .016), .013, (-7, 0, 0)), az, .01, JEANS + ROUPA, 4).mais(caixa((X, .945, .112), (.042, .035, .008), .0075, (-7, 0, 0)), '#ffc62e', .002, CHITA + SAPATO, 7).mais(toro((X, .885, .0), .118, .012), az, .004, JEANS + ROUPA, 4)
    for s in (-1, 1): d.mais(fita(curva([(X + s * .058, 1.01, .102), (X + s * .078, 1.098, .068), (X + s * .08, 1.142, -.004), (X + s * .066, 1.07, -.092), (X + s * .045, .9, -.108)], 9), .0155, .0155), az, .004, JEANS + ROUPA, 4).mais(elip((X + s * .057, 1.006, .115), (.0145, .0145, .009)), OURO, .001, VINIL)
    return [t, g, d] + quadril(az, JEANS) + mangas('#fffaf0', LISTRA, 6, False, '#22a596', tag=SAPATO, ptag=0)
@peca('roupa')
def carimbo():  # blusa de babado e saia rodada comprida
    ver, br = '#d8203f', '#fffaf2'; t = tronco('blusa', 2200, br, LISO, 5, (.122, .1, .094), (.106, .13, .092), tag=0); b = pe('gola', 3000, pesos(E, ['Spine1', 'Spine2', 'LeftShoulder', 'RightShoulder', 'LeftArm', 'RightArm'], 4), passo=.0064); sh = elip((X, 1.045, .0), (.196, .094, .142)); sh2 = elip((X, 1.0, .0), (.186, .09, .13))
    def bab(p): a = np.arctan2(p[:, 0] - X, p[:, 2]); return np.maximum(np.maximum(sh(p), -sh2(p) - .01), np.maximum(p[:, 1] - 1.095, 1.005 + .012 * np.sin(a * 16) - p[:, 1]))
    bab.cx = (np.array([X, 1.04, 0]), .22); b.mais(pregas(bab, .005, 22, 1.1, .98), br, .006, LISO).mais(toro((X, 1.088, .0), .114, .012, (4, 0, 0), .9), '#ffc62e', .004, TRICO + SAPATO, 6)
    f = pe('faixa', 1700, pesos(E, ['Hips', 'Spine', 'Spine1'], 5), passo=.006); f.mais(toro((X, .862, -.004), .096, .026, None, 1.2), '#ffc62e', .006, TRICO + SAPATO, 6); laco(f, (X + .09, .85, .05), .055, '#ffc62e', TRICO + SAPATO, (0, 52, 0))
    w = saia(.76, .3, .8); s = pe('saia', 5400, w, passo=.0086); s.mais(cone_ondas(.23, .87, .37, .09, 13, .03, pot=1.8), ver, .01, CHITA + ROUPA, 3); r = pe('barrado', 3400, w, passo=.0074)
    r.mais(cone_ondas(.195, .235, .386, .372, 13, .031, esp=.014, pot=1), br, .004, LISO).mais(cone_ondas(.285, .305, .356, .35, 13, .029, esp=.0135, pot=1), '#ffc62e', .002, LISO + SAPATO).mais(cone_ondas(.33, .34, .341, .338, 13, .028, esp=.0135, pot=1), br, .002, LISO); return [t, b, f, s, r]
@peca('roupa')
def moletom():
    az = '#4a86d8'; t = tronco('casaco', 3200, az, TRICO, 3, (.142, .122, .116), (.138, .13, .118), .007); t.mais(toro((X, .835, .0), .125, .021, None, 1.3), az, .008, TRICO + ROUPA, 6)
    d = pe('gola', 3200, pesos(E, ['Spine1', 'Spine2', 'Neck'], 5), passo=.0066); ca = elip((X, 1.13, -.085), (.135, .1, .088), (22, 0, 0)); d.mais(ca, az, .02, TRICO + ROUPA, 3).menos(elip((X, 1.2, -.07), (.1, .085, .075), (22, 0, 0)), .02).mais(toro((X, 1.128, .0), .088, .028, (12, 0, 0), .9), az, .02, TRICO + ROUPA, 3)
    for s in (-1, 1): z = frente(t, X + s * .035, 1.02); d.mais(caps((X + s * .04, 1.095, .088), (X + s * .036, 1.0, z + .006), .0065), BR, .002, LISO).mais(elip((X + s * .036, .992, z + .007), (.009, .014, .009)), '#ffc62e', .001, VINIL + SAPATO)
    b = pe('peito', 1500, pesos(E, TRONCO, 5), passo=.006); z = frente(t, X, .9); b.mais(caixa((X, .895, z - .004), (.08, .042, .016), .015, (4, 0, 0)), az, .006, TRICO + ROUPA, 5); z = frente(t, X, .985); b.mais(estrela5((X, .99, z + .004), .042, .01, (-4, 0, 0), .56), '#ffc62e', .002, LISO + SAPATO); return [t, d, b] + quadril('#3a4a78', JEANS, tag=0) + mangas(az, TRICO, 3, True, '#ffc62e')
@peca('roupa')
def astronauta():
    br, la = '#f4f2fb', '#ff7a3c'; t = tronco('casaco', 3400, br, LISO, 4, (.155, .13, .126), (.145, .135, .126), .0072); t.ops = [(o, onda(f, .003, 24, 4), *z) for o, f, *z in t.ops]
    g = pe('gola', 1600, pesos(E, TRONCO, 5), passo=.0062); g.mais(toro((X, 1.14, -.004), .088, .028, (6, 0, 0), .9), la, .004, VINIL + SAPATO).mais(toro((X, .838, .0), .134, .02, None, 1.3), la, .004, VINIL + SAPATO)
    p = pe('peito', 2600, pesos(E, TRONCO, 5), passo=.0052); z = frente(t, X, .985); p.mais(caixa((X, .985, z + .004), (.066, .045, .02), .013, (-5, 0, 0)), '#c9cbe0', .004, VINIL)
    for i, c in enumerate(('#e0353f', '#ffc62e', '#2faa5a')): p.mais(elip((X - .036 + i * .036, 1.002, z + .028), (.0115, .0115, .009)), c, .001, VINIL)
    p.mais(caixa((X, .969, z + .026), (.044, .009, .006), .005, (-5, 0, 0)), '#2c2f52', .001, VINIL); z = frente(t, X + .085, 1.07); p.mais(estrela5((X + .085, 1.075, z + .004), .028, .008, (-16, 24, 0), .56), '#ffc62e', .001, VINIL)
    r = [t, g, p] + quadril(br, LISO, 4, False, (.142, .112, .126), (.105, .092)) + mangas(br, LISO, 4, True, la, .05)
    for l in ('Left', 'Right'): x = E[l + 'Foot'][0][0]; q = pe('meia' + l, 900, pesos(E, pernas(l), 6), passo=.006); q.mais(toro((x, .4, -.022), .088, .02, None, 1.3), la, .004, VINIL + SAPATO); r.append(q)
    return r
@peca('roupa')
def terno():  # terno branco do boto
    br, ro = '#fbf6ee', '#f06ab0'; t = tronco('casaco', 3000, br, LISO, 4, (.134, .118, .106), (.126, .14, .108)); t.mais(cone_ondas(.735, .87, .142, .118, 6, .004, .9, esp=.012), br, .02, LISO + ROUPA)
    g = pe('gola', 3000, pesos(E, TRONCO, 5), passo=.0052)
    for s in (-1, 1): g.mais(mecha([(X + s * .06, 1.135, -.03), (X + s * .078, 1.12, .05), (X + s * .06, 1.05, .1), (X + s * .018, .955, .112)], .038, .012, (X, 1.0, 0), n=12, ponta=.55), br, .003, LISO + ROUPA)
    z = frente(t, X, 1.05); g.mais(caps((X, 1.1, .078), (X, 1.075, z - .004), .036, .03), '#ffd9ea', .01, LISO).mais(caps((X, 1.098, z - .004), (X, 1.0, z + .008), .012, .021), ro, .004, LISO + SAPATO).mais(elip((X, 1.108, z - .008), (.017, .015, .013)), ro, .003, LISO + SAPATO)
    for y in (.93, .885): z = frente(t, X, y); g.mais(elip((X, y, z + .002), (.0125, .0125, .008)), OURO, .001, VINIL)
    flor(g, (X + .075, 1.06, frente(t, X + .075, 1.06) + .006), (.35, .1, 1), .026, '#e0353f'); return [t, g] + quadril(br, LISO, 4, False, (.118, .1, .104), (.082, .07)) + mangas(br, LISO, 4, True)
@peca('roupa')
def cangaceira():
    co, cr = '#b9783f', '#f3dcae'; t = tronco('blusa', 2600, cr, LISO, 5, tag=ROUPA); b = pe('peito', 4200, pesos(E, TRONCO, 5), passo=.0056)
    for s in (-1, 1):
        P = curva([(X + s * .09, 1.13, -.04), (X + s * .088, 1.115, .06), (X + s * .03, 1.02, .108), (X - s * .07, .915, .096), (X - s * .11, .87, .02)], 12); b.mais(fita(P, .0165, .0165), co, .004, LISO + SAPATO)
        for q in P[3:-2]: b.mais(elip(np.array(q) + [0, 0, .015], (.0085, .0085, .007)), OURO, .001, VINIL)
    b.mais(toro((X, .862, -.004), .11, .024, None, 1.3), co, .004, LISO + SAPATO).mais(estrela5((X, .864, .128), .042, .011, None, .52), OURO, .002, VINIL).mais(pregas(toro((X, 1.13, -.004), .072, .026, (10, 0, 0), .8), .004, 14, 1.2, .9), '#d8283a', .006, BOLINHA, 6); laco(b, (X, 1.1, .085), .042, '#d8283a', BOLINHA, (-14, 0, 0))
    s = pe('saia', 4000, saia(.76, .48), passo=.0074); s.mais(cone_ondas(.5, .87, .262, .094, 11, .02, pot=1.6), cr, .01, LISO + ROUPA, 4); f = pe('barrado', 2600, saia(.76, .48), passo=.0066); f.mais(cone_ondas(.475, .512, .272, .262, 11, .021, esp=.013, pot=1), co, .004, LISO + SAPATO)
    for i in range(12): a = i / 12 * 6.283 + .26; f.mais(estrela5((X + np.sin(a) * .262, .565, np.cos(a) * .262 * .88), .024, .02, (-24, np.degrees(a), 0), .5), '#d8283a', .001, LISO)
    return [t, b, s, f] + mangas(cr, LISO, 5, False, co)

# --- sapatos ---
def par(f): return [q for l in ('Left', 'Right') for q in f(l, E[l + 'Foot'][0][0], 1 if l == 'Left' else -1, pesos(E, pernas(l)[1:], 6), pesos(E, pernas(l), 6))]
@peca('sapato')
def bota(): return de('nara', *lr('meia', 'bota', 'sola'))
@peca('sapato')
def natal(): return de('naranoel', *lr('meia', 'bota', 'sola'))
def pezinho(l, x, w, sola=0.):
    g = pe('pe' + l, 1700, w, passo=.0056); y = sola; g.mais(caps((x, .1, -.03), (x, .07, -.03), .04, .046), '#c08a70', .01, PELE).mais(elip((x, .046 + y, .022), (.052, .04, .088)), '#c08a70', .03, PELE); s = 1 if l == 'Left' else -1
    for i, (dx, dz, r) in enumerate([(-.03, .112, .019), (-.008, .116, .0145), (.01, .112, .0135), (.026, .104, .0125), (.04, .093, .0115)]): g.mais(elip((x + s * dx, .026 + y, dz), (r, r * .95, r * 1.2)), '#c08a70', .006, PELE)
    return g
@peca('sapato')
def descalco(): return par(lambda l, x, s, w, w2: [pezinho(l, x, w)])
@peca('sapato')
def sandalia():
    def f(l, x, s, w, w2):
        g = pe('sola' + l, 2100, w, passo=.0052); co = '#a8683a'; g.mais(caixa((x, .011, .026), (.062, .011, .11), .011), co, .003, LISO + SAPATO)
        for z, h in ((.075, .062), (.03, .088)): g.mais(fita(curva([(x - .06, .018, z), (x - .044, h * .72, z), (x, h + .008, z), (x + .044, h * .72, z), (x + .06, .018, z)], 9), .0105, .0105), co, .002, LISO + SAPATO)
        g.mais(toro((x, .115, -.032), .045, .0115), co, .002, LISO + SAPATO).mais(elip((x, .092, .036), (.012, .012, .008)), OURO, .001, VINIL); return [pezinho(l, x, w, .012), g]
    return par(f)
@peca('sapato')
def tenis():
    def f(l, x, s, w, w2):
        ver, cr = '#22a596', '#fffaf0'; g = pe('tenis' + l, 2300, w, passo=.0058); g.mais(caps((x, .2, -.032), (x, .09, -.03), .046, .048), cr, .004, TRICO, 6).mais(caps((x, .105, -.034), (x, .062, -.026), .06, .06), ver, .012, JEANS + SAPATO, 5).mais(elip((x, .056, .034), (.066, .05, .104)), ver, .03, JEANS + SAPATO, 5)
        o = pe('sola' + l, 1700, w, passo=.0054); o.mais(elip((x, .046, .11), (.057, .042, .05)), cr, .004, VINIL).mais(caixa((x, .015, .024), (.07, .017, .12), .0165), cr, .004, VINIL)
        for k in range(3): o.mais(caps((x - .025, .088 + k * .017, .075 - k * .024), (x + .025, .09 + k * .017, .075 - k * .024), .0066), cr, .002, LISO)
        return [g, o]
    return par(f)
@peca('sapato')
def galocha():
    def f(l, x, s, w, w2):
        am = '#ffc62e'; g = pe('bota' + l, 2200, w, passo=.006); g.mais(caps((x, .3, -.028), (x, .07, -.03), .068, .061), am, .008, VINIL + SAPATO).mais(elip((x, .056, .034), (.069, .053, .11)), am, .035, VINIL + SAPATO).menos(caps((x, .32, -.028), (x, .4, -.028), .056), .004)
        o = pe('sola' + l, 1100, w, passo=.0058); o.mais(toro((x, .3, -.028), .062, .0155), BR, .003, VINIL).mais(caixa((x, .015, .024), (.071, .017, .122), .015), BR, .003, VINIL); return [g, o]
    return par(f)

# --- rosto e costas ---
B_CAB = lambda: de('nara', 'cabeca')[0]
@peca('rosto')
def oculos():
    h = B_CAB(); o = H_('oculos', 2600, .0044)
    for s in (-1, 1): z = frente(h, X + s * .08, 1.436) + .022; o.mais(toro((X + s * .08, 1.44, z), .078, .0088, (86, s * 14, 0)), OURO, .002, VINIL + ROUPA).mais(caps((X + s * .152, 1.445, z - .02), (X + s * .2, 1.452, .03), .0055), OURO, .002, VINIL + ROUPA)
    o.mais(fita(curva([(X - .012, 1.45, z + .012), (X, 1.456, z + .014), (X + .012, 1.45, z + .012)], 5), .0055, .0055), OURO, .002, VINIL + ROUPA); return [o]
@peca('rosto')
def estrela():  # óculos escuros de estrela, na testa
    o = H_('oculos', 2600, .0052)
    for s in (-1, 1): q = np.array(N(s * .36, .42, 1.14)); o.mais(estrela5(q, .078, .014, (-24, s * 20, 0), .6), '#ff5a8f', .003, VINIL + ROUPA).mais(estrela5(q + [s * .002, .003, .01], .056, .01, (-24, s * 20, 0), .6), '#3a2a5a', .002, VINIL).mais(fita(curva([N(s * .6, .42, 1.13), N(s * 1.1, .3, 1.12), N(s * 1.6, .1, 1.08)], 7), .008, .007), '#ff5a8f', .002, VINIL + ROUPA)
    o.mais(caps(N(-.08, .42, 1.14), N(.08, .42, 1.14), .009), '#ff5a8f', .003, VINIL + ROUPA); return [o]
@peca('rosto')
def barba():
    b = H_('barba', 4200, .0068); b.mais(elip((X, 1.33, .06), (.172, .1, .12)), CB, .02, CABELO, 1.6).menos(elip((X, 1.41, .21), (.088, .07, .1)), .02); B_ = lambda pts, w, e=.024, **k: b.mais(mecha(pts, w, e, (X, 1.4, -.05), **k), CB, .005, CABELO, 1.6); h = B_CAB()
    for x, y0, y1, z0, z1 in [(-.165, 1.42, 1.24, .05, .1), (-.085, 1.33, 1.17, .155, .155), (0, 1.31, 1.1, .175, .185), (.085, 1.33, 1.17, .155, .155), (.165, 1.42, 1.24, .05, .1)]: B_([(X + x, y0, z0), (X + x * 1.1, (y0 + y1) / 2 + .02, z0 + .024), (X + x * .95, y1 + .03, z1 + .012), (X + x * .8, y1, z1)], .072, .036, n=12, ponta=.4)
    for s in (-1, 1): z = frente(h, X + s * .04, 1.365); B_([(X + s * .004, 1.374, z + .02), (X + s * .05, 1.368, z + .02), (X + s * .1, 1.352, z - .008), (X + s * .14, 1.372, z - .05)], .024, .018, n=14, ponta=.45)
    return [b]
@peca('rosto')
def bigode():
    b = H_('barba', 1500, .0048); h = B_CAB()
    for s in (-1, 1): z = frente(h, X + s * .04, 1.365); b.mais(mecha([(X + s * .002, 1.366, z + .016), (X + s * .045, 1.36, z + .02), (X + s * .095, 1.352, z), (X + s * .14, 1.385, z - .045)], .022, .017, (X, 1.4, -.05), n=14, ponta=.4), CB, .005, CABELO, 1.6)
    return [b]
@peca('costas')
def mochila():
    w = pesos(E, ['Spine', 'Spine1', 'Spine2'], 5); m = pe('mochila', 4200, w, passo=.0072); ve = '#d8484a'; m.mais(caixa((X, .985, -.165), (.1, .115, .055), .045), ve, .01, JEANS + ROUPA, 4).mais(caixa((X, .935, -.225), (.068, .052, .024), .022), ve, .008, JEANS + ROUPA, 4).mais(caixa((X, 1.075, -.175), (.104, .038, .062), .034, (-12, 0, 0)), '#ffc62e', .006, JEANS + SAPATO, 4)
    for s in (-1, 1): m.mais(fita(curva([(X + s * .07, 1.08, -.13), (X + s * .088, 1.145, -.03), (X + s * .088, 1.1, .068), (X + s * .094, .985, .09), (X + s * .11, .9, .0), (X + s * .08, .9, -.12)], 14), .0155, .0155), '#8a4a2a', .003, LISO).mais(elip((X + s * .035, .985, -.232), (.013, .013, .009)), OURO, .001, VINIL)
    return [m]
@peca('costas')
def asas():
    a = pe('asas', 5200, rigido('Spine2'), passo=.0084)
    for s in (-1, 1):
        for i, (dx, dy, w_) in enumerate([(.4, .3, .075), (.42, .17, .075), (.4, .04, .07), (.33, -.08, .066), (.23, -.17, .06)]): a.mais(mecha([(X + s * .03, 1.05, -.11), (X + s * (.03 + dx * .45), 1.07 + dy * .62, -.17), (X + s * (.03 + dx), 1.04 + dy, -.2)], w_, .018, (X, 1.05, .4), n=12, ponta=.55), BR, .006, LISO + ROUPA)
        a.mais(mecha([(X + s * .03, 1.05, -.1), (X + s * .15, 1.24, -.15), (X + s * .32, 1.36, -.18), (X + s * .43, 1.35, -.2)], .044, .03, (X, 1.05, .4), n=12, ponta=.7), BR, .01, LISO + ROUPA).mais(elip((X + s * .4, 1.36, -.185), .02), OURO, .004, VINIL + SAPATO)
    return [a]
@peca('costas')
def capa():
    w = pesos(E, ['Hips', 'Spine', 'Spine1', 'Spine2'], 4); c = pe('capa', 4600, w, passo=.0082); f = cone_ondas(.44, 1.12, .3, .12, 9, .02, .95, -.02, .011, 1.2)
    def m(p): return np.maximum(f(p), p[:, 2] + .035 + np.clip(1.0 - p[:, 1], 0, 1) * .02)
    m.cx = f.cx; c.mais(m, '#d8283a', .01, LISO + ROUPA, 4).mais(toro((X, 1.125, -.004), .092, .02, (8, 0, 0), .9), '#ffc62e', .006, VINIL + SAPATO).mais(estrela5((X, 1.095, .1), .034, .011, (-16, 0, 0), .56), '#ffc62e', .002, VINIL + SAPATO); return [c]

def uma(a):
    n, i = a; p = G[n][0]()[i]; p.alvo = int(p.alvo * .66); d = p.malha(); V = d['V']; W = p.w(V); d['V'] = cartum('nara', p, V); d['AO'] = np.clip(d['AO'], .45, 1)
    nm = sorted(W); A = np.stack([np.broadcast_to(W[k], len(V)) for k in nm], 1); A = np.pad(A, ((0, 0), (0, max(0, 4 - A.shape[1])))); nm = nm + [nm[0]] * max(0, 4 - len(nm)); o = np.argsort(-A, 1, kind='stable')[:, :4]; w = np.take_along_axis(A, o, 1); d['peso'] = w / w.sum(1, keepdims=True); d['osso'] = np.array(nm)[o]
    d['L'] = np.full(len(V), 110 if p.nome.startswith(MIUDO + ('aba', 'mochila', 'coroa', 'asas')) else 255); return n, i, d

if __name__ == '__main__':
    aqui = os.path.dirname(os.path.abspath(__file__)); cache = os.environ.get('CACHE', '/tmp/pecas.pkl'); tudo = pickle.load(open(cache, 'rb')) if os.path.exists(cache) else {}
    nomes = [n for n in G if not sys.argv[1:] or n in sys.argv[1:] or n.split('/')[0] in sys.argv[1:]]; lista = [(n, i) for n in nomes for i in range(len(G[n][0]()))]
    for n in nomes: tudo[n] = {}
    with Pool(4) as pool:
        for n, i, d in pool.imap_unordered(uma, lista): tudo[n][i] = d
    pickle.dump(tudo, open(cache, 'wb')); blob, idx = bytearray(), {}; e = 2.6
    for n in G:
        if n not in tudo: continue
        ps = [tudo[n][i] for i in sorted(tudo[n])]; J = lambda k: np.concatenate([p[k] for p in ps]); V, W, O = J('V'), J('peso'), J('osso'); nv = len(V); nm = sorted(set(O.ravel())); assert np.abs(V).max() < e, n
        v = np.zeros(nv, dtype=[('p', '<i2', 4), ('n', 'i1', 4), ('c', 'u1', 4), ('t', 'u1', 4), ('o', 'u1', 4), ('w', 'u1', 4)]); T = J('T').astype(int)
        v['p'][:, :3] = np.round(V / e * 32767); v['n'][:, :3] = np.round(J('N') * 127); v['c'][:, :3] = np.round(np.sqrt(J('C')) * 255); v['c'][:, 3] = np.round(J('AO') * 255); v['t'][:, 0] = T % 20; v['t'][:, 1] = np.clip(np.round(J('E') * 25), 0, 255); v['t'][:, 2] = T // 20; v['t'][:, 3] = J('L')
        ix = {b: i for i, b in enumerate(nm)}; v['o'] = np.vectorize(ix.get)(O); w = np.round(W * 255).astype(int); w[:, 0] += 255 - w.sum(1); v['w'] = w
        F, b = [], 0
        for p in ps: F.append(p['F'] + b); b += len(p['V'])
        F = np.concatenate(F)
        while len(blob) % 4: blob += b'\0'
        o = len(blob); blob += v.tobytes(); oi = len(blob); blob += F.astype('<u2').tobytes(); idx[n] = dict(o=o, v=nv, i=oi, f=len(F) * 3, cab=len(ps[0]['F']) * 3, ossos=nm, **G[n][1]); print(n, len(F), nv)
    pj = os.path.join(aqui, '../esculturas/pecas.json'); idx['_'] = dict(e=e, cabeca=CABECA['nara'], icones=(json.load(open(pj))['_'].get('icones', []) if os.path.exists(pj) else [])); open(os.path.join(aqui, '../esculturas/pecas.bin'), 'wb').write(blob); json.dump(idx, open(os.path.join(aqui, '../esculturas/pecas.json'), 'w'), separators=(',', ':')); print(len(blob) // 1024, 'KB')
