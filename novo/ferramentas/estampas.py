"""Pinta as texturas do jogo (madeira, pedra, palha, telha, reboco, panos, chão) -> texturas em camadas.

Tudo sai de contas: ruído que emenda sem costura (filtrado na frequência), relevo, sombra de contato e
pinceladas. Os desenhos dos panos (chita, bolinha, estrelas...) vêm de panos/, feitos por panos.js.
Cada camada tem duas imagens: cor (rgb + quanto cobre a cor do modelo) e rel (relevo xy + claridade).
uso: python3 estampas.py <pasta de saída> [camada ...]      depois: estampas.sh junta tudo em .ktx2
"""
import sys, os
import numpy as np
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
from PIL import Image
N = 1024; AQUI = os.path.dirname(os.path.abspath(__file__)); Y, X = np.mgrid[0:N, 0:N].astype(np.float32) / N
FY, FX = np.meshgrid(np.fft.fftfreq(N, 1 / N), np.fft.rfftfreq(N, 1 / N), indexing='ij')
cl = lambda a, lo=0., hi=1.: np.clip(a, lo, hi)
suave = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(cl((x - a) / (b - a)))
borra = lambda a, s: gaussian_filter(a, s, mode='wrap')
def norma(a): a = a - a.mean(); return a / (a.std() + 1e-9)
def ruido(sem, f0, f1, ang=None, along=1., queda=1.):
    """ruído entre as frequências f0 e f1 (ciclos por azulejo); ang é a direção da pincelada e along, quão fina ela é"""
    r = np.random.default_rng(sem); a = np.fft.rfft2(r.normal(size=(N, N)).astype(np.float32))
    if ang is None: k = np.hypot(FX, FY)
    else: c, s = np.cos(ang), np.sin(ang); k = np.hypot(FX * c + FY * s, (-FX * s + FY * c) * along)
    m = np.exp(-(k / f1) ** 2) * (1 - np.exp(-(k / f0) ** 2)) / np.maximum(k, 1) ** queda
    return norma(np.fft.irfft2(a * m, s=(N, N)).astype(np.float32))
def celulas(sem, n, treme=.75, esc=(1, 1), desvio=None):
    """células de Voronoi que emendam: d1, d2 (em fração de célula), número da célula e o centro"""
    r = np.random.default_rng(sem); nx, ny = int(n * esc[0]), int(n * esc[1]); g = np.stack(np.meshgrid(np.arange(nx), np.arange(ny)), -1).reshape(-1, 2).astype(float)
    p = (g + .5 + (r.random(g.shape) - .5) * treme) / [nx, ny]; q = np.concatenate([p + [i, j] for i in (-1, 0, 1) for j in (-1, 0, 1)]); w = np.tile(np.arange(len(p)), 9)
    A = np.stack([X * nx, Y * ny], -1); 
    if desvio is not None: A = A + np.stack(desvio, -1) * n
    d, i = cKDTree(q * [nx, ny]).query(A.reshape(-1, 2), 2, workers=-1); return d[:, 0].reshape(N, N), d[:, 1].reshape(N, N), w[i[:, 0]].reshape(N, N), (A - (q * [nx, ny])[i[:, 0]].reshape(N, N, 2)), r.random((len(p), 6))
