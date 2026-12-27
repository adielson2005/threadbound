"""Modelos do Capítulo 3, Sertão do Vento -> ../esculturas/sertao.bin + sertao.json
uso: python3 sertao.py [nome ...]   (mesma ferramenta de modelos.py)"""
import sys
from modelos import *
from modelos import _pernas
R3 = {}
def modelo(f): R3[f.__name__] = f; return f
# camadas novas das texturas (ver estampas.py): 100 + número
CASCA, ROCHA, REBOCO, TAIPA, COURO, CORDEL, RACHADO, BARRANCO = 119, 120, 121, 123, 124, 125, 129, 131
OCRE, BARRO, TERRA, CAL, VERDE, VERDE2, PAPEL, TINTA = '#d99a58', '#c27848', '#a85f3a', '#fff3dc', '#5f9a58', '#7fb866', '#f7ead0', '#2a2440'

def extr(forma, z, e, raio=.04):
    """placa recortada: forma(x, y) é a distância no plano; z é o meio, e a meia espessura"""
    def f(p): d = forma(p[:, 0], p[:, 1]); w = np.stack([d + raio, np.abs(p[:, 2] - z) - e + raio], 1); return (np.linalg.norm(np.maximum(w, 0), axis=1) + np.minimum(w.max(1), 0) - raio) * .8
    return f
def env(f, c, r): f.cx = (np.array(c, float), float(r)); return f
cx2 = lambda x, y, X, Y, a, b: np.maximum(np.abs(x - X) - a, np.abs(y - Y) - b)
ci2 = lambda x, y, X, Y, r: np.hypot(x - X, y - Y) - r
lo2 = lambda x, y, X, Y, a, b: (np.abs(x - X) / a + np.abs(y - Y) / b - 1) * min(a, b) * .7
mi = lambda *a: np.minimum.reduce(a)

# ---------- casas de platibanda: a fachada é um recorte pintado, cada família faz a sua ----------
def fachada(tipo, w, h):
    f = _fachada(tipo, w, h); return lambda x, y: np.maximum(f(x, y), -.15 - y)
def _fachada(tipo, w, h):
    if tipo == 0: return lambda x, y: mi(cx2(x, y, 0, h * .5, w, h * .5 + .75), cx2(x, y, 0, h * .5, w * .62, h * .5 + 1.2), cx2(x, y, 0, h * .5, w * .28, h * .5 + 1.62))
    if tipo == 1: return lambda x, y: mi(cx2(x, y, 0, h * .5, w, h * .5 + .8), ci2(x, y, 0, h + .75, .95), ci2(x, y, -w + .42, h + .82, .42), ci2(x, y, w - .42, h + .82, .42))
    if tipo == 2: return lambda x, y: mi(cx2(x, y, 0, h * .5, w, h * .5 + .7), lo2(x, y, 0, h + .7, w * .8, 1.25), cx2(x, y, -w + .22, h * .5, .22, h * .5 + 1.25), cx2(x, y, w - .22, h * .5, .22, h * .5 + 1.25))
    return lambda x, y: mi(cx2(x, y, 0, h * .5, w, h * .5 + .9), cx2(x, y, 0, h * .5, w * .74, h * .5 + 1.35), ci2(x, y, 0, h + 1.35, .8))
def porta(D, x, z, corJ, e=1.0, h=.95):
    D.mais(caixa((x, h, z), (.56 * e, h + .08, .1), .05), CAL, .02).mais(caixa((x, h - .04, z + .05), (.44 * e, h - .04, .08), .03), corJ, .01, MADEIRA, .9).menos(caixa((x, h, z + .15), (.012, h, .05), .004), .01)
    for l in (-1, 1): D.mais(caixa((x + l * .22 * e, h + .42, z + .12), (.13 * e, .28, .03), .02), CAL, .01).mais(caixa((x + l * .22 * e, h - .42, z + .12), (.13 * e, .28, .03), .02), CAL, .01)
    D.mais(elip((x + .07, h, z + .16), .045), OURO, .004)
def janelao(D, x, y, z, corJ, g=(0, 0, 0), e=1.0):
    R = rot(*g); o = np.array([x, y, z]); D.mais(caixa(o, (.5 * e, .6 * e, .07), .04, g), CAL, .02).mais(caixa(o + R @ [0, 0, .03], (.4 * e, .5 * e, .06), .02, g), '#ffe2a0', .004, LUZ)
    for l in (-1, 1): D.mais(caixa(o + R @ [l * .66 * e, 0, .1], (.2 * e, .5 * e, .035), .02, (g[0], g[1] - l * 38, g[2])), corJ, .01, MADEIRA, 1.2)
    D.mais(caixa(o + R @ [0, -.64 * e, .1], (.56 * e, .06, .14), .03, g), CAL, .02)
