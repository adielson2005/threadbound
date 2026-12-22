"""Todos os modelos esculpidos do jogo -> ../dados/modelos.bin + modelos.json
uso: python3 modelos.py [nome ...]   (sem nomes: todos)"""
import sys, json, os, pickle
from multiprocessing import Pool
from escultor import *
M = {}
def modelo(f): M[f.__name__] = f; return f
def P(nome, alvo=2500, piv=(0, 0, 0), **k): p = Peca(nome, alvo, **k); p.piv = piv; return p
def botao(p, c, r, corB, g=(90, 0, 0), k=0.005):
    """botão costurado: disco com aba, 4 furos e linha em cruz"""
    c = np.array(c, float); R = rot(*g)
    p.mais(cone(c, r * .16, r, r, r * .1, g), corB, k).mais(toro(c + R @ [0, r * .14, 0], r * .84, r * .13, g), corB, k)
    for sx in (-1, 1):
        for sz in (-1, 1): p.tinta(elip(c + R @ [sx * r * .27, r * .16, sz * r * .27], r * .15), '#2a1a22')
    return p

CREME, TINTA, OURO, PELE, PELE2 = '#f6e6c4', '#33202c', '#f2b433', '#c98a5e', '#8a5636'

# ---------- inimigos ----------
@modelo
def retalho():
    c = P('corpo', 3200)
    c.mais(onda(elip((0, .52, 0), (.42, .46, .36)), .012, 9), '#7a4fa3', .05, CHITA, 1.6)
    c.mais(elip((0, .95, .02), (.33, .3, .3)), '#8f63bd', .14, LISO)
    for a in range(7):  # barra rasgada
        t = a / 7 * 6.283; c.mais(caps((np.sin(t) * .3, .3, np.cos(t) * .26), (np.sin(t) * .4, .03 + .05 * (a % 2), np.cos(t) * .34), .1, .045), ['#5d3885', '#e0653a', '#7a4fa3'][a % 3], .06, [LISO, XADREZ, CHITA][a % 3], 2)
    c.mais(caixa((.2, .62, .3), (.13, .12, .05), .03, (0, 32, 8)), '#e0653a', .03, XADREZ, 2)   # remendo
    c.mais(caps((-.12, 1.2, 0), (-.3, 1.44, -.06), .085, .03), '#8f63bd', .06).mais(caps((.12, 1.2, 0), (.34, 1.36, .02), .085, .03), '#e0653a', .06, LISTRA, 3)
    c.menos(caps((-.15, .83, .34), (.15, .83, .34), .03), .02, '#2a1230')                      # boca costurada
    for i in range(-2, 3): c.mais(caps((i * .065, .875, .3), (i * .065, .79, .32), .011), CREME, .005)
    botao(c, (-.13, .99, .29), .1, '#ffd23f', (82, -18, 0)); botao(c, (.14, 1.0, .285), .075, '#ff5a4d', (82, 20, 0))
    r = [c]
    for l, n in ((-1, 'bracoE'), (1, 'bracoD')):
        b = P(n, 700, (l * .36, .72, 0)); b.mais(caps((l * .36, .72, 0), (l * .62, .5, .1), .1, .075), '#7a4fa3', .04, LISTRA, 3).mais(elip((l * .68, .45, .13), .12), '#e0653a', .05)
        for i in range(3): b.mais(caps((l * .7, .43 + i * .05 - .05, .17), (l * .74, .42 + i * .07 - .07, .3), .036, .014), CREME, .02)
        r.append(b)
    return r

@modelo
def traca():
    c = P('corpo', 2200)
    c.mais(onda(elip((0, 0, -.12), (.2, .19, .36)), .012, 16), '#d8b98a', .04, TRICO, 4).mais(elip((0, .06, .22), (.23, .21, .2)), CREME, .07, TRICO, 4)
    c.mais(toro((0, .04, .1), .17, .09, (80, 0, 0)), '#f4e9d2', .05, TRICO, 4)
    for z, k in ((-.18, .2), (-.32, .165)): c.tinta(toro((0, 0, z), k * .95, .035, (90, 0, 0)), '#8a4b2c', LISO)
    for l in (-1, 1):
        c.mais(elip((l * .12, .1, .37), (.085, .1, .06)), '#b3123b', .01).tinta(elip((l * .1, .14, .43), .028), '#ffffff')
        c.mais(caps((l * .08, .24, .24), (l * .2, .42, .3), .018, .012), '#8a4b2c', .02).mais(elip((l * .21, .44, .31), .04), '#f08a3c', .02)
        for i in range(3): c.mais(caps((l * .1, -.1, .1 - i * .13), (l * .2, -.26, .14 - i * .13), .022, .012), '#8a4b2c', .02)
    r = [c]
    for l, n in ((-1, 'asaE'), (1, 'asaD')):
        a = P(n, 1100, (l * .1, .08, 0), passo=.014)
        a.mais(elip((l * .5, .1, .12), (.46, .022, .3), (0, l * -18, 0)), '#e9c27e', .05).mais(elip((l * .36, .08, -.24), (.32, .02, .24), (0, l * 24, 0)), '#d99a52', .05)
        a.tinta(cone((l * .62, .1, .14), .1, .17, .17), '#7b2d5b').tinta(cone((l * .62, .1, .14), .1, .1, .1), '#ffcf5c').tinta(cone((l * .62, .1, .14), .1, .045, .045), '#33202c').tinta(cone((l * .38, .1, -.27), .1, .09, .09), '#7b2d5b')
        r.append(a)
    return r

