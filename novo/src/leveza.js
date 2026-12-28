// Deixa o quadro barato sem mudar o que se vê:
// 1. cada malha é desenhada na versão mais simples cujo erro não passa de um ponto da tela;
// 2. o que ficou menor que um ponto não é desenhado; 3. o que está parado não é recalculado.
import * as THREE from 'three';
const P = THREE.Object3D.prototype, M = THREE.Mesh.prototype, F = THREE.Frustum.prototype, esf = new THREE.Sphere(), olho = new THREE.Vector3();
export const L = { foco: 400, tol: 1, ponto: .05, sombra: null, liga: true, tudo: false, aquece: false, gente: 1, fio: .3, miudo: 1, folga: .6 }; // gente: folga a mais nos personagens; fio: traço mais fino que isto (em pontos) não é desenhado
// chamado antes de desenhar, com a câmera no lugar: foco = altura da imagem em pontos / (2 tan(campo/2))
export function olhar(cam, altura, nivel, luz, area) {
  olho.setFromMatrixPosition(cam.matrixWorld); L.foco = altura / 2 * cam.projectionMatrix.elements[5]; L.tol = nivel.tol; L.gente = nivel.gente; L.fio = nivel.fio; L.miudo = nivel.aa > 2 ? 1 : 2; L.folga = nivel.aa > 2 ? .6 : 1; L.sombra = luz.shadow.getFrustum(); L.ponto = 2 * area / nivel.sombra;
  for (const f of antesDosLotes) f(); campo.setFromProjectionMatrix(mt.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); for (const l of lotes) l.reparte(); for (const f of noCampo) f(campo); }
