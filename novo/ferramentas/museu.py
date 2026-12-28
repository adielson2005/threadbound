"""Modelos do Capítulo 4, O Museu de Vidro -> ../esculturas/museu.bin + museu.json
uso: python3 museu.py [nome ...]   (mesma ferramenta de modelos.py)"""
import sys
from modelos import *
R4 = {}
def modelo(f): R4[f.__name__] = f; return f
CASCA, ROCHA, REBOCO, CORAL = 119, 120, 121, 122
MARMORE, MARMORE2, LATAO, LATAO2, AZUL, AZUL2, CORALINO, ALGA, PAPEL, NANQUIM, MOGNO, MOGNO2, VIDRO, LUA = '#f3e9dc', '#d9cfe0', '#f0b545', '#b9793a', '#3f5fb5', '#2c3f86', '#ff8f7a', '#4fae8c', '#fbf0d6', '#25222e', '#8a4a3c', '#5f2f34', '#bfeaf2', '#fff2b8'
anel = lambda y, R, r, **k: toro((0, y, 0), R, r, **k)
def tubo(c, L, r0, r1, cor_, k=.02, tec=LISO, esc=1):
    n = len(L) - 1
    for i in range(n): c.mais(caps(L[i], L[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n), cor_, k, tec, esc)
def craca(c, pts, seed=0):  # o fundo do mar já tomou conta: conchinhas e coral por cima da pedra
    g = np.random.default_rng(seed)
    for x, y, z, e in pts:
        for i in range(4): d = g.normal(size=3) * .12 * e; c.mais(elip((x + d[0], y + d[1], z + d[2]), .1 * e * g.uniform(.6, 1.1)), [CORALINO, ALGA, '#ffd9b8', '#e86f8f'][int(g.integers(4))], .05, CORAL, 1.4)

# ---------- o tempo ----------
@modelo
def ampulheta():  # a do museu: pé de pedra e armação que gira (peça giro, eixo em y=2,15). O vidro e a areia são do jogo
    b, a = P('base', 2600, passo=.045, ao=.6), P('giro', 3600, (0, 2.15, 0), passo=.034, ao=.4)
    b.mais(cone((0, .16, 0), .16, 1.3, 1.22, .08), MARMORE2, .02, ROCHA, .6).mais(cone((0, .42, 0), .14, 1.05, .98, .06), MARMORE, .02, ROCHA, .6)
    for l in (-1, 1):
        b.mais(caps((l * 1.02, .5, 0), (l * 1.16, 1.4, 0), .16, .12), LATAO2, .05).mais(caps((l * 1.16, 1.4, 0), (l * 1.06, 2.15, 0), .12, .11), LATAO, .05).mais(cone((l * 1.02, 2.15, 0), .1, .2, .2, .04, (0, 0, 90)), LATAO, .03).mais(elip((l * 1.2, 2.15, 0), .13), AZUL, .02)
    a.mais(caps((-1.0, 2.15, 0), (1.0, 2.15, 0), .07), LATAO2, .02)
    for s in (-1, 1):
        y = 2.15 + s * 1.12; a.mais(cone((0, y, 0), .09, .86, .86, .05), MOGNO, .01, MADEIRA, 1).mais(cone((0, y + s * .13, 0), .07, .68, .62, .04), MOGNO2, .02, MADEIRA, 1).mais(toro((0, y - s * .1, 0), .8, .045), LATAO, .02).mais(elip((0, y + s * .22, 0), (.2, .1, .2)), LATAO, .04)
        for i in range(8): t = i / 8 * 6.283; a.tinta(elip((np.cos(t) * .86, y, np.sin(t) * .86), .075), LATAO)
    for i in range(4):
        t = i / 4 * 6.283 + .785; x, z = np.cos(t) * .7, np.sin(t) * .7; a.mais(caps((x, 1.05, z), (x, 3.25, z), .05), LATAO, .02)
        for y in (1.6, 2.15, 2.7): a.mais(elip((x, y, z), (.095, .075, .095)), LATAO2 if y != 2.15 else AZUL, .02)
    a.mais(anel(2.15, .2, .06), LATAO, .02); return [b, a]
@modelo
def relogioMar():  # o relógio do dia: mostrador deitado com amanhecer, sol, entardecer e lua; ponteiro gira (peça ponteiro)
    b, p = P('m', 6400, passo=.07, ao=.8), P('ponteiro', 1500, (0, 1.18, 0), passo=.04, ao=.4)
    b.mais(cone((0, .22, 0), .22, 4.4, 4.2, .1), MARMORE2, .02, ROCHA, .4).mais(cone((0, .62, 0), .2, 3.75, 3.6, .1), MARMORE, .02, ROCHA, .4).mais(anel(.84, 3.35, .11), LATAO, .02).mais(anel(.84, 1.15, .09), LATAO, .02).mais(cone((0, .95, 0), .16, .5, .42, .06), LATAO2, .04)
    for q, (c0, c1) in enumerate((('#ffb08f', '#ffd7a8'), ('#7fd0f0', '#bfeaf6'), ('#e06a86', '#f5a66f'), ('#3f4fa8', '#6a74d0'))):
        t = q * np.pi / 2; X, Z = np.sin(t) * 2.25, np.cos(t) * 2.25; b.tinta(cone((X, .84, Z), .1, .92, .92), c0).tinta(cone((X, .84, Z), .1, .74, .74), c1)
        if q == 0:
            b.mais(elip((X, .82, Z + .12), (.42, .16, .42)), LATAO, .02); [b.mais(caps((X + np.sin(u) * .5, .84, Z + .12 - np.cos(u) * .5), (X + np.sin(u) * .68, .84, Z + .12 - np.cos(u) * .68), .05), LATAO, .01) for u in (-1.2, -.6, 0, .6, 1.2)]
        elif q == 1:
            b.mais(elip((X, .82, Z), (.36, .18, .36)), '#ffd23f', .02); [b.mais(caps((X + np.sin(u) * .46, .84, Z + np.cos(u) * .46), (X + np.sin(u) * .68, .84, Z + np.cos(u) * .68), .055), '#ffd23f', .01) for u in np.arange(8) * .785]
        elif q == 2:
            b.mais(elip((X, .82, Z - .05), (.42, .16, .42)), '#ff7a4a', .02); [b.mais(caps((X - .6 + .1 * i, .85, Z + .22 + .17 * i), (X + .6 - .1 * i, .85, Z + .22 + .17 * i), .045), MARMORE, .01) for i in range(3)]
        else:
            b.mais(elip((X - .05, .82, Z), (.42, .17, .42)), LUA, .02).menos(elip((X + .2, .98, Z - .1), (.36, .24, .36)), .02, '#3f4fa8'); b.mais(estrela5((X + .42, .86, Z - .3), .15, .05, (90, 0, 0)), LUA, .01).mais(estrela5((X + .5, .86, Z + .22), .1, .05, (90, 0, 0)), LUA, .01)
    for i in range(24): t = i / 24 * 6.283; r = 3.0 if i % 6 else 2.92; b.mais(caps((np.sin(t) * r, .83, np.cos(t) * r), (np.sin(t) * 3.2, .83, np.cos(t) * 3.2), .035 if i % 2 else .055), AZUL2, .005)
    craca(b, [(3.9, .5, 1.3, 1.6), (-3.2, .5, 2.7, 1.8), (-3.9, .4, -1.6, 1.5), (1.4, .4, -4.0, 1.7)], 3)
    p.mais(caps((0, 1.18, -.9), (0, 1.18, 2.2), .1, .06), AZUL, .02).mais(estrela5((0, 1.2, 2.55), .46, .1, (90, 0, 0)), LATAO, .03).mais(elip((0, 1.18, -.95), (.24, .1, .24)), AZUL, .05).mais(elip((0, 1.2, 0), (.3, .16, .3)), LATAO, .03); return [b, p]

# ---------- as salas ----------
@modelo
def pilarMuseu():  # coluna de 9 m, topo plano em y=9
    c = P('m', 5200, passo=.085, ao=1.1); c.mais(caixa((0, .3, 0), (1.35, .3, 1.35), .1), MARMORE2, .02, ROCHA, .4).mais(anel(.72, .98, .2), MARMORE, .05, ROCHA, .4)
    def fuste(p): a = np.arctan2(p[:, 2], p[:, 0]); r = np.hypot(p[:, 0], p[:, 2]); k = np.clip((p[:, 1] - .7) / 7, 0, 1); R = .92 - .14 * k + .05 * np.sin(k * 3.1) + .045 * np.abs(np.sin(a * 7)); return np.maximum(r - R, np.abs(p[:, 1] - 4.2) - 3.6) * .75
    fuste.cx = (np.array([0, 4.2, 0.]), 3.9); c.mais(fuste, MARMORE, .06, ROCHA, .3)
    c.mais(anel(7.7, .88, .14), LATAO, .03).mais(cone((0, 8.15, 0), .34, .85, 1.25, .1), MARMORE, .06, ROCHA, .4).mais(caixa((0, 8.75, 0), (1.45, .25, 1.45), .08), MARMORE2, .02, ROCHA, .4)
    for i in range(4):
        t = i * np.pi / 2 + np.pi / 4; L = [(np.cos(t) * r, y, np.sin(t) * r) for r, y in ((.9, 7.75), (1.2, 8.0), (1.42, 8.3), (1.3, 8.52), (1.12, 8.42), (1.2, 8.28))]; tubo(c, L, .13, .07, LATAO, .03)
        t = i * np.pi / 2; c.mais(estrela5((np.cos(t) * 1.16, 8.2, np.sin(t) * 1.16), .26, .07, (0, 90 - np.degrees(t), 0)), LATAO, .02)
    craca(c, [(1.1, .8, .6, 2), (-.9, 1.4, .7, 1.6), (.3, 2.4, -.95, 1.5), (-1.2, .6, -.8, 2), (.86, 3.4, .1, 1)], 5); return [c]
@modelo
def pilarQuebrado():  # coluna partida, com a ponta torta
    c = P('m', 2800, passo=.075, ao=.9); c.mais(caixa((0, .3, 0), (1.35, .3, 1.35), .1), MARMORE2, .02, ROCHA, .4).mais(anel(.72, .98, .2), MARMORE, .05, ROCHA, .4)
    def fuste(p): a = np.arctan2(p[:, 2], p[:, 0]); r = np.hypot(p[:, 0], p[:, 2]); return np.maximum(np.maximum(r - .9 - .045 * np.abs(np.sin(a * 7)), .5 - p[:, 1]), (p[:, 1] - 2.7 - p[:, 0] * .7 - np.sin(p[:, 2] * 4) * .16) * .72) * .8
    fuste.cx = (np.array([0, 1.8, 0.]), 2.2); c.mais(fuste, MARMORE, .05, ROCHA, .3)
    c.mais(caixa((1.7, .32, 1.1), (.6, .3, .42), .08, (12, 30, 24)), MARMORE, .02, ROCHA, .4).mais(caixa((-1.5, .22, 1.2), (.34, .22, .3), .07, (0, 50, 14)), MARMORE2, .02, ROCHA, .4)
    craca(c, [(.7, 1.6, .7, 1.8), (-.8, 2.2, .4, 1.5), (0, .8, 1.05, 2), (1.6, .7, 1.0, 1.4)], 9); return [c]
@modelo
def arcoMuseu():  # arco entre as salas: vão de 6 m, 7,6 m de altura
    c = P('m', 6400, passo=.1, ao=1.1)
    for l in (-1, 1):
        c.mais(caixa((l * 3.9, .35, 0), (1.05, .35, 1.05), .1), MARMORE2, .02, ROCHA, .4).mais(caixa((l * 3.9, 2.4, 0), (.72, 1.9, .72), .12), MARMORE, .04, ROCHA, .35).mais(caixa((l * 3.9, 4.35, 0), (.95, .2, .95), .08), LATAO, .02)
        for z in (-.74, .74): c.mais(caixa((l * 3.9, 2.4, z), (.4, 1.45, .05), .04), AZUL, .02)
    for i in range(15):
        t = i / 14 * np.pi; g = (0, 0, np.degrees(t)); c.mais(caixa((np.cos(t) * 3.75, 4.5 + np.sin(t) * 2.7, 0), (.62, .4, .78), .08, g), [MARMORE, MARMORE2][i % 2], .02, ROCHA, .4)
    c.mais(estrela5((0, 7.5, .86), .72, .16, (0, 0, 0)), LATAO, .03).mais(estrela5((0, 7.5, -.86), .72, .16, (0, 180, 0)), LATAO, .03)
    craca(c, [(3.2, 5.4, .8, 2.4), (-4.4, 1.0, .9, 2.2), (4.6, .9, -.6, 2.2), (-2.4, 6.6, -.8, 2)], 12); return [c]
@modelo
def portaMuseu():  # a porta grande: batente fixo e duas folhas (folhaE e folhaD, dobradiça em x = -3 e 3), 7 m
    c = P('m', 6000, passo=.1, ao=1.1)
    for l in (-1, 1):
        c.mais(caixa((l * 3.9, .4, 0), (1.15, .4, 1.15), .1), MARMORE2, .02, ROCHA, .4).mais(cone((l * 3.9, 3.6, 0), 3.0, .84, .74, .1), MARMORE, .05, ROCHA, .35).mais(caixa((l * 3.9, 6.85, 0), (1.1, .28, 1.1), .08), LATAO, .02)
        for i in range(5): c.mais(toro((l * 3.9, 1.4 + i * 1.1, 0), .84 - i * .02, .07), LATAO if i % 2 else AZUL, .02)
    c.mais(caixa((0, 7.5, 0), (5.2, .45, 1.0), .1), MARMORE, .04, ROCHA, .35)
    f = prisma((0, 8.75, 0), (4.4, 1.0, .75), .1); c.mais(f, MARMORE2, .05, ROCHA, .35).mais(estrela5((0, 8.5, .8), .8, .16), LUA, .03, LUZ).mais(estrela5((0, 8.5, -.8), .8, .16, (0, 180, 0)), LUA, .03, LUZ)
    craca(c, [(4.6, 1.0, .9, 2.6), (-4.7, .9, .7, 2.4), (3.4, 7.2, .9, 2), (-2.6, 8.3, .7, 2)], 21); r = [c]
    for l, n in ((-1, 'folhaE'), (1, 'folhaD')):
        d = P(n, 2600, (l * 3.05, 0, 0), passo=.07, ao=.5); d.mais(caixa((l * 1.52, 3.5, 0), (1.5, 3.45, .16), .05), AZUL2, .01, MADEIRA, .5)
        for z in (-.17, .17):
            for y in (1.35, 3.5, 5.65): d.mais(caixa((l * 1.52, y, z), (1.12, .85, .05), .05), AZUL, .02)
            d.mais(toro((l * .42, 3.4, z * 1.5), .24, .055, (90, 0, 0)), LATAO, .02).mais(toro((l * 1.52, 3.5, z * 1.3), .6, .06, (90, 0, 0)), LATAO, .01).mais(estrela5((l * 1.52, 5.65, z * 1.35), .4, .05, (0, 0 if z > 0 else 180, 0)), LATAO, .01).mais(estrela5((l * 1.52, 1.35, z * 1.35), .4, .05, (0, 0 if z > 0 else 180, 0)), LATAO, .01)
        r.append(d)
    return r
@modelo
def plataMuseu():  # ladrilho redondo de pisar: raio 1,9, topo em y=0
    c = P('m', 3200, passo=.05, ao=.6); c.mais(cone((0, -.18, 0), .18, 1.8, 1.9, .06), MARMORE, .02, ROCHA, .5).mais(anel(-.16, 1.86, .1), LATAO, .02).mais(onda(cone((0, -.75, 0), .45, .7, 1.55, .15), .07, 2, 3), MARMORE2, .08, ROCHA, .5).mais(onda(elip((0, -1.3, 0), (.6, .5, .6)), .09, 2.4, 5), '#a99bc4', .15, ROCHA, .5)
    c.mais(toro((0, -.005, 0), 1.42, .05), AZUL, .01).mais(estrela5((0, -.02, 0), .95, .05, (90, 0, 0)), LATAO, .01); craca(c, [(1.42, -.45, .6, 1.5), (-1.25, -.5, .85, 1.5), (.2, -.5, -1.42, 1.5)], 31); return [c]
@modelo
def pedestal():  # pé de exposição com plaquinha, topo em y=1
    c = P('m', 1700, passo=.034, ao=.4); c.mais(caixa((0, .1, 0), (.62, .1, .62), .04), MARMORE2, .02, ROCHA, .8).mais(caixa((0, .5, 0), (.46, .36, .46), .05), MARMORE, .04, ROCHA, .8).mais(caixa((0, .92, 0), (.6, .08, .6), .035), MARMORE2, .02, ROCHA, .8).mais(caixa((0, .55, .47), (.3, .16, .03), .02), LATAO, .01)
    for i in range(2): c.tinta(caixa((0, .6 - i * .1, .5), (.2 - i * .05, .015, .03), .01), NANQUIM)
    return [c]
@modelo
def estante():  # estante de potes: 3,2 m de largura, 3,5 m, frente para +Z. Cada pote guarda uma luz
    c = P('m', 5200, passo=.055, ao=.7); W = 1.6
    c.mais(caixa((0, 1.75, -.38), (W, 1.75, .06), .03), MOGNO2, .01, MADEIRA, .6)
    for l in (-1, 1): c.mais(caixa((l * W, 1.75, 0), (.1, 1.78, .44), .04), MOGNO, .02, MADEIRA, .7).mais(elip((l * W, 3.72, .1), .16), LATAO, .03)
    for y in (.12, 1.18, 2.24, 3.4): c.mais(caixa((0, y, 0), (W, .07, .44), .03), MOGNO, .02, MADEIRA, .7)
    c.mais(caixa((0, 3.6, .05), (W + .16, .09, .52), .04), MOGNO, .02, MADEIRA, .7); COR = ['#8fe0ff', '#ffd76a', '#ff9ac0', '#a7f0c0', '#c3b2ff', '#ffb27a']
    for j, y in enumerate((.19, 1.25, 2.31)):
        for i in range(4):
            x = -1.16 + i * .78 + (.12 if j % 2 else 0); r = .25 + .035 * ((i * 7 + j * 3) % 3); h = .3 + .05 * ((i + j * 2) % 3)
            c.mais(caps((x, y + r * .8, .04), (x, y + r * .8 + h * .4, .04), r), COR[(i * 5 + j * 2) % 6], .01, LUZ).mais(cone((x, y + r * 1.75 + h * .4, .04), .07, r * .62, r * .62, .03), MARMORE2, .02).mais(cone((x, y + r * 1.75 + h * .4 + .1, .04), .055, r * .5, r * .56, .03), '#b07a4a', .01, CASCA, 3).tinta(caixa((x, y + r * .8, .04 + r), (r * .5, r * .3, r * .5), .01), PAPEL)
    return [c]
@modelo
def rolha():  # rolha gigante do pote da cidade: raio 1 no colo, y de 0 a 1,1
    c = P('m', 2200, passo=.04, ao=.4); c.mais(cone((0, .3, 0), .42, .92, 1.04, .08), '#c08a56', .02, CASCA, 1.1).mais(onda(cone((0, .86, 0), .2, 1.2, 1.14, .12), .02, 5, 3), '#d9a36c', .04, CASCA, 1.1)
    for i in range(18): t = i * 2.4; r = .3 + (i * .37) % .8; c.menos(elip((np.cos(t) * r, 1.07, np.sin(t) * r), (.07, .035, .05)), .02, '#8a5a36')
    return [c]
@modelo
def flamula():  # estandarte do museu, pendurado de uma haste: 1,5 m por 4 m, topo em y=0
    c = P('m', 2600, passo=.036, ao=.4); c.mais(caps((-1.0, 0, 0), (1.0, 0, 0), .06), LATAO, .01)
    for l in (-1, 1): c.mais(elip((l * 1.06, 0, 0), .12), LATAO, .02)
    def pano(p): x, y, z = p.T; b = -3.9 + np.abs(x) * .9; w = .09 * np.sin(y * 2.1 + .5) * np.clip(-y / 2, 0, 1); return np.maximum(np.maximum(np.abs(x) - .78, np.maximum(y, (b - y) * .74)), np.abs(z - w) - .035) * .85
    pano.cx = (np.array([0, -2., 0]), 2.4); c.mais(pano, AZUL2, .01)
    for z in (-1, 1):
        for l in (-1, 1): c.mais(caixa((l * .68, -1.7, 0), (.05, 1.6, .11), .02), LATAO, .02)
        c.mais(estrela5((0, -1.3, z * .06), .46, .07, (0, 0 if z > 0 else 180, 0)), LUA, .01).mais(toro((0, -1.3, z * .06), .6, .035, (90, 0, 0)), LUA, .01)
        for i, y in enumerate((-2.3, -2.55, -2.8)): c.mais(caixa((0, y, z * .07), (.34 - i * .08, .035, .05), .015), LUA, .01)
    return [c]
@modelo
def estatua():  # menina de mãos dadas com o céu: segura uma estrela; altura 3,4 m
    c = P('m', 4200, passo=.05, ao=.7); c.mais(caixa((0, .3, 0), (.85, .3, .85), .08), MARMORE2, .02, ROCHA, .5).mais(caixa((0, .68, 0), (.68, .1, .68), .04), LATAO, .02)
    K = '#8fc7b4'; c.mais(cone((0, 1.35, 0), .62, .52, .2, .12), K, .06, ROCHA, .7).mais(caps((-.13, .75, .04), (-.13, 1.1, 0), .11), K, .04).mais(caps((.13, .75, -.04), (.13, 1.1, 0), .11), K, .04).mais(elip((0, 2.3, .02), (.32, .34, .31)), K, .05).mais(elip((0, 2.38, -.08), (.37, .34, .33)), '#7ab8a6', .05)
    for l in (-1, 1): c.mais(caps((l * .3, 2.4, -.1), (l * .46, 2.05, -.12), .12, .07), '#7ab8a6', .04)
    c.mais(caps((.16, 1.82, 0), (.42, 2.5, .08), .085, .07), K, .04).mais(caps((-.16, 1.82, 0), (-.46, 1.45, .2), .085, .07), K, .04).mais(estrela5((.5, 2.92, .1), .4, .12, (0, 0, 14)), LUA, .03, LUZ)
    craca(c, [(.7, .6, .6, 1.6), (-.4, 1.0, .4, 1), (-.7, .5, -.5, 1.6)], 41); return [c]

# ---------- a sala da Aurora ----------
@modelo
def maquete():  # Beira-Céu em miniatura: ilha de pedra, casinhas, moinho, a Dormideira e o píer; raio 2,2
    c = P('m', 9000, passo=.045, ao=.5); c.mais(onda(cone((0, -.5, 0), .5, .8, 2.05, .2), .09, 1.8, 3), '#a56a5c', .08, ROCHA, .8).mais(onda(elip((0, -1.25, 0), (.9, .95, .85)), .12, 2, 5), '#6a4668', .2, ROCHA, .8).mais(onda(elip((0, -.02, 0), (2.12, .2, 2.05)), .03, 2.2, 7), '#8fce62', .05).mais(onda(elip((.5, .22, -.6), (1.0, .34, .9)), .04, 2, 9), '#a6db70', .12)
    c.tinta(caps((0, .2, 1.7), (.1, .3, .2), .13), '#efd39a').tinta(caps((.1, .3, .2), (.5, .6, -.9), .11), '#efd39a').tinta(cone((0, .16, .55), .3, .5, .5), '#efd39a'); g = np.random.default_rng(6); CASAS = ['#ff9f7a', '#ffd76a', '#7fc8f0', '#f29ac0', '#a7e0b0', '#fff0d6', '#c9b0f0']
    for i, (x, z) in enumerate(((-.7, .9), (-.95, .35), (.75, .85), (.95, .3), (-.5, -.05), (-1.3, .8), (1.35, .75), (-1.35, -.2), (.3, 1.25), (-.35, 1.35), (1.5, .1))):
        y = .14 + (.12 if z < .2 else 0); r = g.uniform(-30, 30); h = g.uniform(.13, .19); c.mais(caixa((x, y + h * .5, z), (.14, h, .13), .015, (0, r, 0)), CASAS[i % 7], .01).mais(prisma((x, y + h * 1.5 + .07, z), (.19, .1, .17), .015, (0, r, 0)), ['#c8503a', '#3f6fb5', '#8a4a3c'][i % 3], .005)
        R = rot(0, r, 0); q = np.array([x, y + h * .35, z]) + R @ np.array([0, 0, .13]); c.tinta(elip(q, (.04, .075, .05)), '#ffe9a0', LUZ)
    c.mais(cone((-1.0, .62, -1.0), .42, .2, .13, .03), '#fff0d6', .02).mais(cone((-1.0, 1.1, -1.0), .1, .17, .02, .02), '#c8503a', .01)
    for i in range(4): t = i * np.pi / 2 + .4; c.mais(caps((-1.0, .95, -.82), (-1.0 + np.cos(t) * .42, .95 + np.sin(t) * .42, -.82), .028, .045), '#fffaf0', .005)
    c.mais(caps((.6, .5, -.95), (.62, 1.15, -.98), .12, .08), '#8f5d3a', .05); [c.mais(elip((.62 + np.cos(t) * .36, 1.3 + .1 * np.sin(t * 2), -.98 + np.sin(t) * .34), (.3, .24, .3)), ['#ff9ac4', '#ffb6d6'][i % 2], .06) for i, t in enumerate(np.arange(6) * 1.047)]; c.mais(elip((.62, 1.5, -.98), (.34, .26, .34)), '#ffc2dd', .06)
    for x, z in ((1.6, -.4), (1.45, -.75), (-1.6, .35), (-.2, -1.6), (.2, -1.75), (-1.7, -.6), (1.2, 1.4)): c.mais(caps((x, .1, z), (x, .3, z), .03), '#8f5d3a', .01).mais(elip((x, .4, z), (.13, .15, .13)), ['#5fae58', '#ffd257', '#7fc26a'][int(abs(x * 10)) % 3], .02)
    c.mais(caixa((-.3, .12, 2.15), (.09, .025, .4), .01, (0, 12, 0)), '#a56a44', .01); return [c]
@modelo
def escrivaninha():  # mesa da Curadora: etiquetas, tinteiro, lupa e luminária acesa
    c = P('m', 3600, passo=.03, ao=.4); c.mais(caixa((0, .98, 0), (1.2, .06, .62), .03), MOGNO, .01, MADEIRA, .8).mais(caixa((0, .82, -.05), (1.08, .12, .5), .03), MOGNO2, .02, MADEIRA, .8)
    for l in (-1, 1):
        for z in (-.45, .45): c.mais(caps((l * 1.0, .75, z), (l * 1.06, .04, z * 1.08), .075, .045), MOGNO, .03)
        c.mais(elip((l * .5, .82, .47), .045), LATAO, .01)
    c.mais(caixa((-.1, 1.06, .1), (.34, .02, .24), .008, (0, 8, 0)), PAPEL, .002).mais(caixa((.42, 1.055, .22), (.13, .015, .08), .006, (0, -20, 0)), PAPEL, .002).mais(caixa((.62, 1.06, .02), (.13, .015, .08), .006, (0, 14, 0)), PAPEL, .002)
    for i in range(3): c.tinta(caixa((-.1, 1.08, .0 + i * .08), (.24, .02, .012), .004, (0, 8, 0)), AZUL2)
    c.mais(cone((-.62, 1.14, .05), .09, .1, .075, .03), AZUL2, .01).mais(caps((-.6, 1.2, .05), (-.44, 1.62, -.04), .012, .035), '#ffffff', .01).mais(toro((.18, 1.07, .34), .1, .02), LATAO, .004).mais(caps((.27, 1.07, .4), (.42, 1.07, .5), .02), MOGNO2, .004)
    c.mais(cone((.86, 1.1, -.25), .05, .17, .13, .02), LATAO, .01).mais(caps((.86, 1.1, -.25), (.86, 1.6, -.25), .025), LATAO, .01).mais(cone((.86, 1.75, -.25), .16, .3, .14, .03), '#ffe6a0', .01, LUZ).mais(anel(1.6, .29, .02) if False else toro((.86, 1.6, -.25), .29, .02), LATAO, .005); return [c]
@modelo
def poltrona():  # a poltrona ainda quente
    c = P('m', 3400, passo=.034, ao=.5); K, K2 = '#c8485a', '#a3344c'; c.mais(caixa((0, .52, .06), (.6, .16, .56), .1), K, .04).mais(caixa((0, .28, 0), (.72, .16, .62), .1), K2, .04).mais(caixa((0, 1.05, -.5), (.64, .72, .16), .14, (-9, 0, 0)), K, .08)
    for l in (-1, 1): c.mais(caixa((l * .72, .56, .02), (.13, .34, .6), .1), K2, .06).mais(cone((l * .72, .92, .02), .6, .17, .17, .06, (90, 0, 0)), K, .04).mais(elip((l * .6, 1.5, -.5), (.2, .3, .2)), K, .1); [c.mais(caps((l * .58, .14, z), (l * .62, .02, z * 1.05), .06, .04), MOGNO2, .02) for z in (-.45, .48)]
    for y in (.85, 1.2, 1.5):
        for x in (-.32, 0, .32): c.menos(elip((x, y, -.32 - (y - 1) * .16), .035), .05, K2).mais(elip((x, y, -.35 - (y - 1) * .16), .028), LATAO, .005)
    c.mais(caixa((.06, .74, .1), (.3, .1, .26), .09, (4, 18, 0)), '#ffd76a', .02, BOLINHA, 1.6).mais(caps((-.72, 1.1, .3), (-.8, .5, .66), .1, .13), '#7fb0e8', .03, TRICO, 1.6); return [c]
@modelo
def livrao():  # o livro aberto, tinta fresca; 1,1 m
    c = P('m', 1700, passo=.018, ao=.2); c.mais(caixa((0, .02, 0), (.58, .02, .4), .012), AZUL2, .004)
    for l in (-1, 1):
        def pag(p, l=l): x = p[:, 0] * l; h = .05 + .09 * np.exp(-((x - .16) / .16) ** 2) * (x > 0) + .02; return np.maximum(np.maximum(np.abs(x - .275) - .265, np.abs(p[:, 2]) - .37), np.maximum(p[:, 1] - h, .02 - p[:, 1])) * .7
        pag.cx = (np.array([l * .275, .07, 0]), .5); c.mais(pag, PAPEL, .004); [c.tinta(caixa((l * (.3 if i else .22), .12, -.26 + i * .075), (.18 if i % 4 != 3 else .1, .1, .009), .004), NANQUIM) for i in range(8 if l < 0 else 4)]
    c.mais(caps((.42, .14, .16), (.66, .44, .02), .008, .03), '#ffffff', .01); return [c]

# ---------- objetos do Dia Repetido ----------
@modelo
def pao():
    c = P('m', 1100, passo=.02, ao=.3); c.mais(onda(elip((0, .15, 0), (.42, .16, .2)), .01, 9, 1), '#e09a4c', .02)
    for i in range(3): c.menos(caps((-.2 + i * .2 - .06, .33, -.1), (-.2 + i * .2 + .06, .33, .1), .035), .03, '#ffe0a8')
    c.mais(cone((0, .03, 0), .025, .5, .54, .02), '#fff6e8', .01).tinta(anel(.05, .5, .03), AZUL); return [c]
@modelo
def lanterna():
    c = P('m', 1300, passo=.022, ao=.3); c.mais(cone((0, .08, 0), .06, .26, .22, .03), LATAO2, .01).mais(cone((0, .4, 0), .24, .18, .2, .05), '#ffdf86', .01, LUZ).mais(cone((0, .72, 0), .09, .28, .08, .03), LATAO2, .01).mais(toro((0, .92, 0), .1, .02, (90, 0, 0)), LATAO, .005); [c.mais(caps((np.cos(t) * .21, .12, np.sin(t) * .21), (np.cos(t) * .23, .66, np.sin(t) * .23), .02), LATAO, .005) for t in np.arange(4) * 1.571 + .785]; return [c]

# ---------- inimigos ----------
@modelo
def potinho():  # pote de vidro que ganhou pernas: tampa de rolha, etiqueta e cara brava
    c = P('corpo', 3800, passo=.018, ao=.4); c.mais(caps((0, .5, 0), (0, .82, 0), .38), '#8fdcec', .02).mais(cone((0, 1.16, 0), .07, .3, .3, .04), '#c9f3fa', .05).mais(cone((0, 1.32, 0), .14, .25, .3, .05), '#c08a56', .01, CASCA, 2).mais(anel(1.13, .3, .045), LATAO, .02)
    c.mais(caixa((0, .47, .345), (.22, .1, .05), .02), PAPEL, .004)
    for y, w in ((.505, .15), (.45, .1)): c.mais(caps((-w, y, .4), (w, y, .4), .014), NANQUIM, .002)
    for l in (-1, 1):
        c.mais(elip((l * .15, .86, .33), (.1, .12, .06), (0, l * 20, 0)), '#ffffff', .008).tinta(elip((l * .13, .84, .4), (.045, .07, .06)), NANQUIM).mais(caps((l * .28, 1.04, .3), (l * .06, .97, .39), .03, .024), AZUL2, .01).mais(caps((l * .16, .2, 0), (l * .18, .05, .04), .1, .09), AZUL, .03).mais(elip((l * .18, .05, .12), (.1, .06, .16)), AZUL2, .02)
    c.mais(elip((-.2, 1.0, .2), (.07, .1, .04), (0, -30, 20)), '#ffffff', .01); r = [c]
    for l, n in ((-1, 'bracoE'), (1, 'bracoD')): b = P(n, 700, (l * .37, .68, 0), passo=.018); b.mais(caps((l * .37, .68, 0), (l * .6, .5, .1), .055, .045), AZUL, .03).mais(elip((l * .67, .45, .13), .12), '#ffffff', .03); [b.mais(elip((l * .67 + (i - 1) * .06, .42 + .03 * (i % 2), .23), (.04, .045, .05)), '#ffffff', .02) for i in range(3)]; r.append(b)
    return r
@modelo
def etiqueta():  # etiqueta voadora: papel dobrado que bate feito asa, barbante de rabo
    c = P('corpo', 2400, passo=.013, ao=.3); c.mais(caixa((0, 0, 0), (.13, .05, .3), .04), PAPEL, .02).mais(elip((0, .04, .3), (.16, .14, .13)), PAPEL, .05).mais(toro((0, .16, .18), .06, .02, (0, 0, 90)), LATAO, .01)
    for l in (-1, 1): c.mais(elip((l * .07, .08, .4), (.05, .06, .035)), '#ffffff', .006).tinta(elip((l * .06, .075, .44), (.022, .035, .03)), NANQUIM).mais(caps((l * .13, .17, .38), (l * .03, .13, .42), .015), NANQUIM, .006)
    tubo(c, [(0, .0, -.3), (.1, -.05, -.5), (-.08, -.1, -.68), (.1, -.12, -.86), (0, -.2, -1.0)], .02, .014, '#d8263f', .01); r = [c]
    for l, n in ((-1, 'asaE'), (1, 'asaD')):
        a = P(n, 700, (l * .1, .02, 0), passo=.016); a.mais(caixa((l * .46, .03, 0), (.36, .018, .25), .012, (0, 0, l * 4)), PAPEL, .01); a.menos(cone((l * .7, .04, 0), .1, .05, .05), .005)
        for i in range(3): a.tinta(caixa((l * .4, .05, -.13 + i * .12), (.2 - .05 * (i == 2), .1, .014), .004), AZUL)
        r.append(a)
    return r

def fazer(n): return n, [dict(p.malha(), piv=p.piv) for p in R4[n]()]
if __name__ == '__main__': exportar(R4, fazer, 'museu', sys.argv[1:])
