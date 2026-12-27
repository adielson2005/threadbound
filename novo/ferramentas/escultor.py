"""Escultor: modela por volumes (campos de distância) e exporta malhas leves para o jogo.

Cada modelo é uma lista de peças; cada peça funde formas macias (união suave), com cor e estampa
misturadas na junção. A malha sai do campo (marching cubes), é simplificada, volta à superfície
exata e ganha normais do campo e sombra de contato (AO) por vértice.
Eixos: Y para cima, +Z para a frente, metros.
"""
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification

LISO, CHITA, XADREZ, BOLINHA, MADEIRA, PALHA, RENDA, TELHA, TRICO, PEDRA, LISTRA, VINIL, PELE, CABELO, JEANS = range(15)


def cor(h):
    h = h.lstrip('#')
    c = np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)])
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)  # linear


def rot(rx=0, ry=0, rz=0):
    rx, ry, rz = np.radians([rx, ry, rz])
    X = np.array([[1, 0, 0], [0, np.cos(rx), -np.sin(rx)], [0, np.sin(rx), np.cos(rx)]])
    Y = np.array([[np.cos(ry), 0, np.sin(ry)], [0, 1, 0], [-np.sin(ry), 0, np.cos(ry)]])
    Z = np.array([[np.cos(rz), -np.sin(rz), 0], [np.sin(rz), np.cos(rz), 0], [0, 0, 1]])
    return Y @ X @ Z


def _loc(p, c, r):
    q = p - np.asarray(c, float)
    return q if r is None else q @ rot(*r)


def elip(c, r, g=None):
    r = np.broadcast_to(np.asarray(r, float), (3,))
    def f(p):
        q = _loc(p, c, g)
        k0 = np.linalg.norm(q / r, axis=1); k1 = np.linalg.norm(q / (r * r), axis=1)
        return k0 * (k0 - 1) / np.maximum(k1, 1e-9)
    f.cx = (np.array(c, float), float(r.max())); return f


def caps(a, b, ra, rb=None):
    a, b = np.array(a, float), np.array(b, float); rb = ra if rb is None else rb
    def f(p):
        ab = b - a; t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1)
        return np.linalg.norm(p - a - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t)
    f.cx = ((a + b) / 2, float(np.linalg.norm(b - a) / 2 + max(ra, rb))); return f


def caixa(c, m, raio=0.03, g=None):
    m = np.asarray(m, float)
    def f(p):
        q = np.abs(_loc(p, c, g)) - (m - raio)
        return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - raio
    f.cx = (np.array(c, float), float(np.linalg.norm(m))); return f


def cone(c, h, r0, r1, raio=0.03, g=None):
    """tronco de cone em pé (y de -h a h a partir do centro), base r0, topo r1"""
    def f(p):
        q = _loc(p, c, g); d = np.hypot(q[:, 0], q[:, 2]); t = np.clip((q[:, 1] + h) / (2 * h), 0, 1)
        k = (r0 - r1) / (2 * h); lado = (d - (r0 + (r1 - r0) * t) + raio) / np.sqrt(1 + k * k)
        y = np.abs(q[:, 1]) - h + raio
        return np.hypot(np.maximum(lado, 0), np.maximum(y, 0)) + np.minimum(np.maximum(lado, y), 0) - raio
    f.cx = (np.array(c, float), float(np.hypot(h, max(r0, r1)))); return f


def toro(c, R, r, g=None, achata=1.0):
    def f(p):
        q = _loc(p, c, g); a = np.hypot(q[:, 0], q[:, 2]) - R
        return np.hypot(a, q[:, 1] / achata) * min(1, achata) - r
    f.cx = (np.array(c, float), R + r * max(1, achata)); return f


def prisma(c, m, raio=0.05, g=None):
    """telhado de duas águas: meia-largura m[0] (x), altura m[1], meia-profundidade m[2]"""
    n = np.array([m[1], m[0]]) / np.hypot(m[0], m[1])
    def f(p):
        q = _loc(p, c, g)
        a = np.abs(q[:, 0]) * n[0] + (q[:, 1] - m[1]) * n[1]
        d = np.stack([a + raio, -q[:, 1] + raio, np.abs(q[:, 2]) - m[2] + raio], 1)
        return np.linalg.norm(np.maximum(d, 0), axis=1) + np.minimum(d.max(1), 0) - raio
    f.cx = (np.array(c, float), float(np.linalg.norm(m))); return f


def onda(f, amp, fr, seed=0):
    """irregularidade suave (tecido estofado, pedra)"""
    r = np.random.default_rng(seed); D = r.normal(size=(5, 3)) * fr; F = r.random(5) * 6.28
    def g(p): return f(p) + amp * np.sin(p @ D.T + F).sum(1) / 2.2
    g.cx = (f.cx[0], f.cx[1] + amp * 2.5); return g


def rocha(c, r, seed=0, n=15, lasca=.3, quina=.05, g=None):
    """pedra lascada: um bloco cortado por planos, com quina gasta"""
    r = np.broadcast_to(np.asarray(r, float), (3,)); c = np.asarray(c, float); a = np.random.default_rng(seed); k = np.arange(n) + .5
    y = 1 - 2 * k / n; w = np.pi * (1 + 5 ** .5) * k; h = np.sqrt(1 - y * y); D = np.stack([np.cos(w) * h, y, np.sin(w) * h], 1) + a.normal(size=(n, 3)) * .22; D /= np.linalg.norm(D, axis=1)[:, None]; O = 1 - a.random(n) * lasca; m = r.min()
    def f(p): q = _loc(p, c, g) / r; d = q @ D.T - O; x = d.max(1); return (x + quina * np.log(np.exp((d - x[:, None]) / quina).sum(1))) * m * .9
    f.cx = (c, float(r.max()) * 1.25); return f