# ---------- moradores ----------
def rosto(c, y, z, pele, r=.05, dx=.13, boc=True, bochecha='#e8785e'):
    for l in (-1, 1):
        c.mais(elip((l * dx, y, z), (r, r * 1.25, r * .5)), '#241318', .006).tinta(elip((l * dx + .015, y + r * .5, z + r * .45), r * .34), '#ffffff').tinta(elip((l * (dx + .1), y - .1, z - .03), (.06, .045, .1)), bochecha, borda=.02)
    if boc: c.menos(toro((0, y - .06, z + .02), .075, .011, (90, 0, 0)), .008, '#7a2b33') if False else c.tinta(caps((-.05, y - .135, z), (.05, y - .135, z), .014), '#7a2b33')

@modelo
def celeste():
    c = P('corpo', 3600)
    c.mais(cone((0, .42, 0), .4, .56, .3, .1), '#d6325a', .05, CHITA, 1.1).mais(elip((0, .86, 0), (.33, .3, .27)), '#d6325a', .1, CHITA, 1.1)
    c.mais(toro((0, .07, 0), .52, .055), CREME, .03, RENDA, 2)
    c.mais(caixa((0, .5, .43), (.24, .3, .05), .05, (-14, 0, 0)), CREME, .04, XADREZ, 2).mais(caixa((0, .42, .5), (.13, .09, .04), .03, (-14, 0, 0)), '#3b8fc4', .02, BOLINHA, 3)
    c.mais(toro((0, 1.03, .0), .24, .1, (6, 0, 0), .7), '#f3b13c', .04, TRICO, 3).mais(caps((.05, 1.0, .24), (.12, .74, .33), .07, .04), '#f3b13c', .04, TRICO, 3)
    for l in (-1, 1): c.mais(elip((l * .17, .04, .14), (.1, .07, .16)), '#7a3b22', .02)
    h = P('cabeca', 3400, (0, 1.12, 0))
    h.mais(elip((0, 1.36, .02), (.3, .28, .27)), PELE2, .02).mais(elip((0, 1.45, -.07), (.32, .27, .29)), '#ece6ee', .02, TRICO, 3)
    h.mais(elip((0, 1.76, -.1), (.17, .15, .17)), '#ece6ee', .03, TRICO, 3).mais(caps((-.2, 1.84, -.02), (.2, 1.69, .02), .02), OURO, .01).mais(elip((-.22, 1.85, -.02), .045), '#d6325a', .01)
    for i in range(5): h.mais(elip((-.2 + i * .1, 1.55 + .03 * (2 - abs(i - 2)), .19), .075), '#ece6ee', .04, TRICO, 3)
    h.mais(elip((0, 1.32, .29), (.05, .045, .045)), PELE2, .03)
    rosto(h, 1.37, .27, PELE2, .034)
    for l in (-1, 1): h.mais(toro((l * .125, 1.365, .305), .082, .013, (84, 0, 0)), OURO, .003); h.mais(elip((l * .3, 1.33, .02), .055), PELE2, .02).mais(elip((l * .32, 1.25, .03), .03), OURO, .005)
    h.mais(caps((-.045, 1.375, .315), (.045, 1.375, .315), .011), OURO, .004)
    r = [c, h]
    for l, n in ((-1, 'bracoE'), (1, 'bracoD')):
        b = P(n, 800, (l * .3, .95, 0)); b.mais(elip((l * .34, .93, 0), .13), '#d6325a', .05, CHITA, 1.1).mais(caps((l * .36, .9, 0), (l * .46, .62, .12), .075, .06), PELE2, .03).mais(elip((l * .47, .57, .14), .08), PELE2, .03); r.append(b)
    return r

