"""Todos os modelos esculpidos do jogo -> ../esculturas/modelos.bin + modelos.json
uso: python3 modelos.py [nome ...]   (sem nomes: todos; com nomes, os outros ficam como estão)"""
import sys, json, os, pickle
from multiprocessing import Pool
from escultor import *
M = {}
def modelo(f): M[f.__name__] = f; return f
def P(nome, alvo=2500, piv=(0, 0, 0), **k): p = Peca(nome, alvo, **k); p.piv = piv; return p
def estrela5(c, R, e, g=None, m=.5, r=.1):
    """estrela fofa de cinco pontas, de frente para +Z: raio R, meia espessura e, m = quão cheia"""
    c = np.array(c, float); M_ = rot(*g) if g else np.eye(3); r = r * R; R_ = R - r * 1.6
    A = np.array([0, R_]); B = np.array([np.sin(np.pi / 5), np.cos(np.pi / 5)]) * R_ * m; AB = B - A; L = np.linalg.norm(AB); N_ = np.array([AB[1], -AB[0]]) / L
    if N_ @ A < 0: N_ = -N_
    def f(p):
        q = (p - c) @ M_; a = np.arctan2(q[:, 0], q[:, 1]); a = np.abs((a + np.pi / 5) % (2 * np.pi / 5) - np.pi / 5); h = np.hypot(q[:, 0], q[:, 1]); P2 = np.stack([np.sin(a) * h, np.cos(a) * h], 1)
        t = np.clip((P2 - A) @ AB / L ** 2, 0, 1); d = np.linalg.norm(P2 - A - t[:, None] * AB, axis=1); d = np.where((P2 - A) @ N_ < 0, -d, d)
        w = np.stack([d, np.abs(q[:, 2]) - np.maximum(e - r, .001) * np.clip(1.15 - h / R, .3, 1)], 1); return (np.linalg.norm(np.maximum(w, 0), axis=1) + np.minimum(w.max(1), 0) - r) * .85
    f.cx = (c, R * 1.1); return f

LUZ = LISO + 60  # brilha quando anoitece
CREME, TINTA, OURO, PELE, PELE2 = '#f6e6c4', '#33202c', '#f2b433', '#c98a5e', '#8a5636'

# ---------- inimigos ----------
@modelo
def borrao():  # criatura do Breu: um pingo de escuridão com olhos acesos e barriga de céu
    c = P('corpo', 3200)
    c.mais(onda(elip((0, .54, 0), (.42, .46, .37)), .01, 7), '#4b2f96', .05).mais(elip((0, .95, .02), (.34, .31, .31)), '#5d3cb5', .16)
    for a in range(7): t = a / 7 * 6.283; c.mais(caps((np.sin(t) * .3, .28, np.cos(t) * .26), (np.sin(t) * .42, .04 + .06 * (a % 2), np.cos(t) * .36), .12, .06), '#38217a', .08)
    c.mais(caps((0, 1.2, 0), (.06, 1.42, -.05), .13, .07), '#5d3cb5', .08).mais(caps((.06, 1.42, -.05), (.22, 1.52, -.1), .07, .03), '#7b5bd6', .05)
    for x, y, r in ((-.16, .55, .07), (.13, .42, .055), (.04, .66, .045), (-.02, .36, .035)): c.tinta(elip((x, y, .36), (r, r, .12)), '#8fd6ff')
    for l, r in ((-1, .115), (1, .095)): c.mais(elip((l * .145, 1.0, .27), (r, r * 1.2, .06), (0, l * 20, 0)), '#ffd84a', .008).tinta(elip((l * .13, .985, .335), (r * .34, r * .62, .06)), '#2a1230')
    for l in (-1, 1): c.mais(caps((l * .25, 1.17, .25), (l * .07, 1.1, .33), .03, .022), '#38217a', .01)
    c.menos(caps((-.12, .8, .33), (.12, .8, .33), .035), .012, '#22104a')
    for x in (-.075, .0, .075): c.mais(cone((x, .815, .315), .03, .004, .026, .004, (180, 0, 0)), '#ffffff', .003)
    r = [c]
    for l, n in ((-1, 'bracoE'), (1, 'bracoD')):
        b = P(n, 700, (l * .36, .72, 0)); b.mais(caps((l * .36, .72, 0), (l * .62, .5, .1), .1, .08), '#4b2f96', .04).mais(elip((l * .68, .45, .13), .13), '#5d3cb5', .05)
        for i in range(3): b.mais(caps((l * .7, .43 + i * .05 - .05, .17), (l * .74, .42 + i * .07 - .07, .3), .04, .018), '#8fd6ff', .02)
        r.append(b)
    return r

@modelo
def mariposa():  # come luz: por isso o Breu a cria
    c = P('corpo', 2200)
    c.mais(onda(elip((0, 0, -.12), (.2, .19, .36)), .008, 12), '#6a4bc4', .04).mais(elip((0, .06, .22), (.23, .21, .2)), '#8a6be0', .07).mais(toro((0, .04, .1), .17, .09, (80, 0, 0)), '#e6dcff', .05)
    for z, k in ((-.18, .2), (-.32, .165)): c.tinta(toro((0, 0, z), k * .95, .035, (90, 0, 0)), '#38217a', LISO)
    for l in (-1, 1):
        c.mais(elip((l * .12, .1, .37), (.09, .105, .06)), '#ffd84a', .01).tinta(elip((l * .1, .09, .43), (.035, .06, .04)), '#2a1230')
        c.mais(caps((l * .08, .24, .24), (l * .2, .42, .3), .018, .012), '#38217a', .02).mais(elip((l * .21, .44, .31), .045), '#8fd6ff', .02)
        for i in range(3): c.mais(caps((l * .1, -.1, .1 - i * .13), (l * .2, -.26, .14 - i * .13), .022, .012), '#38217a', .02)
    r = [c]
    for l, n in ((-1, 'asaE'), (1, 'asaD')):
        a = P(n, 1100, (l * .1, .08, 0), passo=.014)
        a.mais(elip((l * .5, .1, .12), (.46, .022, .3), (0, l * -18, 0)), '#7b5bd6', .05).mais(elip((l * .36, .08, -.24), (.32, .02, .24), (0, l * 24, 0)), '#5a3bb0', .05)
        a.tinta(cone((l * .62, .1, .14), .1, .17, .17), '#2f1c6b').tinta(cone((l * .62, .1, .14), .1, .11, .11), '#8fd6ff').tinta(cone((l * .66, .1, .17), .1, .095, .095), '#2f1c6b').tinta(cone((l * .38, .1, -.27), .1, .08, .08), '#ffd84a')
        r.append(a)
    return r

# ---------- moradores ----------

@modelo
def nuvem():
    B, S = '#fdf3f8', '#e7cfe4'; cr = ['#8fd0ee', '#f7a8c6', '#f9d878', '#b99be6']
    c = P('corpo', 3800)
    c.mais(elip((0, 1.0, 0), (.36, .36, .56)), B, .05).mais(elip((0, 1.05, .34), (.31, .33, .3)), B, .1).mais(elip((0, 1.02, -.38), (.34, .34, .3)), B, .1).mais(caps((0, 1.15, .45), (0, 1.55, .66), .24, .19), B, .1)
    for i in range(6): c.mais(elip((.05 * (-1) ** i, 1.78 - i * .13, .5 - i * .1), (.11, .13, .15), (30, 0, 12 * (-1) ** i)), cr[i % 4], .025, TRICO, 3)
    c.mais(toro((0, 1.04, .02), .345, .035, (90, 0, 0)), '#d6325a', .01, CHITA, 1).mais(caixa((0, 1.38, 0), (.2, .05, .22), .05), '#d6325a', .02, CHITA, 1)
    h = P('cabeca', 3000, (0, 1.6, .66))
    h.mais(elip((0, 1.78, .76), (.27, .27, .28)), B, .03).mais(elip((0, 1.68, .99), (.19, .16, .19)), S, .06)
    for l in (-1, 1):
        h.mais(elip((l * .175, 1.82, .97), (.065, .09, .05), (0, l * 28, 0)), '#2a1b38', .006).tinta(elip((l * .17, 1.86, 1.02), .026), '#ffffff').tinta(elip((l * .235, 1.71, .92), .06), '#f59ab5', borda=.02).tinta(elip((l * .07, 1.7, 1.18), .022), '#b57a98')
        h.mais(caps((l * .16, 1.98, .7), (l * .22, 2.16, .68), .07, .02), B, .03).tinta(caps((l * .17, 2.0, .75), (l * .21, 2.1, .73), .035, .01), '#f7a8c6')
    for i in range(4): h.mais(elip((-.08 + i * .05, 2.02 - .02 * i, .8 + .03 * i), (.09, .11, .13), (40, 0, 20 - 12 * i)), cr[i], .02, TRICO, 3)
    r = [c, h]
    for i, (x, z) in enumerate([(-.2, .36), (.2, .36), (-.2, -.4), (.2, -.4)]):
        p = P(f'perna{i}', 700, (x, .9, z)); p.mais(caps((x, .9, z), (x, .16, z), .13, .095), B, .03).mais(cone((x, .09, z), .09, .125, .105, .03), OURO, .01); r.append(p)
    q = P('rabo', 1100, (0, 1.12, -.62))
    for i in range(4): q.mais(caps(((i - 1.5) * .05, 1.12, -.62), ((i - 1.5) * .12, .62 - .05 * (i % 2), -.98), .09, .05), cr[i], .02, TRICO, 3)
    r.append(q)
    for l, n in ((-1, 'asaE'), (1, 'asaD')):
        a = P(n, 1500, (l * .28, 1.3, .1), passo=.02)
        for i in range(6): a.mais(elip((l * (.45 + i * .16), 1.36 + .02 * i, .1 - i * .05), (.2 + .015 * i, .03, .3 - .02 * i), (0, l * (10 - i * 12), 0)), B if i < 4 else cr[i - 2], .02)
        a.mais(caps((l * .28, 1.32, .22), (l * 1.15, 1.42, .16), .07, .04), B, .04); r.append(a)
    return r

# ---------- acessórios de personagem ----------
@modelo
def espada():  # Espada-Estrela: empunhadura na origem, lâmina para +Y
    a = P('m', 1900, passo=.0105); ama, az = '#ffc62e', '#bfeaff'
    a.mais(caps((0, -.13, 0), (0, .12, 0), .031), '#3a5fc9', .008).mais(elip((0, -.18, 0), .052), ama, .01)
    a.mais(caixa((0, .62, 0), (.058, .42, .013), .012), az, .01).mais(prisma((0, 1.03, 0), (.058, .17, .013), .01), az, .02).mais(caixa((0, .6, 0), (.014, .4, .021), .01), '#ffffff', .006)
    for z in (-1, 1): a.mais(estrela5((0, .2, z * .012), .135, .034, (0, 0 if z > 0 else 180, 0), .55), ama, .006)
    return [a]

@modelo
def foice():  # a lua minguante do Ravi
    a = P('m', 2100, passo=.015)
    a.mais(caps((0, -.42, 0), (0, .78, 0), .034), '#2c2350', .01).mais(elip((0, -.46, 0), .06), OURO, .01)
    for y in (-.1, .06, .22): a.mais(toro((0, y, 0), .034, .012), '#b3123b', .006)
    lua, vao = cone((.1, 1.02, 0), .02, .5, .5, .014, (90, 0, 0)), cone((.29, .9, 0), .2, .45, .45, .02, (90, 0, 0))
    a.mais(lua, '#dfe8ff', .02).menos(vao, .012, '#ffffff').mais(cone((0, .74, 0), .05, .075, .075, .02), OURO, .01)
    return [a]

@modelo
def lasca():  # estrela apagada que chove na luta: ponta para +Y
    a = P('m', 900, passo=.02); a.mais(cone((0, .75, 0), .5, .13, .012, .01), '#6a4bc4', .03).mais(cone((0, .1, 0), .16, .05, .13, .01), '#6a4bc4', .03).mais(estrela5((0, .2, 0), .28, .09), '#ffd84a', .02); return [a]

# ---------- cenário ----------
def janela(c, x, y, z, corJ, g=(0, 0, 0), e=1.0):
    R = rot(*g); o = np.array([x, y, z])
    c.mais(caixa(o, (.42 * e, .52 * e, .07), .05, g), corJ, .02).mais(caixa(o + R @ [0, 0, .035], (.31 * e, .41 * e, .06), .03, g), '#ffe9a8', .004, LUZ)
    c.mais(caixa(o + R @ [0, 0, .06], (.03, .42 * e, .05), .01, g), corJ, .004).mais(caixa(o + R @ [0, .04, .06], (.33 * e, .03, .05), .01, g), corJ, .004)
    for l in (-1, 1): c.mais(caixa(o + R @ [l * .62 * e, 0, .02], (.17 * e, .5 * e, .05), .03, (g[0], g[1] + l * 14, g[2])), corJ, .01, LISTRA, 1.6)
    c.mais(caixa(o + R @ [0, -.6 * e, .13], (.46 * e, .09, .13), .05, g), '#a45a34', .02, MADEIRA, 1)
    for i in range(5): c.mais(elip(o + R @ [(-.34 + i * .17) * e, -.45 * e, .15], (.11, .1, .1)), ['#f25c7a', '#ffd23f', '#f58a3c'][i % 3], .03)