def platibanda(corP, corJ, corF, corO, tipo, w=2.4, h=2.6, d=2.1):
    c, D = P('m', 3200, passo=.06, ao=.9), P('det', 5600, passo=.04, ao=.4); F_ = fachada(tipo, w, h); T_ = h + 1.7
    c.mais(caixa((0, h * .5, -.1), (w - .08, h * .5 + .1, d), .08), corP, .04, TAIPA, .5).mais(caixa((0, h + .22, -.35), (w - .02, .1, d + .15), .05, (9, 0, 0)), '#c9603f', .03, TELHA, .6)
    c.mais(env(extr(F_, d, .13), (0, h * .7, d), np.hypot(w, T_ * .6)), corF, .03, REBOCO, .5)
    D.mais(env(extr(lambda x, y: np.maximum(np.maximum(F_(x, y) - .035, -(F_(x, y) + .13)), h + .2 - y), d, .17, .03), (0, h + .8, d), w * 1.12), CAL, .01)  # moldura do alto
    c.mais(caixa((0, .3, -.1), (w - .03, .42, d + .05), .05), corO, .012, REBOCO, .5).mais(caixa((0, .3, d), (w + .02, .42, .155), .04), corO, .012, REBOCO, .5)  # rodapé
    c.mais(caixa((0, h + .06, d + .1), (w + .06, .09, .13), .04), CAL, .02).mais(caixa((0, .02, .3), (w + .3, .14, d + .75), .08), '#caa078', .04, PEDRA, .6)
    # enfeites geométricos em relevo no alto da fachada
    z = d + .13
    if tipo == 0:
        D.mais(env(extr(lambda x, y: lo2(x, y, 0, h + .85, .5, .5), z, .07), (0, h + .85, z), .6), corO, .01).mais(env(extr(lambda x, y: lo2(x, y, 0, h + .85, .24, .24), z + .06, .06), (0, h + .85, z), .4), CAL, .01)
        for l in (-1, 1): D.mais(caixa((l * 1.15, h + .55, z), (.42, .05, .06), .02), corO, .01).mais(caixa((l * 1.15, h + .38, z), (.42, .05, .06), .02), corO, .01)
    elif tipo == 1:
        D.mais(cone((0, h + .85, z), .07, .42, .42, .03, (90, 0, 0)), '#ffd257', .01)
        for i in range(9): t = i / 8 * np.pi; D.mais(caps((np.cos(t) * .5, h + .85 + np.sin(t) * .5, z), (np.cos(t) * .76, h + .85 + np.sin(t) * .76, z), .055), '#ffd257', .01)
        for l in (-1, 1): D.mais(cone((l * (w - .42), h + .82, z), .07, .2, .2, .03, (90, 0, 0)), corO, .01)
    elif tipo == 2:
        for i in range(5): x = (i - 2) * .52; D.mais(env(extr(lambda a, b, x=x, i=i: lo2(a, b, x, h + .52, .2, .3 + (.34 if i == 2 else 0)), z, .07), (x, h + .5, z), .75), [corO, '#ffd257'][i % 2], .01)
    else:
        for i in range(3): D.mais(env(extr(lambda a, b, i=i: np.maximum(np.abs(ci2(a, b, 0, h + .55, .85 - i * .26)) - .06, -(b - h - .55)), z, .06), (0, h + .8, z), 1.0), [corO, '#ffd257', CAL][i], .01)
    porta(D, 0, d + .08, corJ); janelao(D, -1.45 * w / 2.4, 1.45, d + .13, corJ, e=.8); janelao(D, 1.45 * w / 2.4, 1.45, d + .13, corJ, e=.8)
    for l in (-1, 1): janelao(D, l * (w - .06), 1.45, -.3, corJ, (0, l * 90, 0), .8)
    return [c, D]
@modelo
def platA(): return platibanda('#f2b48a', '#2f7fa8', '#ff9d6b', '#e2503c', 0)
@modelo
def platB(): return platibanda('#a8d8d0', '#c23a5a', '#58bcb8', '#2f6f9a', 1, 2.3, 2.5, 2.0)
@modelo
def platC(): return platibanda('#f6d98c', '#5a4aa0', '#ffcb4a', '#d6407a', 2, 2.6, 2.4, 2.1)
@modelo
def platD(): return platibanda('#e8b0c0', '#2f8a6a', '#f27fa0', '#7a4fb0', 3, 2.2, 2.7, 2.0)
@modelo
def casaZefa():  # a gráfica de cordel: fachada larga, toldo de couro, livro aberto no alto
    c, D = platibanda('#dfe3f2', '#3a4fae', '#6f86d8', '#2b3f8f', 0, 3.1, 2.9, 2.4)
    D.mais(caixa((-.62, 4.35, 2.62), (.62, .46, .07), .05, (0, 14, 5)), PAPEL, .02, CORDEL, .5).mais(caixa((.62, 4.35, 2.62), (.62, .46, .07), .05, (0, -14, -5)), PAPEL, .02, CORDEL, .5).mais(caps((0, 3.95, 2.72), (0, 4.8, 2.72), .06), '#c2442e', .02)
    D.mais(caixa((0, 2.42, 3.25), (2.5, .05, .7), .04, (20, 0, 0)), '#a8623a', .02, COURO, .5)
    for l in (-1, 1): D.mais(caps((l * 2.3, 0, 3.8), (l * 2.3, 2.25, 3.8), .08), '#8f5d38', .02, MADEIRA, 1)
    for i in range(11): D.mais(caps((-2.4 + i * .48, 2.18, 3.9), (-2.4 + i * .48, 1.98, 3.92), .035, .02), '#7c4428', .01)
    return [c, D]

# ---------- plantas ----------
def coluna(c, a, b, r, cor1=VERDE, cor2='#3f7a4a', n=8):
    """tronco de cacto com gomos"""
    a, b = np.array(a, float), np.array(b, float); ab = b - a; L = np.linalg.norm(ab); u = ab / L; v = np.cross(u, [0, 0, 1.] if abs(u[2]) < .9 else [1., 0, 0]); v /= np.linalg.norm(v); w = np.cross(u, v)
    def f(p): q = p - a; t = np.clip(q @ u, 0, L); d = q - t[:, None] * u; g = np.arctan2(d @ w, d @ v); return (np.linalg.norm(d, axis=1) - r * (1 + .13 * np.cos(g * n))) * .85
    def s(p): q = p - a; t = np.clip(q @ u, 0, L); d = q - t[:, None] * u; g = np.arctan2(d @ w, d @ v); return .5 + np.cos(g * n)
    f.cx = ((a + b) / 2, L / 2 + r * 1.15); c.mais(f, cor1, .06)
    return lambda p: np.maximum(s(p) * .06, f(p) - .04)
