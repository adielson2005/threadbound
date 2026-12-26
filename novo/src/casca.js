// Colisão fina: usa a própria malha esculpida. Cada modelo guarda seus triângulos numa grade; cada
// objeto do mapa só diz onde está. Assim ninguém entra em parede, galho, barco ou brinquedo.
import * as THREE from 'three';
const V = () => new THREE.Vector3(), a = V(), b = V(), c = V(), ab = V(), ac = V(), ap = V(), q = V(), n = V(), o = V(), d = V(), e1 = V(), e2 = V(), melhor = V();
const L = [], prontos = new Map(); let perto = [], px = 1e9, pz = 1e9;
class Malha { // triângulos de uma geometria numa grade vista de cima
  constructor(g) {
    const P = this.P = g.attributes.position.array, I = this.I = g.index.array.subarray(0, g.userData.cheio), n = I.length / 3; g.computeBoundingBox(); const B = this.B = g.boundingBox; this.c = Math.max(.3, Math.min(1.2, Math.max(B.max.x - B.min.x, B.max.z - B.min.z) / 22)); this.nx = Math.ceil((B.max.x - B.min.x) / this.c) + 1; this.nz = Math.ceil((B.max.z - B.min.z) / this.c) + 1;
    const Y = this.Y = new Float32Array(n * 2), N = this.nx * this.nz, conta = new Uint32Array(N + 1), faixa = new Uint16Array(n * 4);
    for (let i = 0; i < n; i++) { const A = I[i * 3] * 3, C = I[i * 3 + 1] * 3, D = I[i * 3 + 2] * 3; Y[i * 2] = Math.min(P[A + 1], P[C + 1], P[D + 1]); Y[i * 2 + 1] = Math.max(P[A + 1], P[C + 1], P[D + 1]);
      const x0 = this.cx(Math.min(P[A], P[C], P[D])), x1 = this.cx(Math.max(P[A], P[C], P[D])), z0 = this.cz(Math.min(P[A + 2], P[C + 2], P[D + 2])), z1 = this.cz(Math.max(P[A + 2], P[C + 2], P[D + 2])); faixa.set([x0, x1, z0, z1], i * 4); for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) conta[z * this.nx + x + 1]++; }
    for (let i = 0; i < N; i++) conta[i + 1] += conta[i]; const T = this.T = new Uint32Array(conta[N]), pos = conta.slice(); for (let i = 0; i < n; i++) for (let z = faixa[i * 4 + 2]; z <= faixa[i * 4 + 3]; z++) for (let x = faixa[i * 4]; x <= faixa[i * 4 + 1]; x++) T[pos[z * this.nx + x]++] = i; this.ini = conta; this.visto = new Uint32Array(n); this.vez = 0;
  }
  cx(x) { return Math.max(0, Math.min(this.nx - 1, (x - this.B.min.x) / this.c | 0)); } cz(z) { return Math.max(0, Math.min(this.nz - 1, (z - this.B.min.z) / this.c | 0)); }
  // chama f(triângulo) para os que podem tocar a caixa (cada um uma vez só)
  cada(x0, y0, z0, x1, y1, z1, f) { const B = this.B; if (x1 < B.min.x || x0 > B.max.x || z1 < B.min.z || z0 > B.max.z || y1 < B.min.y || y0 > B.max.y) return; const v = ++this.vez, X0 = this.cx(x0), X1 = this.cx(x1), Z0 = this.cz(z0), Z1 = this.cz(z1), T = this.T, Y = this.Y; for (let z = Z0; z <= Z1; z++) for (let x = X0; x <= X1; x++) { const k = z * this.nx + x; for (let i = this.ini[k], m = this.ini[k + 1]; i < m; i++) { const t = T[i]; if (this.visto[t] === v) continue; this.visto[t] = v; if (Y[t * 2] > y1 || Y[t * 2 + 1] < y0) continue; f(t); } } }
  tri(t) { const I = this.I, P = this.P; a.fromArray(P, I[t * 3] * 3); b.fromArray(P, I[t * 3 + 1] * 3); c.fromArray(P, I[t * 3 + 2] * 3); }
}
const malhaDe = g => { let m = prontos.get(g); if (!m) prontos.set(g, m = new Malha(g)); return m; };
// o: {chao: dá para pisar, vaza: a câmera ignora}
export function solido(geo, matriz, o = {}) { const s = { geo, m: new THREE.Matrix4(), inv: new THREE.Matrix4(), e: 1, chao: true, vaza: false, ativa: true, fixa: true, ...o }; s.mover = M => { s.m.copy(M); s.inv.copy(M).invert(); s.e = M.getMaxScaleOnAxis(); geo.boundingSphere || geo.computeBoundingSphere(); o2.copy(geo.boundingSphere.center).applyMatrix4(M); s.x = o2.x; s.y = o2.y; s.z = o2.z; s.r = geo.boundingSphere.radius * s.e; }; s.mover(matriz); L.push(s); px = 1e9; return s; }
const o2 = V(); export const tirarSolido = s => { const i = L.indexOf(s); if (i >= 0) L.splice(i, 1); px = 1e9; }; export const solidos = L;
// todas as peças de um boneco parado
export function solidoBoneco(g, o) { g.updateMatrixWorld(true); return Object.values(g.pecas).map(p => solido(p.geometry, p.matrixWorld, o)); }
export function solidosDe(im, o) { const M = new THREE.Matrix4(), L = []; for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, M); L.push(solido(im.geometry, M, o)); } return L; }
// guarda só os vizinhos, para não olhar o mapa inteiro a cada passo
function vizinhos(x, z) { if (Math.abs(x - px) < 1.5 && Math.abs(z - pz) < 1.5) return perto; px = x; pz = z; perto = L.filter(s => Math.hypot(s.x - x, s.z - z) < s.r + 4 || !s.fixa); return perto; }
function maisPerto(p, s) { // ponto do triângulo a b c mais perto de p
  ab.subVectors(b, a); ac.subVectors(c, a); ap.subVectors(p, a); const d1 = ab.dot(ap), d2 = ac.dot(ap); if (d1 <= 0 && d2 <= 0) return s.copy(a); ap.subVectors(p, b); const d3 = ab.dot(ap), d4 = ac.dot(ap); if (d3 >= 0 && d4 <= d3) return s.copy(b); const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) return s.copy(a).addScaledVector(ab, d1 / (d1 - d3)); ap.subVectors(p, c); const d5 = ab.dot(ap), d6 = ac.dot(ap); if (d6 >= 0 && d5 <= d6) return s.copy(c); const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) return s.copy(a).addScaledVector(ac, d2 / (d2 - d6)); const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) return s.copy(b).addScaledVector(ap.subVectors(c, b), (d4 - d3) / (d4 - d3 + d5 - d6)); const k = 1 / (va + vb + vc); return s.copy(a).addScaledVector(ab, vb * k).addScaledVector(ac, vc * k); }