def casa(corP, corJ, corT, patP, w=1.9, h=1.45, d=1.7, chamine=True, toldo=None):
    c = P('m', 2600, ao=.9); D = P('det', 5200, passo=.036, ao=.4)
    c.mais(caixa((0, h * .5 + .1, 0), (w, h * .5 + .35, d), .28), corP, .1, patP, .5).mais(caixa((0, .12, 0), (w + .1, .3, d + .1), .14), '#c9a27a', .08, PEDRA, .6)
    c.mais(prisma((0, h + .3, 0), (w * .98, 1.35, d - .02), .1), corP, .1, patP, .5)
    # telhado grosso e fofo
    n = np.degrees(np.arctan2(1.35, w))
    for l in (-1, 1): c.mais(caixa((l * (w * .5 + .1), h + 1.0, 0), (np.hypot(w, 1.35) * .5 + .28, .13, d + .32), .12, (0, 0, -l * n)), corT, .06, TELHA, .55)
    c.mais(caps((0, h + 1.75, -d - .3), (0, h + 1.75, d + .3), .17), corT, .06, TRICO, 1)
    D.mais(caixa((0, .85, d + .02), (.52, .92, .1), .1), corJ, .03).mais(caixa((0, .8, d + .08), (.4, .8, .08), .08), '#8a4a2a', .01, MADEIRA, .8).mais(elip((.27, .78, d + .18), .06), OURO, .004)
    c.mais(caixa((0, .06, d + .55), (.75, .1, .42), .07), '#c9a27a', .05, PEDRA, .6)
    janela(D, -1.18 * w / 1.9, 1.25, d + .02, corJ, e=.72); janela(D, 1.18 * w / 1.9, 1.25, d + .02, corJ, e=.72)
    for l in (-1, 1): janela(D, l * (w + .01), 1.25, 0, corJ, (0, l * 90, 0), .85)
    D.mais(estrela5((0, h + .95, d + .06), .34, .07, None, .54), '#ffd23f', .01)
    if chamine: c.mais(caixa((w * .55, h + 1.55, -d * .4), (.24, .6, .24), .08), '#c96a4a', .05, PEDRA, .8).mais(caixa((w * .55, h + 2.15, -d * .4), (.31, .1, .31), .06), '#f6e6c4', .03)
    if toldo:
        D.mais(caixa((0, 1.98, d + .5), (.95, .06, .55), .05, (24, 0, 0)), toldo, .02, LISTRA, .9)
        for i in range(6): D.mais(elip((-.79 + i * .316, 1.74, d + .99), (.16, .13, .05)), toldo, .02, LISTRA, .9)
    return [c, D]
@modelo
def casaA(): return casa('#ffd98a', '#2f7fb8', '#e0653a', LISO, toldo='#fff6e0')
@modelo
def casaB(): return casa('#8fd3c8', '#d6325a', '#f3b13c', LISO, 1.6, 1.75, 1.5)
@modelo
def casaC(): return casa('#f7a8b8', '#6b4aa0', '#3b8fc4', LISO, 2.2, 1.35, 1.6, toldo='#ffd23f')

@modelo
def arvoreCeu():  # árvore antiga e larga, de galhos abertos: é nela que as estrelas nascem
    c = P('m', 6500, passo=.12, ao=1.0); D = P('det', 5200, passo=.075, ao=.5); T1, T2 = '#8a5636', '#a86a42'
    c.mais(caps((0, -.4, 0), (.35, 3.2, .1), 2.0, 1.35), T1, .5, MADEIRA, .35).mais(caps((.35, 3.2, .1), (-.2, 6.6, 0), 1.35, 1.1), T1, .5, MADEIRA, .35)
    for i in range(8): t = i / 8 * 6.283 + .3; c.mais(caps((np.cos(t) * 1.2, .9, np.sin(t) * 1.2), (np.cos(t) * 3.1, -.1, np.sin(t) * 3.1), .55, .2), T1, .5, MADEIRA, .35)
    galhos = [(-6.0, 9.6, 1.2), (6.2, 9.4, .8), (.6, 10.2, 4.6), (-2.6, 10.2, -4.4), (3.8, 10.4, -4.0), (0, 12, 0)]
    for x, y, z in galhos: c.mais(caps((x * .06, 5.6, z * .06), (x * .55, 7.9, z * .55), .8, .5), T2, .5, MADEIRA, .35).mais(caps((x * .55, 7.9, z * .55), (x, y, z), .5, .25), T2, .3, MADEIRA, .35)
    cop = ['#ff9ec6', '#ffb7d5', '#f783b4', '#ffc9de']
    for i, (x, y, z) in enumerate(galhos): c.mais(onda(elip((x * 1.02, y + 1.0, z * 1.02), (3.2, 1.7, 2.9) if i < 5 else (4.4, 2.3, 4.0)), .12, 1.5, i), cop[i % 4], .35)
    rr = np.random.default_rng(5)
    for i in range(46):  # tufos claros de flor por cima da copa
        x, y, z = galhos[i % 6]; a, r = rr.random() * 6.283, .4 + rr.random() * .6; k = (3.2, 1.7, 2.9) if i % 6 < 5 else (4.4, 2.3, 4.0); h = np.sqrt(max(0, 1 - (r * .85) ** 2))
        D.mais(elip((x * 1.02 + np.cos(a) * r * .85 * k[0], y + 1.0 + h * k[1], z * 1.02 + np.sin(a) * r * .85 * k[2]), (.55 + rr.random() * .35,) * 3), ['#ffd8e8', '#fff0f6', '#ffc2da'][i % 3], .08)
    for i in range(14): t = i / 14 * 6.283; D.mais(elip((np.cos(t) * 3.4, .1, np.sin(t) * 3.4), (.45, .28, .45)), ['#6fbf4a', '#8fd45a'][i % 2], .08)   # musgo em volta
    return [c, D]

@modelo
def moinho():
    c = P('corpo', 4000, ao=.9); D = P('det', 5000, passo=.036, ao=.4)
    c.mais(cone((0, 2.6, 0), 2.7, 2.0, 1.25, .2), '#fff0d2', .08).mais(cone((0, .3, 0), .4, 2.35, 2.2, .14), '#c9a27a', .1, PEDRA, .5).tinta(toro((0, 3.4, 0), 1.6, .35), '#f7a8b8', CHITA, .6, .02)
    c.mais(cone((0, 6.0, 0), .85, 1.65, .15, .2), '#3b8fc4', .1, TELHA, .55).mais(elip((0, 6.95, 0), .2), OURO, .05).mais(caps((0, 5.0, .8), (0, 5.0, 1.75), .2), '#8a4a2a', .06, MADEIRA, .8)
    D.mais(caixa((0, 1.0, 1.95), (.6, 1.0, .2), .14, (-8, 0, 0)), '#d6325a', .04).mais(caixa((0, .95, 2.08), (.45, .85, .15), .1, (-8, 0, 0)), '#8a4a2a', .01, MADEIRA, .7); janela(D, 0, 3.15, 1.66, '#d6325a', (-8, 0, 0), .7)
    h = P('pas', 3600, (0, 5.0, 1.75), passo=.055)
    h.mais(cone((0, 5.0, 1.85), .16, .34, .26, .08, (90, 0, 0)), OURO, .03)
    for i in range(4):
        a = i * 90 + 20; R = rot(0, 0, a); o = np.array([0, 5.0, 1.8])
        h.mais(caps(o, o + R @ [0, 3.3, 0], .07), '#8a4a2a', .04, MADEIRA, 1).mais(caixa(o + R @ [.4, 1.95, -.04], (.42, 1.25, .035), .03, (0, 0, a)), ['#e0653a', '#fff6e0', '#3b8fc4', '#f3b13c'][i], .02, [CHITA, XADREZ, CHITA, BOLINHA][i], .7)
    return [c, D, h]

@modelo
def vaso():  # vaso de barro gigante com faixas pintadas: 2 m de altura
    c = P('m', 1700, ao=.6)
    c.mais(elip((0, .82, 0), (1.0, .82, 1.0)), '#d9764a', .05).mais(cone((0, 1.68, 0), .24, .58, .66, .06), '#d9764a', .12).mais(toro((0, 1.9, 0), .66, .1), '#fff0d2', .03).menos(elip((0, 2.0, 0), (.55, .5, .55)), .03, '#6b3524')
    for y, k in ((1.2, '#fff0d2'), (.45, '#2f7fb8')): c.tinta(caixa((0, y, 0), (2, .075, 2), .01), k)
    for i in range(12): t = i / 12 * 6.283; c.tinta(elip((np.cos(t) * .98, .83, np.sin(t) * .98), .13), '#ffd23f' if i % 2 else '#fff0d2')
    return [c]

@modelo
def estrelaGuia():  # estrela-guia: o laço de luz prende nela
    c = P('m', 1700, ao=.3); c.mais(estrela5((0, 0, 0), .72, .2, None, .54), '#ffc62e', .02).mais(estrela5((0, 0, .0), .42, .27, None, .54), '#fff0b0', .02); return [c]

@modelo
def estrela():  # estrela caída (a cor entra no jogo) e também as do céu
    c = P('m', 1200, passo=.026, ao=.15); c.mais(estrela5((0, 0, 0), .62, .21, None, .54), '#ffffff', .02); return [c]

@modelo
def luaOuro():
    c = P('m', 1000, passo=.017, ao=.15); c.mais(cone((0, 0, 0), .06, .34, .34, .055, (90, 0, 0)), '#ffc62e', .01).menos(cone((.17, .08, 0), .3, .26, .26, .02, (90, 0, 0)), .03, '#ffd95a').mais(estrela5((.14, .06, 0), .13, .05), '#fff0b0', .004); return [c]

@modelo
def folha():  # degrau da ponte: folha da Árvore do Céu, topo em y=0
    c = P('m', 1500, passo=.05, ao=.4); f = elip((0, -.16, 0), (1.62, .17, 1.12)); g = lambda p: f(p) + .05 * np.abs(p[:, 0]) * (np.abs(p[:, 2]) < 9); g.cx = f.cx
    c.mais(g, '#7fd45a', .03).mais(caps((-1.75, -.12, 0), (1.5, -.04, 0), .06, .03), '#d8f5a0', .02)
    for i in range(4):
        for l in (-1, 1): c.mais(caps((-.9 + i * .5, -.04, 0), (-.55 + i * .5, -.07, l * (.72 - .1 * abs(i - 1))), .035, .02), '#d8f5a0', .02)
    return [c]

@modelo
def tambor():  # trampolim: tambor gigante
    c = P('m', 2600, ao=.6)
    c.mais(cone((0, .42, 0), .42, 1.0, 1.12, .1), '#d6325a', .04, CHITA, .8).mais(toro((0, .84, 0), 1.08, .11), CREME, .03).mais(toro((0, .07, 0), 1.0, .09), CREME, .03)
    c.mais(cone((0, .84, 0), .06, 1.0, 1.0, .04), '#fff0d2', .02, BOLINHA, .9)
    for i in range(10): t = i / 10 * 6.283; u = t + .31; c.mais(caps((np.cos(t) * 1.1, .8, np.sin(t) * 1.1), (np.cos(u) * 1.03, .1, np.sin(u) * 1.03), .035), OURO, .01).mais(caps((np.cos(u) * 1.03, .1, np.sin(u) * 1.03), (np.cos(t + .628) * 1.1, .8, np.sin(t + .628) * 1.1), .035), OURO, .01)
    return [c]

@modelo
def bola():  # bola de praia, raio 1
    c = P('m', 1300, ao=.3); c.mais(elip((0, 0, 0), .97), '#ffffff', .02, VINIL); cs = ['#e0452f', '#fff6e0', '#2f7fb8', '#fff6e0', '#ffc62e', '#fff6e0']
    for i in range(6):
        a = i * 60; n0 = rot(0, a - 30, 0) @ [1, 0, 0]; n1 = rot(0, a + 30, 0) @ [-1, 0, 0]
        f = lambda p, n0=n0, n1=n1: np.maximum(-(p @ n0), -(p @ n1)); f.cx = (np.zeros(3), 1.2); c.tinta(f, cs[i], VINIL, borda=.006)
    for y in (-1, 1): c.tinta(elip((0, y * .97, 0), .2), '#fff6e0', VINIL)
    return [c]

@modelo
def cesto():  # raio interno ~1,1 no topo
    c = P('m', 3000, ao=.8)
    c.mais(cone((0, .32, 0), .32, 1.25, 1.5, .08), '#d9a35a', .02, PALHA, .9).menos(cone((0, .52, 0), .36, 1.05, 1.32, .06), .05, '#a8733a')
    c.mais(toro((0, .64, 0), 1.44, .13), '#e8b86c', .03, PALHA, .9).mais(toro((0, .3, 0), 1.41, .07), '#d6325a', .02)
    return [c]

@modelo
def caixote():
    c = P('m', 1300, ao=.5); c.mais(caixa((0, .5, 0), (.46, .46, .46), .05), '#d29a5c', .02, MADEIRA, .8)
    for x in (-1, 1):
        for y in (-1, 1): c.mais(caixa((0, .5 + y * .41, x * .43), (.5, .085, .06), .03), '#b87a40', .01, MADEIRA, .8).mais(caixa((x * .43, .5 + y * .41, 0), (.06, .085, .5), .03), '#b87a40', .01, MADEIRA, .8)
        for z in (-1, 1): c.mais(caixa((x * .43, .5, z * .43), (.085, .5, .085), .03), '#b87a40', .01, MADEIRA, .8)
    return [c]

@modelo
def barril():
    c = P('m', 1500, ao=.5); c.mais(elip((0, .55, 0), (.5, .95, .5)), '#c98a52', .02, MADEIRA, 1)
    c2 = c; c2.menos(caixa((0, 1.55, 0), (2, .5, 2), .01), .03, '#8a5a30').menos(caixa((0, -.5, 0), (2, .5, 2), .01), .03, '#8a5a30')
    for y in (.28, .82): c.mais(toro((0, y, 0), .47, .045), '#3b6f8f', .01)
    return [c]

@modelo
def fonte():
    c = P('m', 5000, ao=.8)
    c.mais(cone((0, .32, 0), .34, 2.35, 2.2, .14), '#f1d9b0', .03, PEDRA, .55).menos(cone((0, .56, 0), .4, 1.9, 1.95, .05), .05, '#4aa8c8').mais(cone((0, .25, 0), .1, 1.95, 1.95, .02), '#49b6d6', .01)
    c.mais(cone((0, .9, 0), .75, .36, .24, .06), '#f1d9b0', .06).mais(cone((0, 1.62, 0), .16, .5, 1.1, .08), '#f1d9b0', .06).menos(elip((0, 1.85, 0), (.95, .14, .95)), .03, '#49b6d6')
    c.mais(cone((0, 1.95, 0), .3, .16, .12, .04), '#f1d9b0', .04).mais(elip((0, 2.45, 0), (.2, .18, .2)), '#f1d9b0', .05).mais(estrela5((0, 2.72, 0), .44, .15, None, .54), '#ffd23f', .03)
    for i in range(8): t = i / 8 * 6.283; c.mais(estrela5((np.cos(t) * 2.3, .36, np.sin(t) * 2.3), .2, .06, (0, 90 - np.degrees(t), 0), .54), ['#d6325a', '#2f7fb8', '#f3b13c', '#4fae7a'][i % 4], .01)
    return [c]

