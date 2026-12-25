// Física: terreno + formas simples. Cada forma tem base e um topo (que pode ser inclinado, como
// telhado); por cima é chão, pelos lados é parede. As que se movem levam quem está em cima.
import { altura, LAGOA } from './mapa.js';
import { gelada } from './agua.js';
import { paredesFinas, chaoFino, tetoFino, visaoFina, PISO } from './casca.js';
export const formas = [], ventos = [], GELO = { gelo: true };
const DEG = 48; // graus: acima disso o terreno escorrega
export const cilindro = (x, z, r, y0, y1, o = {}) => nova({ t: 0, x, z, r, y0, y1, ...o });
export const caixa = (x, z, mx, mz, ry, y0, y1, o = {}) => nova({ t: 1, x, z, mx, mz, c: Math.cos(ry), s: Math.sin(ry), r: Math.hypot(mx, mz), y0, y1, ...o });
function nova(f) { f.vx = f.vy = f.vz = 0; f.ativa = true; formas.push(f); return f; }
export const remover = f => { const i = formas.indexOf(f); if (i >= 0) formas.splice(i, 1); };
function topo(f, x, z) { // altura do topo naquele ponto, ou null fora da forma
  const dx = x - f.x, dz = z - f.z;
  if (f.t === 0) { const d2 = dx * dx + dz * dz; if (d2 > f.r * f.r) return null; return f.cone ? f.y1 - Math.sqrt(d2) * f.cone : f.y1; }
  const a = dx * f.c - dz * f.s, b = dx * f.s + dz * f.c; if (Math.abs(a) > f.mx || Math.abs(b) > f.mz) return null;
  return f.telha ? f.y1 - Math.abs(a) * f.telha : f.y1;
}
const DEGRAU = .45;
// chão embaixo de (x, y, z): a superfície mais alta que não passa da altura do degrau
// fino: usa a malha esculpida no lugar das formas marcadas com `fina` (só para a heroína)
export function chao(x, y, z, r = 0, saida = {}, fino = false) {
  let h = altura(x, z), f = null; if (fino) { const m = chaoFino(x, y, z, DEGRAU); if (m > h) { h = PISO.y1 = m; f = PISO; } }
  if (gelada() && y > LAGOA.n - 1 && LAGOA.n > h && (x - LAGOA.x) ** 2 + (z - LAGOA.z) ** 2 < 72) { h = LAGOA.n; f = GELO; }
  for (const q of formas) { if (!q.ativa || q.fantasma || (fino && q.fina)) continue; const dx = x - q.x, dz = z - q.z, R = q.r + r; if (dx * dx + dz * dz > R * R) continue;
    let t = topo(q, x, z); if (t === null && r > 0) { const d = Math.hypot(dx, dz) || 1, k = Math.max(0, d - r) / d; t = topo(q, q.x + dx * k, q.z + dz * k); }
    if (t !== null && t > h && t <= y + DEGRAU) { h = t; f = q; } }
  saida.y = h; saida.f = f; return saida;
}
// empurra o corpo (raio r, altura a) para fora das paredes; devolve true se bateu
export function paredes(p, r, a, v, fino = false) {
  let bateu = false; const rr = r;
  for (const q of formas) { if (!q.ativa || q.plataforma) continue; if (fino && q.fina) { if (p.y + 1.2 >= q.y1) continue; r = q.t ? -.55 : -q.r * .45; } else r = rr; const dx = p.x - q.x, dz = p.z - q.z, R = q.r + r; if (dx * dx + dz * dz > R * R || p.y + a < q.y0) continue;
    const t = topo(q, p.x, p.z) ?? (q.telha ? q.y1 - q.mx * q.telha : q.cone ? q.y1 - q.r * q.cone : q.y1); if (p.y + DEGRAU >= t) continue;
    let nx, nz, m;
    if (q.t === 0) { const d = Math.hypot(dx, dz) || 1e-4; m = R - d; nx = dx / d; nz = dz / d; }
    else { const u = dx * q.c - dz * q.s, w = dx * q.s + dz * q.c, qu = Math.abs(u) - q.mx, qw = Math.abs(w) - q.mz; if (qu > r || qw > r) continue; let lu = 0, lw = 0;
      if (qu > 0 && qw > 0) { const d = Math.hypot(qu, qw); if (d > r) continue; m = r - d; lu = qu / d * Math.sign(u); lw = qw / d * Math.sign(w); } else if (qu > qw) { m = r - qu; lu = Math.sign(u); } else { m = r - qw; lw = Math.sign(w); }
      nx = lu * q.c + lw * q.s; nz = -lu * q.s + lw * q.c; }
    if (m <= 0) continue; p.x += nx * m; p.z += nz * m; bateu = true; if (v) { const k = v.x * nx + v.z * nz; if (k < 0) { v.x -= nx * k; v.z -= nz * k; } } }
  if (fino && paredesFinas(p, rr, v, a)) bateu = true;
  // encosta íngreme é parede
  const lim = Math.tan(DEG / 57.3), e = .55; const h0 = altura(p.x, p.z);
  if (h0 > p.y - .1) { const gx = (altura(p.x + e, p.z) - altura(p.x - e, p.z)) / (2 * e), gz = (altura(p.x, p.z + e) - altura(p.x, p.z - e)) / (2 * e), g = Math.hypot(gx, gz);
    if (g > lim) { const nx = -gx / g, nz = -gz / g, s = Math.min(.12, (h0 - p.y + .1) / g + .02); p.x += nx * s; p.z += nz * s; bateu = true; if (v) { const k = v.x * nx + v.z * nz; if (k < 0) { v.x -= nx * k; v.z -= nz * k; } } } }
  return bateu;
}
export function teto(p, a, fino = false) { let y = fino ? tetoFino(p.x, p.y, p.z) : 1e9; for (const q of formas) { if (!q.ativa || q.plataforma || (fino && q.fina)) continue; if (q.y0 > p.y + a * .5 && topo(q, p.x, p.z) !== null) y = Math.min(y, q.y0); } return y; }
// a linha de visão (câmera): até onde dá para ir de a até b
export function visao(a, b, folga = .35) {
  const n = 14; let ult = visaoFina(a, b);
  for (let i = 1; i <= n; i++) { const t = i / n, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t, z = a.z + (b.z - a.z) * t; if (altura(x, z) + folga > y) return Math.min(ult, Math.max(.12, t - 1.2 / n));
    for (const q of formas) { if (!q.ativa || q.vaza || q.fina || q.plataforma || q.r < .7) continue; const dx = x - q.x, dz = z - q.z; if (dx * dx + dz * dz > (q.r + folga) ** 2 || y < q.y0) continue; const h = topo(q, x, z); if (h !== null && y < h + folga) return Math.min(ult, Math.max(.12, t - 1.2 / n)); } }
  return ult;
}
