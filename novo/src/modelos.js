// Carrega os modelos esculpidos (dados/modelos.bin e, no recife, dados/recife.bin): cada um é uma lista de peças com pivô.
import * as THREE from 'three';
import { contorno, materialPano } from './materiais.js';
import { abre, pronto, versoes } from './malhas.js';
import { CASCA, CORAL, REBOCO, ROCHA } from './estampas.js';
const indice = {}, geos = new Map(); export const PANO = materialPano();
export async function carregarModelos(ler, ...bases) { await pronto; for (const b of ['modelos', ...bases]) { const [i, buf] = await Promise.all([ler(b + '.json', 'json'), ler(b + '.bin', 'bin')]); for (const n in i) { for (const p of i[n]) p.buf = buf; indice[n] = i[n]; } } }
export function geometria(nome, k = 0) {
  const ch = nome + k; if (geos.has(ch)) return geos.get(ch);
  const p = indice[nome][k], { v: u8, i, v16, i8 } = abre(p, p.buf, 20), g = new THREE.BufferGeometry(), n = p.v, pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), cor = new Uint8Array(n * 4), tec = new Uint8Array(n * 4);
  for (let q = 0; q < n; q++) { for (let j = 0; j < 3; j++) { pos[q * 3 + j] = v16[q * 10 + j] / 32767 * p.e; nor[q * 4 + j] = i8[q * 20 + 8 + j]; } for (let j = 0; j < 4; j++) { cor[q * 4 + j] = u8[q * 20 + 12 + j]; tec[q * 4 + j] = u8[q * 20 + 16 + j]; } }
  for (const [de, para, esc] of TROCA[nome] || []) for (let q = 0; q < n; q++) if (u8[q * 20 + 16] === de) { tec[q * 4] = para; tec[q * 4 + 1] = esc * 25; }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('aCor', new THREE.BufferAttribute(cor, 4, true)); g.setAttribute('aTec', new THREE.BufferAttribute(tec, 4, true));
  g.setIndex(new THREE.BufferAttribute(i, 1)); versoes(g, p.f, p.erros); g.computeBoundingSphere(); g.computeBoundingBox(); geos.set(ch, g); return g;
}
// boneco: grupo com uma malha por peça, cada uma no seu pivô (as peças são animadas por código)
export function boneco(nome, material = PANO) {
  const g = new THREE.Group(); g.name = nome; g.pecas = {};
  indice[nome].forEach((p, k) => { const m = new THREE.Mesh(geometria(nome, k), material); m.position.fromArray(p.p); m.userData.p0 = m.position.clone(); m.castShadow = m.receiveShadow = true; g.add(m); g.pecas[p.n] = m; });
  return g;
}
// o mesmo, no traço dos personagens: cor chapada e contorno de tinta
let tinta = null; export const CEL = materialPano({ cel: true });
export function bonecoTinta(nome, material = CEL) { const g = boneco(nome, material); tinta ??= contorno(); g.riscos = Object.values(g.pecas).map(m => { const o = new THREE.Mesh(m.geometry, tinta); m.add(o); return o; }); return g; }
export const riscar = { liga: false, L: [], por(o) { o.visible = this.liga; this.L.push(o); }, trocar(v) { this.liga = v; for (const o of this.L) { o.visible = v; for (const c of o.userData.copias || []) c.visible = v; } } }; let tintaM = null;
// contorno de tinta para um boneco do cenário (some no gráfico Leve, como o das instâncias)
export const arriscar = g => { tintaM ??= contorno(); for (const m of Object.values(g.pecas)) { const o = new THREE.Mesh(m.geometry, tintaM); m.add(o); riscar.por(o); } return g; };
// material próprio para o que foi esculpido como "liso" (0), "madeira" (4) ou "mosaico" (9): [de, para, tamanho]
const CASA = [0, REBOCO, .55], RE = [[0, CORAL, 1.1]], RO = [9, ROCHA, .55], TROCA = { tronco: [[4, CASCA, 1.15]], pinheiro: [[4, CASCA, 1.3]], arvoreCeu: [[4, CASCA, .5]], casaA: [CASA], casaB: [CASA], casaC: [CASA], atelie: [CASA], casaNoel: [CASA], torreRelogio: [CASA], moinho: [CASA], poco: [CASA], pedra1: [RO], pedra2: [RO], pedraRio: [[9, ROCHA, .8], [0, ROCHA, .8]], cristal: [RO], fonte: [[0, ROCHA, .7]],
  coralCerebro: RE, coralGalho: RE, coralGalho2: RE, coralLeque: RE, coralTubo: RE, coralMesa: [[0, CORAL, .8]], orgaoCoral: [[0, CORAL, .7], [9, CORAL, .7]], arcoCoral: [[0, CORAL, .5], [9, CORAL, .5]], rochaMar: [[9, ROCHA, .6], [0, CORAL, .8]], florCoral: RE, palafitaA: [CASA], palafitaB: [CASA], palafitaC: [CASA] };
// malhas soltas, instanciadas e com cor por instância não dividem material: o three perderia tempo trocando de programa a cada uma
const PANOS = [materialPano(), materialPano()], TINTAS = [], SOMBRAS = [0, 1].map(() => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }));
const SEM_RISCO = new Set(['ilhaLonge', 'mesaLonge', 'capimPraia', 'conchinhas', 'samambaia', 'bandeirinha', 'concha', 'pedra2']);
export function instancias(nome, lista, material = PANO, k = 0) { // lista: {x,y,z,ry,rx,rz,e,cor}
  const temCor = +!!lista[0].cor, m = new THREE.InstancedMesh(geometria(nome, k), material === PANO ? PANOS[temCor] : material, lista.length), o = new THREE.Object3D(), c = new THREE.Color();
  lista.forEach((q, i) => { o.position.set(q.x, q.y, q.z); o.rotation.set(q.rx || 0, q.ry || 0, q.rz || 0, 'YXZ'); o.scale.setScalar(1); if (q.e) typeof q.e === 'number' ? o.scale.setScalar(q.e) : o.scale.set(...q.e); o.updateMatrix(); m.setMatrixAt(i, o.matrix); if (lista[0].cor) m.setColorAt(i, c.set(q.cor)); });
  m.customDepthMaterial = SOMBRAS[temCor]; m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); m.name = nome; let esc = 0; for (const q of lista) esc = Math.max(esc, typeof q.e === 'number' ? q.e : q.e ? Math.max(...q.e) : 1); m.userData.esc = esc; if (!SEM_RISCO.has(nome)) { const r = new THREE.InstancedMesh(m.geometry, TINTAS[0] ??= contorno(), lista.length); r.instanceMatrix = m.instanceMatrix; r.boundingSphere = m.boundingSphere; r.userData = m.userData; m.add(r); riscar.por(r); } return m;
}