@modelo
def tome():
    c = P('corpo', 3400)
    am = '#f4b81c'
    c.mais(cone((0, .55, 0), .46, .46, .27, .08), am, .05).mais(elip((0, 1.02, 0), (.32, .22, .26)), am, .1)
    c.tinta(caixa((0, .5, .5), (.014, .6, .3), .01), '#b27a08'); c.tinta(toro((0, .16, 0), .45, .035), '#fff3b0')
    for y in (.4, .62, .84): botao(c, (.075, y, .47 - (y - .1) * .2), .045, '#2f6f9e', (78, 0, 0))
    for l in (-1, 1): c.mais(caixa((l * .22, .42, .37), (.1, .09, .05), .03, (-10, l * 28, 0)), am, .02).mais(caps((l * .17, .16, 0), (l * .17, .06, .02), .11), '#2c4a5e', .02).mais(elip((l * .17, .06, .1), (.12, .08, .19)), '#2c4a5e', .03)
    h = P('cabeca', 3400, (0, 1.15, 0))
    h.mais(elip((0, 1.4, .02), (.27, .27, .25)), PELE, .02).mais(elip((0, 1.24, .13), (.25, .2, .17)), '#f3efe6', .03, TRICO, 3).mais(caps((0, 1.2, .2), (0, 1.0, .27), .13, .05), '#f3efe6', .06, TRICO, 3)
    for l in (-1, 1): h.mais(caps((l * .02, 1.35, .29), (l * .16, 1.32, .25), .045, .02), '#f3efe6', .02, TRICO, 3).mais(caps((l * .07, 1.53, .24), (l * .17, 1.52, .21), .026, .018), '#f3efe6', .01)
    h.mais(elip((0, 1.41, .29), (.055, .05, .055)), '#d97b5c', .02); rosto(h, 1.45, .245, PELE, .032, .1, False)
    h.mais(elip((0, 1.6, -.01), (.29, .2, .28)), am, .02).mais(cone((0, 1.56, -.05), .025, .46, .4, .02, (-10, 0, 0)), am, .03).tinta(toro((0, 1.6, -.02), .28, .035), '#2f6f9e')
    r = [c, h]
    for l, n in ((-1, 'bracoE'), (1, 'bracoD')):
        b = P(n, 1000, (l * .28, 1.05, 0)); b.mais(caps((l * .3, 1.03, 0), (l * .44, .68, .12), .115, .1), am, .04).mais(elip((l * .455, .62, .14), .085), PELE, .03)
        if l > 0:  # lampião
            b.mais(cone((.46, .36, .17), .12, .085, .085, .02), '#ffe08a', .005).mais(cone((.46, .5, .17), .035, .11, .05, .015), '#2c4a5e', .005).mais(cone((.46, .23, .17), .03, .11, .11, .012), '#2c4a5e', .005).mais(toro((.46, .56, .17), .05, .01, (90, 0, 0)), '#2c4a5e', .004)
        r.append(b)
    return r

@modelo
def bento():
    c = P('corpo', 2400)
    c.mais(elip((0, .5, 0), (.21, .24, .18)), '#fff6e0', .04, LISTRA, 5).mais(elip((0, .33, 0), (.2, .14, .17)), '#2f7fb8', .03, LISO)
    for l in (-1, 1): c.mais(caps((l * .1, .3, 0), (l * .11, .13, 0), .075, .06), '#2f7fb8', .03).mais(caps((l * .11, .14, 0), (l * .11, .05, 0), .042), PELE2, .01).mais(elip((l * .115, .035, .05), (.06, .045, .1)), '#e0452f', .01).mais(caps((l * .1, .4, .14), (l * .09, .68, .1), .025), '#2f7fb8', .01)
    h = P('cabeca', 2800, (0, .7, 0))
    h.mais(elip((0, .9, 0), (.26, .25, .24)), PELE2, .02).mais(onda(elip((0, .99, -.04), (.27, .2, .25)), .012, 22), '#2a1712', .02, TRICO, 4)
    rosto(h, .89, .225, PELE2, .036, .095); h.mais(elip((0, .845, .245), (.03, .025, .03)), PELE2, .02)
    h.mais(elip((0, 1.05, -.02), (.25, .15, .24)), '#e0452f', .01, LISO).mais(elip((0, 1.02, .22), (.17, .025, .15), (12, 0, 0)), '#f2b433', .02)
    for l in (-1, 1): h.mais(elip((l * .26, .87, 0), .045), PELE2, .02)
    r = [c, h]
    for l, n in ((-1, 'bracoE'), (1, 'bracoD')):
        b = P(n, 600, (l * .18, .6, 0)); b.mais(caps((l * .19, .6, 0), (l * .28, .48, .02), .07, .055), '#fff6e0', .02, LISTRA, 5).mais(caps((l * .28, .48, .02), (l * .33, .36, .05), .04), PELE2, .01).mais(elip((l * .34, .33, .06), .05), PELE2, .02); r.append(b)
    return r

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
def agulha():  # na mão: empunhadura na origem, lâmina para +Y
    a = P('m', 1100, passo=.012)
    a.mais(caps((0, -.12, 0), (0, .2, 0), .032), '#d6325a', .008, LISTRA, 9).mais(caps((0, .2, 0), (0, 1.12, 0), .026, .006), '#dfe9f2', .01).mais(toro((0, -.2, 0), .062, .02, (90, 0, 0)), OURO, .01).mais(cone((0, .21, 0), .018, .075, .075, .01), OURO, .006)
    return [a]

