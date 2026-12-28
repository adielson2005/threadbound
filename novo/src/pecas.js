// Guarda-roupa: junta corpo, cabelo, chapéu, roupa, sapato e acessórios (dados/pecas.bin) numa malha só,
// com as cores e estampas escolhidas. É a base das skins da loja e do criador de personagens.
import * as THREE from 'three';
import { abre, versoes } from './malhas.js';
let ix, buf; const cor = new THREE.Color(), PELE = 12, CABELO = 13; export const LEVE = .8; // erro da versão leve de um personagem, em centímetros
export async function carregarPecas(ler) { [ix, buf] = await Promise.all([ler('pecas.json', 'json'), ler('pecas.bin', 'bin')]); }
export const ESTAMPAS = [[0, 'Lisa', 5], [1, 'Chita', 2.6], [2, 'Xadrez', 4.5], [3, 'Bolinha', 5], [7, 'Escama', 2.4], [10, 'Listra', 5], [15, 'Estrela', 3.4], [16, 'Marajoara', 2.8], [17, 'Onça', 3.2], [18, 'Coração', 3.6]];
export const PELES = ['#fbdcc4', '#f0c19c', '#dca07a', '#c08a70', '#a87459', '#8a5a3e', '#6b4330', '#4a2e24', '#8fc46a', '#7fb4e8', '#b79be8', '#f0a0b8'];
export const CORES_CABELO = ['#241a26', '#3b2418', '#5a3324', '#74401f', '#a55a26', '#d08a3a', '#f0c65a', '#c93a2a', '#f0ebf5', '#8f8a9c', '#ef6aa8', '#8a6be0', '#3f8fe0', '#2fb59a', '#7fc04a', '#ff8a3c'];
export const CORES = ['#a98bf0', '#7c5fd0', '#1f83c4', '#4ab6e8', '#22a596', '#2faa5a', '#9ccf4a', '#ffc62e', '#f0842a', '#ee5a3a', '#d8203f', '#ef5a8f', '#f7a8c8', '#fffaf0', '#c9b79a', '#8a5a33', '#5a6276', '#2c2230'];
export const OLHOS = ['#e08a1e', '#7a4322', '#3f8f56', '#2f8fd0', '#8a5ad0', '#d8263f', '#e8b83a', '#4a4a5a'];
// visual da Nara: tudo que não for dito fica com a cor esculpida
export const NARA = { pele: '#c08a70', olho: '#e08a1e', tamOlho: 1, cilio: 1, cabelo: 'ondas', corCabelo: '#74401f', chapeu: 'laco', roupa: 'vestido', sapato: 'bota', alt: 1, corpo: 0, cab: 1, lenco: '#ffc62e' };
// posição do desenho na folha de ícones (8 por linha), em % para background-position
export const icone = id => { const L = ix._.icones, i = Math.max(0, L.indexOf(id)), n = Math.ceil(L.length / 8); return [i % 8 / 7 * 100, Math.floor(i / 8) / (n - 1) * 100]; };
export const existe = (vaga, n) => !!ix[vaga + '/' + n];
const tinta = c => { cor.set(c); return [cor.r, cor.g, cor.b].map(v => Math.min(255, Math.round(Math.sqrt(v) * 255))); };
export function montar(L, esqueleto, leve = false) {
  const { e, cabeca } = ix._, [K, y0, dy] = cabeca, L0 = [.005, y0, -.02], partes = L._so ? [] : [['corpo', 'corpo']]; for (const v of ['cabelo', 'chapeu', 'roupa', 'sapato', 'rosto', 'costas']) if (L[v] && ix[v + '/' + L[v]]) partes.push([v, L[v]]);
  const P = partes.map(([v, n]) => ({ v, n, p: ix[v + '/' + n] })), faixas = leve ? [1, 2] : [0, 1, 2], conta = k => P.reduce((s, q) => s + q.p.f[k], 0), nv = P.reduce((s, q) => s + q.p.v, 0), ni = faixas.map(conta), pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), co = new Uint8Array(nv * 4), te = new Uint8Array(nv * 4), os = new Uint8Array(nv * 4), pe = new Uint8Array(nv * 4), I = new Uint32Array(ni.reduce((s, q) => s + q, 0));
  const pele = tinta(L.pele || '#c08a70'), cab = tinta(L.corCabelo || '#74401f'), chap = L.chapeu && ix['chapeu/' + L.chapeu], cobre = chap?.cobre, vol = cobre ? 1 : ix['cabelo/' + L.cabelo]?.vol || 1, gordo = L.corpo || 0, kc = L.cab || 1; let o = 0; const oi = [0, 0, 0], soma = (L, n) => { let t = 0; for (let i = 0; i < n; i++) t += L[i]; return t; };
  const c1 = { roupa: L.corRoupa, chapeu: L.corChapeu, sapato: null, rosto: L.corRosto, costas: L.corCostas, cabelo: null, corpo: null }, c2 = { roupa: L.corDetalhe, chapeu: L.corFita, sapato: L.corSapato, rosto: null, costas: L.corDetalhe, cabelo: L.corFita || L.corDetalhe, corpo: null };
  for (const { v, n, p } of P) {
    const { v: u8, v16: i16, i8, i: F } = abre(p, buf, 28), mapa = p.ossos.map(b => esqueleto.bones.findIndex(q => q.name.replace('mixamorig', '') === b)), iC = p.ossos.indexOf('Head'), t1 = c1[v] && tinta(c1[v]), t2 = c2[v] && tinta(c2[v]), mao = p.ossos.map(b => /Hand|Head|Foot|Toe/.test(b)), naCab = v === 'cabelo' || v === 'chapeu' || v === 'rosto';
    for (let i = 0; i < p.v; i++) { const j = o + i, a = i * 14, b = i * 28; let x = i16[a] / 32767 * e, y = i16[a + 1] / 32767 * e, z = i16[a + 2] / 32767 * e; let maoP = 0, wC = 0;
      for (let q = 0; q < 4; q++) { const w = u8[b + 24 + q], k = u8[b + 20 + q]; os[j * 4 + q] = mapa[k]; pe[j * 4 + q] = w; if (mao[k]) maoP += w; if (k === iC) wC += w; }
      if (cobre && v === 'cabelo') { // cabelo acima da aba encolhe até caber dentro do chapéu
        const X = (x - L0[0]) / K + L0[0], Y = (y + dy - L0[1]) / K + L0[1], Z = (z - L0[2]) / K + L0[2], [cx, cy, cz, rx, ry, rz, yb, inc] = cobre, ac = Y - yb - Z * inc; if (ac > -.05) { const qx = (X - cx) / rx, qy = (Y - cy) / ry, qz = (Z - cz) / rz, r = Math.hypot(qx, qy, qz), alvo = .93; if (r > alvo) { const s = 1 + (alvo / r - 1) * Math.min(1, (ac + .05) / .05); x = (cx + qx * s * rx - L0[0]) * K + L0[0]; y = (cy + qy * s * ry - L0[1]) * K + L0[1] - dy; z = (cz + qz * s * rz - L0[2]) * K + L0[2]; } } }
      if (vol !== 1 && v === 'chapeu') { const cy = 1.5, X = (x - L0[0]) / K, Y = (y + dy - L0[1]) / K + L0[1] - cy, Z = (z - L0[2]) / K + .01; x = X * vol * K + L0[0]; y = (Y * vol + cy - L0[1]) * K + L0[1] - dy; z = (Z * vol - .01) * K + L0[2]; }
      if (gordo && !naCab && wC < 128) { const f = gordo * (1 - maoP / 255 * .85) * Math.max(.25, Math.min(1, 1.25 - Math.abs(y - .88) * 2.1)); x += i8[b + 8] / 127 * f; z += i8[b + 10] / 127 * f; }
      if (kc !== 1 && (naCab || wC > 0)) { const w = naCab ? 1 : wC / 255, s = 1 + (kc - 1) * w; x = (x - L0[0]) * s + L0[0]; y = (y - y0) * s + y0; z = (z - L0[2]) * s + L0[2]; }
      pos[j * 3] = x * 100; pos[j * 3 + 1] = y * 100; pos[j * 3 + 2] = z * 100;
      for (let q = 0; q < 3; q++) nor[j * 4 + q] = i8[b + 8 + q]; for (let q = 0; q < 4; q++) { co[j * 4 + q] = u8[b + 12 + q]; te[j * 4 + q] = u8[b + 16 + q]; }
      const tec = u8[b + 16], tag = u8[b + 18]; te[j * 4 + 2] = 0; let c = null; if (tec === PELE) c = pele; else if (tec === CABELO) c = cab; else if (tag === 1) { c = t1; if (v === 'roupa' && L.est != null) { te[j * 4] = L.est; te[j * 4 + 1] = (L.esc || 5) * 25; } } else if (tag === 2) c = t2; if (c) { co[j * 4] = c[0]; co[j * 4 + 1] = c[1]; co[j * 4 + 2] = c[2]; } }
    faixas.forEach((k, j) => { const de = soma(p.f, k), onde = soma(ni, j) + oi[j]; for (let i = 0; i < p.f[k]; i++) I[onde + i] = F[de + i] + o; oi[j] += p.f[k]; }); o += p.v;
  }
  const g = new THREE.BufferGeometry(), A = (n, a, k, norm) => g.setAttribute(n, new THREE.BufferAttribute(a, k, norm)); A('position', pos, 3); A('normal', nor, 4, true); A('aCor', co, 4, true); A('aTec', te, 4, true); A('skinIndex', os, 4); A('skinWeight', pe, 4, true); g.setIndex(new THREE.BufferAttribute(nv < 65536 ? new Uint16Array(I) : I, 1)); g.userData = { cabeca: leve && P[0].p.cab2 || P[0].p.cab, escala: [K * kc, y0, dy], modular: true }; const longe = Math.max(...P.map(q => q.p.erroL)) * 100; return versoes(g, ni, leve ? [longe] : [LEVE, longe]);
}