def coberta(f, y, gr=.03, amp=.12, fr=3, seed=0):
    """casca fina por cima de uma forma, só acima da altura y (musgo, neve, areia)"""
    a = np.random.default_rng(seed); D = a.normal(size=(4, 2)) * fr; F = a.random(4) * 6.28
    def g(p): b = y + amp * np.sin(p[:, [0, 2]] @ D.T + F).sum(1) / 1.6; return np.maximum(f(p) - gr, (b - p[:, 1]) * .8)
    g.cx = f.cx; return g


class Peca:
    def __init__(s, nome, alvo=2500, passo=None, ao=0.35):
        s.nome, s.alvo, s.passo, s.ops, s.ao = nome, alvo, passo, [], ao

    def mais(s, f, c, k=0.03, tec=LISO, esc=1.0): s.ops.append(('+', f, cor(c), k, tec, esc)); return s
    def menos(s, f, k=0.02, c=None, tec=LISO, esc=1.0): s.ops.append(('-', f, None if c is None else cor(c), k, tec, esc)); return s
    def tinta(s, f, c, tec=LISO, esc=1.0, borda=0.004): s.ops.append(('t', f, cor(c), borda, tec, esc)); return s

    def campo(s, p, cores=False, rapido=False):
        """rapido: longe de cada forma usa a distância à esfera que a envolve (basta para a grade)"""
        d = np.full(len(p), 1e3); C = np.zeros((len(p), 3)); T = np.zeros(len(p)); E = np.ones(len(p))
        for op, f, c, k, tec, esc in s.ops:
            if op == 't':
                if cores:
                    w = np.clip(0.5 - f(p) / (2 * k), 0, 1); C = C + (c - C) * w[:, None]; m = w > 0.5; T[m] = tec; E[m] = esc
                continue
            if rapido and hasattr(f, 'cx'):
                di = np.linalg.norm(p - f.cx[0], axis=1) - f.cx[1]; m = di < max(.012, 2 * k)
                if m.any(): di[m] = f(p[m])
                elif op == '-': continue
            else: di = f(p)
            if op == '+':
                h = np.clip(0.5 + 0.5 * (d - di) / k, 0, 1); novo = d + (di - d) * h - k * h * (1 - h)
                if cores:
                    hc = np.clip(0.5 + (d - di) / max(k * 0.35, 1e-4), 0, 1)
                    C = C + (c - C) * hc[:, None]; m = hc > 0.5; T[m] = tec; E[m] = esc
                d = novo
            else:
                h = np.clip(0.5 - 0.5 * (d + di) / k, 0, 1); d = d + (-di - d) * h + k * h * (1 - h)
                if cores and c is not None: C = C + (c - C) * h[:, None]; T[h > 0.5] = tec; E[(h > 0.5) & (tec != LISO)] = esc
        return (d, C, T, E) if cores else d

    def malha(s):
        lo = np.min([f.cx[0] - f.cx[1] for o, f, *_ in s.ops if o == '+'], 0); hi = np.max([f.cx[0] + f.cx[1] for o, f, *_ in s.ops if o == '+'], 0)
        tam = (hi - lo); st = s.passo or max(tam.max() / 110, (tam.prod() / 1.4e6) ** (1 / 3)); lo = lo - 3 * st; hi = hi + 3 * st
        ax = [np.arange(lo[i], hi[i] + st, st) for i in range(3)]; G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).reshape(-1, 3)
        D = np.concatenate([s.campo(G[i:i + 60000], rapido=True) for i in range(0, len(G), 60000)]).reshape([len(a) for a in ax])
        V, F, _, _ = marching_cubes(D, 0); V = V * st + lo; F = F[:, ::-1]
        if len(F) > s.alvo:
            V, F = fast_simplification.simplify(V.astype(np.float32), F.astype(np.int32), target_reduction=1 - s.alvo / len(F), agg=4)
            V = V.astype(float)
        def grad(p, e):
            I = np.eye(3) * e
            return np.stack([s.campo(p + I[i]) - s.campo(p - I[i]) for i in range(3)], 1) / (2 * e)
        for _ in range(2):
            g = grad(V, st * 0.4); d = s.campo(V); V = V - np.clip(d / np.maximum((g * g).sum(1), 0.2), -st, st)[:, None] * g
        N = grad(V, st * 0.7); N /= np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]
        # orientação das faces de acordo com as normais do campo
        fn = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
        if (fn * N[F[:, 0]]).sum() < 0: F = F[:, ::-1]
        ao = np.zeros(len(V)); esc = s.ao * min(1, tam.max())
        for i in range(1, 5):
            h = esc * i / 4; ao += np.maximum(0, h - s.campo(V + N * h)) / h / 2 ** (i - 1)
        ao = np.clip(1 - ao * 0.62, 0.22, 1)
        _, C, T, E = s.campo(V - N * st * 0.1, True)
        return dict(nome=s.nome, V=V, N=N, C=np.clip(C, 0, 1), T=T, E=E, AO=ao, F=F)
