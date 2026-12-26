"""Modelos do Capítulo 2, Recife das Vozes -> ../esculturas/recife.bin + recife.json
uso: python3 recife.py [nome ...]   (mesma ferramenta de modelos.py)"""
import sys
from modelos import *
R2 = {}
def modelo(f): R2[f.__name__] = f; return f
MADE, MADE2, PALHA_, CORAL, ROSA, LILAS, MENTA, CREME2 = '#b07a4a', '#8f5d38', '#e0b45c', '#ff7d5c', '#ff9fb6', '#a56be0', '#5fd0b4', '#fff1dc'

def labirinto(f, amp, k):
    """sulcos de coral-cérebro por cima de uma forma"""
    def g(p): q = p * k; return f(p) + amp * np.abs(np.sin(q[:, 0]) * np.cos(q[:, 1]) + np.sin(q[:, 1]) * np.cos(q[:, 2]) + np.sin(q[:, 2]) * np.cos(q[:, 0]))
    g.cx = f.cx; return g
def sulco(k, larg=.22, lim=None):
    """onde ficam os sulcos (para pintar)"""
    def g(p): q = p * k; return larg - np.abs(np.sin(q[:, 0]) * np.cos(q[:, 1]) + np.sin(q[:, 1]) * np.cos(q[:, 2]) + np.sin(q[:, 2]) * np.cos(q[:, 0]))
    return lambda p: -g(p) * .1
def ramos(c, p, d, comp, r, n, cor1, cor2, gera, plano=False, abre=.55, tec=LISO):
    """galho que se divide: ponta clara"""
    p = np.array(p, float); d = np.array(d, float); d /= np.linalg.norm(d); q = p + d * comp; c.mais(caps(p, q, r, r * .8), cor1 if n > 1 else cor2, r * .9, tec)
    if n <= 0: c.mais(elip(q, r * 1.15), cor2, r * .5); return
    for i in range(2 if n > 2 or gera.random() > .35 else 3):
        v = gera.normal(size=3); v[1] = abs(v[1]) * .4
        if plano: v[2] = 0; v[0] = (1 if i % 2 else -1) * (.6 + gera.random() * .5); v[1] = .35
        ramos(c, q, d + v * abre, comp * (.72 + gera.random() * .2), r * .78, n - 1, cor1, cor2, gera, plano, abre, tec)

# ---------- corais ----------
@modelo
def coralCerebro():
    c = P('m', 2600, ao=.5); f = elip((0, .35, 0), (1.05, .85, 1.0)); c.mais(labirinto(f, .075, 7.5), ROSA, .02).tinta(sulco(7.5, .3), '#d9587f', borda=.02)
    c.mais(elip((.75, .1, .55), (.45, .38, .42)), '#ffc0a8', .06).mais(elip((-.8, .05, -.4), (.4, .32, .4)), '#f58aa0', .06); return [c]
@modelo
def coralGalho():
    c = P('m', 2600, passo=.035, ao=.5); g = np.random.default_rng(4)
    for i in range(5): t = i * 1.2566; ramos(c, (np.cos(t) * .16, -.1, np.sin(t) * .16), (np.cos(t) * .55, 1, np.sin(t) * .55), .62, .15, 3, CORAL, '#ffe0a8', g)
    return [c]
@modelo
def coralGalho2():
    c = P('m', 2300, passo=.035, ao=.5); g = np.random.default_rng(11)
    for i in range(4): t = i * 1.57 + .4; ramos(c, (np.cos(t) * .14, -.1, np.sin(t) * .14), (np.cos(t) * .35, 1, np.sin(t) * .35), .8, .13, 3, '#3fb7c9', '#d8fff0', g, abre=.45)
    return [c]
@modelo
def coralLeque():
    c = P('m', 2600, passo=.032, ao=.4); g = np.random.default_rng(2); c.mais(elip((0, 0, 0), (.35, .16, .28)), '#6d47b8', .05)
    for i in range(5): ramos(c, (0, .05, 0), ((i - 2) * .42, 1, 0), .5, .085, 4, '#8a55d0', '#e6b8ff', g, True, .5)
    c.mais(elip((0, 1.15, 0), (1.05, .92, .035)), '#9f68e0', .03); return [c]
@modelo
def coralTubo():
    c = P('m', 2700, passo=.036, ao=.6)
    for i, (x, z, h, r) in enumerate([(0, 0, 1.75, .3), (.5, .12, 1.25, .25), (-.46, .2, 1.4, .26), (.15, -.48, 1.05, .23), (-.28, -.36, .8, .2), (.42, .52, .72, .2), (-.12, .55, .95, .22)]):
        a = np.array([x, -.1, z]); b = np.array([x * 1.35, h, z * 1.35]); c.mais(caps(a, b, r * .72, r), ['#f2b13c', '#f6c65a', '#ea9a3a'][i % 3], .06).menos(caps(b + [0, -.12, 0], b + [x * .1, .5, z * .1], r * .66), .03, '#b0462e')
    return [c]
@modelo
def coralMesa():  # coral-mesa: tampo largo onde dá para pisar, topo em y=1,2
    c = P('m', 2400, passo=.055, ao=.7); c.mais(caps((0, -.4, 0), (0, .75, 0), .42, .3), '#c76a9a', .1).mais(cone((0, .92, 0), .26, .5, 1.55, .1), '#d977a8', .2).mais(onda(cone((0, 1.08, 0), .13, 1.7, 1.75, .1), .035, 3, 5), '#f59ac0', .05)
    for i in range(9): t = i * .698; c.mais(elip((np.cos(t) * 1.6, 1.02, np.sin(t) * 1.6), (.26, .15, .26)), ['#ffc2da', '#f59ac0'][i % 2], .08)
    return [c]
@modelo
def anemona():
    c = P('m', 2300, passo=.03, ao=.5); c.mais(cone((0, .18, 0), .24, .42, .55, .1), '#b04a8c', .05)
    for i in range(19): t = i * 2.4; r = .5 * np.sqrt((i + .5) / 19); a = np.array([np.cos(t) * r, .36, np.sin(t) * r]); m = a + [np.cos(t) * r * .5, .38, np.sin(t) * r * .5]; b = m + [np.cos(t + .8) * .16, .26, np.sin(t + .8) * .16]; c.mais(caps(a, m, .075, .06), '#6fd8a8', .03).mais(caps(m, b, .06, .055), '#a8f0c0', .04).mais(elip(b, .088), '#ff8ab8', .02)
    return [c]