@modelo
def tesoura():  # meia tesoura do Ravi
    a = P('m', 1700, passo=.016)
    a.mais(toro((0, -.2, 0), .13, .038, (90, 0, 0), 1), '#b3123b', .02).mais(caps((0, -.05, 0), (0, .22, 0), .042), '#b3123b', .03, LISTRA, 7)
    a.mais(caixa((.03, .86, 0), (.085, .66, .014), .012), '#c9d3de', .02).menos(caixa((.17, 1.2, 0), (.1, .7, .1), .01, (0, 0, 13)), .01, '#f4f8fc').mais(cone((0, .22, 0), .03, .075, .075, .012, (90, 0, 0)), OURO, .01)
    return [a]

@modelo
def mascara():  # presa à cabeça do Ravi (origem no centro da cabeça)
    a = P('m', 6000, passo=.0055)
    a.mais(elip((0, .02, .045), (.118, .15, .118)), '#efe3cf', .01, LISO).menos(elip((0, .0, -.06), (.2, .3, .125)), .008)
    a.tinta(caps((-.0, .2, .15), (.02, -.13, .17), .004), '#7a2b33')
    for i in range(6): a.tinta(caps((-.012, .12 - i * .045, .16), (.03, .112 - i * .045, .16), .0035), '#7a2b33')
    botao(a, (-.045, .035, .152), .036, '#b3123b', (90, -14, 0)); a.tinta(elip((.05, .035, .15), (.026, .017, .04)), '#1b1020').mais(elip((.05, .033, .143), .009), '#ff5a4d', .002)
    a.tinta(caps((-.04, -.055, .15), (.045, -.045, .15), .006), '#2a1230')
    return [a]

# ---------- cenário ----------
def janela(c, x, y, z, corJ, g=(0, 0, 0), e=1.0):
    R = rot(*g); o = np.array([x, y, z])
    c.mais(caixa(o, (.42 * e, .52 * e, .07), .05, g), corJ, .02).mais(caixa(o + R @ [0, 0, .035], (.31 * e, .41 * e, .06), .03, g), '#ffe9a8', .004)
    c.mais(caixa(o + R @ [0, 0, .06], (.03, .42 * e, .05), .01, g), corJ, .004).mais(caixa(o + R @ [0, .04, .06], (.33 * e, .03, .05), .01, g), corJ, .004)
    for l in (-1, 1): c.mais(caixa(o + R @ [l * .62 * e, 0, .02], (.17 * e, .5 * e, .05), .03, (g[0], g[1] + l * 14, g[2])), corJ, .01, LISTRA, 1.6)
    c.mais(caixa(o + R @ [0, -.6 * e, .13], (.46 * e, .09, .13), .05, g), '#a45a34', .02, MADEIRA, 1)
    for i in range(5): c.mais(elip(o + R @ [(-.34 + i * .17) * e, -.45 * e, .15], (.11, .1, .1)), ['#f25c7a', '#ffd23f', '#f58a3c'][i % 3], .03)