@modelo
def mandacaru():  # 4,6 m; a segunda peça são as flores, que só abrem depois da chuva
    c, F_ = P('m', 2600, passo=.05, ao=.5), P('flor', 1100, passo=.035, ao=.2); pt = []; tp = []
    for a, b, r in (((0, -.3, 0), (.05, 4.3, 0), .3), ((0, 1.3, 0), (.95, 1.55, .1), .2), ((.95, 1.55, .1), (1.05, 3.3, .1), .23), ((0, 1.9, 0), (-.9, 2.1, -.1), .19), ((-.9, 2.1, -.1), (-1.0, 3.7, -.1), .22), ((0, 2.5, 0), (.12, 2.7, .75), .16), ((.12, 2.7, .75), (.14, 3.9, .8), .19)):
        pt.append(coluna(c, a, b, r)); 
        if b[1] - a[1] > 1: tp.append((np.array(b) + [0, r, 0], r))
    for f in pt: c.tinta(f, '#3d7a4c', borda=.02)
    g = np.random.default_rng(3)
    for o, r in tp:
        for i in range(3):
            t = i * 2.09 + g.random(); q = o + [np.cos(t) * r * .8, -.12, np.sin(t) * r * .8]; e = np.array([np.cos(t) * .5, .75, np.sin(t) * .5]); F_.mais(caps(q, q + e * .2, .05, .06), '#8fbf6a', .02)
            for k in range(6): h = k * 1.047; F_.mais(elip(q + e * .26 + np.array([np.cos(h) * .1, .03, np.sin(h) * .1]), (.085, .05, .085)), '#fff6ea', .02)
            F_.mais(elip(q + e * .3, .05), '#ffd257', .01)
    return [c, F_]
@modelo
def xiquexique():  # moita de cactos finos, 1,5 m
    c, F_ = P('m', 1700, passo=.034, ao=.5), P('flor', 500, passo=.028, ao=.2); pt = []; g = np.random.default_rng(6)
    for i in range(8): t = i * .785 + g.random() * .4; r = .16 + .26 * (i % 2); h = .75 + g.random() * .7; b = (np.cos(t) * r * 2.4, h, np.sin(t) * r * 2.4); pt.append(coluna(c, (np.cos(t) * r * .7, -.1, np.sin(t) * r * .7), b, .1, '#79ab62', n=6)); F_.mais(elip(np.array(b) + [0, .11, 0], (.075, .06, .075)), '#ff7fa8', .02)
    for f in pt: c.tinta(f, '#4c8450', borda=.015)
    return [c, F_]
@modelo
def coroaFrade():  # cacto redondo de chapéu vermelho
    c = P('m', 900, passo=.026, ao=.4); f = coluna(c, (0, .16, 0), (0, .3, 0), .36, '#6fa85c', n=12); c.tinta(f, '#3f7a4a', borda=.015).mais(cone((0, .74, 0), .13, .22, .17, .07), '#e0483c', .03).mais(elip((0, .86, 0), (.17, .07, .17)), '#ff7a5c', .03); return [c]
@modelo
def palma():  # palma: raquetes umas em cima das outras, 1,7 m
    c, F_ = P('m', 1500, passo=.034, ao=.5), P('flor', 500, passo=.028, ao=.2)
    for x, y, z, r, ry, rz in ((0, .42, 0, .42, 10, 0), (.32, 1.02, .05, .34, 30, -28), (-.3, 1.05, 0, .36, -20, 24), (.55, 1.5, .1, .26, 50, -20), (-.55, 1.58, .02, .27, -50, 22), (.02, 1.3, .06, .3, 80, 4)): c.mais(elip((x, y, z), (r * .78, r * 1.05, .09), (0, ry, rz)), ['#6fae62', '#83bd6c'][int(y * 10) % 2], .03); F_.mais(elip((x + rz * -.004, y + r * 1.05, z), (.07, .08, .07)), '#ff8a3c', .02)
    return [c, F_]
@modelo
def galhoSeco():  # árvore da caatinga sem folhas, 4 m
    c = P('m', 2200, passo=.05, ao=.4); g = np.random.default_rng(12); c.mais(caps((0, -.3, 0), (.15, 1.2, .05), .26, .19), '#b9a590', .05, CASCA, 1.2)
    def ram(p, d, L, r, n):
        d = d / np.linalg.norm(d); q = p + d * L; c.mais(caps(p, q, r, r * .7), '#c9b69e' if n < 2 else '#b9a590', r * .8, CASCA, 1.4)
        if n: [ram(q, d + g.normal(size=3) * [.75, .35, .75], L * .74, r * .66, n - 1) for _ in range(2)]
    for i in range(4): t = i * 1.57 + .3; ram(np.array([.15, 1.15, .05]), np.array([np.cos(t) * .8, 1, np.sin(t) * .8]), .85, .13, 3)
    return [c]

# ---------- pedra ----------
def paredao(c, x, z, r, h, g, corA=BARRO, corB=OCRE):
    """pilar de arenito em camadas"""
    y = 0
    while y < h: e = .55 + g.random() * .5; k = 1 + .10 * np.sin(y * 2.1) + g.random() * .12; c.mais(onda(cone((x + g.random() * .16, y + e * .5, z + g.random() * .16), e * .62, r * k, r * k * (.93 + .1 * g.random()), .22), .06, 1.5, int(g.integers(99))), [corA, corB, '#d08a52'][int(g.integers(3))], .16, BARRANCO, .3); y += e
@modelo
def pilarRocha():  # 8 m, topo plano em y=8
    c = P('m', 3200, passo=.11, ao=1.2); g = np.random.default_rng(1); paredao(c, 0, 0, 2.2, 7.4, g); c.mais(onda(cone((0, 7.68, 0), .32, 2.5, 2.35, .2), .05, 1.4, 2), OCRE, .2, ROCHA, .3)
    for i in range(7): t = i * .9; c.mais(onda(elip((np.cos(t) * 2.5, .2, np.sin(t) * 2.5), (.8, .55, .7)), .07, 2, i), TERRA, .3, ROCHA, .4)
    return [c]
