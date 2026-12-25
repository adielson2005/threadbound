# Emenda os planos: python3 filme_junta.py <pasta dos quadros> <pasta de saída> <planos.json> [plano,plano…]
# Cada plano diz como passa para o seguinte (estrela, tinta, corte, clarao, chicote) e em quantos quadros.
import json, sys, os, glob
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
Q, S, arq = sys.argv[1:4]; F = json.load(open(arq))['planos']; FPS = 24; TINTA, OURO = (28, 16, 36), (247, 192, 46)
abre = lambda n, i: Image.open(f'{Q}/{n}_{i:04d}.jpg').convert('RGB'); sv = lambda k: k * k * (3 - 2 * k)
def forma(W, H, pts): m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(pts, fill=255); return m.filter(ImageFilter.GaussianBlur(H / 1400))
def estrela(W, H, r, g, c=(.5, .47)): return [(W * c[0] + np.sin(g + i * np.pi / 5) * (r if i % 2 == 0 else r * .52), H * c[1] - np.cos(g + i * np.pi / 5) * (r if i % 2 == 0 else r * .52)) for i in range(10)]
def mistura(a, b, tipo, k, W, H):  # a sai, b entra; k de 0 a 1
    if tipo == 'estrela':  # a estrela cresce girando e a cena nova está dentro dela
        r = H * 2.35 * k ** 1.9 + H * .03; g = (1 - k) * -1.1; o = a.copy()
        for cor, d in ((TINTA, .052 * H), (OURO, .036 * H), (TINTA, .012 * H)): o.paste(cor, (0, 0), forma(W, H, estrela(W, H, r + d, g)))
        o.paste(b, (0, 0), forma(W, H, estrela(W, H, r, g))); return o
    if tipo == 'tinta':  # pincelada larga: cobre de tinta e já revela o que vem
        def borda(p, sm): rng = np.random.default_rng(sm); ys = np.linspace(-.1, 1.1, 30); xs = p + .16 * (ys - .5) + np.interp(ys, np.linspace(-.1, 1.1, 15), rng.uniform(-.045, .045, 15)); return [(x * W, y * H) for x, y in zip(xs, ys)]
        f, t = -.25 + 1.75 * sv(k), -.62 + 1.85 * sv(k); o = a.copy(); o.paste(TINTA, (0, 0), forma(W, H, [(-W, -H)] + borda(f, 3) + [(-W, 2 * H)])); o.paste(b, (0, 0), forma(W, H, [(-W, -H)] + borda(t, 8) + [(-W, 2 * H)])); return o
    if tipo == 'corte':  # a lâmina passa e a imagem se parte em duas
        n = np.array([.42, .91]); L = lambda s: [(W * .5 + s * n[0] * 9999 + d * n[1] * 9999, H * .5 + s * n[1] * 9999 - d * n[0] * 9999) for d in (-1, 1)]
        lin = [(W * .5 - n[1] * 2 * W, H * .5 + n[0] * 2 * W), (W * .5 + n[1] * 2 * W, H * .5 - n[0] * 2 * W)]; o = b.copy()
        if k < .2: o = a.copy()
        d = max(0, (k - .2) / .8) ** 1.8 * H * 1.15
        if k >= .2:
            for s in (-1, 1): m = forma(W, H, lin + L(s)[::-1]); v = (int(s * n[0] * d + s * n[1] * d * .25), int(s * n[1] * d)); e = Image.new('L', (W, H), 0); e.paste(m, v); im = Image.new('RGB', (W, H), TINTA); im.paste(a, v); o.paste(im, (0, 0), e)
        g = max(0, 1 - k / .5) * H * .02
        if g > 1: dr = ImageDraw.Draw(o); p, u = lin; dr.polygon([p, ((p[0] + u[0]) / 2 + n[0] * g, (p[1] + u[1]) / 2 + n[1] * g), u, ((p[0] + u[0]) / 2 - n[0] * g, (p[1] + u[1]) / 2 - n[1] * g)], fill=(255, 244, 214))
        return o
    if tipo == 'clarao':  # clareia até quase branco e volta na cena nova
        c = (255, 246, 226); f = min(1, 2 * k) if k < .5 else 1; im = a if k < .5 else b; v = np.sin(k * np.pi) ** .8 * .96; e = Image.new('RGB', (W, H), c); r = float(np.sin(k * np.pi) * H * .012); im = im.filter(ImageFilter.GaussianBlur(r)) if r > .5 else im; return Image.blend(im, e, float(v))
    if tipo == 'chicote':  # a câmera vira depressa: as duas cenas correm lado a lado, borradas
        d = sv(k); A = np.concatenate([np.asarray(a), np.asarray(b)], 1).astype(np.float32); X = int(d * W); v = max(1, int(.75 * k * (1 - k) * W)); c = np.concatenate([np.zeros((H, 1, 3), np.float32), np.cumsum(A, 1, dtype=np.float64)], 1); i = X + np.arange(W); i0, i1 = np.clip(i - v // 2, 0, 2 * W), np.clip(i - v // 2 + v, 0, 2 * W)
        return Image.fromarray(((c[:, i1] - c[:, i0]) / np.maximum(1, i1 - i0)[None, :, None]).astype(np.uint8))
    raise SystemExit('emenda desconhecida: ' + tipo)
if __name__ == '__main__':
    os.makedirs(S, exist_ok=True); so = sys.argv[4].split(',') if len(sys.argv) > 4 else None; tarefas = []; g = 0
    for j, (n, d, *_) in enumerate(F):
        N = round(d * FPS); ant = F[j - 1] if j else None; e = ant[3] if ant and len(ant) > 3 else 0; Na = round(ant[1] * FPS) if ant else 0
        for i in range(N): tarefas.append((g, n, i, (ant[0], Na + i, ant[2], (i + 1) / (e + 1)) if i < e else None)); g += 1
    def faz(t):
        g, n, i, m = t; o = f'{S}/{g:05d}.jpg'
        if so and n not in so: return
        if os.path.lexists(o): os.remove(o)
        if not m: os.symlink(os.path.abspath(f'{Q}/{n}_{i:04d}.jpg'), o); return
        a, b = abre(m[0], m[1]), abre(n, i); mistura(a, b, m[2], m[3], *a.size).save(o, quality=95)
    with ThreadPoolExecutor(4) as ex: list(ex.map(faz, tarefas))
    print('quadros', g, round(g / FPS, 2), 's')