def casa(corP, corJ, corT, patP, w=1.9, h=1.45, d=1.7, chamine=True, toldo=None):
    c = P('m', 2600, ao=.9); D = P('det', 5200, passo=.036, ao=.4)
    c.mais(caixa((0, h * .5 + .1, 0), (w, h * .5 + .35, d), .28), corP, .1, patP, .5).mais(caixa((0, .12, 0), (w + .1, .3, d + .1), .14), '#c9a27a', .08, PEDRA, .6)
    c.mais(prisma((0, h + .3, 0), (w * .98, 1.35, d - .02), .1), corP, .1, patP, .5)
    # telhado de colcha, grosso e fofo
    n = np.degrees(np.arctan2(1.35, w))
    for l in (-1, 1): c.mais(caixa((l * (w * .5 + .1), h + 1.0, 0), (np.hypot(w, 1.35) * .5 + .28, .13, d + .32), .12, (0, 0, -l * n)), corT, .06, TELHA, .55)
    c.mais(caps((0, h + 1.75, -d - .3), (0, h + 1.75, d + .3), .17), corT, .06, TRICO, 1)
    D.mais(caixa((0, .85, d + .02), (.52, .92, .1), .1), corJ, .03).mais(caixa((0, .8, d + .08), (.4, .8, .08), .08), '#8a4a2a', .01, MADEIRA, .8).mais(elip((.27, .78, d + .18), .06), OURO, .004)
    c.mais(caixa((0, .06, d + .55), (.75, .1, .42), .07), '#c9a27a', .05, PEDRA, .6)
    janela(D, -1.18 * w / 1.9, 1.25, d + .02, corJ, e=.72); janela(D, 1.18 * w / 1.9, 1.25, d + .02, corJ, e=.72)
    for l in (-1, 1): janela(D, l * (w + .01), 1.25, 0, corJ, (0, l * 90, 0), .85)
    botao(D, (0, h + .95, d + .03), .3, corJ, (90, 0, 0), .02)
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
def farol():
    c = P('m', 5000, ao=1.0); D = P('det', 5000, passo=.045, ao=.4)
    for i in range(6):
        y = i * 1.75; r0 = 2.1 - i * .17; c.mais(cone((0, y + .9, 0), .95, r0, r0 - .17, .12), '#fff3df' if i % 2 == 0 else '#e0452f', .09, LISO if i % 2 == 0 else CHITA, .5)
    c.mais(cone((0, 10.75, 0), .16, 1.75, 1.75, .1), '#2f7fb8', .05); D.mais(toro((0, 11.65, 0), 1.6, .06), '#2f7fb8', .02)
    for i in range(12): t = i / 12 * 6.283; D.mais(caps((np.cos(t) * 1.6, 10.8, np.sin(t) * 1.6), (np.cos(t) * 1.6, 11.65, np.sin(t) * 1.6), .045), '#2f7fb8', .02)
    c.mais(cone((0, 11.7, 0), .85, .78, .78, .08), '#ffe58a', .02).mais(cone((0, 13.2, 0), .75, 1.35, .12, .1), '#e0653a', .05, TELHA, .5).mais(elip((0, 14.05, 0), .2), OURO, .05)
    c.mais(cone((0, .15, 0), .3, 2.6, 2.4, .12), '#c9a27a', .1, PEDRA, .5)
    D.mais(caixa((0, 1.0, 2.0), (.62, 1.05, .22), .14), '#2f7fb8', .04).mais(caixa((0, .92, 2.12), (.47, .9, .18), .1), '#8a4a2a', .01, MADEIRA, .7).mais(elip((.3, .9, 2.32), .06), OURO, .005)
    for y, a in ((4.2, 20), (7.2, -30)): R = rot(0, a, 0); r = 2.05 - y * .1; janela(D, *(R @ [0, y, r]), '#2f7fb8', (0, a, 0), .7)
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
def carretel():  # carretel gigante em pé: 2 m de altura
    c = P('m', 1500, ao=.6)
    for y in (.16, 1.84): c.mais(cone((0, y, 0), .16, 1.0, 1.0, .07), '#c98a52', .03, MADEIRA, .7)
    c.mais(cone((0, 1, 0), .72, .7, .7, .03), '#e0452f', .03, LISTRA, 0)
    for i in range(9): c.mais(toro((0, .4 + i * .15, 0), .7, .085), '#e0452f' if i % 3 else '#c93422', .03, TRICO, 1.5)
    return [c]

@modelo
def botaoAncora():  # botão flutuante onde a linha prende (de frente para +Z)
    c = P('m', 1700, ao=.3); botao(c, (0, 0, 0), .62, '#ffc62e', (90, 0, 0), .03); return [c]

@modelo
def tambor():  # trampolim: tambor de pano
    c = P('m', 2600, ao=.6)
    c.mais(cone((0, .42, 0), .42, 1.0, 1.12, .1), '#d6325a', .04, CHITA, .8).mais(toro((0, .84, 0), 1.08, .11), CREME, .03, TRICO, 1.6).mais(toro((0, .07, 0), 1.0, .09), CREME, .03, TRICO, 1.6)
    c.mais(cone((0, .84, 0), .06, 1.0, 1.0, .04), '#fff0d2', .02, BOLINHA, .9)
    for i in range(10): t = i / 10 * 6.283; u = t + .31; c.mais(caps((np.cos(t) * 1.1, .8, np.sin(t) * 1.1), (np.cos(u) * 1.03, .1, np.sin(u) * 1.03), .035), OURO, .01).mais(caps((np.cos(u) * 1.03, .1, np.sin(u) * 1.03), (np.cos(t + .628) * 1.1, .8, np.sin(t + .628) * 1.1), .035), OURO, .01)
    return [c]