@modelo
def chapeuPedra():  # pedra do chapéu: pé fino e tampo largo, topo em y=5
    c = P('m', 3000, passo=.1, ao=1.2); g = np.random.default_rng(8); paredao(c, 0, 0, 1.05, 3.9, g); c.mais(onda(cone((0, 4.45, 0), .5, 2.6, 3.1, .3), .1, 1.0, 4), OCRE, .5, BARRANCO, .3).mais(onda(cone((0, 4.8, 0), .2, 3.0, 2.7, .15), .04, 1.2, 6), '#e6ad6c', .2, ROCHA, .3)
    for i in range(5): t = i * 1.26 + .4; c.mais(onda(elip((np.cos(t) * 1.4, .1, np.sin(t) * 1.4), (.7, .5, .6)), .06, 2, i), TERRA, .3, ROCHA, .4)
    return [c]
@modelo
def lajedo():  # laje de pisar: raio 1,7, topo em y=0
    c = P('m', 1300, passo=.065, ao=.7); c.mais(onda(cone((0, -.42, 0), .42, 1.25, 1.75, .16), .06, 1.8, 3), OCRE, .05, ROCHA, .4).mais(onda(elip((0, -1.0, 0), (1.0, .8, 1.0)), .1, 1.8, 7), BARRO, .3, BARRANCO, .4); return [c]
@modelo
def arcoPedra():  # arco natural: vão de 6 m, topo plano a 6,2 m
    c = P('m', 5200, passo=.12, ao=1.2)
    for i in range(13): t = i / 12 * np.pi; c.mais(onda(elip((np.cos(t) * 4.5, np.sin(t) * 5.3 - .4, np.sin(i * 1.7) * .25), (1.3, 1.1, 1.45)), .11, 1.5, i), [BARRO, OCRE, '#d08a52'][i % 3], .5, BARRANCO, .3)
    c.mais(caixa((0, 5.85, 0), (2.4, .32, 1.15), .2), '#e6ad6c', .4, ROCHA, .3)
    for l in (-1, 1): c.mais(onda(elip((l * 4.6, .0, .3), (1.9, 1.1, 1.8)), .12, 1.4, 3 + l), TERRA, .5, ROCHA, .3)
    return [c]
@modelo
def rochaSertao():  # blocos lascados de arenito, com areia juntada por cima
    c = P('m', 2200, passo=.06, ao=.7); a = rocha((0, .42, 0), (1.36, .95, 1.08), 41, 16, .28, .05); b = rocha((.98, .18, .42), (.76, .6, .7), 17, 14, .3); d = rocha((-.94, .12, .34), (.6, .48, .54), 23, 13, .3)
    c.mais(onda(a, .035, 3, 5), OCRE, .04, ROCHA, .4).mais(onda(b, .02, 5, 9), BARRO, .04, ROCHA, .5).mais(d, TERRA, .04, ROCHA, .5)
    c.mais(coberta(a, .98, .03, .14, 2.6, 3), '#f0cf96', .03).mais(coberta(b, .5, .025, .08, 4, 6), '#f0cf96', .02); return [c]
@modelo
def mesaLonge():  # chapadas do horizonte
    c = P('m', 1100, passo=.045, ao=.6); c.mais(onda(cone((0, .24, 0), .3, .95, .62, .08), .03, 4, 2), '#c98560', .05).mais(onda(cone((.75, .13, .2), .2, .6, .36, .06), .03, 4, 5), '#d69a70', .06)
    c.tinta(caixa((0, .44, 0), (3, .05, 3), .01), '#e6b484', borda=.02).tinta(caixa((0, .24, 0), (3, .035, 3), .01), '#b06a4c', borda=.02); return [c]

# ---------- coisas da cidade ----------
@modelo
def cataventoAgua():  # catavento de puxar água, 8,5 m; a roda gira
    c, r = P('m', 3400, passo=.045, ao=.4), P('roda', 2600, (0, 7.6, .55), passo=.045, ao=.4); Z_ = '#8fa0b0'
    for i in range(4):
        x, z = (1 if i in (0, 1) else -1), (1 if i in (0, 3) else -1); n = [(1, 1), (1, -1), (-1, -1), (-1, 1)][(i + 1) % 4]; c.mais(caps((x * 1.25, -.4, z * 1.25), (x * .18, 7.3, z * .18), .09, .06), '#9a6a44', .02, MADEIRA, 1)
        for k in range(4): A = lambda y: 1.25 - (y + .4) / 7.7 * 1.07; y0, y1 = .6 + k * 1.6, 2.2 + k * 1.6; c.mais(caps((x * A(y1), y1, z * A(y1)), (n[0] * A(y1), y1, n[1] * A(y1)), .055), '#b07c50', .01, MADEIRA, 1).mais(caps((x * A(y0), y0, z * A(y0)), (n[0] * A(y1), y1, n[1] * A(y1)), .046), '#b07c50', .01, MADEIRA, 1)
    c.mais(elip((0, 7.55, 0), (.24, .24, .42)), Z_, .05).mais(caps((0, 7.6, -.3), (0, 7.7, -2.0), .05), Z_, .02).mais(caixa((0, 7.8, -2.4), (.03, .5, .55), .02), '#e2503c', .02).tinta(caixa((0, 7.8, -2.4), (.1, .14, .6), .01), CAL)
    r.mais(cone((0, 7.6, .55), .1, .24, .24, .04, (90, 0, 0)), '#ffd257', .02).mais(toro((0, 7.6, .55), 1.0, .035, (90, 0, 0)), Z_, .01).mais(toro((0, 7.6, .55), 1.62, .04, (90, 0, 0)), Z_, .01)
    for i in range(14): t = i / 14 * 6.283; r.mais(caixa((np.cos(t) * 1.12, 7.6 + np.sin(t) * 1.12, .55), (.6, .17, .022), .015, None), Z_, .001) if False else r.mais(env((lambda t: lambda p: (lambda u, v, w: np.maximum(np.maximum(np.abs(u - 1.12) - .56, np.abs(v) - .07 - .11 * np.clip(u, 0, 2) * .8), np.abs(w - v * .5) - .025) * .8)((p[:, 0]) * np.cos(t) + (p[:, 1] - 7.6) * np.sin(t), -(p[:, 0]) * np.sin(t) + (p[:, 1] - 7.6) * np.cos(t), p[:, 2] - .55))(t), (np.cos(t) * 1.12, 7.6 + np.sin(t) * 1.12, .55), .75), [CAL, '#e2503c'][i % 2], .01)
    return [c, r]