// --- versão certa para a distância ---
const traco = d => Math.min(.0175, Math.max(.004, d * .0052)); // espessura do contorno (igual à conta em materiais.js)
function versao(o, g, folga, tinta) {
  const V = g.userData.lod; if (!V) return; let k = 0; if (L.tudo) { while (k + 1 < V.n.length && V.erros[k + 1] * (o.userData.esc ?? 1) <= folga) k++; g.drawRange.start = V.ini[k]; g.drawRange.count = V.n[k]; return; }
  if (L.liga) {
    const e = o.matrixWorld.elements; let d, s;
    if (o.isInstancedMesh) { const u = o.userData; s = u.esc ?? 1; if (u.dist !== undefined) d = u.dist; else { const b = o.boundingSphere; if (!b) return; esf.copy(b).applyMatrix4(o.matrixWorld); d = esf.center.distanceTo(olho) - esf.radius; } }
    else { const b = o.boundingSphere || g.boundingSphere; s = Math.sqrt(Math.max(e[0] * e[0] + e[1] * e[1] + e[2] * e[2], e[4] * e[4] + e[5] * e[5] + e[6] * e[6])); d = esf.center.copy(b.center).applyMatrix4(o.matrixWorld).distanceTo(olho) - b.radius * s; }
    let pode = Math.max(folga, L.tol * (o.isSkinnedMesh ? L.gente : 1) * Math.max(d, 0) / L.foco); if (tinta) pode = Math.max(pode, traco(d) * .5); /* o contorno esconde meio traço de erro */ pode /= s; while (k + 1 < V.n.length && V.erros[k + 1] <= pode) k++;
  }
  g.drawRange.start = V.ini[k]; g.drawRange.count = V.n[k];
}
M.onBeforeRender = function (r, c, cam, g, m) { versao(this, g, L.tudo || L.aquece ? 1e9 : 0, m.userData.tinta); };
M.onBeforeShadow = function (r, o, cam, luz, g, prof) { if (prof?.map && !prof.alphaTest) prof.map = null; versao(this, g, L.aquece ? 1e9 : L.ponto * L.folga); }; // a sombra não mostra detalhe menor que um ponto do mapa dela; e só lê a pintura de quem tem recorte, senão o three compila outro material à toa no meio do jogo
// --- pequeno demais para ver ---
F.intersectsObject = function (o) {
  if (L.aquece) return true;
  if (L.tudo) return this === L.sombra; // as peças da fatia já foram escolhidas; fora do mapa de sombra, nada é desenhado
  if (o.boundingSphere !== undefined) { if (o.boundingSphere === null) o.computeBoundingSphere(); esf.copy(o.boundingSphere); } else { const g = o.geometry; if (g.boundingSphere === null) g.computeBoundingSphere(); esf.copy(g.boundingSphere); }
  esf.applyMatrix4(o.matrixWorld); if (!this.intersectsSphere(esf)) return false; if (!L.liga || !o.isMesh) return true;
  if (this === L.sombra) return esf.radius > L.ponto * L.miudo; const d = esf.center.distanceTo(olho) - esf.radius; return esf.radius * L.foco > L.tol * d && !(o.material.userData?.tinta && .0175 * L.foco < L.fio * d);
};
// --- parado não é recalculado: só refaz a matriz se a posição, o giro ou o tamanho mudou ---
P.updateMatrix = function () {
  const p = this.position, q = this.quaternion, s = this.scale, a = this._ant;
  if (a === undefined) this._ant = { a: p.x, b: p.y, c: p.z, d: q._x, e: q._y, f: q._z, g: q._w, h: s.x, i: s.y, j: s.z };
  else if (a.a === p.x && a.b === p.y && a.c === p.z && a.d === q._x && a.e === q._y && a.f === q._z && a.g === q._w && a.h === s.x && a.i === s.y && a.j === s.z) return;
  else { a.a = p.x; a.b = p.y; a.c = p.z; a.d = q._x; a.e = q._y; a.f = q._z; a.g = q._w; a.h = s.x; a.i = s.y; a.j = s.z; }
  this.matrix.compose(p, q, s); this.matrixWorldNeedsUpdate = true;
};
// o que está escondido não é refeito; quando volta a aparecer, refaz tudo de uma vez
const anda = P.updateMatrixWorld; P.updateMatrixWorld = function (tudo) { if (!this.visible && L.liga) { this._ficou = true; return; } if (this._ficou) { this._ficou = false; tudo = true; } anda.call(this, tudo); };
const poe = P.add; P.add = function (...L) { poe.apply(this, L); for (const o of L) if (o?.isObject3D) o.matrixWorldNeedsUpdate = true; return this; }; // mudou de pai: refaz
// --- cópias espalhadas pela ilha (conchas, caixotes, troncos, casas): em cada quadro só entram as que aparecem.
// Duas malhas: a de perto faz sombra e tem detalhe; a de longe usa a versão simples e não faz sombra. ---
const campo = new THREE.Frustum(), mt = new THREE.Matrix4(), lotes = []; export const antesDosLotes = [], noCampo = []; // noCampo: quem escolhe o que desenhar pelo que a câmera vê (a grama)
export class Lote {
  constructor(cria, cap, geo, esc = 1) {
    const e = geo.boundingSphere; this.c = e.center; this.r = e.radius; this.raio = e.radius * esc; this.cap = cap; this.M = new Float32Array(cap * 16); this.C = null; this.n = 0; this.ve = true; this.ch = [-1, -1]; this.viva = true; this.alc = 1e9; this.m = [cria(cap), cria(cap)]; this.m[1].castShadow = false; lotes.push(this);
    for (const o of this.m) { o.frustumCulled = false; o.count = 0; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.userData = { ...o.userData, dist: 1e9 }; for (const f of o.children) { f.frustumCulled = false; f.userData = o.userData; } }
  }
  poe(m) { if (this.n < this.cap) m.toArray(this.M, this.n++ * 16); }
  // uma lista parada (cenário): copia as matrizes de uma malha instanciada pronta, que segue servindo para a colisão
  static de(o, cena, sombra = true) {
    const cria = n => { const m = new THREE.InstancedMesh(o.geometry, o.material, n); m.name = o.name; m.castShadow = sombra; m.receiveShadow = o.receiveShadow; m.customDepthMaterial = o.customDepthMaterial; m.userData.esc = o.userData.esc; if (o.instanceColor) m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); for (const f of o.children) { const r = new THREE.InstancedMesh(f.geometry, f.material, n); r.instanceMatrix = m.instanceMatrix; r.visible = f.visible; m.add(r); f.userData.copias = [...f.userData.copias || [], r]; } cena.add(m); return m; };
    if (o.geometry.boundingSphere === null) o.geometry.computeBoundingSphere(); const l = new Lote(cria, o.count, o.geometry, o.userData.esc || 1); l.fonte = o; l.M = o.instanceMatrix.array; l.C = o.instanceColor?.array; l.n = o.count; l.viva = false; return o.lote = l;
  }
  // na hora de desenhar, com a câmera já no lugar
  reparte() {
    const n = [0, 0], perto = [1e9, 1e9], ch = [7, 7], M = this.M, { x, y, z } = this.c; if (this.viva || this.fonte.instanceMatrix.version !== this.ver) { this.ch[0] = this.ch[1] = -1; this.ver = this.fonte?.instanceMatrix.version; }
    if (L.aquece) { for (const o of this.m) { o.count = Math.min(1, this.n); o.visible = true; o.instanceMatrix.array.set(this.M.subarray(0, 16)); if (this.C) o.instanceColor.array.set(this.C.subarray(0, 3)); for (const b of [o.instanceMatrix, this.C && o.instanceColor]) if (b) { b.clearUpdateRanges(); b.needsUpdate = true; } for (const f of o.children) { f.count = o.count; f.layers.mask = 1; } } this.ch[0] = this.ch[1] = -1; return; }
    if (L.tudo) { if (this.raio < .7 || !this.m[0].castShadow) { this.m[0].count = this.m[1].count = 0; this.ch[0] = this.ch[1] = -1; return; } }
    if (this.ve) for (let i = 0; i < this.n; i++) {
      const j = i * 16, e = Math.sqrt(Math.max(M[j] * M[j] + M[j + 1] * M[j + 1] + M[j + 2] * M[j + 2], M[j + 4] * M[j + 4] + M[j + 5] * M[j + 5] + M[j + 6] * M[j + 6])), R = this.r * e; if (R < 1e-3) continue; esf.center.set(M[j] * x + M[j + 4] * y + M[j + 8] * z + M[j + 12], M[j + 1] * x + M[j + 5] * y + M[j + 9] * z + M[j + 13], M[j + 2] * x + M[j + 6] * y + M[j + 10] * z + M[j + 14]); esf.radius = R + .3;
      const d = esf.center.distanceTo(olho) - R; if (!L.tudo && (L.liga && R * L.foco < L.tol * d || d > this.alc)) continue; const s = L.tudo || !L.sombra || L.sombra.intersectsSphere(esf); if (!s && !campo.intersectsSphere(esf)) continue;
      const k = s ? 0 : 1, q = n[k]++; this.m[k].instanceMatrix.array.set(M.subarray(j, j + 16), q * 16); if (this.C) this.m[k].instanceColor.array.set(this.C.subarray(i * 3, i * 3 + 3), q * 3); ch[k] = (ch[k] * 31 + i + 1) | 0; if (d < perto[k]) perto[k] = d;
    }
    for (let k = 0; k < 2; k++) { const o = this.m[k], q = n[k]; o.count = q; o.visible = q > 0; for (const f of o.children) { f.count = q; f.layers.mask = f.material.userData.tinta && .0175 * L.foco < L.fio * perto[k] ? 0 : 1; } o.userData.dist = perto[k]; if (!q || ch[k] === this.ch[k]) continue; this.ch[k] = ch[k]; for (const [b, t] of [[o.instanceMatrix, 16], [this.C && o.instanceColor, 3]]) if (b) { b.clearUpdateRanges(); b.addUpdateRange(0, q * t); b.needsUpdate = true; } }
  }
}