@modelo
def alga():  # três fitas compridas, 2,6 m
    c = P('m', 1000, passo=.045, ao=.3)
    for k, (x, z, h, t0) in enumerate([(0, 0, 2.6, 0), (.4, .14, 2.0, 1.4), (-.36, .22, 1.7, 3)]):
        def fita(p, x=x, z=z, h=h, t0=t0):
            u = np.clip(p[:, 1] / h, 0, 1); q = p[:, 0] - x - np.sin(t0 + u * 5.2) * .17; w = p[:, 2] - z - np.cos(t0 + u * 4) * .1; l = (.2 + .05 * np.sin(u * 16)) * np.clip((1.04 - u) * 3, 0, 1)
            return np.maximum(np.maximum(np.abs(q) - l, np.abs(w) - .035), np.maximum(p[:, 1] - h, -.15 - p[:, 1])) * .7
        fita.cx = (np.array([x, h / 2, z]), h * .62); c.mais(fita, ['#2f9f74', '#3fb886', '#58c99a'][k], .03)
    return [c]
@modelo
def estrelaMar():
    c = P('m', 700, passo=.022, ao=.3); c.mais(estrela5((0, .07, 0), .5, .1, (-90, 0, 0), .42, .2), '#ff8a4a', .03)
    for i in range(5):
        t = i * 1.2566
        for r in (.12, .24, .34): c.mais(elip((np.sin(t) * r, .165 - r * .16, np.cos(t) * r), .028), '#ffe3a8', .006)
    return [c]
@modelo
def rochaMar():  # pedra do recife, cheia de buracos e com coral por cima
    c = P('m', 2600, ao=.7); c.mais(onda(rocha((0, .4, 0), (1.34, 1.1, 1.14), 52, 16, .26, .06), .05, 2.6, 3), '#c98fa8', .05, PEDRA, .5).mais(onda(rocha((.9, .14, .5), (.78, .66, .72), 31, 14, .28, .05), .03, 3.4, 5), '#b87f9e', .06, PEDRA, .5)
    for x, y, z, r in ((.5, .9, .72, .22), (-.6, .7, .76, .26), (-.1, .32, 1.02, .2), (1.35, .3, .85, .18)): c.menos(elip((x, y, z), r), .06, '#7a5580')
    for x, y, z, r in ((-.35, 1.3, .1, .3), (.2, 1.32, -.2, .24), (-.75, 1.02, -.3, .26), (.95, .66, .35, .22)): c.mais(labirinto(elip((x, y, z), r), .03, 14), ['#ffb08a', '#7fd8c0', '#ffd07a'][int(r * 100) % 3], .04)
    return [c]
@modelo
def arcoCoral():  # arco de recife, vão de 6 m e 6,4 m de altura; dá para andar por cima
    c = P('m', 6500, passo=.11, ao=1.0)
    for i in range(11):
        t = i / 10 * np.pi; x, y = np.cos(t) * 4.4, np.sin(t) * 5.6 - .4; c.mais(onda(elip((x, y, np.sin(i * 1.7) * .25), (1.25, 1.1, 1.3)), .1, 1.6, i), ['#e58aa4', '#f2a08c', '#cf85b8'][i % 3], .5, PEDRA, .3)
    c.mais(caixa((0, 6.0, 0), (1.9, .22, 1.0), .2), '#ffc2a0', .4)
    g = np.random.default_rng(8)
    for i, (x, y) in enumerate(((-3.9, 4.0), (4.1, 3.8), (-2.2, 6.1), (2.5, 6.0))): ramos(c, (x, y, .4), (x * .1, 1, .3), .5, .14, 2, ['#ffcf6a', '#6fdcc4'][i % 2], '#fff3d0', g)
    for i, (x, y, z) in enumerate(((-4.6, 1.2, 1.0), (4.7, 1.9, .9), (3.4, 5.0, 1.0), (-3.3, 5.1, -1.0))): c.mais(labirinto(elip((x, y, z), .55), .05, 9), ['#ff8f7a', '#a878e0'][i % 2], .06)
    return [c]
@modelo
def florCoral():  # flor que abre com o canto: topo das pétalas abertas em y=0, raio 1,7
    a, b = P('caule', 900, passo=.06, ao=.5), P('petalas', 2300, passo=.045, ao=.6)
    a.mais(caps((0, -4.5, 0), (.15, -2.2, .1), .3, .22), '#3f9f86', .05).mais(caps((.15, -2.2, .1), (0, -.35, 0), .22, .26), '#4fb596', .1)
    for l in (-1, 1): a.mais(elip((l * .7, -2.6 + l * .4, 0), (.7, .1, .28), (0, 20, l * 28)), '#5fc9a4', .06)
    for i in range(7): t = i / 7 * 6.283; b.mais(elip((np.cos(t) * .98, -.13, np.sin(t) * .98), (.82, .13, .52), (0, -np.degrees(t), 0)), '#ff86b0' if i % 2 else '#ff9cc0', .05).tinta(elip((np.cos(t) * .62, 0, np.sin(t) * .62), (.45, .2, .09), (0, -np.degrees(t), 0)), '#ffd6e6')
    b.mais(cone((0, -.12, 0), .11, .62, .66, .06), '#ffd257', .05).mais(caps((0, -.5, 0), (0, -.2, 0), .22, .5), '#4fb596', .1)
    for i in range(6): t = i * 1.047; b.tinta(elip((np.cos(t) * .36, 0, np.sin(t) * .36), (.09, .1, .09)), '#f0902e')
    return [a, b]