@modelo
def porteira():  # entrada da cidade: dois mourões, travessa e caveira de boi; vão de 4,4 m
    c = P('m', 3000, passo=.05, ao=.5)
    for l in (-1, 1): c.mais(caps((l * 2.5, -.5, 0), (l * 2.42, 4.2, 0), .27, .21), '#9a6a44', .04, CASCA, .8).mais(onda(elip((l * 2.5, .05, 0), (.6, .35, .55)), .05, 2.5, 2 + l), OCRE, .1, ROCHA, .6)
    c.mais(caps((-3.1, 3.9, 0), (3.1, 4.0, 0), .2, .17), '#a8764c', .04, CASCA, .8).mais(caixa((0, 3.05, 0), (1.75, .42, .07), .04), '#c08a58', .02, MADEIRA, .7)
    for l in (-1, 1): c.mais(caps((l * 1.4, 3.4, 0), (l * 1.4, 3.9, 0), .03), '#e9d3a2', .01)
    c.mais(elip((0, 4.5, .16), (.3, .28, .24)), CAL, .06).mais(elip((0, 4.18, .3), (.17, .3, .15), (-14, 0, 0)), CAL, .1)
    for l in (-1, 1): c.mais(caps((l * .2, 4.62, .1), (l * .75, 4.72, .1), .1, .07), CAL, .05).mais(caps((l * .75, 4.72, .1), (l * 1.0, 5.15, .14), .07, .02), '#e8d8b4', .04).menos(elip((l * .14, 4.46, .38), (.075, .09, .1)), .02, '#4a3040').menos(elip((l * .055, 4.0, .42), (.03, .05, .06)), .01, '#4a3040')
    return [c]
@modelo
def posteSertao():  # lampião pendurado num galho torto, 3,2 m
    c = P('m', 1300, passo=.035, ao=.4); c.mais(caps((0, -.5, 0), (-.08, 1.6, 0), .11, .09), '#9a6a44', .03, CASCA, 1.2).mais(caps((-.08, 1.6, 0), (.12, 2.95, 0), .09, .07), '#9a6a44', .05, CASCA, 1.2).mais(caps((.12, 2.95, 0), (.78, 3.1, 0), .07, .045), '#9a6a44', .05, CASCA, 1.2).mais(caps((.72, 3.1, 0), (.72, 2.8, 0), .018), '#5a4a50', .005)
    c.mais(cone((.72, 2.76, 0), .08, .2, .07, .02), '#c2442e', .01).mais(elip((.72, 2.5, 0), (.15, .2, .15)), '#ffdc90', .01, LUZ).mais(cone((.72, 2.27, 0), .06, .14, .18, .02), '#c2442e', .01)
    for i in range(4): t = i * 1.57 + .78; c.mais(caps((.72 + np.cos(t) * .17, 2.3, np.sin(t) * .17), (.72 + np.cos(t) * .15, 2.72, np.sin(t) * .15), .014), '#5a4a50', .004)
    return [c]
@modelo
def varalCordel():  # folhetos pendurados na corda, 3,4 m em x
    c = P('m', 2300, passo=.034, ao=.3)
    for l in (-1, 1): c.mais(caps((l * 1.75, -.3, 0), (l * 1.7, 2.1, 0), .075, .06), '#9a6a44', .02, MADEIRA, 1)
    for y0 in (1.95, 1.2):
        Y = lambda x: y0 - .13 * (1 - (x / 1.7) ** 2)
        for i in range(8): a, b = -1.7 + i * .425, -1.7 + (i + 1) * .425; c.mais(caps((a, Y(a), 0), (b, Y(b), 0), .016), '#e9d3a2', .004)
        for i in range(6): x = -1.4 + i * .56; c.mais(caixa((x, Y(x) - .3, .02 * (-1) ** i), (.19, .28, .02), .012, (0, 0, (i * 37 % 11) - 5)), [PAPEL, '#ffc9d4', '#cfe6ff', '#ffe08a', '#c9f0d0'][(i + int(y0 * 2)) % 5], .004, CORDEL, 2.2).mais(caixa((x, Y(x), .02), (.03, .06, .035), .01), '#c08a58', .004)
    return [c]
@modelo
def prensa():  # prensa de madeira da Cota
    c = P('m', 2300, passo=.034, ao=.5); M_ = '#8f5d38'
    for l in (-1, 1): c.mais(caixa((l * .62, .95, 0), (.09, .98, .12), .03), M_, .02, MADEIRA, 1).mais(caixa((l * .62, .07, 0), (.12, .08, .6), .03), M_, .02, MADEIRA, 1)
    c.mais(caixa((0, 1.85, 0), (.8, .12, .16), .04), '#a8703f', .02, MADEIRA, 1).mais(caixa((0, .72, .1), (.6, .07, .62), .03), '#a8703f', .02, MADEIRA, 1).mais(caixa((0, .81, .22), (.42, .03, .4), .01), PAPEL, .004, CORDEL, 1.2).mais(caps((0, 1.2, 0), (0, 1.8, 0), .1), '#c9ccd8', .01).mais(caixa((0, 1.12, 0), (.46, .06, .32), .03), '#5a4a50', .01).mais(caps((0, 1.45, 0), (.75, 1.5, .62), .04), '#c9ccd8', .02).mais(elip((.78, 1.5, .65), .08), '#c2442e', .01)
    return [c]