@modelo
def novelo():  # raio 1
    c = P('m', 1500, ao=.3); c.mais(elip((0, 0, 0), .93), '#2f9fc4', .02, TRICO, 1.2)
    rr = np.random.default_rng(3)
    for i in range(16): c.mais(toro((0, 0, 0), .925, .07, tuple(rr.random(3) * 360)), ['#2f9fc4', '#4fb9d8', '#2787a8'][i % 3], .03, TRICO, 1.4)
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
    c.mais(cone((0, 1.95, 0), .3, .16, .12, .04), '#f1d9b0', .04).mais(elip((0, 2.45, 0), (.33, .3, .33)), '#e0653a', .05, TRICO, 1)
    for i in range(8): t = i / 8 * 6.283; botao(c, (np.cos(t) * 2.3, .36, np.sin(t) * 2.3), .17, ['#d6325a', '#2f7fb8', '#f3b13c', '#4fae7a'][i % 4], (90, 90 - np.degrees(t), 0), .01)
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
    for i in range(5): c.mais(elip((-1.1 + i * .55, 1.27, .62 + .1 * (i % 2)), .19), cs[i], .01, TRICO, 3)
    for i in range(4): c.mais(caixa((-1.0 + i * .62, .2 + .0, -.55), (.26, .2, .22), .08), cs[(i + 2) % 5], .02, [CHITA, XADREZ, BOLINHA, CHITA][i], 1.2)
    return [c]

@modelo
def poste():
    c = P('m', 900, ao=.4); c.mais(caps((0, 0, 0), (0, 2.9, 0), .1, .07), '#2c6f86', .02).mais(cone((0, .12, 0), .14, .26, .2, .06), '#2c6f86', .05).mais(caps((0, 2.85, 0), (.55, 3.05, 0), .055), '#2c6f86', .04)
    c.mais(elip((.62, 2.66, 0), (.24, .28, .24)), '#ffe58a', .004).mais(cone((.62, 2.94, 0), .07, .22, .06, .03), '#d6325a', .01).mais(cone((.62, 2.38, 0), .03, .1, .13, .02), '#d6325a', .01); return [c]

@modelo
def cerca():  # 3 m em x
    c = P('m', 1200, passo=.03, ao=.4)
    for i in range(6): x = -1.25 + i * .5; c.mais(caps((x, 0, 0), (x + .02 * (-1) ** i, .82 + .06 * (i % 2), 0), .105, .09), ['#fff0d2', '#f7a8b8', '#8fd3c8'][i % 3], .02, MADEIRA, 1)
    for y in (.28, .62): c.mais(caps((-1.5, y, -.02), (1.5, y + .02, -.02), .05), '#c98a52', .02, MADEIRA, 1)
    return [c]

@modelo
def alfineteiro():  # almofada de alfinetes (tomate)
    c = P('m', 1700, ao=.5)
    for i in range(8): t = i / 8 * 6.283; c.mais(elip((np.cos(t) * .42, .5, np.sin(t) * .42), (.5, .52, .5)), '#e0452f' if i % 2 else '#d13a28', .05, LISO)
    for i in range(6): t = i / 6 * 6.283; c.mais(caps((0, 1.0, 0), (np.cos(t) * .5, .9, np.sin(t) * .5), .08, .02), '#4fae7a', .04)
    for i, (x, z, k) in enumerate([(.3, .1, '#ffd23f'), (-.28, .3, '#4fb9d8'), (.05, -.38, '#fdf3f8'), (-.4, -.15, '#f7a8c6')]): c.mais(caps((x, .9, z), (x * 1.7, 1.55, z * 1.7), .018), '#dfe9f2', .003).mais(elip((x * 1.7, 1.6, z * 1.7), .085), k, .005)
    return [c]

@modelo
def tesourao():  # tesoura gigante fincada no chão
    c = P('m', 3400, ao=.8)
    for l in (-1, 1):
        c.mais(toro((l * .95, 5.6, 0), .72, .19, (90, 0, 0)), '#b3123b', .06).mais(caps((l * .55, 5.0, 0), (0, 3.4, 0), .2, .17), '#b3123b', .1).mais(caixa((-l * .32, 1.65, l * .06), (.24, 1.95, .06), .05, (0, 0, -l * 10)), '#cfd8e2', .03)
    c.mais(cone((0, 3.4, 0), .2, .24, .24, .05, (90, 0, 0)), OURO, .02); return [c]

@modelo
def pedra1():
    c = P('m', 900, ao=.6); c.mais(onda(elip((0, .35, 0), (.95, .62, .75)), .06, 2.4, 1), '#b9a6b8', .1, PEDRA, .5).mais(onda(elip((.75, .16, .35), (.45, .32, .4)), .04, 3, 2), '#a996ac', .12, PEDRA, .5); return [c]
@modelo
def pedra2():
    c = P('m', 480, ao=.8); c.mais(onda(caixa((0, .9, 0), (.75, 1.15, .65), .3, (6, 20, 8)), .08, 1.8, 5), '#b3a0b6', .1, PEDRA, .45).mais(onda(elip((-.8, .3, .35), (.55, .48, .5)), .05, 3, 6), '#c4b2c2', .15, PEDRA, .5); return [c]