@modelo
def conchaCantora():  # búzio que canta, boca para +Z, 2,3 m
    a, b = P('base', 1100, ao=.5), P('concha', 3600, piv=(0, .45, 0), passo=.032, ao=.5)
    a.mais(onda(elip((0, .12, 0), (.85, .42, .8)), .05, 3, 2), '#b87f9e', .05, PEDRA, .6).mais(labirinto(elip((.62, .3, .3), .26), .03, 14), '#7fd8c0', .04).mais(labirinto(elip((-.6, .28, .2), .22), .03, 14), '#ffb08a', .04)
    for i in range(30):  # espiral que sobe e afina
        t = i * .52; k = 1 - i / 31; r = .62 * k ** .8; R_ = .34 * k; y = .95 + (1 - k) * 1.35; b.mais(elip((np.cos(t) * R_, y, np.sin(t) * R_ - .16), r * .82), CREME2 if (i // 3) % 2 else '#ffd9b8', .035)
    for i in range(9): t = i * 1.7 + .4; k = 1 - i / 10; b.mais(caps((np.cos(t) * .62 * k, 1.15 + (1 - k) * 1.0, np.sin(t) * .62 * k - .16), (np.cos(t) * .92 * k, 1.28 + (1 - k) * 1.05, np.sin(t) * .92 * k - .16), .13 * k + .03, .04), '#ffb48a', .06)
    b.mais(cone((0, 1.0, .52), .42, .4, .78, .06, (78, 0, 0)), '#ffe6cc', .12).menos(cone((0, 1.03, .72), .5, .2, .7, .04, (78, 0, 0)), .05, '#ff8fa8').mais(toro((0, 1.09, .95), .72, .07, (78, 0, 0)), '#fff4e2', .04)
    return [a, b]
@modelo
def ostra():  # ostra aberta; a pérola é outra peça
    a, b = P('m', 1700, passo=.028, ao=.5), P('perola', 500, piv=(0, .36, .12), passo=.03, ao=.1)
    for i in range(7):
        t = (i - 3) * .36; a.mais(elip((np.sin(t) * .5, .1, .12 + np.cos(t) * .34), (.2, .11, .42), (0, np.degrees(t), 0)), ['#8f7bb0', '#a590c4'][i % 2], .05)
        a.mais(elip((np.sin(t) * .52, .42 + np.cos(t) * .28, -.36 - np.cos(t) * .1), (.2, .44, .1), (-22, 0, -np.degrees(t))), ['#8f7bb0', '#a590c4'][i % 2], .05)
    a.tinta(elip((0, .22, .15), (.6, .1, .48)), '#ffe2ee').tinta(elip((0, .5, -.22), (.58, .5, .14)), '#ffe2ee'); b.mais(elip((0, .36, .12), .23), '#fff6ff', .01, VINIL); return [a, b]

# ---------- vila das palafitas ----------
def estacas(c, xz, y0=-6.5, topo=.1):
    for i, (x, z) in enumerate(xz): c.mais(caps((x, topo, z), (x + .08 * (-1) ** i, y0, z), .15, .19), MADE2, .03, MADEIRA, .8).mais(toro((x, -1.2 - .3 * (i % 3), z), .18, .05), '#e9d3a2', .02)
@modelo
def deque():  # 6 x 6 m, topo em y=0
    c = P('m', 2300, ao=.6)
    for i in range(10): c.mais(caixa((-2.7 + i * .6, -.09 + .012 * (-1) ** i, .05 * (-1) ** i), (.27, .09, 2.98), .04), [MADE, '#bd8652', '#a77245'][i % 3], .005, MADEIRA, .7)
    for z in (-2.2, 2.2): c.mais(caps((-3, -.28, z), (3, -.28, z), .13), MADE2, .02, MADEIRA, 1)
    estacas(c, [(-2.5, -2.4), (2.5, -2.4), (-2.5, 2.4), (2.5, 2.4)], topo=-.2); return [c]
@modelo
def dequeGrande():  # praça redonda da vila: raio 8, topo em y=0
    c = P('m', 5200, passo=.1, ao=.8); f = cone((0, -.13, 0), .13, 7.95, 8, .06)
    c.mais(f, MADE, .02, MADEIRA, .55)
    for i in range(12): t = i / 12 * 6.283; c.tinta(caixa((np.cos(t) * 4.6, 0, np.sin(t) * 4.6), (3.3, .4, .045), .01, (0, -np.degrees(t), 0)), '#7c4f30', borda=.03)
    c.mais(toro((0, -.04, 0), 7.8, .17), '#c99157', .04, MADEIRA, .7)
    estacas(c, [(np.cos(i / 8 * 6.283) * 7.1, np.sin(i / 8 * 6.283) * 7.1) for i in range(8)] + [(np.cos(i / 4 * 6.283 + .4) * 3.2, np.sin(i / 4 * 6.283 + .4) * 3.2) for i in range(4)], topo=-.2)
    d = P('det', 1500, passo=.06, ao=.2); d.mais(estrela5((0, -.01, 0), 1.55, .05, (-90, 0, 0), .5), '#ff7d5c', .01).mais(toro((0, .0, 0), 1.95, .07, achata=.5), '#fff1dc', .01).mais(toro((0, .0, 0), 4.7, .08, achata=.45), '#f2b13c', .01); return [c, d]
@modelo
def passarela():  # 4 m em z, 2 m de largura, corrimão de corda, topo em y=0
    c = P('m', 2700, passo=.045, ao=.5)
    for i in range(8): c.mais(caixa((.04 * (-1) ** i, -.08, -1.75 + i * .5), (1.05, .08, .215), .035), [MADE, '#bd8652', '#a77245'][i % 3], .005, MADEIRA, .7)
    for x in (-1, 1):
        for z in (-1.3, 1.3): c.mais(caps((x * 1.0, 1.0, z), (x * 1.0, -6, z), .1, .14), MADE2, .02, MADEIRA, 1).mais(elip((x * 1.0, 1.05, z), .15), '#ff7d5c' if z > 0 else '#ffd257', .02)
        for i in range(8):  # corda com barriga
            y = lambda u: .86 - .18 * np.sin(u * np.pi); u, v = i / 8, (i + 1) / 8; c.mais(caps((x, y(u), -1.3 + u * 2.6), (x, y(v), -1.3 + v * 2.6), .045), '#f0dcae', .01)
    return [c]
def palafita(corP, corJ, corT, w=2.1, d=1.9, h=1.5, alta=False):
    """casa sobre estacas; o chão dela é o deque, em y=0"""
    c = P('m', 3000, ao=.9); D = P('det', 4300, passo=.04, ao=.4)
    c.mais(caixa((0, h * .5 + .08, 0), (w, h * .5 + .3, d), .14), corP, .05, MADEIRA, .55).mais(caixa((0, -.02, 0), (w + .7, .12, d + .9), .06), MADE, .05, MADEIRA, .6)
    H_ = 1.75; n = np.degrees(np.arctan2(H_, w + .25))
    c.mais(prisma((0, h + .28, 0), (w * .98, H_ - .2, d - .05), .08), corP, .06, MADEIRA, .55)
    for l in (-1, 1):
        L_ = np.hypot(w + .25, H_) * .5 + .3; c.mais(caixa((l * (w * .5 + .16), h + 1.1, 0), (L_, .17, d + .5), .15, (0, 0, -l * n)), corT, .06, PALHA, .5)
        for i in range(7): z = -d - .35 + i * (2 * d + .7) / 6; c.mais(elip((l * (w + .52), h + .16, z), (.3, .17, .27), (0, 0, -l * n)), corT, .08, PALHA, .5)
    c.mais(caps((0, h + 2.02, -d - .55), (0, h + 2.02, d + .55), .2), '#c98f3e', .06, PALHA, 1)
    D.mais(caixa((0, .86, d + .03), (.5, .9, .09), .08), corJ, .03).mais(caixa((0, .82, d + .09), (.38, .78, .07), .06), '#7c4a2c', .01, MADEIRA, .8).mais(elip((.25, .8, d + .18), .055), OURO, .004)
    janela(D, -1.25 * w / 2.1, 1.2, d + .02, corJ, e=.68); janela(D, 1.25 * w / 2.1, 1.2, d + .02, corJ, e=.68)
    for l in (-1, 1): janela(D, l * (w + .01), 1.2, 0, corJ, (0, l * 90, 0), .8)
    for x in (-1, 1): D.mais(caps((x * (w + .5), .05, d + .75), (x * (w + .5), h + .35, d + .75), .08), MADE2, .02, MADEIRA, 1)
    D.mais(caixa((0, h + .42, d + .62), (w + .65, .07, .45), .05, (16, 0, 0)), corT, .02, PALHA, .6)
    for i in range(5): D.mais(caps((-w + i * w * .5, h + .22, d + .98), (-w + i * w * .5, h - .12 - .1 * (i % 2), d + .98), .02), '#f0dcae', .004).mais(elip((-w + i * w * .5, h - .2 - .1 * (i % 2), d + .98), .085), ['#ff7d5c', '#ffd257', '#5fd0b4'][i % 3], .008)
    estacas(c, [(-w, -d), (w, -d), (-w, d), (w, d)]); return [c, D]
@modelo
def palafitaA(): return palafita('#4fc0c4', '#ff7d5c', PALHA_)
@modelo
def palafitaB(): return palafita('#ff9f7a', '#3f7fc0', '#d9a84e', 1.8, 1.8, 1.7)
@modelo
def palafitaC(): return palafita('#ffd873', '#c2447a', PALHA_, 2.4, 1.8, 1.45)
@modelo
def posteMar():  # poste torto com boia de vidro acesa, 3,2 m
    c = P('m', 1500, passo=.035, ao=.4); c.mais(caps((0, -1, 0), (.1, 2.0, 0), .11, .09), MADE2, .03, MADEIRA, 1).mais(caps((.1, 2.0, 0), (.0, 2.95, 0), .09, .07), MADE2, .05, MADEIRA, 1).mais(caps((.0, 2.9, 0), (.75, 3.02, 0), .07, .05), MADE2, .05, MADEIRA, 1)
    c.mais(caps((.7, 3.0, 0), (.7, 2.7, 0), .02), '#f0dcae', .01).mais(elip((.7, 2.4, 0), .27), '#ffd890', .01, LUZ)
    for g in ((0, 0, 0), (90, 0, 0), (90, 90, 0)): c.mais(toro((.7, 2.4, 0), .28, .025, g), '#3f7f70', .01)
    return [c]
@modelo
def rede():  # rede de dormir entre dois paus, 3 m em x
    c = P('m', 2100, passo=.032, ao=.5)
    for l in (-1, 1): c.mais(caps((l * 1.6, -.1, 0), (l * 1.72, 1.75, 0), .1, .08), MADE2, .02, MADEIRA, 1).mais(caps((l * 1.66, 1.45, 0), (l * 1.08, 1.02, 0), .03), '#f0dcae', .01)
    def pano(p): b = .5 - .3 * (p[:, 0] / 1.2) ** 2; y = .46 + (p[:, 0] / 1.2) ** 2 * .62 + (p[:, 2] / .5) ** 2 * .16; return np.maximum(np.maximum(np.abs(p[:, 1] - y) - .035, np.abs(p[:, 0]) - 1.16), np.abs(p[:, 2]) - b) * .65
    pano.cx = (np.array([0, .7, 0]), 1.5); c.mais(pano, '#ff6a50', .02, LISTRA, 1.4)
    for i in range(9): x = -.92 + i * .23; b = .5 - .3 * (x / 1.2) ** 2; c.mais(caps((x, .62 + (x / 1.2) ** 2 * .62, b), (x, .4 + (x / 1.2) ** 2 * .62, b + .03), .035), '#fff1dc', .015)
    return [c]
@modelo
def panelao():  # o caldeirão da Tia Socorro
    c = P('m', 1900, ao=.6); c.mais(elip((0, .75, 0), (.78, .62, .78)), '#3c4460', .02).menos(caixa((0, 1.42, 0), (1, .3, 1), .02), .03).menos(elip((0, .95, 0), (.62, .5, .62)), .03, '#ff9a3c').mais(cone((0, .8, 0), .1, .6, .62, .02), '#ffb648', .02).mais(toro((0, 1.12, 0), .7, .07), '#566084', .02)
    for i in range(5): t = i * 1.3; c.mais(elip((np.cos(t) * .32, .93, np.sin(t) * .32), .1), ['#ff6a4a', '#7fd08a', '#fff1dc'][i % 3], .02)
    for i in range(3): t = i * 2.09; c.mais(caps((np.cos(t) * .55, .4, np.sin(t) * .55), (np.cos(t) * .75, 0, np.sin(t) * .75), .09), '#3c4460', .04)
    for i in range(7): t = i * .9; c.mais(caps((0, .08, 0), (np.cos(t) * .85, .1, np.sin(t) * .85), .1), '#8f5d38', .02, MADEIRA, 1).mais(elip((np.cos(t) * .4, .2, np.sin(t) * .4), (.12, .2, .12)), '#ff8a2e', .04, LUZ)
    return [c]
@modelo
def canoa():
    c = P('m', 2100, ao=.6); c.mais(elip((0, .42, 0), (.62, .55, 2.6)), '#e8564a', .03, LISTRA, .6).menos(caixa((0, 1.1, 0), (1, .55, 3), .03), .04, CREME2).menos(elip((0, .62, 0), (.46, .42, 2.3)), .03, '#c98a52')
    for z in (-.9, .8): c.mais(caixa((0, .5, z), (.5, .045, .16), .03), MADE, .01, MADEIRA, 1)
    for l in (-1, 1): c.mais(elip((0, .62, l * 2.5), (.12, .26, .2)), '#ffd257', .05)
    c.mais(caps((.2, .6, -1.3), (-.25, .66, 1.3), .035), '#f0dcae', .01).mais(elip((-.27, .66, 1.45), (.13, .03, .28)), '#f0dcae', .02); return [c]

# ---------- o navio Boa Memória ----------
@modelo
def navio():  # 25 m, proa para +Z, convés em y=0, castelo de popa atrás
    c, D = P('casco', 9000, passo=.17, ao=1.4), P('det', 7600, passo=.08, ao=.6)
    f = elip((0, 1.6, 0), (3.9, 5.2, 13.2)); c.mais(f, '#9a5b3a', .1, MADEIRA, .35).menos(caixa((0, 6.0, 0), (6, 5.0, 16), .05), .08, MADE, MADEIRA, .4).menos(lambda p, g=elip((0, 1.6, 0), (3.55, 4.6, 12.6)), b=caixa((0, 2, 0), (6, 2.0, 11.6), .05): np.maximum(g(p), b(p)), .06, '#b98350', MADEIRA, .5)
    c.tinta(caixa((0, -4, 0), (6, 1.4, 16), .02), '#4f8f86', LISO, borda=.3)
    # popa: dois andares; proa levantada
    c.mais(caixa((0, 1.5, -9.0), (2.7, 1.6, 2.6), .15), '#b06a42', .12, MADEIRA, .4).mais(caixa((0, 3.18, -9.0), (2.95, .14, 2.85), .1), MADE, .04, MADEIRA, .5).mais(caixa((0, 4.3, -10.0), (2.2, 1.1, 1.55), .15), '#c27a4c', .1, MADEIRA, .4).mais(caixa((0, 5.5, -10.0), (2.45, .13, 1.8), .1), MADE, .04, MADEIRA, .5)
    c.mais(caixa((0, .75, 9.2), (2.1, .16, 1.9), .1), MADE, .1, MADEIRA, .5)
    for l in (-1, 1): c.mais(caixa((l * 1.95, .35, -5.7), (.6, .35, .7), .05), MADE, .03, MADEIRA, .6).mais(caixa((l * 1.95, 1.0, -6.3), (.6, 1.0, .5), .05), MADE, .03, MADEIRA, .6)
    c.menos(onda(elip((3.4, -2.4, 3.5), (1.6, 1.5, 2.2)), .2, 1.4, 3), .1, '#4a2c22')  # rombo no casco
    g = np.random.default_rng(5)
    for i, (x, y, z) in enumerate(((-3.0, -1.6, 4), (-3.0, -2.2, -2), (2.95, -1.4, -4.4), (2.3, -.6, 8.6), (-2.2, -.4, 8.8), (3.55, -.2, -1.2))): c.mais(labirinto(elip((x, y, z), .75), .06, 7), [ROSA, '#7fd8c0', '#ffcf6a', LILAS][i % 4], .1)
    # detalhes: corrimão, janelas, gurupés e a sereia da proa
    for l in (-1, 1):
        for i in range(12): z = -5.4 + i * 1.28; x = 3.75 * np.sqrt(max(0, 1 - ((z) / 13.2) ** 2)) * .955; D.mais(caps((l * x, .9, z), (l * x, 1.55, z), .07), '#e8d2a4', .01)
        for i in range(24): z0 = -5.4 + i * .587; z1 = z0 + .587; X = lambda z: 3.75 * np.sqrt(max(0, 1 - (z / 13.2) ** 2)) * .955; D.mais(caps((l * X(z0), 1.6, z0), (l * X(z1), 1.6, z1), .09), '#e8564a', .02)
        X2 = lambda z, y: 3.92 * np.sqrt(max(0, 1 - (z / 13.2) ** 2 - ((y - 1.6) / 5.2) ** 2))
        for y, cr in ((-.35, '#ffd257'), (.35, '#e8564a')):
            for i in range(22): z0 = -11.6 + i * 1.055; z1 = z0 + 1.055; D.mais(caps((l * X2(z0, y), y, z0), (l * X2(z1, y), y, z1), .1), cr, .02)
        for z in (-8.0, -9.9): janela(D, l * 2.72, 1.75, z, '#ffd257', (0, l * 90, 0), .7)
    for x in (-1.5, 0, 1.5): janela(D, x, 1.7, -11.62, '#ffd257', (0, 180, 0), .75)
    D.mais(caixa((0, 1.0, -6.36), (.55, .95, .08), .08), '#ffd257', .02).mais(caixa((0, .96, -6.3), (.42, .82, .07), .06), '#6d3c26', .01, MADEIRA, .8)
    D.mais(caps((0, 1.0, 10.8), (0, 3.6, 16.2), .24, .12), MADE2, .05, MADEIRA, .6)
    D.mais(elip((0, 1.05, 13.4), (.34, .7, .32), (28, 0, 0)), '#ffd257', .1).mais(elip((0, 1.95, 13.75), .3), '#ffd257', .06).mais(elip((0, .2, 13.1), (.22, .6, .24), (20, 0, 0)), '#5fd0b4', .14).mais(elip((0, 1.98, 13.55), (.36, .42, .28)), '#ff7d5c', .05)
    D.mais(toro((0, 4.35, -8.32), .62, .1, (90, 0, 0)), MADE2, .02, MADEIRA, 1)  # leme
    for i in range(8): t = i * .785; D.mais(caps((np.cos(t) * .1, 4.35 + np.sin(t) * .1, -8.32), (np.cos(t) * .85, 4.35 + np.sin(t) * .85, -8.32), .045), MADE2, .01, MADEIRA, 1)
    D.mais(caps((0, 3.3, -8.32), (0, 4.35, -8.32), .12), MADE2, .03, MADEIRA, 1); return [c, D]
@modelo
def mastro():  # 13 m; vergas em y=4,6 e y=8,2 (dá para pisar), cesto em y=11
    c, D = P('m', 3400, passo=.075, ao=.6), P('vela', 1500, passo=.1, ao=.5)
    c.mais(caps((0, -.5, 0), (0, 12.6, 0), .34, .2), MADE2, .03, MADEIRA, .7)
    for y, L_ in ((4.6, 3.6), (8.2, 2.9)): c.mais(caixa((0, y - .16, .42), (L_, .16, .34), .12), MADE, .06, MADEIRA, .6).mais(toro((0, y - .1, 0), .36, .1), '#f0dcae', .03)
    c.mais(cone((0, 11.0, 0), .12, 1.15, 1.2, .06), MADE, .05, MADEIRA, .7).mais(toro((0, 11.75, 0), 1.2, .08), '#e8564a', .02)
    for i in range(9): t = i * .698; c.mais(caps((np.cos(t) * 1.15, 11, np.sin(t) * 1.15), (np.cos(t) * 1.2, 11.75, np.sin(t) * 1.2), .055), MADE2, .01, MADEIRA, 1)
    f = caixa((0, 6.5, .75), (2.7, 1.45, .06), .04); s = lambda p: np.maximum(f(np.stack([p[:, 0], p[:, 1], p[:, 2] - .55 * np.cos(p[:, 0] * .5) * np.cos((p[:, 1] - 6.5) * .9)], 1)), .9 - np.hypot(p[:, 0] - 1.7, p[:, 1] - 5.4)); s.cx = (np.array([0, 6.5, 1.]), 3.3); D.mais(s, '#fff1dc', .01, LISTRA, .35).tinta(estrela5((-.5, 6.7, 1.2), .8, .6, None, .5), '#e8564a')
    return [c, D]
@modelo
def mastroQuebrado():
    c = P('m', 1500, passo=.07, ao=.5); c.mais(caps((0, -.5, 0), (0, 3.4, 0), .34, .3), MADE2, .03, MADEIRA, .7).menos(onda(caixa((0, 4.1, 0), (1, .8, 1), .05), .22, 3, 4), .03, '#e0b884').mais(toro((0, 2.2, 0), .34, .09), '#f0dcae', .03)
    c.mais(caps((.5, .35, .3), (6.4, 1.1, 2.2), .3, .2), MADE2, .03, MADEIRA, .7); return [c]
@modelo
def ancoraNavio():
    c = P('m', 1700, passo=.04, ao=.5); K = '#4a5578'; c.mais(caps((0, .3, 0), (0, 2.6, 0), .16, .13), K, .03).mais(toro((0, 2.9, 0), .3, .09, (90, 0, 0)), K, .03).mais(caps((-.8, 2.25, 0), (.8, 2.25, 0), .11), K, .04)
    for l in (-1, 1): c.mais(caps((0, .28, 0), (l * .75, .5, 0), .16), K, .08).mais(caps((l * .75, .5, 0), (l * 1.15, 1.15, 0), .16, .1), K, .08).mais(elip((l * 1.12, 1.2, 0), (.2, .3, .24), (0, 0, l * -25)), K, .05)
    c.mais(labirinto(elip((.35, .35, .15), .35), .03, 12), ROSA, .05); return [c]

# ---------- a baleia ----------
@modelo
def baleia():  # 29 m, cabeça para +Z, dorso plano em y=0, a linha d'água em y=-1,6
    c = P('corpo', 11500, passo=.19, ao=1.6); r = P('cauda', 1600, piv=(0, -1.2, -12.5), passo=.14, ao=.8)
    A, B, S, X = '#3d63b8', '#efe8f8', '#6d95e2', '#22306a'
    pele = lambda th, y: np.array([4.7 * np.sqrt(max(0, 1 - ((y + 3.2) / 3.7) ** 2)) * np.sin(th), y, 6.5 + 7.6 * np.sqrt(max(0, 1 - ((y + 3.2) / 3.7) ** 2)) * np.cos(th)])
    c.mais(elip((0, -3.2, 6.5), (4.7, 3.7, 7.6)), A, .8).mais(elip((0, -3.0, -1.5), (4.9, 3.55, 9.0)), A, 1.2).mais(caps((0, -2.7, -6), (0, -1.3, -13.0), 2.9, .8), A, 1.4)
    c.mais(elip((0, -4.75, 5.4), (4.45, 2.6, 8.35)), B, .12)
    for i in range(9): x = -3.2 + i * .8; c.menos(caps((x, -6.0 - .9 * np.sqrt(max(0, 1 - (x / 4) ** 2)), 11), (x * .9, -6.3 - .9 * np.sqrt(max(0, 1 - (x / 4) ** 2)), -1), .13), .12, '#b9b2d8')
    boca = [pele(-1.42 + i * 2.84 / 20, -4.05 + 1.0 * abs(-1 + i / 10) ** 2.4) for i in range(21)]
    for i in range(20): c.menos(caps(boca[i], boca[i + 1], .17), .08, X)
    c.mais(caixa((0, -.25, 1), (2.6, .2, 7.5), .15), S, 1.0)  # dorso onde se anda
    c.mais(toro((0, .02, 7.6), .62, .2, achata=.8), '#2c4a94', .2).menos(elip((0, .2, 7.6), (.45, .5, .45)), .1, '#1b2a5c')
    g = np.random.default_rng(9)
    for i in range(26): t, z = (g.random() * .75 + .45) * (1 if i % 2 else -1), g.random() * 19 - 9; c.mais(elip((np.sin(t) * 4.75, -3.0 + np.cos(t) * 3.5, z), .22 + g.random() * .2), '#b7ccff', .12)
    for i, (x, y, z) in enumerate(((3.6, -1.1, 3), (-3.7, -1.1, -1), (-3.4, -.9, 5.5), (3.3, -.9, -4), (2.6, -.4, -7.4))): c.mais(labirinto(elip((x, y, z), .62 + .1 * (i % 2)), .06, 8), ['#ffb08a', ROSA, '#7fd8c0', '#ffcf6a'][i % 4], .1)
    r.mais(caps((0, -1.3, -12), (0, -1.0, -14.6), .85, .5), A, .4)
    for l in (-1, 1): r.mais(elip((l * 1.7, -.85, -15.9), (2.1, .28, 1.0), (0, l * 26, 0)), A, .5).mais(elip((l * 3.0, -.8, -16.6), (.8, .22, .55), (0, l * 26, 0)), S, .15)
    n = []; O = pele(1.02, -2.45); O = O * [1.03, 1, 1.0]
    for l, nm in ((1, 'nadE'), (-1, 'nadD')): k = P(nm, 700, piv=(l * 4.3, -4.0, 5.2), passo=.12, ao=.5); k.mais(elip((l * 6.2, -4.5, 4.2), (2.5, .32, 1.05), (0, l * 24, l * -14)), A, .1).mais(elip((l * 7.7, -4.88, 3.5), (.95, .27, .7), (0, l * 24, l * -14)), B, .12); n.append(k)
    for l, nm in ((1, 'olhoE'), (-1, 'olhoD')): o = O * [l, 1, 1]; k = P(nm, 700, piv=o, passo=.035, ao=.1); k.mais(elip(o, (.5, .62, .62)), '#fffaf0', .01, VINIL).mais(elip(o + [l * .25, -.02, .16], (.3, .42, .4)), '#1a1430', .01, VINIL).mais(elip(o + [l * .5, .16, .3], .1), '#ffffff', .004); n.append(k)
    for l, nm in ((1, 'palpE'), (-1, 'palpD')):
        o = O * [l, 1, 1]; k = P(nm, 800, piv=o, passo=.04, ao=.1); k.mais(elip(o, (.58, .7, .7)), A, .01)
        for i in range(8): u = (i / 7 - .5) * 1.9; k.mais(elip(o + [l * .54 * np.cos(u), -.2 - .15 * np.cos(u), .64 * np.sin(u)], (.08, .07, .13)), X, .02)
        n.append(k)
    return [c, r] + n
@modelo
def tartaruga():  # 1,7 m, frente para +Z
    c = P('m', 2100, passo=.032, ao=.5); c.mais(elip((0, .12, 0), (.62, .34, .76)), '#4f9a5a', .02).mais(elip((0, .0, 0), (.66, .16, .8)), '#e8cf8a', .03)
    for i, (x, z) in enumerate([(0, 0), (0, .42), (0, -.42), (.34, .2), (-.34, .2), (.34, -.24), (-.34, -.24)]): c.tinta(elip((x, .4, z), (.17, .3, .17)), '#7cc26a', borda=.015)
    c.mais(elip((0, .16, .98), (.2, .18, .26)), '#8fce86', .06)
    for l in (-1, 1): c.mais(elip((l * .17, .22, 1.06), .055), '#1a1430', .005, VINIL)
    n = []
    for nm, x, z, a, e in (('nE', .55, .45, 35, 1), ('nD', -.55, .45, -35, 1), ('tE', .42, -.6, 125, .55), ('tD', -.42, -.6, -125, .55)): k = P(nm, 320, piv=(x, .05, z), passo=.03, ao=.2); l = np.sign(x); k.mais(elip((x + l * .42 * e, .04, z - .12 * e), (.5 * e, .06, .2 * e), (0, l * 20, 0)), '#8fce86', .02); n.append(k)
    return [c] + n

# ---------- a névoa e o coro ----------
@modelo
def medusa():  # flutua; sino em y=0
    a, b = P('sino', 1700, passo=.03, ao=.3), P('tent', 1700, piv=(0, -.05, 0), passo=.032, ao=.3)
    a.mais(elip((0, .12, 0), (.62, .55, .62)), '#a88cff', .03).menos(caixa((0, -.42, 0), (1, .42, 1), .02), .06, '#ff9fd8').menos(elip((0, -.05, 0), (.46, .36, .46)), .05, '#ff9fd8')
    for i in range(10): t = i * .628; a.mais(elip((np.cos(t) * .56, .0, np.sin(t) * .56), (.12, .1, .12)), '#ffb6e6', .05)
    for i in range(5): t = i * 1.2566; a.tinta(elip((np.cos(t) * .3, .56, np.sin(t) * .3), (.09, .14, .09)), '#ffe7ff')
    for l in (-1, 1): a.mais(elip((l * .2, .2, .55), (.075, .1, .05)), '#241038', .01, VINIL).tinta(elip((l * .22, .24, .6), .025), '#ffffff')
    for i in range(8):
        t = i * .785; r = .34 if i % 2 else .2; p = [np.array([np.cos(t + k * .12) * r * (1 - k * .06) + np.sin(k * 1.6 + i) * .05, -.05 - k * (.24 if i % 2 else .3), np.sin(t + k * .12) * r * (1 - k * .06)]) for k in range(5)]
        for k in range(4): b.mais(caps(p[k], p[k + 1], .06 - k * .011, .05 - k * .011), '#ff9fd8' if i % 2 else '#c8b4ff', .03)
    return [a, b]
@modelo
def sussurro():  # um fiapo de névoa enrolado, com uma concha no lugar do rosto; flutua, centro em y=1
    c = P('corpo', 2300, passo=.034, ao=.5)
    for i in range(15): u = i / 14; t = u * 3.6; r = .46 * (1 - u) ** .7 + .05; c.mais(elip((np.sin(t) * .3 * u, 1.05 - u * .95, -.12 - np.cos(t) * .26 * u + .1 * u), r), ['#8f9fe0', '#a4b4ee'][i % 2], .14)
    for l in (-1, 1):
        for k in range(8): u = k / 7; c.mais(elip((l * (.42 + u * .42), .98 - .16 * np.sin(u * 3.1) + .22 * u, .06 + .2 * u), .15 - .075 * u), '#c4cffa', .08)
    c.mais(elip((0, 1.12, -.02), (.5, .46, .4)), '#8f9fe0', .12); m = P('rosto', 1700, piv=(0, 1.1, .2), passo=.025, ao=.25)
    for i in range(7): t = (i - 3) * .4; m.mais(caps((np.sin(t) * .06, .86, .36), (np.sin(t) * .44, .92 + np.cos(t) * .5, .3 - abs(i - 3) * .035), .07, .125), ['#ff9f7a', '#ffc79a'][i % 2], .035)
    m.mais(elip((0, .84, .36), (.17, .09, .1)), '#ff7d5c', .04)
    for l in (-1, 1): m.mais(elip((l * .17, 1.14, .44), (.1, .075, .06), (0, 0, l * -18)), '#231338', .01).mais(elip((l * .17, 1.14, .48), .035), '#8ff0ff', .004, LUZ)
    return [c, m]
def _mascara(cor1, cor2, cor3):
    a, b = P('rosto', 6200, passo=.036, ao=.7), P('boca', 1500, piv=(0, -.45, .1), passo=.035, ao=.5); return a, b
@modelo
def mascaraGrave():  # quadrada, sobrancelha pesada e barba de coral; centro em (0,0,0), 3,4 m
    a, b = _mascara(0, 0, 0); K, B = '#4a63c0', '#fff1dc'
    a.mais(elip((0, .35, 0), (1.55, 1.45, .62)), K, .1).mais(caixa((0, -.1, -.05), (1.35, .7, .4), .3), K, .3).menos(elip((0, .1, -.55), (1.4, 1.4, .55)), .08, '#22305f')
    for l in (-1, 1): a.mais(caps((l * .2, .72, .58), (l * 1.15, .98, .4), .2, .13), '#26357a', .1).menos(elip((l * .58, .42, .55), (.33, .24, .4)), .06, '#101836').mais(elip((l * .58, .42, .4), .13), '#ffd257', .01, LUZ).mais(elip((l * 1.05, -.15, .42), (.3, .26, .16)), '#6f86dc', .1)
    a.mais(elip((0, .15, .68), (.28, .42, .26)), '#5a74d0', .14); g = np.random.default_rng(3)
    for i in range(5): ramos(a, ((i - 2) * .52, 1.55, 0), ((i - 2) * .35, 1, 0), .42, .13, 2, '#ff7d5c', '#ffe0a8', g, True, .5)
    a.mais(toro((0, .35, .12), 1.42, .09, (90, 0, 0)), B, .03).mais(elip((0, -.66, .3), (.74, .4, .2)), '#101836', .04)
    b.mais(caixa((0, -.98, .16), (.95, .34, .38), .25), K, .1)
    for i in range(7): x = (i - 3) * .29; b.mais(caps((x, -1.1, .2), (x * 1.15, -1.85 + .2 * abs(i - 3), .28), .17, .06), ['#5fd0b4', '#3fb7c9'][i % 2], .07)
    return [a, b]
@modelo
def mascaraMedia():  # comprida e vaidosa, olhos de lua, leque de coral atrás
    a, b = _mascara(0, 0, 0); K = '#ff8fae'; X = '#6d2350'
    a.mais(elip((0, .3, 0), (1.22, 1.5, .56)), K, .1).mais(elip((0, -.35, .02), (.86, .8, .5)), K, .3).menos(elip((0, .1, -.5), (1.0, 1.5, .5)), .08, '#8a2f58')
    for l in (-1, 1):
        for k in range(7): u = k / 6; v = u * 2 - 1; a.mais(elip((l * .52 + v * .3, .42 + .13 * (1 - v * v), .53 - .1 * abs(l * .52 + v * .3)), (.075, .055, .07)), X, .02)  # olho sorrindo
        for k in range(3): a.mais(caps((l * (.68 + k * .07), .47 - k * .05, .44), (l * (.86 + k * .1), .6 - k * .1, .42), .035, .015), X, .01)
        for k in range(6): u = k / 5; a.mais(elip((l * (.2 + u * .62), .9 + .2 * np.sin(u * 2.6), .5 - u * .16), (.09, .05, .06)), X, .03)
        a.mais(elip((l * .74, .02, .36), (.24, .2, .14)), '#ff5f86', .08).mais(elip((l * 1.26, .0, .05), (.1, .1, .1)), '#ffd257', .02).mais(elip((l * 1.28, -.22, .05), (.13, .17, .13)), '#5fd0b4', .02)
    a.mais(elip((0, .12, .58), (.12, .3, .15)), '#ffa3bc', .12).mais(estrela5((0, 1.32, .47), .27, .1, None, .5), '#ffd257', .02).mais(elip((.42, -.2, .44), .05), X, .004); g = np.random.default_rng(6)
    for i in range(7): ramos(a, ((i - 3) * .3, 1.35 - abs(i - 3) * .12, -.12), ((i - 3) * .45, 1, 0), .5, .1, 2, '#a56be0', '#ecc8ff', g, True, .45)
    a.mais(elip((0, -.64, .36), (.27, .17, .14)), '#3a1230', .03); b.mais(elip((0, -1.0, .12), (.5, .3, .42)), K, .1)
    for l in (-1, 1): a.mais(elip((l * .13, -.5, .52), (.17, .075, .09), (0, 0, l * -14)), '#d6325a', .03)
    b.mais(elip((0, -.76, .5), (.22, .08, .1)), '#d6325a', .03); return [a, b]
@modelo
def mascaraAguda():  # pequena, de boca em O, coroa de espinhos de ouriço
    a, b = _mascara(0, 0, 0); K = '#ffcf52'
    a.mais(elip((0, .2, 0), (1.15, 1.12, .58)), K, .1).menos(elip((0, .1, -.5), (1.0, 1.0, .5)), .08, '#a45a1a')
    for l in (-1, 1): a.menos(elip((l * .45, .42, .5), (.22, .33, .4)), .05, '#40200c').mais(elip((l * .45, .42, .32), .11), '#ff7de0', .01, LUZ).mais(caps((l * .25, .95, .46), (l * .75, .86, .4), .07, .05), '#a45a1a', .03).tinta(elip((l * .75, .05, .5), (.18, .18, .3)), '#ff9a3c', borda=.05)
    for i in range(11): t = (i - 5) * .27; L_ = 1.0 if i % 2 else .7; a.mais(caps((np.sin(t) * 1.0, .2 + np.cos(t) * .98, 0), (np.sin(t) * (1.1 + L_), .2 + np.cos(t) * (1.08 + L_), -.05), .14, .03), ['#ff7d5c', '#5fd0b4'][i % 2], .05)
    b.mais(elip((0, -.72, .12), (.62, .5, .44)), K, .1).mais(elip((0, -.5, .46), (.28, .3, .12)), '#40200c', .02).mais(toro((0, -.5, .5), .33, .085, (90, 0, 0)), '#ff7d5c', .03); return [a, b]
@modelo
def teatro():  # concha acústica: leque de 11 gomos, 22 m de largura, 13 m de altura, aberto para +Z
    c = P('m', 7000, passo=.17, ao=1.6)
    for i in range(11):
        t = (i - 5) * .262; X, Y = np.sin(t) * 10.4, np.cos(t) * 11.6; c.mais(caps((np.sin(t) * 1.6, .2, -1.6), (X, Y + .6, 1.6 - abs(i - 5) * .05), .7, 1.55), ['#ff9fb6', '#ffd0bc'][i % 2], .35).mais(caps((np.sin(t) * 1.6, .4, -.8), (X * .98, Y, 2.6), .12, .24), '#fff1dc', .1)
    c.menos(elip((0, 5.2, 6.6), (11, 7.6, 6.2)), .5, '#ffe3d6').mais(elip((0, .3, -.6), (3.4, 1.2, 1.8)), '#ff7d5c', .5)
    for i, (x, z) in enumerate(((-9.6, 1.0), (9.6, 1.0), (-7.2, 2.6), (7.2, 2.6))): c.mais(labirinto(elip((x, .5, z), 1.2), .08, 5), ['#7fd8c0', LILAS][i // 2], .2)
    return [c]
@modelo
def orgaoCoral():  # tubos de coral que tocam: 5 m
    c = P('m', 3000, passo=.06, ao=.7); c.mais(onda(elip((0, .2, 0), (2.0, .7, 1.0)), .08, 2, 4), '#b87f9e', .1, PEDRA, .5)
    for i in range(7): x = (i - 3) * .52; h = 4.6 - abs(i - 3) * .75 + .2 * (i % 2); b = np.array([x * 1.1, h, 0]); c.mais(caps((x, 0, 0), b, .27, .34), ['#ff8f7a', '#ffcf6a', '#6fdcc4', '#a878e0'][i % 4], .05).menos(caps(b - [0, .2, 0], b + [0, .6, 0], .23), .03, '#5a2f5c').mais(toro(b + [0, .1, 0], .33, .07), '#fff1dc', .02)
    return [c]
@modelo
def tamborMar():  # tambor do Dico: tronco e couro, 0,8 m
    c = P('m', 1100, ao=.4); c.mais(cone((0, .4, 0), .4, .3, .42, .06), '#e8564a', .02, LISTRA, 1.2).mais(cone((0, .8, 0), .05, .42, .42, .03), '#fff1dc', .02).mais(toro((0, .74, 0), .42, .05), '#ffd257', .02).mais(toro((0, .06, 0), .31, .045), '#ffd257', .02); return [c]
@modelo
def tabuaVerga():  # 3 m em z, 1,25 de largura: piso amarrado na verga do mastro, topo em y=0
    c = P('m', 1000, passo=.04, ao=.4)
    for i in range(4): c.mais(caixa((-.46 + i * .31, -.07 + .015 * (i % 2), .05 * (-1) ** i), (.145, .07, 1.47), .03), [MADE, '#bd8652', '#a77245', '#c99a62'][i], .005, MADEIRA, .7)
    for z in (-1.05, 1.05): c.mais(caixa((0, -.17, z), (.68, .06, .1), .03), MADE2, .01, MADEIRA, 1).mais(toro((0, -.1, z), .16, .05), '#f0dcae', .02)
    return [c]

def fazer(n): return n, [dict(p.malha(), piv=p.piv) for p in R2[n]()]
if __name__ == '__main__': exportar(R2, fazer, 'recife', sys.argv[1:])
