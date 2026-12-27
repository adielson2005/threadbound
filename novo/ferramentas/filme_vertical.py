# Versão em pé do filme (1080x1920: Reels, TikTok, Shorts), feita dos quadros já emendados:
#   python3 filme_vertical.py <pasta seq> <saída> <planos.json> <fonte .ttf> [quadro,quadro…]
# Parece uma página do caderno: a fala escrita em cima, a cena no meio e o nome do jogo embaixo.
import json, os, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
Q, S, arq, fonte = sys.argv[1:5]; FPS, W, H = 24, 1080, 1920; PAUTA = 89; X0, Y0, LV, AV = 0, 96 + 5 * PAUTA, 1080, 1066
PAPEL, TINTA, CANETA = (246, 241, 230), (37, 34, 46), (43, 73, 184); P = json.load(open(arq))['planos']
FALAS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../dados/historia.json')))
# centro do recorte em cada plano (fração da largura), no começo e no fim dele
MEIO = {'ceu': (.5, .5), 'familia': (.49, .49), 'ravi': (.5, .56), 'nomes': (.52, .52), 'agencia': (.5, .5), 'nara': (.44, .5), 'bento': (.55, .45), 'mao': (.57, .57), 'pista': (.46, .46), 'verm': (.5, .52), 'azul': (.46, .5), 'amar': (.5, .52), 'duelo': (.56, .5), 'quem': (.5, .5), 'lado': (.52, .52), 'juntos': (.5, .5)}
# quanto da largura aparece: o normal é o quadrado; onde há letra na cena o quadro abre (de, para, começo e fim da abertura no plano)
QD = 9 / 16; ABRE = {'nomes': (.7, .7, 0, 1), 'nara': (QD, .97, .34, .56), 'bento': (.92, .92, 0, 1), 'mao': (.86, .86, 0, 1), 'juntos': (QD, .66, .42, .62)}
INI = np.cumsum([0] + [p[1] for p in P]); sv = lambda k: k * k * (3 - 2 * k); cl = lambda k: min(1, max(0, k))
def meio(t):
    i = min(len(P) - 1, int(np.searchsorted(INI, t, 'right') - 1)); a, b = MEIO[P[i][0]]; m = a + (b - a) * sv(cl((t - INI[i]) / P[i][1]))
    if i and P[i - 1][3]: k = cl((t - INI[i]) * FPS / P[i - 1][3]); m = MEIO[P[i - 1][0]][1] * (1 - sv(k)) + m * sv(k)  # acompanha a emenda
    return m
def abre(t):
    i = min(len(P) - 1, int(np.searchsorted(INI, t, 'right') - 1)); v = lambda j, k: (lambda a, b, c, d: a + (b - a) * sv(cl((k - c) / (d - c))))(*ABRE.get(P[j][0], (QD, QD, 0, 1))); m = v(i, (t - INI[i]) / P[i][1])
    if i and P[i - 1][3]: k = cl((t - INI[i]) * FPS / P[i - 1][3]); m = v(i - 1, 1) * (1 - sv(k)) + m * sv(k)
    return m
def linhas(d, txt, f, larg):
    out = ['']
    for p in txt.split():
        if d.textlength((out[-1] + ' ' + p).strip(), f) > larg: out.append(p)
        else: out[-1] = (out[-1] + ' ' + p).strip()
    if len(out) > 1:  # equilibra: nenhuma palavra sozinha na última linha
        n = len(out); alvo = d.textlength(txt, f) / n * 1.12; o2 = ['']
        for p in txt.split():
            if d.textlength((o2[-1] + ' ' + p).strip(), f) > max(alvo, larg * .45) and len(o2) < n: o2.append(p)
            else: o2[-1] = (o2[-1] + ' ' + p).strip()
        if all(d.textlength(q, f) <= larg for q in o2): out = o2
    return out