@modelo
def tronco():  # árvore: copa em cartões (código); aqui o tronco
    c = P('m', 560, ao=.6)
    c.mais(caps((0, -.1, 0), (.12, 1.5, .05), .34, .22), '#96603c', .08, MADEIRA, .8).mais(caps((.12, 1.5, .05), (-.1, 2.9, 0), .22, .13), '#96603c', .1, MADEIRA, .8).mais(caps((.1, 1.7, .04), (.95, 2.6, .3), .13, .07), '#96603c', .1, MADEIRA, .8).mais(caps((0, 2.1, 0), (-.8, 2.9, -.35), .11, .06), '#96603c', .1, MADEIRA, .8)
    for i in range(5): t = i / 5 * 6.283 + .4; c.mais(caps((np.cos(t) * .18, .15, np.sin(t) * .18), (np.cos(t) * .68, -.08, np.sin(t) * .68), .15, .07), '#8a5636', .1, MADEIRA, .8)
    return [c]
@modelo
def coqueiro():
    c = P('m', 620, ao=.4)
    pts = [(0, -.1, 0), (.15, 1.2, 0), (.45, 2.5, 0), (.95, 3.8, 0), (1.6, 4.9, 0)]
    for i in range(4): c.mais(caps(pts[i], pts[i + 1], .25 - i * .035, .215 - i * .035), '#b98552', .06, LISTRA, 1.6)
    for i in range(4): t = i * 1.57; c.mais(elip((1.6 + np.cos(t) * .2, 4.78, np.sin(t) * .2), .17), '#6b4226', .02)
    return [c]

@modelo
def fuxico():  # a moeda: flor de retalho franzida
    c = P('m', 900, passo=.017, ao=.15)
    for i in range(9): t = i / 9 * 6.283; c.mais(elip((np.cos(t) * .15, np.sin(t) * .15, 0), (.1, .1, .055)), '#ff7a2e', .03, LISO)
    c.mais(elip((0, 0, 0), (.15, .15, .06)), '#ff9a3c', .04).mais(elip((0, 0, .02), (.07, .07, .07)), '#ffd23f', .012).mais(elip((0, 0, -.02), (.07, .07, .07)), '#ffd23f', .012); return [c]
@modelo
def coracao():
    c = P('m', 900, passo=.02, ao=.15)
    for l in (-1, 1): c.mais(caps((0, -.17, 0), (l * .12, .09, 0), .06, .14), '#ff3f5e', .04)
    c.mais(caps((-.02, .17, .1), (.0, -.2, .1), .008), '#fff'.replace('#fff', '#ffffff'), .003); return [c]
@modelo
def tenda():  # carretel quebrado: trono/pedestal do chefe
    c = P('m', 4200, ao=1)
    c.mais(cone((0, .35, 0), .35, 3.1, 3.1, .14), '#c98a52', .05, MADEIRA, .5).mais(cone((0, 2.2, 0), 1.7, 1.9, 1.75, .1), '#5d3885', .06, TRICO, .8)
    for i in range(9): c.mais(toro((0, .9 + i * .33, 0), 1.88, .17), '#7a4fa3' if i % 2 else '#5d3885', .06, TRICO, .8)
    c.mais(cone((0, 4.2, 0), .3, 2.7, 2.7, .12), '#c98a52', .05, MADEIRA, .5).menos(caixa((2.4, 4.6, 1.2), (1.2, .8, 1), .1, (0, 30, 24)), .1, '#a45a34'); return [c]


@modelo
def sombrinha():  # sombrinha de frevo: cabo na origem, copa em cima
    c = P('m', 2600, passo=.022, ao=.2)
    c.mais(caps((0, -.1, 0), (0, 1.0, 0), .022), '#fff6e0', .005).mais(elip((0, -.12, 0), .05), OURO, .01).mais(elip((0, 1.24, 0), .045), OURO, .01)
    c.mais(elip((0, .82, 0), (.86, .4, .86)), '#e0452f', .01).menos(elip((0, .74, 0), (.83, .41, .83)), .01).menos(caixa((0, .3, 0), (1.2, .5, 1.2), .01), .01)
    cs = ['#e0452f', '#ffc62e', '#2f7fb8', '#4fae7a']
    for i in range(8):
        a = (i + .5) / 8 * 360; n0 = rot(0, a - 22.5, 0) @ [1, 0, 0]; n1 = rot(0, a + 22.5, 0) @ [-1, 0, 0]
        f = lambda p, n0=n0, n1=n1: np.maximum(np.maximum(-(p @ n0), -(p @ n1)), .55 - p[:, 1])
        f.cx = (np.zeros(3), 1.); c.tinta(f, cs[i % 4], borda=.003)
    for i in range(16): t = i / 16 * 6.283; c.mais(elip((np.cos(t) * .8, .79, np.sin(t) * .8), .035), '#fff6e0', .015)
    c.mais(caps((0, .9, 0), (0, 1.2, 0), .02), OURO, .01); return [c]