def hexa(c): return np.array([int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32)
class Pinta:
    def __init__(s): s.rgb = np.zeros((N, N, 3), np.float32); s.a = np.zeros((N, N), np.float32); s.h = np.zeros((N, N), np.float32); s.luz = np.zeros((N, N), np.float32)
    def cor(s, c, a):
        """passa uma demão por cima: c cor, a quanto cobre"""
        a = np.broadcast_to(cl(a), (N, N)); c = hexa(c) if isinstance(c, str) else c; n = a + s.a * (1 - a); s.rgb = (c * a[..., None] + s.rgb * (s.a * (1 - a))[..., None]) / np.maximum(n, 1e-6)[..., None]; s.a = n; return s
    def guarda(s, pasta, k, forca=1., ao=.5):
        # relevo: inclinação da altura; claridade: fundos escuros, quinas claras e a pincelada (luz)
        gx = np.roll(s.h, -1, 1) - np.roll(s.h, 1, 1); gy = np.roll(s.h, -1, 0) - np.roll(s.h, 1, 0); oc = sum(s.h - borra(s.h, t) for t in (3, 9, 26)) / 3
        z = .627 + cl(oc * ao + s.luz, -.6, .36); Image.fromarray((np.stack([cl(.5 - gx * forca * 6), cl(.5 - gy * forca * 6), cl(z)], -1) * 255 + .5).astype(np.uint8)).save(f'{pasta}/rel_{k:02d}.png')
        # onde nada cobre, a cor vaza da vizinhança para não escurecer nos níveis menores
        w = np.maximum(s.a, 1e-4)[..., None]; viz = np.stack([borra(s.rgb[..., i] * w[..., 0], 24) for i in range(3)], -1) / borra(w[..., 0], 24)[..., None]; m = suave(0, .02, s.a)[..., None]; rgb = s.rgb * m + viz * (1 - m)
        Image.fromarray((np.concatenate([cl(rgb), cl(s.a)[..., None]], -1) * 255 + .5).astype(np.uint8), 'RGBA').save(f'{pasta}/cor_{k:02d}.png')
CAM = {}
def camada(k, forca=1., ao=.5):
    def d(f): CAM[k] = (f, forca, ao); return f
    return d
def pano(n):
    """desenho do pano: cor com transparência e altura, vindos de panos/"""
    c = np.asarray(Image.open(f'{AQUI}/panos/cor_{n:02d}.png').convert('RGBA'), np.float32) / 255; h = np.asarray(Image.open(f'{AQUI}/panos/alt_{n:02d}.png').convert('L'), np.float32) / 255; return c[..., :3], c[..., 3], h
def trama(fios=128, sem=1):
    """fios cruzados, com a grossura variando um pouco"""
    u = X * fios + ruido(sem, 2, 20) * .08; v = Y * fios + ruido(sem + 1, 2, 20) * .08; q = (np.floor(u) + np.floor(v)) % 2; a = 1 - (2 * (u % 1) - 1) ** 2; b = 1 - (2 * (v % 1) - 1) ** 2
    return np.where(q > 0, a * (.55 + .45 * b), b * (.55 + .45 * a))
def tecido(p, n=None, forte=1., gasto=.5):
    t = trama(sem=(n or 0) * 3 + 1); p.h += t * .07 * forte; r = ruido(90 + (n or 0), 2, 9); p.luz += (t - .5) * .10 * forte + r * .022 + ruido(70 + (n or 0), 60, 300) * .012
    if n: c, a, h = pano(n); p.rgb, p.a = c, a * (.93 + .07 * t); p.h += borra(h, 1.2) * .10; p.luz -= (borra(a, 3) - a).clip(0) * .12; p.luz += (h - .5) * .05
    p.cor('#fff4df', gasto * .10 * suave(.6, 1.8, ruido(50 + (n or 0), 3, 30))); return p

@camada(0, .8, .35)
def guache(p):  # tinta fosca passada a pincel largo: serve a tudo que não tem material próprio
    a = ruido(1, 3, 40, .5, .12); b = ruido(2, 3, 40, -.9, .12); m = suave(-.6, .6, ruido(3, 1.5, 5)); pin = a * m + b * (1 - m); g = ruido(4, 90, 380)
    p.h += pin * .030 + g * .012; p.luz += pin * .026 + g * .012 + ruido(5, 1, 6) * .022; p.cor('#ffe9c4', .07 * suave(.2, 1.6, ruido(6, 2, 12))); p.cor('#4b3a78', .06 * suave(.3, 1.7, ruido(7, 2, 12)))
for n, (f, g) in {1: (1, .5), 2: (1, .8), 3: (1, .5), 6: (1, .3), 10: (1, .8), 15: (.8, .3), 16: (.8, .5), 17: (.8, .2), 18: (.8, .3)}.items():
    camada(n, 1., .3)(lambda p, n=n, f=f, g=g: tecido(p, n, f, g))
@camada(14, 1., .3)
def brim(p):
    d = (X * 160 + Y * 160); u = d % 1; q = (Y * 160 * 1. - X * 160) % 1; f = (1 - (2 * u - 1) ** 2) * (.7 + .3 * np.sin(q * 6.283)); p.h += f * .09; p.luz += (f - .5) * .15 + ruido(141, 2, 10) * .03; p.cor('#eaf0ff', .10 * suave(.1, 1.8, ruido(142, 2, 14)) + .10 * (f > .82)); p.cor('#1a2050', .08 * suave(.2, 1.6, ruido(143, 2, 16)))
@camada(4, 1.3, .8)
def madeira(p):
    k = np.floor(X * 4).astype(int); r = np.random.default_rng(4).random((4, 8)); u = X * 4 % 1; w = ruido(41, 1., 2.6, np.pi / 2, .5)  # veios que serpenteiam em volta dos nós
    ns = [(0, .40, .31, .026), (1, .56, .70, .021), (3, .5, .86, .024)]; t = u * 9 + w * .42 + r[k, 0] * 40; no = np.zeros_like(X); miolo = np.zeros_like(X)
    for j, a, b, R in ns:
        dy = (Y - b + .5) % 1 - .5; dx = (u - a) / 4; d = np.hypot(dx, dy * .55) / R; m = np.where(k == j, np.exp(-(d / 1.7) ** 2), 0); t += np.sign(dx + 1e-6) * m * (2.6 / (1 + d)) ; no = np.maximum(no, np.where(k == j, suave(1.05, .7, d) * (.6 + .4 * np.sin(d * 16)), 0)); miolo = np.maximum(miolo, np.where(k == j, suave(1.15, .8, d), 0))
    an = np.abs((t % 1) * 2 - 1); veio = suave(.62, 1., an) ; fib = ruido(42, 2, 26, np.pi / 2, .06, .5); tom = (r[k, 1] - .5)
    vao = suave(.030, .012, np.minimum(u, 1 - u)); quina = suave(.10, .03, np.minimum(u, 1 - u)) * (1 - vao); ponta = np.where(k % 2 == 0, np.abs((Y - .02 + .5) % 1 - .5), np.abs((Y - .52 + .5) % 1 - .5)); corte = suave(.0042, .0018, ponta); vao = np.maximum(vao, corte); quina = np.maximum(quina, suave(.02, .005, ponta) * (1 - corte))
    p.h += -vao * .8 - veio * .10 + fib * .025 + quina * .06 - no * .10; p.luz += tom * .13 + fib * .032 - veio * .10 - miolo * .10 + ruido(43, 1, 8) * .03
    p.cor('#ffd9a0', .10 * suave(-.2, .5, tom) + .16 * quina * suave(-.4, .9, ruido(44, 4, 40))); p.cor('#4a1f0c', .24 * veio + .42 * miolo + .20 * suave(.4, 2, ruido(45, 1.5, 9, np.pi / 2, .15))); p.cor('#2a1008', .72 * vao)
    for j in range(4):  # pregos
        for yy in ((.045 if j % 2 == 0 else .545), (.995 if j % 2 == 0 else .495)):
            for xx in (.2, .8): d = np.hypot(X - (j + xx) / 4, (Y - yy + .5) % 1 - .5) * N; p.h += suave(8, 4, d) * .12; p.cor('#3a3440', .8 * suave(7, 5, d)); p.luz += .10 * suave(4, 1, np.hypot(X * N - (j + xx) / 4 * N + 2, ((Y - yy + .5) % 1 - .5) * N + 2)); p.luz -= .12 * suave(13, 7, d) * suave(6, 9, d)
@camada(5, 1.1, .8)
def palha(p):  # tiras de palha trançadas duas a duas, com fibra e pontas soltas
    n = 8; u, v = X * n, Y * n; i, j = np.floor(u).astype(int), np.floor(v).astype(int); q = (i + j) % 2; a, b = u % 1, v % 1; r = np.random.default_rng(5).random((n, n, 3)); fh = ruido(51, 8, 90, 0, .10, .5); fv = ruido(52, 8, 90, np.pi / 2, .10, .5)
    lado = np.where(q > 0, b, a); longo = np.where(q > 0, a, b); fib = np.where(q > 0, fh, fv); tira = (lado * 4) % 1; perf = np.sqrt(cl(1 - (2 * tira - 1) ** 2)); arco = np.sin(np.pi * cl(longo)) ** .6; bor = suave(.5, .44, np.abs(lado - .5))
    p.h += (perf * .30 + arco * .42) * bor + fib * .03; t = r[i % n, j % n]; faixa = np.floor(lado * 4); tt = np.sin(faixa * 12.9 + i * 78.2 + j * 37.7) * .5; p.luz += (t[..., 0] - .5) * .10 + tt * .07 + fib * .045 - (1 - arco) * .16 - (1 - perf) * .10
    p.cor('#fff0b8', .16 * suave(.1, .5, tt) + .10 * arco); p.cor('#8a4a14', .30 * (1 - arco) + .20 * (1 - perf) + .10 * suave(.6, 1.6, fib)); p.cor('#3a1a08', .55 * (1 - bor))
@camada(7, 1.2, .9)
def telha(p):  # telhas em escama, uma por cima da outra, com queimado diferente em cada
    H = np.full((N, N), -9., np.float32); ID = np.zeros((N, N), int); L = np.zeros((N, N), np.float32); rg = np.random.default_rng(7).random((64, 4)); ond = ruido(71, 4, 24) * .005
    for j in range(9, -3, -1):  # de baixo para cima: a fileira de cima cobre a de baixo
        for i in range(-1, 5):
            cx, cy = (i + (.5 if j % 2 else 0) + .5) / 4, j / 8; k = (j % 8) * 4 + (i % 4 if j % 2 == 0 else (i % 4) + 32) % 64; k %= 64; tr = (rg[k, 2:] - .5) * [.012, .014]; dx, dy = (X - cx - tr[0]) * 8, (Y - cy - tr[1]) * 8 + ond * 8
            R = np.hypot(dx, np.maximum(dy, 0) * 1.0); m = (R < 1.0) & (np.abs(dx) < 1) & (dy > -1.6); alt = dy * .34 + .20 * (1 - dx * dx) - .25 * suave(.86, 1., R); H = np.where(m, alt, H); ID = np.where(m, k, ID); L = np.where(m, R, L)
    t = rg[ID]; bor = suave(.80, .97, L); g = ruido(72, 30, 300); m = ruido(73, 3, 25); p.h += H * .9 + g * .018; p.luz += (t[..., 0] - .5) * .17 + g * .018 + suave(.70, .86, L) * suave(.99, .9, L) * .10 - suave(.93, 1., L) * .22 + m * .02
    p.cor('#ffffff', .13 * (t[..., 1] > .72)); p.cor('#5a1030', .15 * (t[..., 1] < .25)); p.cor('#ffe2b8', .20 * suave(.72, .84, L) * suave(.97, .9, L) * suave(-.3, 1., m)); p.cor('#30101c', .60 * suave(.92, 1., L)); p.cor('#4c7a3a', .30 * suave(1.2, 2.1, ruido(74, 2, 14)) * suave(.3, 1, L))
@camada(8, 1.2, .8)
def trico(p):
    n = 16; u, v = X * n, Y * n; f = ruido(81, 60, 400); H = np.zeros_like(X); C = np.zeros_like(X)
    for l in (-1, 1):
        for oy in (-1, 0, 1):
            a = (u % 1) - .5 - l * .235; b = (v % 1) - .5 - oy; c, s = np.cos(l * .48), np.sin(l * .48); x, y = a * c + b * s, -a * s + b * c; d = (x / .23) ** 2 + (y / .66) ** 2; fio = np.sin((y * 5 + x * 9 * l) * 6.283) * .5 + .5; h = np.sqrt(cl(1 - d)) ; H = np.maximum(H, h * (.84 + .16 * fio)); C = np.where(h >= H - .16, fio * (h > 0), C)
    p.h += H * .85 + f * .03; p.luz += (H - .72) * .26 + (C - .5) * .06 + f * .03 + ruido(82, 1, 8) * .02; p.cor('#ffffff', .07 * C); p.cor('#1c1030', .30 * suave(.45, .05, H))
def pedras(p, sem, n, junta=.085, tom=.16, plana=.6, musgo=.3, desv=.02):
    w = (ruido(sem + 1, 2, 12) * desv, ruido(sem + 2, 2, 12) * desv); d1, d2, k, c, r = celulas(sem, n, .72, desvio=w); e = d2 - d1; b = suave(junta * .55, junta * 1.7, e); alto = b * (plana + (1 - plana) * suave(0, .55, e)); t = r[k]; inc = (c[..., 0] * (t[..., 2] - .5) + c[..., 1] * (t[..., 3] - .5)) * .30
    g = ruido(sem + 3, 40, 330, queda=.6); m = ruido(sem + 4, 4, 34); lasca = suave(.7, 1.5, ruido(sem + 5, 8, 60)) * suave(.02, .3, e) * suave(.7, .3, e); tr = suave(.965, 1., 1 - np.abs(ruido(sem + 6, 3, 30)) * .9) * (t[..., 4] > .72)
    p.h += alto * .75 + inc * b + g * .025 + m * .025 * b - lasca * .14 * b - tr * .10 * b; p.luz += (t[..., 0] - .5) * tom * b + m * .026 + g * .022 + suave(junta, junta * 2.4, e) * suave(junta * 5, junta * 2.6, e) * .07 - (1 - b) * .16
    return b, e, t, m, g
@camada(9, 1.2, .8)
def pedra(p):
    b, e, t, m, g = pedras(p, 91, 5); p.cor('#fff2dc', .16 * b * (t[..., 1] > .6)); p.cor('#5a4a78', .15 * b * (t[..., 1] < .3)); p.cor('#e8a868', .10 * b * (np.abs(t[..., 1] - .45) < .08)); p.cor('#4a3040', .60 * (1 - b)); p.cor('#5d7f3c', .42 * (1 - b) * suave(.1, 1.2, ruido(97, 2, 10))); p.cor('#ffffff', .22 * b * suave(2.0, 2.8, g))
@camada(11, .5, .2)
def vinil(p):  # borracha e louça: quase lisa, com marcas de uso
    g = ruido(111, 2, 10); r = sum(suave(2.3, 3.2, ruido(112 + i, 5, 260, a, .015, .4)) for i, a in enumerate((.3, 1.4, 2.5))); p.h += g * .012 - r * .010; p.luz += g * .012 - r * .03; p.cor('#ffffff', .05 * suave(.5, 2, ruido(116, 2, 10)))
@camada(12, .3, .2)
def pele(p): p.luz += ruido(121, 40, 200) * .008
@camada(13, .9, .5)
def pelo(p):  # pelo e cabelo: mechas em pé
    a = ruido(131, 2, 9, np.pi / 2, .10); b = ruido(132, 4, 26, np.pi / 2, .07, .5); p.h += a * .05 + b * .03; p.luz += a * .035 + b * .035; p.cor('#ffcf96', .08 * suave(.4, 1.8, a)); p.cor('#2a0f18', .13 * suave(.4, 1.8, -a) + .05 * suave(.5, 2, -b))
@camada(19, 1.5, .9)
def casca(p):  # casca de árvore: placas compridas com fendas fundas
    w = (ruido(191, 2, 9) * .012, ruido(192, 2, 9) * .02); d1, d2, k, c, r = celulas(190, 5, .8, (2, 1), desvio=w); e = d2 - d1; b = suave(.03, .30, e); f = ruido(193, 3, 24, np.pi / 2, .10); g = ruido(194, 40, 300); t = r[k]
    p.h += b * .9 + f * .09 + g * .02; p.luz += (t[..., 0] - .5) * .12 + f * .05 + g * .02 - (1 - b) * .18 + suave(.16, .34, e) * suave(.6, .36, e) * .05; p.cor('#ffdca8', .16 * suave(.2, 1.6, f) * b); p.cor('#2a1420', .50 * (1 - b)); p.cor('#6f9a4a', .28 * suave(1., 2., ruido(195, 2, 16)) * b)
@camada(20, 1.5, .8)
def rocha(p):  # rocha: faces quebradas em três tamanhos, trincas e líquen
    H = np.zeros_like(X); T = np.zeros_like(X)
    for i, (n, f) in enumerate(((3, 1.), (7, .5), (15, .22))):
        d1, d2, k, c, r = celulas(200 + i, n, .9, desvio=(ruido(204 + i, 2, 14) * .02, ruido(208 + i, 2, 14) * .02)); t = r[k]; H += ((c[..., 0] * (t[..., 0] - .5) + c[..., 1] * (t[..., 1] - .5)) * 1.5 + t[..., 2] * .35) * f; T += (t[..., 3] - .5) * f
        if i == 0: fend = suave(.05, .012, d2 - d1) * suave(-.5, .5, ruido(212, 2, 8))
    g = ruido(213, 40, 320, queda=.5); p.h += borra(H, 1.5) * .75 - fend * .4 + g * .03; p.luz += T * .10 + g * .03 + ruido(214, 1, 8) * .03 - fend * .2; p.cor('#fff0d8', .10 * suave(.1, .6, T)); p.cor('#4a4a80', .12 * suave(.1, .6, -T)); p.cor('#20182c', .5 * fend); p.cor('#e6c95c', .30 * suave(2., 2.6, ruido(215, 6, 40)))
@camada(21, .8, .5)
def reboco(p):  # parede caiada: massa passada à mão, tinta descascando e mancha embaixo da mão de tinta
    a = sum(ruido(220 + i, 3, 50, an, .10) * suave(-.2, 1., ruido(225 + i, 1.5, 6)) for i, an in enumerate((.2, 1.2, 2.3))); a = norma(a); g = ruido(230, 80, 380); d = suave(1.85, 2.0, ruido(231, 3, 26) + ruido(232, 20, 90) * .25); bd = cl(borra(d, 3) - d)
    p.h += a * .040 + g * .014 - d * .20; p.luz += a * .030 + g * .012 + ruido(233, 1, 5) * .028 - bd * .10; p.cor('#fff6e4', .10 * suave(.2, 1.7, ruido(234, 2, 10))); p.cor('#e9cfa6', .62 * d); p.cor('#6a4a3a', .10 * suave(.6, 2, ruido(235, 2, 12)))
@camada(22, 1.3, .8)
def coral(p):  # coral: bolinhas e poros
    d1, d2, k, c, r = celulas(240, 17, 1.); t = r[k]; b = np.sqrt(cl(1 - (d1 / .62) ** 2)); po = suave(.20, .10, d1) * (t[..., 1] > .72); g = ruido(241, 40, 300); p.h += b * .5 - po * .5 + g * .02; p.luz += (b - .6) * .12 + (t[..., 0] - .5) * .08 - po * .16 + ruido(242, 1, 8) * .03; p.cor('#fff4e0', .20 * suave(.7, 1., b) * (1 - po)); p.cor('#6a1a50', .26 * po + .16 * (1 - suave(0, .4, b)))
@camada(23, 1.2, .8)
def taipa(p):  # parede de barro com palha e rachaduras finas
    w = (ruido(251, 3, 20) * .03, ruido(252, 3, 20) * .03); d1, d2, k, c, r = celulas(250, 5, .9, desvio=w); e = d2 - d1; ra = suave(.030, .008, e) * suave(-.6, .4, ruido(253, 2, 7)); a = ruido(254, 3, 40, .3, .2); g = ruido(255, 60, 340); pa = sum(suave(2.5, 3.0, ruido(256 + i, 14, 200, an, .10, .3)) for i, an in enumerate((.4, 1.5, 2.6)))
    p.h += a * .05 + g * .03 - ra * .5 + cl(pa) * .07; p.luz += a * .035 + g * .025 + (r[k][..., 0] - .5) * .06 - ra * .22; p.cor('#ffe0a0', .55 * cl(pa)); p.cor('#fff0d0', .12 * suave(.3, 1.7, ruido(260, 2, 10))); p.cor('#4a2010', .55 * ra + .10 * suave(.4, 1.8, ruido(261, 2, 12)))
@camada(24, 1., .8)
def couro(p):  # couro costurado, com desenho de vaqueiro
    d1, d2, k, c, r = celulas(270, 46, .9); b = suave(.02, .28, d2 - d1); g = ruido(271, 2, 14); p.h += b * .16; p.luz += (b - .7) * .10 + g * .03; p.cor('#ffd9a0', .10 * suave(.2, 1.6, g)); p.cor('#2a0f08', .22 * (1 - b) + .12 * suave(.3, 1.6, -g))
    u, v = X * 2 % 1, Y * 2 % 1; L = np.minimum(np.abs(u - .5), np.abs(v - .5)); R = np.abs(np.hypot(u - .5, v - .5) - .30); an = np.arctan2(v - .5, u - .5); fl = np.abs(np.hypot(u - .5, v - .5) - (.15 + .05 * np.cos(an * 6))); linha = np.minimum(R, fl); ma = np.hypot(u - .5, v - .5); 
    s = suave(.011, .006, linha); p.h -= s * .3; p.cor('#2a0f08', .45 * s); du = np.minimum(np.minimum(u, 1 - u), np.minimum(v, 1 - v)); co = suave(.030, .024, np.abs(du - .045)) ; ao_ = np.where(np.minimum(u, 1 - u) < np.minimum(v, 1 - v), v, u); pt = suave(.012, .007, np.abs(du - .045)) * (((ao_ * 24) % 1) < .62); p.h += pt * .25 - co * .06; p.cor('#fff0cc', .85 * pt)
@camada(25, .9, .5)
def cordel(p):  # xilogravura: talho de goiva, preto no papel
    tecido(p, 25, .3, .4); p.luz += ruido(281, 6, 200, .1, .05, .4) * .02
@camada(26, 1.2, .6)
def grama(p):  # chão de grama visto de cima: tufos penteados em várias direções
    H = np.zeros_like(X); m = [suave(.0, 1.2, ruido(290 + i, 3, 11)) for i in range(5)]
    for i in range(5): f = ruido(300 + i, 14, 200, .35 + i * 1.2566, .10, .5); H = np.where(f * .5 + m[i] * 1.6 > H, f * .5 + m[i] * 1.6, H)
    H = norma(H); q = ruido(306, 2, 9); p.h += H * .11; p.luz += H * .070 + q * .035; p.cor('#e9f58a', .20 * suave(.6, 2, H)); p.cor('#0c4a3a', .26 * suave(.5, 1.9, -H)); p.cor('#ffe27a', .10 * suave(.7, 2, q))
@camada(27, 1., .5)
def areia(p):  # areia: ondinhas do vento, grão e cacos de concha
    f = Y * 13 + ruido(310, 1.5, 5) * .42; o = f % 1; on = np.where(o < .72, o / .72, (1 - o) / .28); on = suave(0, 1, on); fo = suave(-1., .6, ruido(311, 1.5, 6)); g = ruido(312, 120, 480, queda=.2); p.h += on * .20 * fo + g * .028; p.luz += (on - .5) * .085 * fo + g * .040 + ruido(313, 1.5, 9) * .030
    p.cor('#fff6dc', .22 * suave(.6, 1, on) * fo); p.cor('#b8743a', .14 * suave(.35, 0, on) * fo); r = np.random.default_rng(9)
    for x, y, s, c in zip(r.random(90), r.random(90), r.random(90) * 3 + 2, r.integers(0, 4, 90)): dx, dy = ((X - x + .5) % 1 - .5) * N, ((Y - y + .5) % 1 - .5) * N; d = np.hypot(dx, dy * 1.35); p.h += suave(s + 1.5, s - 1, d) * .10; p.cor(('#ffffff', '#f0a890', '#8a6a58', '#fff0c8')[c], .75 * suave(s + 1, s - 1, d)); p.luz -= .08 * suave(s + 5, s + 1, np.hypot(dx - 2, dy - 2)) * suave(s - 1, s + 1, d)
@camada(28, 1.2, .7)
def terra(p):  # terra batida com pedrinhas
    a = ruido(320, 4, 60); g = ruido(321, 60, 420, queda=.4); d1, d2, k, c, r = celulas(322, 26, .95); t = r[k]; R = .10 + t[..., 1] * .24; pd = suave(R + .05, R - .05, d1 * (1 + .25 * np.sin(np.arctan2(c[..., 1], c[..., 0]) * 3 + t[..., 2] * 6))) * (t[..., 0] > .62); al = np.sqrt(cl(1 - (d1 / (R + .02)) ** 2)) * pd
    p.h += a * .05 + g * .03 + al * .45; p.luz += a * .035 + g * .035 + (t[..., 3] - .4) * .14 * pd + al * .05; p.cor('#fff0d4', .34 * pd * (t[..., 4] > .5)); p.cor('#6a5a70', .34 * pd * (t[..., 4] <= .5)); p.cor('#3a1c10', .16 * suave(.4, 1.8, -a) * (1 - pd))
@camada(29, 1.4, .8)
def rachado(p):  # chão rachado de seca: placas com a borda levantada
    w = (ruido(331, 3, 20) * .022, ruido(332, 3, 20) * .022); d1, d2, k, c, r = celulas(330, 5, .85, desvio=w); e = d2 - d1; D1, D2, K, C, Q = celulas(334, 13, .9, desvio=w); e2 = D2 - D1; f = suave(.055, .018, e); f2 = suave(.05, .015, e2) * suave(-.2, .8, ruido(335, 2, 8)) * .6; t = r[k]; g = ruido(336, 60, 380, queda=.4)
    p.h += -f * 1. - f2 * .45 + suave(.30, .06, e) * .14 * (1 - f) + g * .025 + ruido(337, 3, 30) * .03; p.luz += (t[..., 0] - .5) * .13 + g * .028 - f * .25 - f2 * .13 + suave(.16, .07, e) * (1 - f) * .07; p.cor('#fff0cc', .20 * suave(.2, .07, e) * (1 - f)); p.cor('#3a140c', .72 * f + .5 * f2); p.cor('#e08a50', .12 * (t[..., 1] > .6))
@camada(30, 1.2, .8)
def calcada(p):  # calçada de pedra irregular da praça
    b, e, t, m, g = pedras(p, 341, 5, .060, .15, .78, desv=.012); p.cor('#ffe3bd', .30 * b * (t[..., 1] > .62)); p.cor('#c98a70', .22 * b * (t[..., 1] < .22)); p.cor('#9a8fb0', .16 * b * (np.abs(t[..., 1] - .4) < .07)); p.cor('#6b4636', .72 * (1 - b)); p.cor('#6f8f3e', .60 * (1 - b) * suave(-.1, .9, ruido(347, 2, 12))); p.cor('#ffffff', .20 * b * suave(2.1, 2.9, g)); p.cor('#5a4a60', .16 * b * suave(2., 2.8, -g))
@camada(31, 1.4, .8)
def barranco(p):  # barranco: camadas deitadas de terra e pedra
    y = Y * 7 + ruido(351, 1, 6) * .16 + ruido(352, 6, 40) * .03; k = np.floor(y).astype(int) % 7; f = y % 1; r = np.random.default_rng(35).random((7, 4)); t = r[k]; q = ruido(353, 5, 90, 0, .22); g = ruido(354, 60, 380, queda=.4); bo = suave(.10, 0, f) ; d1, d2, K, c, R = celulas(355, 18, .95, (1, 1)); s = R[K]; Rr = .1 + s[..., 1] * .26; pd = suave(Rr + .05, Rr - .05, d1) * (s[..., 0] > .74) * (t[..., 2] > .35); al = np.sqrt(cl(1 - (d1 / (Rr + .02)) ** 2)) * pd
    p.h += (suave(0, .22, f) * .45 + suave(1., .75, f) * .1) + q * .06 + g * .03 + al * .35; p.luz += (t[..., 0] - .5) * .16 + q * .035 + g * .03 - bo * .20 + suave(.12, .24, f) * suave(.45, .26, f) * .08 + pd * (s[..., 3] - .4) * .14; p.cor('#ffe9c0', .22 * (t[..., 1] > .6) + .30 * pd * (s[..., 4] > .4)); p.cor('#4a2030', .16 * (t[..., 1] < .3) + .45 * bo)
if __name__ == '__main__':
    pasta = sys.argv[1]; os.makedirs(pasta, exist_ok=True); quais = [int(a) for a in sys.argv[2:]] or sorted(CAM)
    for k in quais: p = Pinta(); f, forca, ao = CAM[k]; f(p); p.guarda(pasta, k, forca, ao); print(k, getattr(f, '__name__', ''), f'{p.a.mean():.2f}', flush=True)