def escreve(im, txt, base, tam, cor, k=1, alfa=1, larg=930):  # base: linha da pauta onde pousa a última linha; k: quanto já foi escrito
    f = ImageFont.truetype(fonte, tam); d = ImageDraw.Draw(im); L = linhas(d, txt, f, larg); tot = sum(d.textlength(l, f) for l in L); feito = k * tot; m = Image.new('L', (W, H), 0); n = len(L)
    for i, l in enumerate(L):
        w = d.textlength(l, f); x = (W - w) / 2; y = 96 + (base - (n - 1 - i)) * PAUTA - 7; e = Image.new('L', (W, int(tam * 1.6)), 0); ImageDraw.Draw(e).text((x, tam * 1.1), l, 255, f, anchor='ls'); q = cl(feito / w if w else 1); feito -= w
        if q <= 0: break
        a = np.asarray(e, np.float32); r = np.clip((x + (w + 40) * q - np.arange(W)) / 40, 0, 1) if q < 1 else 1; m.paste(Image.fromarray((a * r).astype(np.uint8)), (0, int(y - tam * 1.1)), Image.fromarray((a * r).astype(np.uint8)))
    im.paste(cor, (0, 0), m.point(lambda v: int(v * alfa)))
def fundo():
    im = Image.new('RGB', (W, H), PAPEL); d = ImageDraw.Draw(im)
    for y in range(96, H, PAUTA): d.line([(0, y), (W, y)], (222, 222, 226), 2)
    d.line([(74, 0), (74, H)], (240, 208, 204), 2); return im
def traco(im, y0, av):  # moldura riscada à mão, dois riscos quase iguais
    B = 2; o = Image.new('L', (W * B, H * B), 0); d = ImageDraw.Draw(o); r = np.random.default_rng(4)
    for y, s in ((y0, 1), (y0 + av, 2)):
        x = np.linspace(-20, W + 20, 26); yy = y + np.cumsum(r.normal(0, .9, 26)) * .8; yy -= np.linspace(yy[0] - y, yy[-1] - y, 26); d.line([(a * B, b * B) for a, b in zip(x, yy)], 255, 9 * B, joint='curve')
    im.paste(TINTA, (0, 0), o.resize((W, H), Image.LANCZOS))
BASE = None
def faz(i):
    global BASE
    if BASE is None: BASE = fundo()
    t = i / FPS; im = BASE.copy(); q = Image.open(f'{Q}/{i:05d}.jpg').convert('RGB'); w, h = q.size; lc = max(h * LV / AV, abre(t) * w); av = round(LV * h / lc); y0 = Y0 + (AV - av) // 2; x = min(w - lc, max(0, meio(t) * w - lc / 2)); im.paste(q.resize((LV, av), Image.LANCZOS, (x, 0, x + lc, h)), (X0, y0)); traco(im, y0, av)
    for j, (a, b, txt) in enumerate(FALAS):
        fim = min(FALAS[j + 1][0] if j + 1 < len(FALAS) else b + .8, b + .8)
        if a <= t < fim: escreve(im, txt, 4 if len(txt) > 32 else 3, 94, CANETA, cl((t - a) / ((b - a) * .82)), cl((fim - t) / .12))
    z = FALAS[-1][1] + 1.0; k = cl((t - z) / .7)
    if k > 0: escreve(im, 'Siga @pavulagemstudios', 3, 94, CANETA, k)
    a = cl((INI[-2] + json.load(open(arq))['titulo'] - .1 - t) / .3)  # some quando o título aparece na cena
    if a > 0: escreve(im, 'Quem Roubou a Noite?', 18, 72, TINTA, 1, a)
    im.save(f'{S}/{i:05d}.jpg', quality=96, subsampling=0); return i
if __name__ == '__main__':
    os.makedirs(S, exist_ok=True); L = [int(v) for v in sys.argv[5].split(',')] if len(sys.argv) > 5 else range(len([f for f in os.listdir(Q) if f.endswith('.jpg')]))
    with Pool(int(os.environ.get('NUCLEOS', 4))) as p: print(len(p.map(faz, L, 8)), 'quadros em pé')