@modelo
def almofada():  # plataforma: 3 x 3 m, topo em y=0
    c = P('m', 2600, ao=.5)
    c.mais(onda(caixa((0, -.38, 0), (1.5, .4, 1.5), .36), .02, 3), '#f7a8c6', .05, CHITA, .55)
    for x in (-1, 1): c.mais(caps((x * 1.42, -.38, -1.35), (x * 1.42, -.38, 1.35), .085), CREME, .03, TRICO, 1.5).mais(caps((-1.35, -.38, x * 1.42), (1.35, -.38, x * 1.42), .085), CREME, .03, TRICO, 1.5)
    for x in (-1, 1):
        for z in (-1, 1): c.mais(elip((x * 1.52, -.4, z * 1.52), .15), OURO, .05).mais(caps((x * 1.6, -.5, z * 1.6), (x * 1.66, -.95, z * 1.66), .06, .13), OURO, .04, LISTRA, 5)
    botao(c, (0, -.02, 0), .28, '#6b4aa0', (0, 0, 0), .06); return [c]

@modelo
def bau():
    c = P('corpo', 1900, ao=.5); t = P('tampa', 1500, (0, .55, -.4), ao=.4)
    c.mais(caixa((0, .3, 0), (.62, .3, .42), .07), '#c98a52', .02, MADEIRA, .8).mais(caixa((0, .56, 0), (.65, .045, .45), .03), OURO, .01).menos(caixa((0, .62, 0), (.53, .2, .33), .03), .02, '#5d3885')
    for l in (-1, 1): c.mais(caixa((l * .4, .3, 0), (.055, .31, .45), .02), OURO, .01)
    t.mais(cone((0, .58, 0), .62, .43, .43, .06, (0, 0, 90)), '#d6325a', .02, CHITA, .9).menos(caixa((0, .25, 0), (.8, .32, .6), .01), .01, '#5d3885')
    for l in (-1, 1): t.mais(toro((l * .4, .6, 0), .42, .045, (0, 0, 90), 1), OURO, .01)
    t.menos(caixa((0, .25, 0), (.8, .32, .6), .01), .01, '#5d3885'); botao(t, (0, .68, .43), .13, '#ffc62e', (90, 0, 0), .01); return [c, t]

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
def fio():  # o Fio de Cor: carretelzinho brilhante (cor trocada no jogo)
    c = P('m', 1200, passo=.022, ao=.2)
    for y in (-.36, .36): c.mais(cone((0, y, 0), .06, .32, .32, .03), OURO, .01)
    c.mais(cone((0, 0, 0), .32, .2, .2, .03), '#ffffff', .01)
    for i in range(6): c.mais(toro((0, -.25 + i * .1, 0), .21, .055), '#ffffff', .015)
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

def fazer(n): return n, [dict(p.malha(), piv=p.piv) for p in M[n]()]

if __name__ == '__main__':
    aqui = os.path.dirname(os.path.abspath(__file__)); cache = os.environ.get('CACHE', '/tmp/escultura.pkl')
    tudo = pickle.load(open(cache, 'rb')) if os.path.exists(cache) else {}
    nomes = sys.argv[1:] or list(M)
    with Pool(4) as pool:
        for n, r in pool.imap_unordered(fazer, nomes): tudo[n] = r; print(n, sum(len(x['F']) for x in r), flush=True)
    tudo = {k: v for k, v in tudo.items() if k in M}; pickle.dump(tudo, open(cache, 'wb'))
    blob = bytearray(); idx = {}
    for n in sorted(tudo):
        idx[n] = []
        for p in tudo[n]:
            V = p['V'] - np.array(p['piv']); e = float(np.abs(V).max()); nv = len(V); v = np.zeros(nv, dtype=[('p', '<i2', 4), ('n', 'i1', 4), ('c', 'u1', 4), ('t', 'u1', 4)])
            v['p'][:, :3] = np.round(V / e * 32767); v['n'][:, :3] = np.round(p['N'] * 127)
            v['c'][:, :3] = np.round(np.sqrt(p['C']) * 255); v['c'][:, 3] = np.round(p['AO'] * 255)
            v['t'][:, 0] = p['T']; v['t'][:, 1] = np.clip(np.round(p['E'] * 25), 0, 255)
            while len(blob) % 4: blob += b'\0'
            o = len(blob); blob += v.tobytes(); oi = len(blob); blob += p['F'].astype('<u2').tobytes()
            idx[n].append(dict(n=p['nome'], o=o, v=nv, i=oi, f=len(p['F']) * 3, e=round(e, 5), p=[round(float(x), 4) for x in p['piv']]))
    open(os.path.join(aqui, '../dados/modelos.bin'), 'wb').write(blob); json.dump(idx, open(os.path.join(aqui, '../dados/modelos.json'), 'w'), separators=(',', ':'))
    print('total', len(blob) // 1024, 'KB', len(idx), 'modelos')