@modelo
def moringas():  # potes e moringas de barro
    c = P('m', 1700, passo=.03, ao=.5)
    for x, z, e, cr in ((0, 0, 1, '#c86a42'), (.72, .2, .72, '#d9824e'), (-.6, .3, .62, '#b85a38'), (.3, .72, .5, '#e09a5e')):
        c.mais(elip((x, .42 * e, z), (.36 * e, .42 * e, .36 * e)), cr, .02).mais(cone((x, .9 * e, z), .14 * e, .13 * e, .16 * e, .03), cr, .06).mais(toro((x, 1.03 * e, z), .16 * e, .035), CAL, .01)
        for k in (.3, .54): c.mais(toro((x, k * e, z), .345 * e, .022), CAL, .008)
    return [c]
@modelo
def viola():  # viola do Firmino: braço para +Y, tampo para +Z
    c = P('m', 1600, passo=.018, ao=.3); W = '#c07a3c'; c.mais(elip((0, 0, 0), (.2, .2, .06)), W, .01, MADEIRA, 2).mais(elip((0, .24, 0), (.155, .15, .06)), W, .06, MADEIRA, 2).mais(cone((0, .1, .055), .012, .07, .07, .004, (90, 0, 0)), '#2a1820', .003).mais(toro((0, .1, .06), .08, .012, (90, 0, 0)), CAL, .003)
    c.mais(caixa((0, .62, .03), (.028, .3, .02), .01), '#5a3424', .01).mais(caixa((0, .97, .02), (.045, .09, .02), .012), '#5a3424', .01).mais(caixa((0, -.1, .06), (.07, .014, .012), .004), '#5a3424', .003)
    for x in (-.012, .012): c.mais(caps((x, -.1, .075), (x, .95, .055), .003), '#fff3dc', .001)
    for i in range(4): c.mais(elip(((-1) ** i * .06, .92 + .07 * (i // 2), .02), .018), '#ffd257', .003)
    c.mais(caps((-.05, .88, .02), (-.16, .7, .06), .012, .02), '#e2503c', .004).mais(caps((-.05, .88, .02), (-.08, .66, .08), .012, .018), '#ffd257', .004); return [c]
@modelo
def fossil():  # peixe de pedra: aqui já foi mar
    c = P('m', 2300, passo=.03, ao=.5); c.mais(onda(cone((0, .08, 0), .16, 1.05, .95, .08), .04, 2.4, 3), OCRE, .03, ROCHA, .6); B = '#fff0d2'
    c.mais(caps((-.5, .27, 0), (.45, .27, 0), .035, .05), B, .02).mais(elip((.6, .27, 0), (.2, .07, .17)), B, .04).menos(elip((.66, .34, .02), (.045, .06, .045)), .01, '#7a4a38')
    for i in range(8): x = -.4 + i * .11; L = .1 + .2 * np.sin((i + 1) / 9 * np.pi); [c.mais(caps((x, .27, l * .03), (x - .07, .25, l * L), .022, .014), B, .01) for l in (-1, 1)]
    for l in (-1, 1): c.mais(caps((-.5, .27, 0), (-.78, .25, l * .22), .035, .02), B, .02)
    return [c]
# ---------- templo do vento ----------
@modelo
def portalVento():  # portal com espirais do vento, vão de 4 m, 7 m de altura
    c = P('m', 5200, passo=.075, ao=.8); K = '#e2b27a'
    for l in (-1, 1):
        for k in range(4): c.mais(onda(caixa((l * 2.9, .7 + k * 1.35, 0), (.82 - .04 * k, .68, .8 - .03 * k), .12), .02, 2, k), [K, '#d9a066'][k % 2], .03, ROCHA, .45)
    c.mais(onda(caixa((0, 6.0, 0), (4.1, .55, .95), .14), .03, 1.5, 3), '#e8bd88', .05, ROCHA, .45).mais(onda(cone((0, 6.9, 0), .5, 1.5, 1.1, .2, (0, 45, 0)), .02, 2, 4), K, .1, ROCHA, .45)
    def espiral(x, y, z, R, n=1.9, s=1):
        L = []; 
        for i in range(26): t = i / 25 * n * 6.283; r = R * (1 - i / 27); L.append((x + s * np.cos(t) * r, y + np.sin(t) * r, z))
        for i in range(25): c.mais(caps(L[i], L[i + 1], .07 * (1 - i / 40)), '#5fc4c0', .02)
    for z in (.98, -.98): espiral(0, 6.55, z + (.12 if z > 0 else -.12), .62)
    for l in (-1, 1): espiral(l * 2.9, 3.6, .86, .5, s=l); espiral(l * 2.9, 3.6, -.86, .5, s=l); espiral(l * 2.7, 6.0, 1.0, .38, s=l)
    return [c]
@modelo
def rodaVento():  # catavento de pedra e pano: pé fixo e roda de seis panos (peça roda, de frente para +Z)
    a, r, s = P('base', 1700, passo=.05, ao=.6), P('roda', 2200, (0, 3.3, .42), passo=.042, ao=.4), P('seta', 900, (0, 1.42, 0), passo=.035, ao=.3); K = '#e2b27a'
    a.mais(onda(cone((0, .3, 0), .34, 1.15, .95, .1), .03, 2, 1), K, .05, ROCHA, .5).mais(onda(cone((0, .95, 0), .36, .72, .55, .1), .02, 2, 2), '#d9a066', .05, ROCHA, .5).mais(caps((0, 1.2, 0), (0, 3.3, 0), .16, .13), '#9a6a44', .04, MADEIRA, .9).mais(caps((0, 3.3, -.15), (0, 3.3, .45), .15), '#8f5d38', .02)
    s.mais(toro((0, 1.42, 0), .42, .07), '#5fc4c0', .02).mais(caps((0, 1.42, .4), (0, 1.42, 1.0), .07, .06), '#5fc4c0', .02).mais(cone((0, 1.42, 1.2), .2, .22, .02, .02, (90, 0, 0)), '#ffd257', .02)
    r.mais(cone((0, 3.3, .45), .09, .2, .16, .04, (90, 0, 0)), '#ffd257', .02)
    for i in range(6): t = i / 6 * 6.283; u = np.array([np.cos(t), np.sin(t), 0]); v = np.array([-np.sin(t), np.cos(t), 0]); o = np.array([0, 3.3, .42]); r.mais(caps(o, o + u * 1.7, .045, .035), '#8f5d38', .01, MADEIRA, 1).mais(env((lambda u, v: lambda p: (lambda a, b, w: np.maximum(np.maximum(np.maximum(-b, b - (a - .25) * .52), a - 1.62), np.abs(w - .16 * np.clip(b, 0, 1)) - .028) * .8)((p - o) @ u, (p - o) @ v, p[:, 2] - .42))(u, v), o + u * 1.05 + v * .3, .95), ['#ff7a5c', '#ffd257', '#5fc4c0'][i % 3], .01)
    return [a, r, s]
@modelo
def ninhoRainha():  # ninho de papel mastigado, 9 m de largura, aberto para +Z
    c = P('m', 6500, passo=.12, ao=1.3); g = np.random.default_rng(4)
    for i in range(24): t = -2.6 + i / 23 * 5.2; X, Z = np.sin(t) * 4.2, -np.cos(t) * 2.3; h = 3.0 + 2.2 * np.cos(t * .55) + g.random() * .8; c.mais(onda(caixa((X, h * .5 - .3, Z), (.72, h * .5 + .3, .16), .1, (g.normal() * 8, -np.degrees(t), g.normal() * 9)), .05, 1.4, i), [PAPEL, '#e9d6ae', '#f3dfc0'][i % 3], .12, CORDEL, .35)
    for i in range(10): t = i * .63; c.mais(caixa((np.cos(t) * 3.4, .15, np.sin(t) * 1.7 - .3), (.9, .07, .5), .05, (g.normal() * 10, g.random() * 360, g.normal() * 10)), PAPEL, .06, CORDEL, .5)
    for i in range(7): t = -1.5 + i * .5; c.mais(elip((np.sin(t) * 3.6, .75, -np.cos(t) * 1.7), (.36, .5, .36)), ['#cbb6e8', '#e8d0f4'][i % 2], .1)
    return [c]

# ---------- gente miúda ----------
@modelo
def bode():  # frente para +Z, 1,05 m; o bode Farofa
    K, K2 = '#f6ead6', '#8f5d3a'; c = P('corpo', 1500, passo=.036, ao=.5); c.mais(onda(elip((0, .62, -.05), (.25, .27, .46)), .012, 14), K, .05, CABELO, 1.3).tinta(elip((.12, .75, -.2), (.25, .26, .24)), K2, CABELO, 1.3, borda=.03).mais(caps((0, .78, -.47), (0, .92, -.6), .05, .035), K2, .04).mais(caps((0, .7, .28), (0, .95, .45), .15, .12), K, .08, CABELO, 1.3)
    h = P('cabeca', 1900, (0, .95, .42), passo=.024, ao=.4); h.mais(elip((0, 1.08, .52), (.15, .16, .17)), K, .03, CABELO, 1.3).mais(elip((0, 1.0, .7), (.1, .095, .14)), K, .07).mais(elip((0, 1.0, .82), (.06, .04, .035)), '#d98a8a', .02).tinta(elip((-.1, 1.16, .52), (.12, .14, .16)), K2, borda=.02).mais(caps((0, .9, .7), (0, .74, .72), .05, .015), K2, .03, CABELO, 1.4)
    for l in (-1, 1): h.mais(elip((l * .125, 1.12, .62), (.045, .06, .05)), '#fffaf0', .01).mais(elip((l * .148, 1.12, .655), (.024, .034, .025)), '#2a1b38', .003).mais(elip((l * .23, 1.08, .46), (.11, .035, .055), (0, 0, l * -24)), K2 if l < 0 else K, .02).mais(caps((l * .07, 1.2, .46), (l * .13, 1.38, .34), .045, .035), '#c9a878', .02).mais(caps((l * .13, 1.38, .34), (l * .2, 1.42, .18), .035, .012), '#c9a878', .02)
    return [c, h] + _pernas([(-.14, .24), (.14, .24), (-.14, -.32), (.14, -.32)], .46, .058, K, '#4a3230')
@modelo
def traca():  # traça de papel: corpo de folhetos, 1,5 m; enrolada ela vira uma roda (peça rolo)
    c, h, r = P('corpo', 1900, passo=.032, ao=.5), P('cabeca', 1300, (0, .34, .5), passo=.026, ao=.4), P('rolo', 1900, (0, .55, 0), passo=.034, ao=.5)
    for i in range(6): z = .38 - i * .22; e = 1 - abs(i - 1.6) * .1; c.mais(elip((0, .3 * e + .05, z), (.36 * e, .3 * e, .17)), [PAPEL, '#e6cfa0'][i % 2], .03, CORDEL, 1.3); [c.mais(caps((l * .26 * e, .2, z), (l * .48 * e, .02, z + .05), .035, .02), TINTA, .02) for l in (-1, 1)]
    for l in (-1, 0, 1): c.mais(caps((l * .08, .22, -.85), (l * .34, .32, -1.25), .03, .01), TINTA, .02)
    h.mais(elip((0, .36, .62), (.3, .27, .24)), '#7a5a9a', .03).mais(elip((0, .24, .8), (.16, .1, .1)), '#c9a8e0', .04)
    for l in (-1, 1): h.mais(elip((l * .15, .46, .78), (.095, .115, .07)), '#fffaf0', .01).mais(elip((l * .13, .45, .84), (.04, .06, .03)), '#1f1420', .004).mais(caps((l * .12, .58, .66), (l * .34, .92, .9), .025, .012), TINTA, .02).mais(elip((l * .35, .94, .91), .04), '#ffd257', .01).mais(caps((l * .06, .17, .86), (l * .02, .1, .93), .03, .01), '#fff3dc', .01).mais(caps((l * .24, .6, .8), (l * .07, .53, .86), .024), TINTA, .01)
    for i in range(12): t = i / 12 * 6.283; r.mais(elip((0, .55 + np.cos(t) * .36, np.sin(t) * .36), (.36, .2, .2)), [PAPEL, '#e6cfa0'][i % 2], .03, CORDEL, 1.3)
    r.mais(elip((0, .55, 0), (.3, .3, .3)), '#7a5a9a', .05); return [c, h, r]
@modelo
def peVento():  # pé de vento: só a cara e o chapéu; o corpo de poeira é desenhado no jogo
    c = P('m', 2600, passo=.024, ao=.4); c.mais(elip((0, .4, 0), (.42, .36, .34)), '#f2cf96', .02)
    for l in (-1, 1): c.mais(elip((l * .17, .46, .29), (.11, .14, .07)), '#fffaf0', .01).mais(elip((l * .15, .44, .355), (.05, .075, .03)), '#1f1420', .004).mais(caps((l * .3, .66, .28), (l * .07, .58, .37), .03), '#8f5d3a', .01)
    c.menos(caps((-.15, .2, .33), (.15, .2, .33), .06), .02, '#7a3340').mais(caixa((-.06, .235, .335), (.035, .035, .02), .01), CAL, .004)
    c.mais(cone((0, .74, -.02), .045, .72, .68, .03, (-6, 0, 0)), '#a8623a', .02, COURO, 1.2).mais(elip((0, .82, -.03), (.36, .24, .36)), '#a8623a', .05, COURO, 1.2).mais(toro((0, .8, -.03), .36, .035), '#ffd257', .01).mais(estrela5((0, .92, .3), .11, .03, (-20, 0, 0), .5), '#ffd257', .01); return [c]
@modelo
def rainha():  # a mariposa Falena: 9 m de asa a asa, frente para +Z, corpo em volta da origem
    A, B_, C_, L_ = '#5b3f8c', '#e9d6ae', '#f0a43c', '#d9425f'
    c = P('corpo', 5200, passo=.05, ao=.7); c.mais(onda(elip((0, 0, 0), (.85, .85, .95)), .05, 7, 1), B_, .05, CABELO, .7)
    for i in range(7): z = -.75 - i * .36; r = .74 - i * .075; c.mais(elip((0, -.05 - i * .1, z), (r, r * .95, .3)), [A, B_][i % 2], .06, CABELO if i % 2 else LISO, .7)
    for i in range(11): t = i / 11 * 6.283; c.mais(onda(elip((np.cos(t) * .62, np.sin(t) * .55 + .05, .62), (.32, .32, .3)), .03, 9, i), '#fff3dc', .08, CABELO, .7)
    for l in (-1, 1):
        for k in range(3): c.mais(caps((l * .5, -.55, .45 - k * .45), (l * 1.0, -1.05, .7 - k * .5), .09, .06), A, .04).mais(caps((l * 1.0, -1.05, .7 - k * .5), (l * .85, -1.7, .85 - k * .55), .06, .03), A, .03)
    h = P('cabeca', 5200, (0, .15, .75), passo=.034, ao=.5); h.mais(elip((0, .3, 1.15), (.62, .56, .52)), A, .03).mais(elip((0, .02, 1.5), (.3, .2, .22)), '#c9a8e0', .08)
    for l in (-1, 1):
        h.mais(elip((l * .38, .4, 1.38), (.3, .36, .24), (0, l * 22, 0)), '#ffcf5a', .02, LUZ).mais(elip((l * .4, .36, 1.6), (.09, .22, .05), (0, l * 22, 0)), '#1f1420', .006).mais(caps((l * .7, .82, 1.32), (l * .14, .62, 1.62), .07, .05), TINTA, .02)
        for i in range(9): u = i / 8; p = np.array([l * (.25 + u * 1.25), .75 + np.sin(u * 2.2) * 1.15, 1.2 + u * .5]); q = np.array([l * (.25 + (u + .125) * 1.25), .75 + np.sin((u + .125) * 2.2) * 1.15, 1.2 + (u + .125) * .5]); h.mais(caps(p, q, .06, .055), L_, .02); [h.mais(caps(p, p + np.array([l * -.1, .0, s_ * (.34 - .28 * abs(u - .5))]) + [0, .16, 0], .035, .015), C_, .01) for s_ in (-1, 1)] if i else 0
    for i in range(5): x = (i - 2) * .2; h.mais(caps((x, .78, 1.05), (x * 1.35, 1.12 + .16 * (2 - abs(i - 2)), 1.0), .08, .03), '#ffd257', .02).mais(elip((x * 1.37, 1.17 + .16 * (2 - abs(i - 2)), 1.0), .06), '#fff3dc', .01)
    return [c, h]  # as asas são desenhadas no jogo (rainha.js)

def fazer(n): return n, [dict(p.malha(), piv=p.piv) for p in R3[n]()]
if __name__ == '__main__': exportar(R3, fazer, 'sertao', sys.argv[1:])