// a sombra da ilha inteira, em fatias: cada quadro desenha algumas peças, e ninguém sente. Todas as cópias entram, na versão
// mais simples que não se nota; quem anda (gente e bicho) fica de fora.
const deSombra = new THREE.Scene(); deSombra.matrixWorldAutoUpdate = false; const quais = [];
export function fatiasDeLonge(cena, n) { // reparte as peças em n fatias de peso parecido
  const T = []; const anda = o => { if (!o.visible && !(o.isInstancedMesh && lotes.some(l => l.m[0] === o))) return; if (o.isMesh && o.castShadow && !o.isSkinnedMesh) { const lote = o.isInstancedMesh && lotes.find(l => l.m[0] === o || l.m[1] === o); if (lote ? lote.m[0] === o && lote.raio >= .7 && lote.n : !o.isInstancedMesh || o.count) { let r = 9; if (!o.isInstancedMesh) { const g = o.geometry; if (g.boundingSphere === null) g.computeBoundingSphere(); r = g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis(); } if (r >= .7) T.push({ o, lote, p: (o.geometry.userData.lod?.n.at(-1) || o.geometry.index?.count || 900) * (lote ? lote.n : o.count || 1) + 3000 }); } } for (const f of o.children) anda(f); };
  anda(cena); T.sort((a, b) => b.p - a.p); quais.length = 0; for (let i = 0; i < n; i++) quais.push({ p: 0, L: [] }); for (const t of T) { let m = quais[0]; for (const q of quais) if (q.p < m.p) m = q; m.p += t.p; m.L.push(t); }
}
export function umaFatia(i, luz, ponto, desenha) {
  const a = L.sombra, b = L.ponto, q = quais[i].L; L.tudo = true; L.sombra = luz.shadow.getFrustum(); L.ponto = ponto * 1.6; for (const t of q) if (t.lote) t.lote.reparte(); deSombra.children = [luz]; for (const t of q) deSombra.children.push(t.o); const pais = [];
  for (const t of q) if (t.o.children.length) { pais.push([t.o, t.o.children]); t.o.children = []; } // os filhos já entraram na conta por si
  const corta = q.map(t => t.o.frustumCulled); for (const t of q) t.o.frustumCulled = true;
  try { desenha(deSombra); } finally { q.forEach((t, k) => t.o.frustumCulled = corta[k]); for (const [o, f] of pais) o.children = f; L.tudo = false; L.sombra = a; L.ponto = b; for (const t of q) if (t.lote) t.lote.ch[0] = t.lote.ch[1] = -1; deSombra.children = []; }
}