// empurra o corpo para fora: três bolas empilhadas entre o degrau e a cabeça
const ALT = [.8, 1.04, 1.28];
export function paredesFinas(p, r, v, alto = 1.62) {
  let bateu = false; const viz = vizinhos(p.x, p.z);
  for (let vez = 0; vez < 3; vez++) { let achou = false;
    for (const s of viz) { if (!s.ativa || Math.hypot(s.x - p.x, s.z - p.z) > s.r + r || p.y > s.y + s.r || p.y + alto < s.y - s.r) continue; const M = malhaDe(s.geo), R = r / s.e; let fundo = 0;
      for (const h of ALT) { o.set(p.x, p.y + h, p.z).applyMatrix4(s.inv); M.cada(o.x - R, o.y - R, o.z - R, o.x + R, o.y + R, o.z + R, t => { M.tri(t); maisPerto(o, q); const D = d.subVectors(o, q).length(); if (D >= R || D < 1e-6) return; e1.subVectors(b, a); e2.subVectors(c, a); n.crossVectors(e1, e2); if (n.dot(d) < 0) return; // só o lado de fora
          d.transformDirection(s.m); const lado = Math.hypot(d.x, d.z); if (lado < .3) return; const f = (R - D) * s.e / Math.max(lado, .5); if (f > fundo) { fundo = f; melhor.set(d.x / lado, 0, d.z / lado); } }); }
      if (fundo > 1e-4) { fundo = Math.min(fundo, r); p.x += melhor.x * fundo; p.z += melhor.z * fundo; achou = bateu = true; if (v) { const k = v.x * melhor.x + v.z * melhor.z; if (k < 0) { v.x -= melhor.x * k; v.z -= melhor.z * k; if (s.r < 1.7 && Math.hypot(v.x, v.z) < -k * .5) { const tx = -melhor.z, tz = melhor.x, l = (p.x - s.x) * tx + (p.z - s.z) * tz < 0 ? -1 : 1; v.x -= tx * l * k * .6; v.z -= tz * l * k * .6; } } } } }
    if (!achou) break; }
  return bateu;
}
// raio para baixo (ou para cima): altura da malha naquele ponto
function raio(x, z, de, ate, cima) {
  let m = cima ? 1e9 : -1e9; for (const s of vizinhos(x, z)) { if (!s.ativa || !cima && !s.chao || Math.hypot(s.x - x, s.z - z) > s.r) continue; const alto = Math.max(de, ate), baixo = Math.min(de, ate); if (baixo > s.y + s.r || alto < s.y - s.r) continue; const M = malhaDe(s.geo); o.set(x, de, z).applyMatrix4(s.inv); q.set(x, ate, z).applyMatrix4(s.inv); d.subVectors(q, o); const dx = d.x, dy = d.y, dz = d.z;
    M.cada(Math.min(o.x, q.x), Math.min(o.y, q.y), Math.min(o.z, q.z), Math.max(o.x, q.x), Math.max(o.y, q.y), Math.max(o.z, q.z), t => { M.tri(t); e1.subVectors(b, a); e2.subVectors(c, a); n.crossVectors(e1, e2); const det = -(n.x * dx + n.y * dy + n.z * dz); if (cima ? det > -1e-9 && det < 1e-9 : det < 1e-9) return; ap.subVectors(o, a); const k = n.dot(ap) / det; if (k < 0 || k > 1) return; ab.set(dx, dy, dz); ac.crossVectors(ap, ab); const u = e2.dot(ac) / det, w = -e1.dot(ac) / det; if (u < -1e-4 || w < -1e-4 || u + w > 1.0001) return; n.transformDirection(s.m); if (Math.abs(n.y) < .5) return; const y = de + (ate - de) * k; if (cima ? y < m : y > m) m = y; }); }
  return m;
}
export const PISO = { malha: true, vx: 0, vy: 0, vz: 0, y1: 0 };
export function chaoFino(x, y, z, degrau) { let m = raio(x, z, y + degrau, y - 1.2, false); if (m < y - .5) for (const [i, j] of [[.16, 0], [-.16, 0], [0, .16], [0, -.16]]) m = Math.max(m, raio(x + i, z + j, y + degrau, y - 1.2, false)); return m; }
export const tetoFino = (x, y, z) => raio(x, z, y + .9, y + 1.9, true);
// câmera: até onde a linha de a até b está livre (só o que é grande)
export function visaoFina(A, B, passo = .28) {
  let k = 1; const D = Math.hypot(B.x - A.x, B.y - A.y, B.z - A.z); for (const s of L) { if (!s.ativa || s.vaza || s.r < .9) continue; const t = Math.max(0, Math.min(1, ((s.x - A.x) * (B.x - A.x) + (s.y - A.y) * (B.y - A.y) + (s.z - A.z) * (B.z - A.z)) / (D * D || 1))), X = A.x + (B.x - A.x) * t - s.x, Y = A.y + (B.y - A.y) * t - s.y, Z = A.z + (B.z - A.z) * t - s.z; if (X * X + Y * Y + Z * Z > (s.r + .2) ** 2) continue; const M = malhaDe(s.geo), R = .2 / s.e, n = Math.ceil(D / passo); let bate = false;
    for (let i = 2; i <= n && i / n < k; i++) { const u = i / n; ap.set(A.x + (B.x - A.x) * u, A.y + (B.y - A.y) * u, A.z + (B.z - A.z) * u).applyMatrix4(s.inv); const x = ap.x, y = ap.y, z = ap.z; M.cada(x - R, y - R, z - R, x + R, y + R, z + R, t => { if (bate) return; M.tri(t); o.set(x, y, z); if (maisPerto(o, q).distanceToSquared(o) < R * R) bate = true; }); if (bate) { k = Math.max(.12, (i - 1) / n); break; } } }
  return k;
}