@modelo
def barraca():
    c = P('m', 8000, passo=.045, ao=.8)
    for x in (-1, 1):
        for z in (-1, 1): c.mais(caps((x * 1.5, 0, z * .95), (x * 1.5, 2.45, z * .95), .085), '#a45a34', .03, MADEIRA, 1)
    c.mais(caixa((0, .5, .6), (1.55, .5, .42), .07), '#e8b06a', .03, MADEIRA, .7).mais(caixa((0, 1.03, .62), (1.68, .06, .55), .05), '#c98a52', .03, MADEIRA, .7).mais(caixa((0, .52, 1.04), (1.2, .33, .03), .02), '#d6325a', .02, CHITA, .8)
    for l in (-1, 1): c.mais(caixa((0, 2.72, l * .68), (1.85, .08, .82), .07, (l * 27, 0, 0)), '#e0452f', .06, LISTRA, .55)
    for i in range(9):
        for l in (-1, 1): c.mais(elip((-1.64 + i * .41, 2.28, l * 1.4), (.2, .17, .05)), '#e0452f' if i % 2 else '#fff6e0', .015)
    cs = ['#2f9fc4', '#f3b13c', '#d6325a', '#4fae7a', '#8f63bd']
    fr = ['#ff8a3c', '#f3c93c', '#e0452f', '#7ac74f', '#c04a8a']
    for i in range(5): c.mais(elip((-1.1 + i * .55, 1.27, .62 + .1 * (i % 2)), (.19, .18, .19)), fr[i], .01, VINIL).mais(caps((-1.1 + i * .55, 1.42, .62 + .1 * (i % 2)), (-1.06 + i * .55, 1.52, .62 + .1 * (i % 2)), .03, .015), '#4a7a34', .01)   # frutas
    for i in range(4): c.mais(caixa((-1.0 + i * .62, .2 + .0, -.55), (.26, .2, .22), .08), cs[(i + 2) % 5], .02, [CHITA, XADREZ, BOLINHA, CHITA][i], 1.2)
    return [c]

@modelo
def poste():
    c = P('m', 900, ao=.4); c.mais(caps((0, 0, 0), (0, 2.9, 0), .1, .07), '#2c6f86', .02).mais(cone((0, .12, 0), .14, .26, .2, .06), '#2c6f86', .05).mais(caps((0, 2.85, 0), (.55, 3.05, 0), .055), '#2c6f86', .04)
    c.mais(elip((.62, 2.66, 0), (.24, .28, .24)), '#ffe58a', .004, LUZ).mais(cone((.62, 2.94, 0), .07, .22, .06, .03), '#d6325a', .01).mais(cone((.62, 2.38, 0), .03, .1, .13, .02), '#d6325a', .01); return [c]

@modelo
def cerca():  # 3 m em x
    c = P('m', 1200, passo=.03, ao=.4)
    for i in range(6): x = -1.25 + i * .5; c.mais(caps((x, 0, 0), (x + .02 * (-1) ** i, .82 + .06 * (i % 2), 0), .105, .09), ['#fff0d2', '#f7a8b8', '#8fd3c8'][i % 3], .02, MADEIRA, 1)
    for y in (.28, .62): c.mais(caps((-1.5, y, -.02), (1.5, y + .02, -.02), .05), '#c98a52', .02, MADEIRA, 1)
    return [c]

@modelo
def arbusto():  # moita redonda e florida
    c = P('m', 1700, ao=.6)
    for i in range(6): t = i / 6 * 6.283; c.mais(elip((np.cos(t) * .42, .42, np.sin(t) * .42), (.48, .46, .48)), '#4fae5a' if i % 2 else '#5fbd5a', .07)
    c.mais(elip((0, .72, 0), (.55, .45, .55)), '#74cb62', .08)
    for i, (x, y, z) in enumerate([(.3, 1.06, .1), (-.28, 1.03, .3), (.05, 1.06, -.34), (-.72, .66, -.3), (.78, .6, .3), (.1, .7, .82), (.5, .72, -.66)]):
        for a in range(5): t = a * 1.2566; c.mais(elip((x + np.cos(t) * .09, y, z + np.sin(t) * .09), .07), ['#ff7fae', '#ffd23f', '#ffffff'][i % 3], .015)
        c.mais(elip((x, y + .03, z), .055), '#ff9a3c' if i % 3 != 1 else '#d6325a', .004)
    return [c]

@modelo
def cristal():  # cacho de cristal de céu, de onde caiu uma estrela
    c = P('m', 2200, ao=.6)
    def ponta(x, z, h, r, rx, rz, k):
        R = rot(rx, 0, rz); o = np.array([x, 0, z]); V = [R @ [np.cos(t), 0, np.sin(t)] for t in np.arange(6) * 1.0472]; Y = R @ [0, 1, 0]
        def f(p): q = p - o; y = q @ Y; d = np.max([q @ v for v in V], axis=0); return np.maximum(np.maximum(d - r, (d + (y - h) * .42) * .92), -y - .5) - .02
        f.cx = (o + Y * h * .5, h * .62 + .6); c.mais(f, k, .015)
    ponta(0, 0, 4.6, .62, 4, -5, '#7fc8ff'); ponta(.75, .2, 2.9, .42, 6, -24, '#a99bff'); ponta(-.7, .1, 3.2, .44, -4, 20, '#9fe3ff'); ponta(.1, .75, 2.0, .34, 26, 4, '#c5b6ff'); ponta(-.1, -.7, 2.3, .36, -24, -4, '#8fd6ff')
    c.mais(onda(elip((0, .3, 0), (1.35, .42, 1.25)), .05, 2.4, 3), '#b9a6b8', .06, PEDRA, .5); return [c]

MUSGO, MUSGO2 = '#7fa83e', '#5f8f38'
@modelo
def pedra1():  # matacão lascado com musgo por cima e duas pedras menores encostadas
    c = P('m', 1700, ao=.6); a = rocha((0, .34, 0), (1.02, .98, .86), 4, 15, .34, .045, (4, 0, 14)); b = rocha((.86, .14, .4), (.48, .46, .44), 9, 13, .34, .045, (0, 30, -12))
    c.mais(onda(a, .02, 5, 1), '#a79da6', .03, PEDRA, .5).mais(onda(b, .012, 7, 2), '#948b96', .03, PEDRA, .5).mais(rocha((-.82, .06, .5), (.26, .2, .24), 3, 12), '#b7adb2', .02, PEDRA, .5)
    c.mais(coberta(a, .96, .025, .34, 2.6, 5), MUSGO, .02).mais(coberta(b, .44, .02, .14, 5, 6), MUSGO2, .015); return [c]
@modelo
def pedra2():  # lajes empilhadas, em pé
    c = P('m', 1500, ao=.8); a = rocha((0, .8, 0), (.78, 1.42, .68), 21, 15, .32, .05, (6, 20, 8)); b = rocha((-.78, .26, .36), (.56, .52, .5), 8, 14, .3); d = rocha((.6, .2, -.42), (.5, .44, .46), 12, 13, .3)
    c.mais(onda(a, .03, 3.4, 5), '#a69ca4', .03, PEDRA, .45).mais(onda(b, .015, 6, 6), '#b9afb4', .03, PEDRA, .5).mais(d, '#958c96', .03, PEDRA, .5)
    c.mais(coberta(a, 1.86, .03, .4, 2.4, 2), MUSGO, .02).mais(coberta(b, .6, .03, .06, 5, 3), MUSGO2, .015); return [c]
@modelo
def pedrinhas():  # punhado de pedras soltas, para a beira dos caminhos
    c = P('m', 620, passo=.02, ao=.3)
    for i, (x, z, r) in enumerate(((0, 0, .2), (.3, .12, .13), (-.24, .2, .11), (.12, -.3, .15), (-.34, -.14, .08), (.44, -.18, .07), (-.06, .36, .07))): c.mais(rocha((x, r * .34, z), (r * 1.15, r * .8, r), i + 30, 12), ['#a79da6', '#bdb2b2', '#8f8792'][i % 3], .008, PEDRA, .6)
    return [c]
@modelo
def toco():  # tronco cortado, com anéis, musgo e orelha-de-pau
    c = P('m', 1500, ao=.5); c.mais(cone((0, .3, 0), .36, .44, .36, .05), '#8a5636', .05, MADEIRA, .9)
    for i in range(6): t = i / 6 * 6.283 + .3; c.mais(caps((np.cos(t) * .3, .14, np.sin(t) * .3), (np.cos(t) * .74, -.08, np.sin(t) * .74), .14, .05), '#7a4a30', .1, MADEIRA, .9)
    c.menos(cone((0, .68, 0), .04, .3, .3, .01), .02, '#e6bd84')
    for r in (.23, .16, .09): c.tinta(toro((0, .645, 0), r, .012), '#b98552')
    for x, y, z, r, h in ((.36, .42, .16, .15, '#ff8a4a'), (.4, .27, .02, .12, '#ffb067'), (.32, .55, .3, .1, '#ff9a5a')): c.mais(elip((x, y, z), (r, .035, r)), h, .012)
    c.mais(coberta(cone((0, .3, 0), .36, .44, .36, .05), .5, .03, .16, 5, 4), MUSGO2, .02).menos(cone((0, .74, 0), .08, .32, .3, .01), .01); return [c]
@modelo
def cogumelos():  # três cogumelos de chapéu vermelho
    c = P('m', 900, passo=.012, ao=.25)
    for x, z, h, r, k in ((0, 0, .34, .19, '#e8483e'), (.2, .1, .22, .13, '#ff6a4a'), (-.15, .14, .16, .1, '#e8483e')):
        c.mais(caps((x, -.03, z), (x * 1.05, h, z), .045 * r / .15, .03 * r / .15), '#fff0d8', .02); c.mais(elip((x * 1.05, h, z), (r, r * .62, r)), k, .012); c.menos(elip((x * 1.05, h - r * .5, z), (r * .86, r * .5, r * .86)), .02, '#ffe2c0')
        for i in range(6): t = i * 2.4; q = .25 + .6 * (i / 6); c.tinta(elip((x * 1.05 + np.cos(t) * r * q, h + r * .62 * (1 - q * q) ** .5, z + np.sin(t) * r * q), r * .16), '#fff6ea')
    return [c]

@modelo
def conchinhas():  # o que a maré deixa na areia: estrela-do-mar, búzio, conchas e um seixo
    c = P('m', 1000, passo=.013, ao=.25); f = estrela5((0, .035, 0), .23, .05, (-90, 0, 12), .52, .03); c.mais(f, '#ff9d74', .01)
    for i in range(5):
        t = i * 1.2566 + 1.5708 + .21
        for k in (.05, .1, .15): c.tinta(elip((np.cos(t) * k, .07, -np.sin(t) * k), .017), '#ffd9b0')
    for i in range(6): r = .088 * .74 ** i; x = .3 + i * .048 * .9 ** i; c.mais(toro((x, .075 - i * .006, .2 - i * .02), r * .62, r * .5, (0, 24, 90)), '#fff0dc' if i % 2 else '#f3b48e', .014)
    for x, z, g, k, k2 in ((-.3, .2, 20, '#ffd1c4', '#f29a94'), (-.16, .33, 130, '#fff3e2', '#e9c79c'), (.2, -.27, 250, '#e7d3f2', '#b99ad2')):
        co, si = np.cos(np.radians(g)), np.sin(np.radians(g))
        for i in range(5): a = (i - 2) * .42; u, w = np.sin(a) * .1, np.cos(a) * .1; c.mais(caps((x, .015, z), (x + u * co + w * si, .03, z - u * si + w * co), .02, .031), k if i % 2 else k2, .008)
    c.mais(rocha((.02, .02, -.36), (.07, .045, .06), 7, 12), '#a79da6', .006, PEDRA, .5); return [c]
@modelo
def madeiraMar():  # galho grande que o mar trouxe, lavado de sol
    c = P('m', 1300, ao=.4); k, k2 = '#c9b49a', '#b39c82'; c.mais(caps((-1.25, .16, .1), (-.2, .24, 0), .1, .17), k, .05, MADEIRA, 1).mais(caps((-.2, .24, 0), (1.15, .2, -.16), .17, .2), k, .06, MADEIRA, 1)
    c.mais(caps((.1, .26, 0), (.62, .72, .3), .1, .045), k2, .07, MADEIRA, 1).mais(caps((.62, .72, .3), (.74, .98, .22), .045, .02), k2, .03, MADEIRA, 1).mais(caps((-.6, .22, .02), (-.95, .5, -.34), .07, .025), k2, .06, MADEIRA, 1)
    for i in range(5): t = i * 1.2566 + .4; c.mais(caps((1.15, .2, -.16), (1.42 + .08 * (i % 2), max(.03, .2 + np.sin(t) * .3), -.18 + np.cos(t) * .32), .1, .03), k2, .07, MADEIRA, 1)
    c.menos(caps((1.5, .22, -.2), (1.2, .2, -.17), .07, .05), .03, '#8a745e'); return [c]
