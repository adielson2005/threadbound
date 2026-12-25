// Carrega os modelos esculpidos (dados/modelos.bin e, no recife, dados/recife.bin): cada um é uma lista de peças com pivô.
import * as THREE from 'three';
import { contorno, materialPano } from './materiais.js';
const indice = {}, geos = new Map(); export const PANO = materialPano();
export async function carregarModelos(ler, ...bases) { for (const b of ['modelos', ...bases]) { const [i, buf] = await Promise.all([ler(b + '.json', 'json'), ler(b + '.bin', 'bin')]); for (const n in i) { for (const p of i[n]) p.buf = buf; indice[n] = i[n]; } } }
export function geometria(nome, k = 0) {
  const ch = nome + k; if (geos.has(ch)) return geos.get(ch);
  const p = indice[nome][k], buf = p.buf, g = new THREE.BufferGeometry(), i16 = new Int16Array(buf, p.o, p.v * 10), i8 = new Int8Array(buf, p.o, p.v * 20), u8 = new Uint8Array(buf, p.o, p.v * 20);
  const pos = new Float32Array(p.v * 3); for (let i = 0; i < p.v; i++) for (let j = 0; j < 3; j++) pos[i * 3 + j] = i16[i * 10 + j] / 32767 * p.e;
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(i8, 20), 3, 8, true));
  const ib = new THREE.InterleavedBuffer(u8, 20); g.setAttribute('aCor', new THREE.InterleavedBufferAttribute(ib, 4, 12, true)); g.setAttribute('aTec', new THREE.InterleavedBufferAttribute(ib, 4, 16, true));
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, p.i, p.f), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); geos.set(ch, g); return g;
}
// boneco: grupo com uma malha por peça, cada uma no seu pivô (as peças são animadas por código)
export function boneco(nome, material = PANO) {
  const g = new THREE.Group(); g.pecas = {}; g.material = material;
  indice[nome].forEach((p, k) => { const m = new THREE.Mesh(geometria(nome, k), material); m.position.fromArray(p.p); m.userData.p0 = m.position.clone(); m.castShadow = m.receiveShadow = true; g.add(m); g.pecas[p.n] = m; });
  return g;
}
// o mesmo, no traço dos personagens: cor chapada e contorno de tinta
let tinta = null; export const CEL = materialPano({ cel: true });
export function bonecoTinta(nome, material = CEL) { const g = boneco(nome, material); tinta ??= contorno(); g.riscos = Object.values(g.pecas).map(m => { const o = new THREE.Mesh(m.geometry, tinta); m.add(o); return o; }); return g; }
export const riscar = { liga: false, L: [], por(o) { o.visible = this.liga; this.L.push(o); }, trocar(v) { this.liga = v; for (const o of this.L) o.visible = v; } }; let tintaM = null;
// contorno de tinta para um boneco do cenário (some no gráfico Leve, como o das instâncias)
export const arriscar = g => { tintaM ??= contorno(); for (const m of Object.values(g.pecas)) { const o = new THREE.Mesh(m.geometry, tintaM); m.add(o); riscar.por(o); } return g; };
const SEM_RISCO = new Set(['ilhaLonge', 'bandeirinha', 'concha', 'pedra2']);
export function instancias(nome, lista, material = PANO, k = 0) { // lista: {x,y,z,ry,rx,rz,e,cor}
  const m = new THREE.InstancedMesh(geometria(nome, k), material, lista.length), o = new THREE.Object3D(), c = new THREE.Color();
  lista.forEach((q, i) => { o.position.set(q.x, q.y, q.z); o.rotation.set(q.rx || 0, q.ry || 0, q.rz || 0, 'YXZ'); o.scale.setScalar(1); if (q.e) typeof q.e === 'number' ? o.scale.setScalar(q.e) : o.scale.set(...q.e); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (lista[0].cor) m.setColorAt(i, c.set(q.cor)); });
  m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); if (!SEM_RISCO.has(nome)) { tintaM ??= contorno(); const r = new THREE.InstancedMesh(m.geometry, tintaM, lista.length); r.instanceMatrix = m.instanceMatrix; r.boundingSphere = m.boundingSphere; m.add(r); riscar.por(r); } return m;
}