@modelo
def capimPraia():  # moita de capim da beira da praia: folhas chatas que se dobram na ponta
    c = P('m', 1500, passo=.016, ao=.4); r = np.random.default_rng(6)
    for i in range(15):
        t = i * 2.4 + r.uniform(-.2, .2); q = .14 + .5 * (i / 15) ** .8; h = .82 - .34 * (i / 15) + r.uniform(-.07, .07); d = np.array([np.cos(t), 0, np.sin(t)]); pt = lambda k: d * (.05 + q * k ** 1.9) + np.array([0, h * np.sin(min(1, k * .94) * 1.75) - .05, 0]); cs = ('#c3cc5e', '#dfe07c', '#f0e79a') if i % 2 else ('#a9c052', '#c9d468', '#e6e08a')
        for j in range(5): c.mais(caps(pt(j / 5), pt((j + 1) / 5), .032 - .0052 * j, .027 - .0052 * j), cs[min(2, j // 2)], .006)
    return [c]
@modelo
def samambaia():  # planta de mata, de folhas largas e dobradas no meio, para o pé das árvores e das pedras
    c = P('m', 1500, passo=.018, ao=.5)
    def folha_(t, L, alto, larg):
        d = np.array([np.cos(t), 0, np.sin(t)]); l = np.array([-d[2], 0, d[0]]); y0 = lambda k: alto * np.sin(k * 2.3)
        def f(p): u = p @ d; w = np.abs(p @ l); k = np.clip(u / L, 0, 1); W = .016 + larg * np.sin(np.pi * np.clip((k - .16) / .84, 0, 1) ** .75) * (1 - .16 * np.abs(np.sin(k * 15))); return np.maximum(np.maximum(w - W, np.abs(p[:, 1] - y0(k) - w * .42) - .014), np.maximum(u - L, -u)) * .62
        f.cx = (d * L * .5 + np.array([0, alto * .5, 0]), L * .75); return f, [d * L * k + np.array([0, y0(k) + .012, 0]) for k in np.linspace(.05, .95, 6)]
    for i in range(9):
        a = i % 3; f, n = folha_(i * .698 + (.12 if a else 0), (.86, .7, .5)[a], (.34, .52, .7)[a], (.15, .14, .11)[a]); c.mais(f, ('#4fa54a', '#63b84c', '#86cf5a')[a], .008)
        for q in range(5): c.tinta(caps(n[q], n[q + 1], .02), '#b7e07a')
    return [c]
@modelo
def tronco():  # árvore: copa em cartões (código); aqui o tronco
    c = P('m', 560, ao=.6)
    c.mais(caps((0, -.1, 0), (.12, 1.5, .05), .34, .22), '#96603c', .08, MADEIRA, .8).mais(caps((.12, 1.5, .05), (-.1, 2.9, 0), .22, .13), '#96603c', .1, MADEIRA, .8).mais(caps((.1, 1.7, .04), (.95, 2.6, .3), .13, .07), '#96603c', .1, MADEIRA, .8).mais(caps((0, 2.1, 0), (-.8, 2.9, -.35), .11, .06), '#96603c', .1, MADEIRA, .8)
    for i in range(5): t = i / 5 * 6.283 + .4; c.mais(caps((np.cos(t) * .18, .15, np.sin(t) * .18), (np.cos(t) * .68, -.08, np.sin(t) * .68), .15, .07), '#8a5636', .1, MADEIRA, .8)
    return [c]
@modelo
def coqueiro():
    c = P('m', 1700, ao=.35)
    pts = [(0, -.1, 0), (.15, 1.2, 0), (.45, 2.5, 0), (.95, 3.8, 0), (1.6, 4.9, 0)]; cv = lambda t: np.array(pts[0]) * (1 - t) ** 3 + 3 * np.array((.1, 1.7, 0)) * t * (1 - t) ** 2 + 3 * np.array((.75, 3.5, 0)) * t * t * (1 - t) + np.array(pts[4]) * t ** 3
    for i in range(14): a, b = cv(i / 14), cv((i + 1) / 14); r = .27 - .009 * i; c.mais(caps(a, b, r * .86, r * .98), '#b08a62' if i % 2 else '#a37c56', .02, MADEIRA, .9)  # as marcas das folhas que caíram
    c.mais(elip((0, -.05, 0), (.46, .22, .46)), '#96704c', .14, MADEIRA, .9)
    for i in range(4): t = i * 1.57; c.mais(elip((1.6 + np.cos(t) * .2, 4.78, np.sin(t) * .2), .17), '#6b4226', .02)
    return [c]

@modelo
def concha():  # a moeda da ilha: concha dourada, de frente para +Z
    c = P('m', 900, passo=.0165, ao=.2)
    for i in range(7): a = (i - 3) * .36; r = .3 - .018 * abs(i - 3); c.mais(caps((0, -.16, 0), (np.sin(a) * r, -.16 + np.cos(a) * r, 0), .03, .062), '#ffb52e' if i % 2 else '#ffd46a', .014)
    c.mais(elip((0, -.17, 0), (.12, .055, .05)), '#ff9a3c', .02); return [c]

@modelo
def coracao():
    c = P('m', 900, passo=.02, ao=.15)
    for l in (-1, 1): c.mais(caps((0, -.17, 0), (l * .12, .09, 0), .06, .14), '#ff3f5e', .04)
    c.mais(caps((-.02, .17, .1), (.0, -.2, .1), .008), '#fff'.replace('#fff', '#ffffff'), .003); return [c]
@modelo
def trono():  # rochedo de cristal onde Ravi guarda as estrelas roubadas: topo em y=4,5
    c = P('m', 5200, ao=1); D = P('det', 2600, passo=.05, ao=.4)
    c.mais(onda(elip((0, .35, 0), (3.5, .95, 3.3)), .1, 1.3, 4), '#7d6aa8', .1).mais(onda(caixa((0, 2.6, 0), (1.75, 1.75, 1.6), .5, (0, 25, 0)), .16, 1.2, 7), '#6a5698', .7).mais(onda(caixa((.1, 4.0, 0), (2.15, .5, 1.95), .35, (0, 40, 0)), .06, 1.4, 9), '#8f7cc0', .4)
    for x, z, h, e in ((-1.9, .7, 2.5, .8), (1.9, -.5, 3.1, .75), (.5, 2.0, 2.0, .85), (-.6, -1.9, 2.8, .7)): c.mais(onda(caixa((x, h * .5, z), (e, h * .55, e), .3, (8 * z, 20 * x, -8 * x)), .08, 1.8, int(h * 9)), '#7563a6', .3)
    for i in range(7):
        t = i / 7 * 6.283 + .2; R = rot(0, 90 - np.degrees(t), 0); D.mais(estrela5((np.cos(t) * 2.0, 2.0 + .75 * (i % 3 - 1), np.sin(t) * 2.0), .42, .2, (0, 90 - np.degrees(t), 12 * (-1) ** i), .54), ['#ffd84a', '#8fd6ff', '#ffe58a'][i % 3], .02)
        D.mais(cone((np.cos(t + .45) * 2.7, .9, np.sin(t + .45) * 2.7), .75, .3, .03, .03, (np.sin(t + .45) * 14, 0, -np.cos(t + .45) * 14)), '#7fc8ff', .03)
    return [c, D]

def gomos(p, cs, giro=0):
    """corta a malha da copa nas divisas dos gomos: cada um fica com a cor dele até a costura"""
    feita = p.malha; n = len(cs)
    def malha():
        m = feita(); F = m['F'].astype(int); K = [k for k in m if isinstance(m[k], np.ndarray) and k != 'F' and len(m[k]) == len(m['V'])]; A = {k: list(m[k]) for k in K}
        for i in range(n // 2):
            a = giro + i / n * 2 * np.pi; V = np.array(A['V']); d = V[:, 0] * -np.sin(a) + V[:, 2] * np.cos(a); d[np.abs(d) < 1e-5] = 1e-5; novo = {}; R = []
            def meio(u, v):
                q = (min(u, v), max(u, v))
                if q not in novo:
                    t = d[q[0]] / (d[q[0]] - d[q[1]]); novo[q] = len(A['V'])
                    for k in K: x = np.asarray(A[k][q[0]]) * (1 - t) + np.asarray(A[k][q[1]]) * t if k != 'T' else A[k][q[0]]; A[k].append(x)
                return novo[q]
            for f in F:
                s = d[f] > 0
                if s.all() or not s.any(): R.append(f); continue
                j = next(j for j in range(3) if s[j] != s[(j + 1) % 3] and s[j] != s[(j + 2) % 3]); u, v, w = f[j], f[(j + 1) % 3], f[(j + 2) % 3]; x, y = meio(u, v), meio(u, w); R += [(u, x, y), (x, v, w), (x, w, y)]
            F = np.array(R)
        A = {k: np.array(v) for k, v in A.items()}; V = A['V']; c = V[F].mean(1); r = np.hypot(c[:, 0], c[:, 2]); g = np.floor((np.arctan2(c[:, 2], c[:, 0]) - giro) / (2 * np.pi) * n).astype(int) % n
        bola = np.min([np.linalg.norm(c - [np.cos(i / 16 * 6.283) * .8, .79, np.sin(i / 16 * 6.283) * .8], axis=1) for i in range(16)], 0) < .052; g[(c[:, 1] < .5) | (r < .05) | bola] = -1
        U = {}; O = []; F2 = np.zeros_like(F)
        for a, f in enumerate(F):
            for b, v in enumerate(f): F2[a, b] = U.setdefault((v, g[a]), len(U))
        ch = list(U); O = [v for v, _ in ch]; m.update({k: A[k][O] for k in K}); m['F'] = F2
        for i, (v, q) in enumerate(ch):
            if q >= 0: m['C'][i] = cor(cs[q])
        m['N'] = m['N'] / np.linalg.norm(m['N'], axis=1, keepdims=True); return m
    p.malha = malha; return p

@modelo
def sombrinha():  # sombrinha de frevo: cabo na origem, copa em cima
    c = P('m', 3400, passo=.02, ao=.2)
    c.mais(elip((0, .82, 0), (.86, .4, .86)), '#e0452f', .01).menos(elip((0, .74, 0), (.83, .41, .83)), .01).menos(caixa((0, .3, 0), (1.2, .5, 1.2), .01), .01)
    cs = ['#e0452f', '#ffc62e', '#2f7fb8', '#4fae7a']
    c.mais(caps((0, -.1, 0), (0, 1.15, 0), .026), '#fff6e0', .005).mais(elip((0, -.12, 0), .055), OURO, .01).mais(elip((0, 1.24, 0), .045), OURO, .01)
    for i in range(16): t = i / 16 * 6.283; c.mais(elip((np.cos(t) * .8, .79, np.sin(t) * .8), .035), '#fff6e0', .015)
    c.mais(caps((0, .9, 0), (0, 1.2, 0), .02), OURO, .01); return [gomos(c, cs * 2)]

@modelo
def almofada():  # plataforma: 3 x 3 m, topo em y=0
    c = P('m', 2600, ao=.5)
    c.mais(onda(caixa((0, -.38, 0), (1.5, .4, 1.5), .36), .02, 3), '#8fd0f5', .05)
    for x in (-1, 1): c.mais(caps((x * 1.42, -.38, -1.35), (x * 1.42, -.38, 1.35), .085), CREME, .03).mais(caps((-1.35, -.38, x * 1.42), (1.35, -.38, x * 1.42), .085), CREME, .03)
    c.tinta(estrela5((0, 0, 0), .95, .3, (90, 0, 0), .54), '#ffe58a', borda=.01); return [c]

@modelo
def bau():
    c = P('corpo', 1900, ao=.5); t = P('tampa', 1500, (0, .55, -.4), ao=.4)
    c.mais(caixa((0, .3, 0), (.62, .3, .42), .07), '#c98a52', .02, MADEIRA, .8).mais(caixa((0, .56, 0), (.65, .045, .45), .03), OURO, .01).menos(caixa((0, .62, 0), (.53, .2, .33), .03), .02, '#5d3885')
    for l in (-1, 1): c.mais(caixa((l * .4, .3, 0), (.055, .31, .45), .02), OURO, .01)
    t.mais(cone((0, .58, 0), .62, .43, .43, .06, (0, 0, 90)), '#d6325a', .02, CHITA, .9).menos(caixa((0, .25, 0), (.8, .32, .6), .01), .01, '#5d3885')
    for l in (-1, 1): t.mais(toro((l * .4, .6, 0), .42, .045, (0, 0, 90), 1), OURO, .01)
    t.menos(caixa((0, .25, 0), (.8, .32, .6), .01), .01, '#5d3885'); t.mais(estrela5((0, .7, .44), .17, .05, None, .54), '#ffc62e', .01); return [c, t]

@modelo
def caderno():  # onde Nara escreve o nome para salvar: pé de madeira e mesa inclinada com um caderno aberto
    INCL = 34; O = np.array((0, .93, .04)); R = rot(INCL, 0, 0); w = lambda x, y, z: tuple(O + R @ np.array((x, y, z), float)); g = (INCL, 0, 0)
    a = P('pe', 1500, ao=.5)
    a.mais(onda(caps((0, 0, 0), (0, .8, 0), .13, .085), .008, 7, 3), '#a5683c', .03, MADEIRA, .9)
    for i in range(4): t = i / 4 * 6.283 + .78; a.mais(caps((np.cos(t) * .06, .2, np.sin(t) * .06), (np.cos(t) * .34, .03, np.sin(t) * .34), .075, .06), '#96603c', .06, MADEIRA, .9)
    for y in (.5, .555, .61): a.mais(toro((0, y, 0), .105, .03), CREME, .008)
    b = P('mesa', 3000, (0, .84, 0), passo=.0095, ao=.4)
    b.mais(caps((0, .76, 0), (0, .9, 0), .1, .13), '#96603c', .03, MADEIRA, .9).mais(caixa(w(0, 0, 0), (.6, .035, .43), .03, g), '#c98a52', .03, MADEIRA, .8).mais(caixa(w(0, .055, .4), (.58, .04, .03), .02, g), '#b87a40', .01, MADEIRA, .8)
    b.mais(caixa(w(0, .055, -.01), (.5, .022, .345), .018, g), '#c8402f', .006)
    for l in (-1, 1): b.mais(caixa(w(l * .24, .093, -.01), (.225, .024, .315), .016, g), '#fbf3df', .004)
    b.mais(caps(w(0, .1, -.32), w(0, .1, .3), .017), '#c8402f', .004).mais(caps(w(0, .1, .3), w(.02, .06, .46), .016), '#d6325a', .004).mais(caps(w(.02, .06, .46), (.03, .5, .47), .016, .022), '#d6325a', .004)
    b.mais(cone(w(.54, .1, -.27), .075, .06, .05, .012, g), '#2f7f86', .01).menos(cone(w(.54, .15, -.27), .06, .036, .036, .01, g), .008, '#1d4b55')
    pts = [(0, .84, -.18), (.02, 1.1, -.46), (-.03, 1.34, -.52), (0, 1.52, -.47)]
    for p, q, r in zip(pts, pts[1:], (.05, .042, .036)): b.mais(caps(p, q, r, r * .85), '#96603c', .03, MADEIRA, .9)
    b.mais(toro((0, 1.42, -.5), .045, .022, (-14, 0, 0)), CREME, .006)
    b.mais(caps((.03, 1.42, -.47), (.17, 1.2, -.43), .022, .03), '#d6325a', .01).mais(caps((-.03, 1.42, -.47), (-.13, 1.16, -.42), .022, .03), '#2f7f86', .01)
    return [a, b]

@modelo
def caneta():  # caneta azul grande, ponta em y=0
    c = P('m', 900, ao=.12, passo=.007)
    c.mais(cone((0, .045, 0), .045, .006, .032, .004), '#e9d9b0', .004).mais(caps((0, .1, 0), (0, .47, 0), .036), '#2b49b8', .004).mais(cone((0, .5, 0), .085, .043, .04, .01), '#1f3690', .004).mais(elip((0, .59, 0), (.03, .022, .03)), '#1f3690', .006)
    c.mais(caixa((0, .5, .05), (.012, .09, .008), .006), OURO, .004).mais(toro((0, .41, 0), .038, .008), OURO, .003).tinta(elip((0, 0, 0), .022), '#1c1024'); return [c]

@modelo
def barco():
    c = P('m', 3200, ao=.8)
    c.mais(elip((0, .55, 0), (.95, .75, 2.3)), '#2f7fb8', .05, LISTRA, .5).menos(caixa((0, 1.5, 0), (2, .75, 3), .05), .05, '#fff6e0').menos(elip((0, .8, 0), (.75, .55, 2.0)), .04, '#c98a52')
    c.mais(caixa((0, .62, .3), (.78, .05, .2), .03), '#c98a52', .02, MADEIRA, .8).mais(caps((0, .3, -.4), (0, 4.2, -.4), .075, .05), '#a45a34', .03, MADEIRA, 1).mais(caps((0, 1.2, -.4), (0, 1.25, 1.5), .05), '#a45a34', .03)
    f = caixa((0, 2.6, .4), (.04, 1.35, .95), .03); g = lambda p: np.maximum(f(p), ((p[:, 2] + .35) * 1.35 + (p[:, 1] - 1.3) * .9 - 2.35) * .6); g.cx = f.cx
    c.mais(g, '#fff6e0', .01, XADREZ, .5).tinta(elip((0, 2.1, .25), (.3, .33, .33)), '#e0452f'); return [c]

@modelo
def pier():  # 4 m em z, topo em y=0
    c = P('m', 2600, ao=.6)
    for i in range(8): c.mais(caixa((0.03 * (-1) ** i, -.07, -1.75 + i * .5), (1.1, .075, .215), .03), '#c98a52', .005, MADEIRA, .7)
    for x in (-1, 1):
        for z in (-1, 1): c.mais(caps((x * .98, .55, z * 1.5), (x * .98, -2.6, z * 1.5), .12), '#96603c', .02, MADEIRA, 1).mais(toro((x * .98, .4, z * 1.5), .12, .035), CREME, .01)
    return [c]

@modelo
def placa():
    c = P('m', 1000, ao=.3); c.mais(caps((0, 0, 0), (0, 1.5, 0), .075), '#96603c', .02, MADEIRA, 1).mais(caixa((.1, 1.25, .08), (.62, .24, .05), .04), '#e8b86c', .01, MADEIRA, .8).mais(caixa((.72, 1.25, .08), (.17, .17, .05), .04, (0, 0, 45)), '#e8b86c', .02, MADEIRA, .8)
    for i in range(3): c.tinta(caps((-.3, 1.36 - i * .1, .14), (.4 - i * .12, 1.36 - i * .1, .14), .018), '#7a3b22')
    return [c]

@modelo
def bandeirinha():
    c = P('m', 60, passo=.03, ao=.05); f = caixa((0, -.2, 0), (.15, .2, .02), .01); g = lambda p: np.maximum(f(p), -(p[:, 1] + .4 - (.13 - np.abs(p[:, 0])) * .9)); g.cx = f.cx
    c.mais(g, '#ffffff', .005); return [c]


@modelo
def ilhaLonge():
    c = P('m', 2200, ao=.3)
    cs = ['#c95c3a', '#f0a865', '#9a4450', '#f4cd8c', '#b8683f']
    for i in range(5): c.mais(onda(cone((0, -.12 - i * .17, 0), .12, .95 - i * .17, 1.0 - i * .14, .05), .035, 3, i), cs[i], .05)
    c.mais(onda(elip((0, .0, 0), (1.04, .13, 1.0)), .02, 4, 8), '#6fb04a', .04, TELHA, .12)
    for i in range(9): t = i * 2.4; r = .25 + .06 * i; c.mais(elip((np.cos(t) * r, .17, np.sin(t) * r), (.13, .12, .13)), ['#4a9a5a', '#f7bd1e', '#ef7fae', '#5da648'][i % 4], .03)
    c.mais(caixa((.05, .2, .1), (.07, .1, .07), .01), '#ffd98a', .005).mais(cone((.05, .34, .1), .06, .12, .01, .01), '#e0453f', .005); return [c]

# ---------- ilhas novas: Natal e Enigmas ----------
NEVE, GELO = '#fbfdff', '#dcebfb'
@modelo
def pinheiro():  # pinheiro nevado, 5 m
    c = P('m', 2200, passo=.075, ao=.7); c.mais(caps((0, -.2, 0), (0, 1.3, 0), .26, .2), '#8a5636', .06, MADEIRA, .8)
    for i, (y, r, h) in enumerate([(1.45, 1.55, .85), (2.6, 1.22, .8), (3.65, .85, .8)]):
        a = cone((0, y, 0), h, r, .16, .16)
        def saia_(p, a=a, i=i, y=y): t = np.arctan2(p[:, 2], p[:, 0]); return (a(p) + .1 * np.cos(t * 7 + i) * np.clip((y + .3 - p[:, 1]) / .8, 0, 1)) * .85
        saia_.cx = (a.cx[0], a.cx[1] + .15); c.mais(saia_, ['#2f8a5a', '#37986a', '#43a878'][i], .06)
        for k in range(6): t = k / 6 * 6.283 + i; q = r * .62; c.mais(elip((np.cos(t) * q, y - h * .12, np.sin(t) * q), (r * .32, .13, r * .32), (0, 0, 0)), NEVE, .12)
        c.mais(elip((0, y + h * .75, 0), (r * .42, .24, r * .42)), NEVE, .14)
    c.mais(elip((0, 4.55, 0), (.2, .3, .2)), NEVE, .1); return [c]

@modelo
def arvoreNatal():  # a árvore grande da ilha do Noel: 10 m, bolas, cordão e estrela
    c = P('m', 5200, passo=.1, ao=1); D = P('det', 5200, passo=.06, ao=.3); c.mais(caps((0, -.4, 0), (0, 1.6, 0), .6, .5), '#8a5636', .1, MADEIRA, .5)
    cs = ['#e0353f', '#ffc62e', '#3a8fd0', '#f583b0', '#ffffff']; V_ = ['#2a8356', '#319262', '#3aa06e', '#46b07e']
    for i, (y, r, h) in enumerate([(2.2, 3.5, 1.25), (4.0, 2.8, 1.2), (5.7, 2.05, 1.15), (7.2, 1.3, 1.1)]):
        a = cone((0, y, 0), h, r, .35, .3)
        def saia_(p, a=a, i=i, y=y, h=h): t = np.arctan2(p[:, 2], p[:, 0]); return (a(p) + .2 * np.cos(t * 9 + i) * np.clip((y + h * .4 - p[:, 1]) / h, 0, 1)) * .85
        saia_.cx = (a.cx[0], a.cx[1] + .3); c.mais(saia_, V_[i], .1); n = 9 - i
        for k in range(n):
            t = k / n * 6.283 + i * .4; q = r * .97; D.mais(elip((np.cos(t) * q, y - h * .78, np.sin(t) * q), .27 - i * .025), cs[(k + i) % 5], .01, VINIL).mais(cone((np.cos(t) * q, y - h * .78 + .29 - i * .025, np.sin(t) * q), .06, .08, .07, .02), OURO, .01, VINIL)
            t += .35; c.mais(elip((np.cos(t) * r * .6, y + .05, np.sin(t) * r * .6), (r * .24, .16, r * .24)), NEVE, .16)
        m = 26 - i * 5
        for k in range(m): t = k / m * 6.283; q = r * .7; D.mais(elip((np.cos(t) * q, y - h * .06 + .14 * np.sin(k * 1.9), np.sin(t) * q), .1), ['#ffe9a0', '#fff6e0'][k % 2], .01)
    D.mais(estrela5((0, 9.0, 0), 1.0, .3, None, .54), '#ffc62e', .02); c.mais(caps((0, 8.0, 0), (0, 8.5, 0), .16, .1), V_[3], .05); return [c, D]

@modelo
def casaNoel():
    c, D = casa('#e9675c', '#3f8f56', '#c93a45', LISO, 2.3, 1.5, 1.9); w, h, d = 2.3, 1.5, 1.9; n = np.degrees(np.arctan2(1.35, w))
    c.alvo = 4600
    for l in (-1, 1): c.mais(onda(caixa((l * (w * .5 + .06), h + 1.2, 0), (np.hypot(w, 1.35) * .5 + .24, .13, d + .36), .13, (0, 0, -l * n)), .035, 2.6, 3 + l), NEVE, .05)
    c.mais(caps((0, h + 1.98, -d - .3), (0, h + 1.98, d + .3), .24), NEVE, .12).mais(elip((w * .55, h + 2.32, -d * .4), (.36, .16, .36)), NEVE, .06)
    for i in range(9):  # beiral de neve pingando
        for l in (-1, 1): z = -d + i * d * .25; c.mais(elip((l * (w + .36), h + .28 - .09 * (i % 3), z), (.16, .2 + .07 * (i % 3), .19)), NEVE, .1)
    for i in range(9): t = i / 9 * 6.283; D.mais(elip((np.cos(t) * .3, 1.35 + np.sin(t) * .3, d + .2), .125), ['#2f8a5a', '#43a878'][i % 2], .03)   # guirlanda
    D.mais(elip((0, 1.05, d + .3), (.12, .09, .07)), '#e0353f', .01, VINIL)
    for l in (-1, 1):  # bengalas doces na porta
        x = l * .95; z = d + .75; D.mais(caps((x, 0, z), (x, 1.35, z), .085), '#ffffff', .01, VINIL)
        for k in range(6): t = k / 6 * 3.1416; u = (k + 1) / 6 * 3.1416; D.mais(caps((x - l * .2 + l * .2 * np.cos(t), 1.35 + .2 * np.sin(t), z), (x - l * .2 + l * .2 * np.cos(u), 1.35 + .2 * np.sin(u), z), .085), '#e0353f' if k % 2 else '#ffffff', .01, VINIL)
        for k in range(4): D.tinta(caixa((x, .18 + k * .34, z), (.2, .07, .2), .01, (0, 0, 28)), '#e0353f', VINIL)
    return [c, D]

@modelo
def treno():  # 3,4 m em z, frente para +Z, assento em y=.75
    c = P('m', 6500, passo=.042, ao=.6)
    c.mais(caixa((0, .62, -.15), (.72, .3, 1.15), .16), '#c9303f', .05, LISO).mais(caixa((0, 1.02, -1.15), (.74, .42, .16), .14, (-12, 0, 0)), '#c9303f', .16, LISO).mais(elip((0, .72, .95), (.66, .36, .5)), '#c9303f', .16, LISO)
    c.menos(caixa((0, 1.05, -.05), (.56, .34, .78), .12), .05, '#7a1c2c').mais(caixa((0, .74, -.62), (.55, .1, .3), .08), '#3f8f56', .02, LISO)
    for l in (-1, 1):
        c.mais(caps((l * .74, .98, -1.1), (l * .72, .84, .7), .065), OURO, .03, VINIL).mais(estrela5((l * .75, .6, -.1), .24, .05, (0, l * 90, 0), .54), OURO, .01, VINIL)
        pts = [(-1.5, .1), (.9, .1), (1.5, .22), (1.86, .6), (1.78, .98), (1.5, 1.04)]
        for (a, y), (b, y2) in zip(pts, pts[1:]): c.mais(caps((l * .6, y, a), (l * .6, y2, b), .07), OURO, .03, VINIL)
        for z in (-.9, .1, .8): c.mais(caps((l * .6, .1, z), (l * .56, .42, z), .055), OURO, .03, VINIL)
    c.mais(caps((0, 1.4, -1.24), (0, 1.42, -1.2), .12), OURO, .02, VINIL)
    c.mais(onda(elip((0, 1.1, -1.62), (.56, .6, .4)), .02, 4, 2), '#a8743f', .04, PALHA, .8).mais(toro((0, 1.62, -1.6), .2, .07), CREME, .03).mais(elip((0, 1.78, -1.6), (.26, .14, .22)), '#a8743f', .06, PALHA, .8); return [c]

def _presente(cx, ft, tec=LISO, m=(.42, .36, .42)):
    c = P('m', 1500, passo=.026, ao=.35); a, b, d = m; c.mais(caixa((0, b, 0), m, .06), cx, .01, tec, 1.2).mais(caixa((0, b * 2, 0), (a + .035, .07, d + .035), .04), cx, .01, tec, 1.2)
    c.mais(caixa((0, b + .02, 0), (.085, b + .075, d + .045), .02), ft, .004, VINIL).mais(caixa((0, b + .02, 0), (a + .045, b + .075, .085), .02), ft, .004, VINIL)
    for l in (-1, 1): c.mais(elip((l * .17, b * 2 + .2, 0), (.18, .1, .075), (0, 0, l * 26)), ft, .03, VINIL).menos(elip((l * .19, b * 2 + .21, 0), (.09, .045, .12), (0, 0, l * 26)), .015).mais(caps((l * .04, b * 2 + .1, .03), (l * .24, b * 2 + .06, .2), .045, .06), ft, .02, VINIL)
    c.mais(elip((0, b * 2 + .15, 0), .08), ft, .01, VINIL); return [c]
@modelo
def presenteA(): return _presente('#e0353f', '#ffd23f')
@modelo
def presenteB(): return _presente('#3a8fd0', '#fff6e0', BOLINHA)
@modelo
def presenteC(): return _presente('#3f9f62', '#e0353f', LISTRA, (.36, .46, .36))

@modelo
def bonecoNeve():
    c = P('m', 3000, passo=.036, ao=.5); c.mais(elip((0, .62, 0), (.72, .66, .7)), NEVE, .05).mais(elip((0, 1.5, 0), (.52, .5, .5)), NEVE, .08).mais(elip((0, 2.2, .02), (.4, .38, .38)), NEVE, .06)
    c.mais(cone((0, 2.18, .5), .17, .075, .012, .01, (90, 0, 0)), '#f58a3c', .01)
    for l in (-1, 1): c.mais(elip((l * .14, 2.32, .34), (.052, .07, .04)), '#2a1b38', .004).mais(caps((l * .45, 1.6, 0), (l * 1.0, 1.95, .1), .045, .03), '#8a5636', .02, MADEIRA, 1).mais(caps((l * .85, 1.85, .07), (l * .92, 2.08, .12), .028, .018), '#8a5636', .01, MADEIRA, 1)
    for i in range(5): t = (i - 2) * .32; c.mais(elip((np.sin(t) * .17, 2.1 - np.cos(t) * .09, .36), .028), '#2a1b38', .003)
    for y, z in ((1.68, .47), (1.45, .5), (.95, .63)): c.mais(elip((0, y, z), .055), '#2a1b38', .004)
    c.mais(toro((0, 1.93, 0), .34, .1, None, .8), '#3a8fd0', .02, LISTRA, 1.5).mais(caps((.22, 1.9, .28), (.3, 1.42, .44), .1, .12), '#3a8fd0', .03, LISTRA, 1.5)
    c.mais(cone((0, 2.6, 0), .06, .5, .5, .04), '#33283f', .01).mais(cone((0, 2.86, 0), .26, .3, .33, .05), '#33283f', .02).mais(toro((0, 2.7, 0), .3, .045), '#e0353f', .01); return [c]

@modelo
def espelho():  # espelho de girar: base fixa e disco (vidro nos dois lados, olhando para +Z)
    b = P('base', 1500, ao=.5); b.mais(cone((0, .22, 0), .22, .72, .56, .08), '#8f7cc0', .04, PEDRA, .6).mais(cone((0, .62, 0), .25, .26, .2, .05), '#b9a6d8', .08, PEDRA, .6).mais(cone((0, .47, 0), .05, .6, .6, .04), OURO, .02, VINIL)
    v = P('vidro', 2200, passo=.034, ao=.2); v.mais(cone((0, 1.55, 0), .06, .66, .66, .03, (90, 0, 0)), '#bff0ff', .01, VINIL).mais(toro((0, 1.55, 0), .72, .1, (90, 0, 0)), OURO, .01, VINIL).mais(caps((0, .8, 0), (0, .92, 0), .12, .1), OURO, .03, VINIL)
    for l in (-1, 1): v.mais(estrela5((0, 2.36, l * .0), .2, .07, None, .54), OURO, .02, VINIL).tinta(caps((-.3, 1.72, l * .06), (.06, 1.95, l * .06), .05), '#ffffff')
    return [b, v]

@modelo
def bloco():  # bloco de empurrar, 1,8 m, com estrela gravada em cada lado
    c = P('m', 1900, passo=.05, ao=.5); c.mais(caixa((0, .9, 0), (.88, .88, .88), .16), '#c4b0dd', .02, PEDRA, .6)
    for a in range(4): R = rot(0, a * 90, 0); c.mais(estrela5(R @ [0, .9, .88], .5, .07, (0, a * 90, 0), .54), OURO, .01, VINIL)
    c.mais(estrela5((0, 1.78, 0), .5, .07, (90, 0, 0), .54), OURO, .01, VINIL); return [c]

@modelo
def canhao():  # canhão de festa: carreta fixa e cano que mira (cano para +Z, giro no eixo x em y=1.1)
    b = P('base', 2300, ao=.5)
    for l in (-1, 1): b.mais(cone((l * .82, .72, -.05), .1, .72, .72, .05, (0, 0, 90)), '#3a8fd0', .02, LISO).mais(cone((l * .84, .72, -.05), .12, .24, .24, .05, (0, 0, 90)), OURO, .01, VINIL).mais(toro((l * .82, .72, -.05), .68, .1, (0, 0, 90)), CREME, .01).mais(caixa((l * .56, .9, -.05), (.09, .34, .3), .06), '#a45a34', .03, MADEIRA, 1)
    b.mais(caixa((0, .5, -.55), (.5, .12, .85), .06), '#a45a34', .04, MADEIRA, 1)
    for l in (-1, 1):
        for i in range(5): t = i / 5 * 6.283; b.mais(caps((l * .93, .72, -.05), (l * .93, .72 + np.sin(t) * .6, -.05 + np.cos(t) * .6), .04), CREME, .01)
    t = P('cano', 3000, (0, 1.1, 0), passo=.045, ao=.5); t.mais(caps((0, 1.1, -.65), (0, 1.1, 1.3), .56, .62), '#e0353f', .04, LISO).menos(caps((0, 1.1, .3), (0, 1.1, 2.4), .46, .5), .03, '#3a2340').menos(caixa((0, 1.1, 1.95), (1, 1, .45), .02), .02)
    for z, r in ((1.36, .62), (.55, .6), (-.35, .59)): t.mais(toro((0, 1.1, z), r, .1, (90, 0, 0)), CREME if z < 1 else OURO, .02, VINIL)
    t.mais(estrela5((0, 1.72, .1), .3, .07, (90, 0, 0), .54), OURO, .01, VINIL).mais(caps((0, 1.1, -1.2), (0, 1.35, -1.5), .05, .03), CREME, .02); return [b, t]

# ---------- objetos soltos (física): origem no meio da base ----------
@modelo
def coco():
    c = P('m', 420, passo=.024, ao=.3); c.mais(elip((0, .2, 0), (.2, .205, .2)), '#6b4528', .01, PALHA, 2)
    for a in range(3): t = a / 3 * 6.283; c.tinta(elip((np.cos(t) * .06, .39, np.sin(t) * .06), .028), '#33202c')
    return [c]

@modelo
def abobora():
    c = P('m', 1300, passo=.03, ao=.6)
    for i in range(8): t = i / 8 * 6.283; c.mais(elip((np.cos(t) * .17, .29, np.sin(t) * .17), (.2, .285, .2)), '#ee7a22' if i % 2 else '#f58e2e', .03)
    c.menos(elip((0, .6, 0), (.12, .07, .12)), .05).mais(caps((0, .5, 0), (.05, .7, .03), .055, .035), '#5d7a35', .03, MADEIRA, 1).mais(caps((.03, .58, 0), (.24, .56, .1), .022, .012), '#6fa03c', .02); return [c]

@modelo
def bolaNeve():
    c = P('m', 420, passo=.03, ao=.4); c.mais(onda(elip((0, .27, 0), .27), .012, 9), '#f4f9ff', .02); return [c]

@modelo
def melancia():
    c = P('m', 700, passo=.026, ao=.4); c.mais(elip((0, .33, 0), (.33, .32, .33)), '#3f9448', .01)
    for i in range(8): t = i / 8 * 6.283; c.tinta(onda(elip((np.cos(t) * .34, .33, np.sin(t) * .34), (.05, .3, .05), (0, 0, 0)), .02, 14, i), '#1f5c33')
    c.mais(caps((0, .62, 0), (.05, .7, .02), .02, .014), '#7a9a45', .01); return [c]

@modelo
def telha():
    c = P('m', 220, passo=.024, ao=.2); c.mais(caps((0, .05, -.26), (0, .05, .26), .13), '#e0653a', .01).menos(caps((0, -.05, -.4), (0, -.05, .4), .12), .02, '#b94e2c'); return [c]
@modelo
def tabua():
    c = P('m', 160, passo=.03, ao=.2); c.mais(caixa((0, .05, 0), (.42, .045, .09), .02), '#c98a52', .01, MADEIRA, 1).menos(elip((.44, .08, .05), (.09, .1, .06)), .02, '#e0ab70').menos(elip((-.44, .02, -.05), (.08, .1, .05)), .02, '#e0ab70'); return [c]
@modelo
def caco():
    c = P('m', 150, passo=.026, ao=.2); c.mais(caixa((0, .05, 0), (.2, .035, .17), .02), '#d9764a', .01).menos(caixa((.17, .05, .15), (.12, .2, .06), .01, (0, 40, 0)), .01, '#b0573a').menos(caixa((-.17, .05, -.12), (.1, .2, .05), .01, (0, 30, 0)), .01, '#b0573a'); return [c]
@modelo
def casquinha():
    c = P('m', 130, passo=.018, ao=.2); c.mais(elip((0, .04, 0), (.13, .035, .1)), '#f0843a', .01).tinta(elip((0, .09, 0), (.11, .04, .085)), '#ffd08a'); return [c]

# ---------- a cidade ----------
@modelo
def torreRelogio():  # Torre das Estações: 9,6 m, um mostrador de cada lado, sino em cima. Ponteiros em peças
    c = P('m', 5200, passo=.1, ao=.9); D = P('det', 7200, passo=.05, ao=.35); W, W2, AZ = '#fff0d2', '#f7d9a0', '#2f7fb8'
    c.mais(caixa((0, .3, 0), (1.75, .5, 1.75), .16), '#c9a27a', .1, PEDRA, .5).mais(caixa((0, 3.1, 0), (1.32, 3.0, 1.32), .22), W, .12).mais(caixa((0, 6.2, 0), (1.55, .2, 1.55), .1), '#d1603f', .06).mais(caixa((0, 5.0, 0), (1.45, 1.05, 1.45), .2), W2, .08)
    for x in (-1, 1):
        for z in (-1, 1): c.mais(caps((x * 1.12, 6.3, z * 1.12), (x * 1.12, 7.7, z * 1.12), .17), W, .05).mais(caps((x * 1.32, .5, z * 1.32), (x * 1.32, 6.0, z * 1.32), .13), AZ, .03)
    c.mais(cone((0, 8.5, 0), .85, 1.95, .12, .1), AZ, .06, TELHA, .55).mais(caixa((0, 7.75, 0), (1.5, .1, 1.5), .08), '#d1603f', .05)
    D.mais(caps((0, 9.3, 0), (0, 9.95, 0), .04), OURO, .02).mais(estrela5((0, 10.1, 0), .32, .07, None, .54), OURO, .01, VINIL)
    for a in range(4):
        g = (0, a * 90, 0); R = rot(*g); est = ['#ff9ec6', '#6fbf4a', '#f08a2e', '#8fd6ff'][a]
        D.mais(cone(R @ [0, 5.0, 1.42], .08, .98, .98, .05, (90, a * 90, 0)), OURO, .01).mais(cone(R @ [0, 5.0, 1.49], .06, .86, .86, .03, (90, 0, 0) if a % 2 == 0 else (0, 0, 90)), '#fffaf0', .004, LUZ)
        for i in range(12): t = i / 12 * 6.283; D.mais(elip(R @ [np.sin(t) * .7, 5.0 + np.cos(t) * .7, 1.56], .07 if i % 3 == 0 else .04), est if i % 3 == 0 else '#33202c', .002)
        D.mais(caixa(R @ [0, 2.9, 1.34], (.42, .5, .07), .05, g), AZ, .02).mais(caixa(R @ [0, 2.9, 1.38], (.3, .38, .06), .03, g), '#ffe9a8', .004, LUZ).mais(caixa(R @ [0, 2.9, 1.42], (.03, .4, .05), .01, g), AZ, .004)
        D.mais(estrela5(R @ [0, 4.0 - .15, 1.36], .2, .05, g, .54), est, .01)
    D.mais(caixa((0, 1.35, 1.36), (.62, 1.0, .12), .12), '#d1603f', .03).mais(caixa((0, 1.3, 1.45), (.48, .86, .08), .1), '#8a4a2a', .01, MADEIRA, .8).mais(elip((.3, 1.25, 1.56), .07), OURO, .004).mais(caixa((0, .42, 1.95), (.8, .16, .35), .07), '#c9a27a', .05, PEDRA, .6)
    s = P('sino', 1100, (0, 7.7, 0), passo=.04, ao=.4); s.mais(cone((0, 7.0, 0), .42, .56, .3, .12), OURO, .05, VINIL).mais(toro((0, 6.62, 0), .54, .08), OURO, .05, VINIL).mais(caps((0, 7.35, 0), (0, 7.75, 0), .07), '#8a4a2a', .03).mais(elip((0, 6.5, 0), .13), '#8a4a2a', .02)
    r = [c, D, s]
    for n, L, w in (('horas', .42, .06), ('minutos', .64, .042)):
        q = P(n, 420, (0, 5.0, 1.6), passo=.022, ao=.1); q.mais(caps((0, 4.92, 1.6), (0, 5.0 + L, 1.6), w, w * .55), '#33202c', .01).mais(elip((0, 5.0, 1.61), .085), OURO, .01); r.append(q)
    return r

@modelo
def atelie():  # Ateliê Ponto Cruz: a loja de roupas, com carretel gigante no telhado e vitrine
    c, D = casa('#c9a7ee', '#d6325a', '#2f9d8f', LISO, 2.5, 1.7, 1.9, chamine=False, toldo='#ffd23f'); c.alvo = 3600; D.alvo = 8200; h, d = 1.7, 1.9
    c.mais(cone((1.15, h + 2.0, .1), .62, .34, .34, .06), '#e0353f', .03, TRICO, 1.4)
    for y in (h + 1.36, h + 2.64): c.mais(cone((1.15, y, .1), .09, .52, .52, .05), '#e3b06b', .02, MADEIRA, .8)
    for l in (-1, 1): D.mais(caixa((l * 1.62, 1.2, d + .06), (.62, .72, .1), .08), '#d6325a', .02).mais(caixa((l * 1.62, 1.2, d + .1), (.5, .6, .08), .04), '#fff2c4', .004, LUZ)
    for l, k, sa in ((-1, '#ff7fae', '#ff7fae'), (1, '#37b7a5', '#ffd23f')): x = l * 1.62; z = d + .24; D.mais(cone((x, 1.32, z), .17, .13, .1, .05), k, .03).mais(cone((x, 1.0, z), .2, .3, .11, .05), sa, .03, BOLINHA if l < 0 else LISTRA, 1.4).mais(elip((x, 1.6, z), .09), '#f0d9b8', .02).mais(caps((x, .62, z), (x, .85, z), .03), '#8a4a2a', .01)
    D.mais(cone((0, h + 1.05, d + .12), .07, .4, .4, .05, (90, 0, 0)), '#fff6e0', .01)
    for x in (-.12, .12):
        for y in (-.12, .12): D.mais(elip((x, h + 1.05 + y, d + .2), .055), '#d6325a', .004)
    return [c, D]

@modelo
def ponte():  # ponte arqueada de madeira, 7,6 m em z, meio a 1 m das pontas
    c = P('m', 4600, passo=.05, ao=.5); y = lambda z: .95 * (1 - (z / 3.8) ** 2)
    for i in range(19): z = -3.6 + i * .4; c.mais(caixa((0, y(z), z), (1.05, .07, .185), .04, (np.degrees(np.arctan(.5 * z / 3.8)), 0, 2 * (-1) ** i)), ['#c98a52', '#d89a60', '#bd7d48'][i % 3], .015, MADEIRA, 1)
    for l in (-1, 1):
        for i in range(8): a, b = -3.8 + i * .95, -3.8 + (i + 1) * .95; c.mais(caps((l * 1.0, y(a) - .16, a), (l * 1.0, y(b) - .16, b), .11), '#8a4a2a', .03, MADEIRA, 1).mais(caps((l * 1.08, y(a) + .86, a), (l * 1.08, y(b) + .86, b), .06), '#d1603f', .02)
        for i in range(5): z = -3.6 + i * 1.8; c.mais(caps((l * 1.08, y(z) - .2, z), (l * 1.08, y(z) + .95, z), .085), '#fff0d2', .02).mais(elip((l * 1.08, y(z) + 1.0, z), .12), '#ffd23f', .02)
    return [c]

@modelo
def banco():
    c = P('m', 1000, passo=.03, ao=.4)
    for i in range(3): c.mais(caixa((0, .5, -.2 + i * .19), (.95, .04, .08), .03), ['#37b7a5', '#fff0d2', '#37b7a5'][i], .01, MADEIRA, 1)
    for i in range(2): c.mais(caixa((0, .78 + i * .2, -.34 - i * .04), (.95, .08, .035), .03, (-10, 0, 0)), ['#fff0d2', '#37b7a5'][i], .01, MADEIRA, 1)
    for l in (-1, 1): c.mais(caps((l * .8, 0, .2), (l * .8, .48, .15), .06), '#2c6f86', .02).mais(caps((l * .8, 0, -.3), (l * .8, 1.05, -.42), .06), '#2c6f86', .02)
    return [c]

@modelo
def banquinho():  # banquinho de três pés, 46 cm, com uma estrela entalhada
    c = P('m', 1100, passo=.022, ao=.5); c.mais(cone((0, .43, 0), .035, .27, .29, .025), '#c98a4e', .01, MADEIRA, 1.4)
    for i in range(3): t = i * 2.0944 + .5; c.mais(caps((np.sin(t) * .15, .4, np.cos(t) * .15), (np.sin(t) * .25, .02, np.cos(t) * .25), .036), '#8f5d38', .015, MADEIRA, 1)
    c.mais(toro((0, .2, 0), .17, .018), '#a4713f', .01)
    for i in range(5): t = i * 1.2566; c.tinta(caps((0, .47, 0), (np.sin(t) * .16, .47, np.cos(t) * .16), .03), '#ffd257', borda=.012)
    return [c]

@modelo
def poco():  # poço dos desejos
    c = P('m', 2600, passo=.05, ao=.7); c.mais(cone((0, .5, 0), .55, 1.12, 1.05, .1), '#cdb79a', .05, PEDRA, .7).menos(cone((0, 1.0, 0), .75, .8, .82, .02), .04, '#3a4f7c').mais(cone((0, .52, 0), .04, .78, .78, .01), '#4fc3d9', .01).mais(toro((0, 1.03, 0), .96, .13), '#e0b98d', .04, PEDRA, .7)
    for l in (-1, 1): c.mais(caps((l * .98, .9, 0), (l * .98, 2.5, 0), .1), '#8a4a2a', .04, MADEIRA, 1).mais(caixa((l * .48, 2.72, 0), (.72, .08, .78), .06, (0, 0, -l * 32)), '#d6325a', .03, TELHA, .6)
    c.mais(caps((-1.0, 2.0, 0), (1.0, 2.0, 0), .07), '#a45a34', .02, MADEIRA, 1).mais(caps((.1, 2.0, 0), (.1, 1.5, 0), .025), CREME, .01).mais(cone((.1, 1.35, 0), .15, .13, .17, .03), '#c98a52', .02, MADEIRA, 1); return [c]

@modelo
def carroca():  # carroça de flores
    c = P('m', 3000, passo=.045, ao=.5); c.mais(caixa((0, .85, 0), (.75, .1, 1.15), .05), '#c98a52', .03, MADEIRA, 1)
    for l in (-1, 1): c.mais(caixa((l * .75, 1.08, 0), (.05, .22, 1.15), .04, (0, 0, l * -10)), '#3a8fd0', .02, MADEIRA, 1).mais(toro((l * .92, .55, -.2), .48, .075, (0, 0, 90)), '#fff0d2', .01).mais(cone((l * .92, .55, -.2), .09, .13, .13, .03, (0, 0, 90)), OURO, .01).mais(caps((l * .45, .85, 1.1), (l * .35, .5, 2.2), .05), '#8a4a2a', .02, MADEIRA, 1)
    for l in (-1, 1):
        for i in range(6): t = i / 6 * 3.1416; c.mais(caps((l * .92, .55 + np.sin(t) * .46, -.2 + np.cos(t) * .46), (l * .92, .55 - np.sin(t) * .46, -.2 - np.cos(t) * .46), .032), '#fff0d2', .01)
    for z in (-1.15, 1.15): c.mais(caixa((0, 1.08, z), (.72, .22, .05), .04), '#3a8fd0', .02, MADEIRA, 1)
    rr = np.random.default_rng(3); cs = ['#ff7fae', '#ffd23f', '#ff9a4a', '#c9a7ee', '#ffffff', '#e0353f']
    for i in range(34): x, z = (rr.random() - .5) * 1.25, (rr.random() - .5) * 2.0; c.mais(elip((x, 1.2 + rr.random() * .28, z), .15 + rr.random() * .06), cs[i % 6] if i % 3 else '#5fae4a', .02)
    return [c]

@modelo
def mural():  # quadro de recados da praça (missões do dia)
    c = P('m', 2200, passo=.035, ao=.4)
    for l in (-1, 1): c.mais(caps((l * .95, -.3, 0), (l * .95, 2.2, 0), .09), '#8a4a2a', .03, MADEIRA, 1)
    c.mais(caixa((0, 1.45, 0), (1.0, .6, .06), .04), '#e3b06b', .02, PALHA, 1.2).mais(caixa((-.5, 2.25, 0), (.7, .06, .3), .05, (0, 0, 16)), '#2f9d8f', .03, TELHA, .7).mais(caixa((.5, 2.25, 0), (.7, .06, .3), .05, (0, 0, -16)), '#2f9d8f', .03, TELHA, .7)
    for x, y, w, h, k, a in ((-.62, 1.62, .22, .28, '#fffaf0', 5), (-.1, 1.7, .24, .2, '#ffe48a', -6), (.5, 1.6, .26, .3, '#fffaf0', 3), (-.45, 1.12, .28, .16, '#bfe6ff', -4), (.15, 1.2, .2, .22, '#ffc9de', 6), (.68, 1.1, .18, .16, '#ffe48a', -8)): c.mais(caixa((x, y, .075), (w, h, .018), .008, (0, 0, a)), k, .002).mais(elip((x, y + h - .05, .11), .035), '#e0353f', .002)
    return [c]

@modelo
def guardaSol():  # guarda-sol e cadeira de praia
    c = P('m', 1700, passo=.05, ao=.4); c.mais(caps((0, -.3, 0), (.25, 2.3, 0), .05), '#fff0d2', .02); f = cone((.25, 2.25, 0), .28, 1.55, .1, .05, (0, 0, -6)); c.mais(f, '#fff6e0', .02).menos(cone((.23, 2.0, 0), .28, 1.5, .1, .02, (0, 0, -6)), .02, '#f2c9a0')
    for i in range(4): t = i / 4 * 3.1416; c.tinta(caixa((.25, 2.3, 0), (.38, 1, 2), .01, (0, np.degrees(t), 0)), '#e0353f' if i % 2 else '#fff6e0') if i % 2 else None
    c.mais(caixa((1.2, .22, 0), (.36, .04, .6), .03), '#37b7a5', .02, LISTRA, 1.5).mais(caixa((1.2, .5, -.75), (.36, .04, .42), .03, (55, 0, 0)), '#37b7a5', .02, LISTRA, 1.5)
    for l in (-1, 1): c.mais(caps((1.2 + l * .36, 0, .5), (1.2 + l * .36, .24, .5), .035), '#c98a52', .01).mais(caps((1.2 + l * .36, 0, -.55), (1.2 + l * .36, .24, -.55), .035), '#c98a52', .01)
    return [c]

@modelo
def casteloAreia():
    c = P('m', 1700, passo=.04, ao=.9); K = '#eec07a'; c.mais(cone((0, .16, 0), .2, .95, .8, .08), K, .05).mais(cone((0, .62, 0), .4, .4, .34, .05), K, .06).mais(cone((0, 1.2, 0), .22, .38, .02, .03), '#d9a45c', .02)
    for i in range(4): t = i / 4 * 6.283 + .78; x, z = np.cos(t) * .62, np.sin(t) * .62; c.mais(cone((x, .5, z), .3, .22, .19, .04), K, .05).mais(cone((x, .92, z), .15, .23, .02, .02), '#d9a45c', .02)
    c.mais(caps((0, 1.4, 0), (0, 1.8, 0), .02), '#8a4a2a', .01).mais(caixa((.14, 1.7, 0), (.14, .08, .012), .01), '#e0353f', .005).menos(elip((0, .3, .85), (.13, .22, .25)), .03, '#a8743c'); return [c]

@modelo
def espantalho():
    c = P('m', 2300, passo=.034, ao=.5); c.mais(caps((0, -.2, 0), (0, 1.9, 0), .06), '#8a4a2a', .02, MADEIRA, 1).mais(caps((-.85, 1.45, 0), (.85, 1.45, 0), .05), '#8a4a2a', .02, MADEIRA, 1).mais(elip((0, 1.2, 0), (.3, .42, .22)), '#d1503c', .05, XADREZ, 1.6)
    for l in (-1, 1): c.mais(caps((l * .2, 1.45, 0), (l * .72, 1.43, 0), .14, .12), '#d1503c', .04, XADREZ, 1.6).mais(cone((l * .86, 1.43, 0), .12, .13, .05, .02, (0, 0, l * 90)), '#f0c95c', .02, PALHA, 2).mais(caps((l * .14, .85, 0), (l * .2, .35, 0), .14, .12), '#3f6da8', .05, JEANS, 1)
    c.mais(elip((0, 1.9, 0), (.27, .29, .26)), '#f3dcae', .03, PALHA, 1.5).mais(cone((0, 2.12, 0), .03, .5, .5, .03), '#e3b04a', .02, PALHA, 2).mais(cone((0, 2.32, -.02), .2, .27, .1, .06), '#e3b04a', .03, PALHA, 2).tinta(caixa((0, 2.18, 0), (.4, .035, .4), .01), '#d6325a')
    for l in (-1, 1): c.mais(elip((l * .1, 1.93, .25), (.045, .055, .02)), '#33202c', .003)
    for i in range(5): x = -.12 + i * .06; c.tinta(elip((x, 1.79 + abs(i - 2) * .015, .24), (.022, .02, .05)), '#33202c')
    c.mais(cone((0, 1.86, .32), .08, .045, .005, .01, (90, 0, 0)), '#ee7a22', .005); return [c]

@modelo
def vitoriaRegia():  # folha que boia: topo em y=0, raio 1,25
    c = P('m', 900, passo=.045, ao=.3); c.mais(cone((0, -.06, 0), .06, 1.2, 1.25, .04), '#4fae5a', .02).mais(toro((0, .02, 0), 1.2, .07), '#7ccf62', .03).menos(prisma((0, -.1, 1.3), (.28, 1.0, .4), .02, (-90, 0, 0)), .02)
    for i in range(9): t = i / 9 * 6.283 + .3; c.tinta(caps((0, 0, 0), (np.cos(t) * 1.1, 0, np.sin(t) * 1.1), .025), '#7ccf62')
    return [c]
@modelo
def nenufar():
    c = P('m', 700, passo=.03, ao=.4)
    for k, n, r, y, cor_ in ((0, 8, .28, .06, '#ff9ec6'), (1, 6, .17, .13, '#ffd0e2')):
        for i in range(n): t = (i + k * .5) / n * 6.283; c.mais(elip((np.cos(t) * r, y + .05, np.sin(t) * r), (.15, .035, .075), (0, -np.degrees(t), 28 + k * 25)), cor_, .01)
    c.mais(elip((0, .16, 0), (.08, .07, .08)), '#ffd23f', .01); return [c]
@modelo
def junco():
    c = P('m', 520, passo=.03, ao=.3)
    for i, (x, z, h) in enumerate(((0, 0, 1.5), (.18, .1, 1.2), (-.2, .06, 1.3), (.05, -.2, 1.0), (-.12, -.14, 1.6))):
        c.mais(caps((x, -.2, z), (x * 1.5, h, z * 1.5), .028, .018), '#5f9a45', .01)
        if i % 2 == 0: c.mais(caps((x * 1.5, h - .05, z * 1.5), (x * 1.55, h + .26, z * 1.55), .06), '#8a5636', .01)
    for i in range(5): t = i / 5 * 6.283; c.mais(caps((0, -.1, 0), (np.cos(t) * .42, .75 + .12 * i, np.sin(t) * .42), .05, .008), '#7cba55', .02)
    return [c]
@modelo
def pedraRio():  # pedra de atravessar: topo chato em y=0
    c = P('m', 420, passo=.06, ao=.5); c.mais(onda(cone((0, -.55, 0), .55, .95, .72, .16), .04, 3), '#a99a92', .04, PEDRA, .5).tinta(cone((0, .05, 0), .12, .6, .5), '#7fae5c', borda=.12); return [c]

@modelo
def catavento():
    c = P('m', 380, passo=.03, ao=.2); c.mais(caps((0, -.2, 0), (0, 1.35, 0), .035), '#fff0d2', .01); h = P('pas', 700, (0, 1.35, .08), passo=.022, ao=.1)
    for i in range(6): a = i * 60; R = rot(0, 0, a); o = np.array([0, 1.35, .08]); h.mais(caixa(o + R @ [.09, .26, 0], (.1, .2, .012), .01, (0, 24, a)), ['#e0353f', '#ffd23f', '#3a8fd0'][i % 3], .006)
    h.mais(elip((0, 1.35, .1), .06), OURO, .01); return [c, h]

@modelo
def pipa():
    c = P('m', 620, passo=.028, ao=.1); c.mais(caixa((0, 0, 0), (.52, .52, .02), .02, (0, 0, 45)), '#ffd23f', .01); 
    c.tinta(caixa((.37, .37, 0), (.52, .52, 1), .01, (0, 0, 45)), '#e0353f').tinta(caixa((-.37, -.37, 0), (.52, .52, 1), .01, (0, 0, 45)), '#3a8fd0')
    for i in range(6): c.mais(caps((np.sin(i) * .08, -.72 - i * .24, 0), (np.sin(i + 1) * .08, -.96 - i * .24, 0), .014), '#fff6e0', .005).mais(caixa((np.sin(i) * .08, -.8 - i * .24, 0), (.13, .05, .012), .01, (0, 0, 20 * (-1) ** i)), ['#e0353f', '#37b7a5', '#ff9a4a'][i % 3], .005)
    return [c]

@modelo
def varaPesca():  # cabo na origem, ponta para +Y
    c = P('m', 420, passo=.016, ao=.2); c.mais(caps((0, -.16, 0), (0, .22, 0), .035), '#8a4a2a', .01, MADEIRA, 1).mais(caps((0, .2, 0), (.06, 2.0, 0), .022, .008), '#e3b06b', .01).mais(cone((.05, .1, 0), .03, .06, .06, .01, (0, 0, 90)), '#e0353f', .01); return [c]
@modelo
def boia():
    c = P('m', 260, passo=.014, ao=.1); c.mais(elip((0, 0, 0), .1), '#ffffff', .01).tinta(caixa((0, .1, 0), (1, .1, 1), .01), '#e0353f').mais(caps((0, .08, 0), (0, .2, 0), .015), '#33202c', .01); return [c]

@modelo
def peixe():  # frente para +Z, 0,9 m; a cor vem de cada espécie
    c = P('corpo', 900, passo=.022, ao=.3); c.mais(elip((0, 0, .08), (.13, .22, .36)), '#ffffff', .03).mais(elip((0, .2, 0), (.025, .12, .2)), '#e9e9f2', .04).mais(elip((0, -.18, .05), (.025, .08, .1)), '#e9e9f2', .03).tinta(elip((0, -.16, .1), (.2, .12, .34)), '#fff6e0', borda=.05)
    for l in (-1, 1): c.mais(elip((l * .11, .05, .28), (.035, .06, .055)), '#ffffff', .004).tinta(elip((l * .145, .05, .3), (.03, .032, .03)), '#2a1b38').mais(elip((l * .16, -.04, .06), (.02, .06, .1), (0, l * 30, 0)), '#e9e9f2', .01)
    r = P('rabo', 260, (0, 0, -.26), passo=.02, ao=.1); r.mais(elip((0, .1, -.42), (.022, .16, .1), (-35, 0, 0)), '#e9e9f2', .03).mais(elip((0, -.1, -.42), (.022, .16, .1), (35, 0, 0)), '#e9e9f2', .03); return [c, r]

# ---------- bichos ----------
def _pernas(xz, y, r, cor_, pe, alvo=260):
    r_ = []
    for i, (x, z) in enumerate(xz): p = P(f'perna{i}', alvo, (x, y, z), passo=.022); p.mais(caps((x, y, z), (x, r * .9, z + .01), r * 1.15, r * .85), cor_, .02).mais(elip((x, r * .7, z + r * .5), (r, r * .7, r * 1.25)), pe, .02); r_.append(p)
    return r_
@modelo
def caramelo():  # o vira-lata mais famoso do Brasil; frente para +Z, 0,75 m
    K, K2, B = '#d99a4a', '#b87832', '#f7e3bd'; c = P('corpo', 1500, passo=.026, ao=.5)
    c.mais(elip((0, .5, -.02), (.18, .19, .36)), K, .05).mais(elip((0, .54, .24), (.17, .19, .16)), K, .08).mais(elip((0, .47, .28), (.12, .15, .12)), B, .05).tinta(elip((0, .36, 0), (.12, .1, .3)), B, borda=.05).mais(toro((0, .66, .28), .145, .03, (60, 0, 0)), '#e0353f', .01).mais(elip((0, .57, .42), .04), OURO, .005)
    h = P('cabeca', 1700, (0, .72, .32), passo=.02, ao=.4); h.mais(elip((0, .86, .38), (.19, .18, .18)), K, .03).mais(elip((0, .79, .55), (.1, .085, .13)), B, .05).mais(elip((0, .84, .67), (.045, .035, .03)), '#33202c', .01).tinta(elip((0, .98, .5), (.035, .1, .08)), B, borda=.02)
    for l in (-1, 1): h.mais(elip((l * .085, .89, .53), (.035, .045, .025)), '#2a1b38', .004).tinta(elip((l * .078, .905, .556), .013), '#ffffff').mais(elip((l * .19, .93, .32), (.05, .13, .085), (0, 0, l * 32)), K2, .03)
    h.mais(elip((0, .715, .6), (.035, .02, .06)), '#f27a94', .01)
    r = P('rabo', 380, (0, .6, -.33), passo=.022); r.mais(caps((0, .6, -.33), (0, .78, -.5), .06, .05), K, .02).mais(caps((0, .78, -.5), (0, .95, -.46), .05, .035), B, .03)
    return [c, h, r] + _pernas([(-.1, .2), (.1, .2), (-.1, -.24), (.1, -.24)], .42, .055, K, B)
@modelo
def capivara():  # frente para +Z, 1,2 m, calma como ela só
    K, K2 = '#a8703f', '#8a5530'; c = P('corpo', 1900, passo=.04, ao=.6); c.mais(onda(elip((0, .58, -.08), (.33, .34, .56)), .012, 14), K, .06, CABELO, 1.2).mais(elip((0, .64, .34), (.27, .28, .25)), K, .1, CABELO, 1.2).tinta(elip((0, .3, 0), (.3, .14, .5)), '#c48a55', borda=.08)
    h = P('cabeca', 1700, (0, .82, .46), passo=.028, ao=.5); h.mais(elip((0, .95, .58), (.2, .2, .24)), K, .04, CABELO, 1.2).mais(caixa((0, .9, .82), (.13, .12, .13), .1), K2, .07).mais(elip((0, .97, .95), (.09, .045, .03)), '#4a2f22', .02)
    for l in (-1, 1): h.mais(elip((l * .17, 1.03, .7), (.03, .04, .045)), '#2a1b38', .005).mais(elip((l * .15, 1.15, .47), (.055, .07, .035)), K2, .02).tinta(elip((l * .05, .98, .98), .018), '#1f1420')
    h.mais(elip((0, 1.2, .56), (.11, .1, .11)), '#ff9a2e', .008).mais(elip((.03, 1.31, .56), (.06, .015, .03), (0, 30, 20)), '#5fae4a', .004)
    return [c, h] + _pernas([(-.18, .3), (.18, .3), (-.19, -.42), (.19, -.42)], .36, .085, K2, '#5d3a24')
@modelo
def arara():  # frente para +Z, 0,75 m
    c = P('corpo', 1500, passo=.022, ao=.4); c.mais(elip((0, .32, 0), (.13, .22, .14)), '#e0353f', .03).mais(elip((0, .56, .05), (.12, .125, .125)), '#e0353f', .05).mais(caps((0, .16, -.08), (0, -.32, -.24), .06, .02), '#2f7fd0', .04).mais(caps((.03, .14, -.06), (.05, -.2, -.2), .05, .02), '#ffd23f', .03)
    for l in (-1, 1): c.mais(elip((l * .09, .57, .12), (.045, .07, .055)), '#fffaf0', .01).mais(elip((l * .125, .58, .145), (.02, .028, .022)), '#2a1b38', .003).mais(caps((l * .05, .12, .04), (l * .05, .02, .08), .02), '#6b5a50', .01)
    c.mais(caps((0, .58, .16), (0, .5, .26), .055, .02), '#3a2a30', .02); r = [c]
    for l, n in ((-1, 'asaE'), (1, 'asaD')): a = P(n, 420, (l * .11, .42, 0), passo=.02); a.mais(elip((l * .16, .3, -.03), (.03, .2, .11), (8, 0, l * 6)), '#e0353f', .02).mais(elip((l * .17, .2, -.06), (.028, .17, .1), (12, 0, l * 6)), '#ffd23f', .02).mais(elip((l * .175, .08, -.1), (.026, .17, .085), (16, 0, l * 6)), '#2f7fd0', .02); r.append(a)
    return r
@modelo
def borboleta():  # asas brancas: a cor vem de cada uma
    c = P('corpo', 200, passo=.012, ao=.1); c.mais(caps((0, 0, -.1), (0, 0, .1), .022, .028), '#33202c', .01); r = [c]
    for l in (-1, 1): c.mais(caps((l * .01, .01, .1), (l * .06, .07, .19), .006), '#33202c', .004)
    for l, n in ((-1, 'asaE'), (1, 'asaD')): a = P(n, 260, (l * .02, 0, 0), passo=.014, ao=.05); a.mais(elip((l * .15, 0, .06), (.14, .01, .1), (0, l * -25, 0)), '#ffffff', .01).mais(elip((l * .11, 0, -.08), (.1, .01, .08), (0, l * 25, 0)), '#ffffff', .01).tinta(elip((l * .2, 0, .08), (.04, .05, .04)), '#ffe9a8'); r.append(a)
    return r
@modelo
def sapo():
    c = P('m', 900, passo=.02, ao=.4); c.mais(elip((0, .16, 0), (.2, .15, .22)), '#6fbf4a', .03).tinta(elip((0, .09, .14), (.16, .1, .14)), '#dff0a8', borda=.04)
    for l in (-1, 1): c.mais(elip((l * .1, .31, .1), .07), '#6fbf4a', .02).mais(elip((l * .1, .33, .14), (.05, .05, .04)), '#ffe58a', .003).tinta(elip((l * .1, .33, .18), (.022, .035, .03)), '#2a1b38').mais(elip((l * .2, .1, -.08), (.08, .1, .14)), '#5aa83c', .03).mais(elip((l * .2, .03, .14), (.06, .03, .1)), '#5aa83c', .02)
    c.tinta(caps((-.1, .2, .22), (.1, .2, .22), .012), '#3a6b2c'); return [c]

def fazer(n): return n, [dict(p.malha(), piv=p.piv) for p in M[n]()]

def exportar(M, fazer, base='modelos', nomes=None):
    aqui = os.path.dirname(os.path.abspath(__file__)); cache = os.environ.get('CACHE', f'/tmp/escultura{"" if base == "modelos" else "_" + base}.pkl')
    tudo = pickle.load(open(cache, 'rb')) if os.path.exists(cache) else {}
    nomes = nomes or list(M)
    with Pool(4) as pool:
        for n, r in pool.imap_unordered(fazer, nomes): tudo[n] = r; print(n, sum(len(x['F']) for x in r), flush=True)
    tudo = {k: v for k, v in tudo.items() if k in M}; pickle.dump(tudo, open(cache, 'wb'))
    bin_, json_ = os.path.join(aqui, f'../esculturas/{base}.bin'), os.path.join(aqui, f'../esculturas/{base}.json')
    blob = bytearray(); idx = {}
    if set(M) - set(tudo):  # sem tudo no cache: aproveita o arquivo pronto e troca (no fim) só os pedidos
        idx = json.load(open(json_)); blob = bytearray(open(bin_, 'rb').read()); tudo = {n: tudo[n] for n in nomes}
        velho = min([p['o'] for n in nomes if n in idx for p in idx[n]], default=len(blob)); resto = [p for n in idx if n not in nomes for p in idx[n]]
        if all(p['i'] < velho for p in resto): blob = blob[:velho]  # refeitos que já estavam no fim não deixam sobra
    for n in sorted(tudo):
        idx[n] = []
        for p in tudo[n]:
            V = p['V'] - np.array(p['piv']); e = float(np.abs(V).max()); nv = len(V); v = np.zeros(nv, dtype=[('p', '<i2', 4), ('n', 'i1', 4), ('c', 'u1', 4), ('t', 'u1', 4)])
            v['p'][:, :3] = np.round(V / e * 32767); v['n'][:, :3] = np.round(p['N'] * 127)
            v['c'][:, :3] = np.round(np.sqrt(p['C']) * 255); v['c'][:, 3] = np.round(p['AO'] * 255)
            T_ = p['T']; v['t'][:, 0] = np.where(T_ >= 100, T_ - 100, T_ % 20); v['t'][:, 2] = np.where(T_ >= 100, 0, T_ // 20); v['t'][:, 1] = np.clip(np.round(p['E'] * 25), 0, 255)
            while len(blob) % 4: blob += b'\0'
            o = len(blob); blob += v.tobytes(); oi = len(blob); blob += p['F'].astype('<u2').tobytes()
            idx[n].append(dict(n=p['nome'], o=o, v=nv, i=oi, f=len(p['F']) * 3, e=round(e, 5), p=[round(float(x), 4) for x in p['piv']]))
    open(bin_, 'wb').write(blob); json.dump(idx, open(json_, 'w'), separators=(',', ':'))
    print('total', len(blob) // 1024, 'KB', len(idx), 'modelos')

if __name__ == '__main__': exportar(M, fazer, 'modelos', sys.argv[1:])
