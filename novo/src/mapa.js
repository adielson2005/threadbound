// O desenho do mundo (alturas, caminhos, lugares): a cidade de Beira-Céu fica aqui; o recife, em mapa2.js; o sertão, em mapa3.js; o museu, em mapa4.js.
import { CAP } from './capitulo.js';
import { recife } from './mapa2.js';
import { sertao } from './mapa3.js';
import { museu } from './mapa4.js';
export { CAP };
export const X0 = -130, Z0 = -142, LARG = 286, PROF = 236, CEL = 1.1;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); }, lerp = (a, b, t) => a + (b - a) * t;
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function ruido(x, y) { const i = Math.floor(x), j = Math.floor(y), u = suave(0, 1, x - i), v = suave(0, 1, y - j); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); }
export const fbm = (x, y) => ruido(x, y) * .5 + ruido(x * 2.1 + 9, y * 2.1) * .3 + ruido(x * 4.3, y * 4.3 + 5) * .2;
// Beira-Céu acaba aqui: centro e meia largura da beirada do mar; beiraR dá o raio em cada direção, beira diz quanto falta para cair
export const BEIRA = [13, -24, 164, 138]; const FIOS_B = [[.030, 3, .4], [.022, 5, 1.9], [.012, 11, .7]];
export const beiraR = w => { const c = Math.abs(Math.cos(w)) / BEIRA[2], s = Math.abs(Math.sin(w)) / BEIRA[3]; let k = 1; for (const [a, n, f] of FIOS_B) k += a * Math.sin(w * n + f); return k / (c ** 4 + s ** 4) ** .25; };
export const beira = (x, z) => beiraR(Math.atan2(z - BEIRA[1], x - BEIRA[0])) - Math.hypot(x - BEIRA[0], z - BEIRA[1]);
export const GLSL_BEIRA = `float beira(vec2 p){ p-=vec2(${BEIRA[0].toFixed(1)},${BEIRA[1].toFixed(1)}); float w=atan(p.y,p.x); vec2 q=pow(abs(vec2(cos(w),sin(w)))/vec2(${BEIRA[2].toFixed(1)},${BEIRA[3].toFixed(1)}),vec2(4.)); return (1.${FIOS_B.map(([a, n, f]) => `+${a.toFixed(3)}*sin(w*${n.toFixed(1)}+${f.toFixed(1)})`).join('')})/pow(q.x+q.y,.25)-length(p); }`;
export const borda = (x, z) => Math.min(x - X0, X0 + LARG - x, z - Z0, Z0 + PROF - z); // quanto falta para o fim do mapa
const R2 = CAP === 1 ? null : [recife, sertao, museu][CAP - 2]({ suave, lerp, ruido, fbm, borda });
export const solo = R2?.solo;
export const LUGAR = R2?.LUGAR || { inicio: [0, 71], praca: [0, 16], moinho: [-46, -22], bosque: [46, -12], arvore: [2, -52], arena: [0, -114], lagoa: [-22, -42.5], cachoeira: [15.5, -15], pier: [-58, 34], ilhota: [-112, 26], natal: [-98, -68], enigmas: [122, 2] };
// nome de cada canto do mapa; o menor raio ganha quando dois se cruzam
export const LUGARES = R2?.LUGARES || [
  { id: 'praca', nome: 'Praça da Fofoca', x: 0, z: 16, r: 19 }, { id: 'praia', nome: 'Praia do Achado', x: 0, z: 66, r: 24 }, { id: 'moinho', nome: 'Morro do Moinho Gago', x: -44, z: -20, r: 21 }, { id: 'bosque', nome: 'Bosque dos Ipês', x: 47, z: -13, r: 26 },
  { id: 'clareira', nome: 'Clareira da Dormideira', x: 2, z: -52, r: 17 }, { id: 'arena', nome: 'Ilha da Vidraça', x: 0, z: -114, r: 23 }, { id: 'rio', nome: 'Rio Resmungo', x: 14, z: -26, r: 11 }, { id: 'queda', nome: 'Cachoeira do Espirro', x: 17, z: -14.5, r: 7.5 },
  { id: 'lagoa', nome: 'Lagoa da Lua', x: -22, z: -42.5, r: 12.5 }, { id: 'pier', nome: 'Píer do Anzol Torto', x: -58, z: 34, r: 14 }, { id: 'ilhota', nome: 'Ilhota do Balaio', x: -112, z: 26, r: 17 }, { id: 'natal', nome: 'Ilha do Arrepio', x: -98, z: -68, r: 26 }, { id: 'enigmas', nome: 'Ilha do Quebra-Quengo', x: 122, z: 2, r: 25 }, { id: 'campo', nome: 'Campo do Quique', x: 30, z: 42, r: 15 },
];
// [x, z, raio, altura, borda]
const ZONAS = [
  [0, 4, 58, 2.6, 15], [0, 60, 20, 1.4, 14], [0, 16, 24, 4, 9], [-36, -10, 25, 7, 6], [-46, -22, 15, 13, 3.2], [46, -12, 26, 6.5, 8], [2, -52, 15, 11, 5],
  [-112, 26, 11.5, 4.2, 3.5], [0, -114, 19.5, 6, 3.5], [30, 40, 16, 2.4, 13], [-34, 34, 17, 2.4, 13],
  [-98, -68, 20, 5, 5], [122, 2, 19, 5, 4], [24.5, -15, 5.4, 7.3, 1.3],
];
// caminhos: pontos [x, z, altura] e largura
// pisos de pedra onde a grama não nasce: x, z, meia largura, meia fundura, redondo?
export const PISOS = R2?.PISOS || [[122, 2, 2.4, 2.4, 1], [121, 12.6, 4.8, 4.8, 1], [130.4, 3, 4.9, 4.9, 0]];
export const noPiso = (x, z, f = .9) => PISOS.some(([X, Z, a, b, r]) => r ? Math.hypot(x - X, z - Z) < a + f : Math.abs(x - X) < a + f && Math.abs(z - Z) < b + f);
export const CAMINHOS = R2?.CAMINHOS || [
  { l: 2.6, p: [[0, 60, 1.6], [2, 46, 2.6], [0, 38, 4], [0, 26, 4]] },
  { l: 2.3, p: [[-14, 12, 4], [-22, 6, 4.6], [-28, 0, 7], [-33, -4, 7]] },
  { l: 2.3, p: [[14, 12, 4], [24, 6, 4.6], [31, -2, 6.5], [40, -8, 6.5]] },
  { l: 2.4, p: [[0, 4, 4], [3, -12, 4.6], [-3, -26, 7.4], [2, -40, 11], [2, -46, 11]] },
  { l: 2.1, p: [[-14, 20, 4], [-28, 27, 3], [-42, 33, 1.7], [-52, 34, 1.3]] },
  { l: 1.8, p: [[2, -58, 11], [1, -65, 11]] },
  { l: 2, p: [[-101.5, 27.8, 1.6], [-107, 27, 4.2]] },
  { l: 1.9, p: [[102.5, 1, 1.5], [110, 2, 5], [120, 2, 5]] },
  { l: 1.9, p: [[-82, -57, 3], [-88, -61, 5], [-97, -67, 5]] },
];
function noCaminho(x, z) { // distância à borda e altura do caminho mais perto
  let d = 1e9, h = 0;
  for (const c of CAMINHOS) for (let i = 1; i < c.p.length; i++) { const [ax, az, ah] = c.p[i - 1], [bx, bz, bh] = c.p[i], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz)), q = Math.hypot(x - ax - vx * t, z - az - vz * t) - c.l; if (q < d) { d = q; h = lerp(ah, bh, t); } }
  return [d, h];
}
// água doce: o Rio Resmungo nasce no planalto do bosque, cai na cachoeira e corre até o mar; a Lagoa do
// Espelho fica ao pé do moinho. Rio: [x, z, nível da água, meia largura]
const rioP = [[35, -20, 6.95, 1.1], [29.5, -17.6, 6.9, 1.3], [24, -15.6, 6.86, 1.5], [19.4, -15, 6.8, 1.6], [16.9, -15, 2.06, 3], [14.4, -16.4, 2, 3.1], [12.9, -22, 1.92, 2], [13, -29, 1.7, 2], [17, -36, 1.3, 2.1], [22.6, -42, .8, 2.4], [27, -49, .25, 3], [29, -57, -.1, 3.8]];
export const RIO = [], LAGOA = R2?.LAGOA || { x: -22, z: -42.5, r: 7.6, n: 1.72 }, QUEDA = R2?.QUEDA || { x: 19.4, z: -15, y0: 6.86, y1: 2.0, larg: 1.6 };
if (!R2) for (let i = 0; i < rioP.length - 1; i++) { const p = k => rioP[clamp(k, 0, rioP.length - 1)], n = i === 3 ? 1 : 4; for (let k = 0; k < n; k++) { const t = k / n, [a, b, c, d] = [p(i - 1), p(i), p(i + 1), p(i + 2)]; RIO.push([0, 1, 2, 3].map(j => j > 1 || i === 3 ? lerp(b[j], c[j], t) : .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } } if (!R2) RIO.push(rioP.at(-1));
let sR = 0; RIO.forEach((q, i) => { if (i) sR += Math.hypot(q[0] - RIO[i - 1][0], q[1] - RIO[i - 1][1]); q[4] = sR; });
// distância até a margem (negativa dentro d'água), nível, e para onde corre
const rr = { d: 9, n: 0, vx: 0, vz: 0, lagoa: false }; export function aguaDoce(x, z) {
  rr.d = 9; rr.lagoa = false; rr.vx = rr.vz = 0; const L = LAGOA, dl = Math.hypot(x - L.x, z - L.z); if (dl < L.r + 5) { rr.d = dl - L.r - (ruido(x * .35, z * .35) - .5) * 2.2; rr.n = L.n; rr.lagoa = true; }
  if (x > 6 && x < 40 && z < -7 && z > -64) for (let i = 1; i < RIO.length; i++) { const a = RIO[i - 1], b = RIO[i], vx = b[0] - a[0], vz = b[1] - a[1], l2 = vx * vx + vz * vz, t = clamp(((x - a[0]) * vx + (z - a[1]) * vz) / l2), d = Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t) - lerp(a[3], b[3], t); if (d < rr.d) { rr.d = d; rr.n = lerp(a[2], b[2], t); rr.lagoa = false; const l = Math.sqrt(l2), v = 1.9 + Math.min(3, (a[2] - b[2]) / l * 18); rr.vx = vx / l * v; rr.vz = vz / l * v; } }
  return rr; }
// correntezas do mar: levam de volta das ilhas para a cidade
export const CORRENTES = R2?.CORRENTES || [
  { l: 3.4, v: 6.5, p: [[-98, 36], [-92, 45], [-76, 51], [-60, 48], [-50, 41]] }, { l: 3.4, v: 7, p: [[14, -94], [27, -86], [36, -72], [36, -60], [33, -51]] },
  { l: 3.4, v: 7, p: [[-86, -48], [-86, -34], [-80, -14], [-71, -2], [-59, 5]] }, { l: 3.4, v: 6.5, p: [[104, 14], [95, 27], [78, 32], [62, 30], [54, 25]] },
];
export function corrente(x, z, o) { o.x = o.z = o.s = o.l = o.k = 0; let m = 1e9; for (const c of CORRENTES) { let s = 0; for (let i = 1; i < c.p.length; i++) { const [ax, az] = c.p[i - 1], [bx, bz] = c.p[i], vx = bx - ax, vz = bz - az, L = Math.hypot(vx, vz), t = clamp(((x - ax) * vx + (z - az) * vz) / (L * L)), px = x - ax - vx * t, pz = z - az - vz * t, d = Math.hypot(px, pz); if (d < m) { m = d; o.s = s + t * L; o.l = (px * vz - pz * vx) / L; const k = suave(c.l + 1.6, c.l - 1, d); o.k = k; o.x = vx / L * c.v * k; o.z = vz / L * c.v * k; } s += L; } } return o; }
function conta(x, z) {
  if (R2) return R2.conta(x, z, noCaminho);
  const n = fbm(x * .055, z * .055) - .5, n2 = ruido(x * .16, z * .16) - .5; let h = -8;
  for (const [a, b, r, alt, borda] of ZONAS) { const d = Math.hypot(x - a, z - b) + n * 13 * Math.min(1, r / 24) + n2 * 1.6, w = suave(r + borda, r, d); const q = lerp(-8, alt, w); if (q > h) h = q; }
  if (h > .6) h += n2 * .7 * suave(.6, 3, h);
  const [d, ch] = noCaminho(x, z); if (d < 4) h = lerp(ch, h, suave(-.4, 4, d));
  for (const [a, b, r, alt] of [[0, 16, 15, 4], [46, -12, 15, 6.5], [2, -52, 7, 11], [0, -114, 17, 6], [-46, -22, 7, 13], [-98, -68, 13, 5], [122, 2, 14, 5]]) h = lerp(alt, h, suave(r, r + 4, Math.hypot(x - a, z - b)));
  const A = aguaDoce(x, z); if (A.d < 3) { const fundo = A.lagoa ? 1.9 : A.n > 4 ? .75 : 1.25; if (A.lagoa) { const di = Math.hypot(x - LAGOA.x, z - LAGOA.z); h = A.d < 0 ? Math.max(A.n - fundo * suave(0, -3.2, A.d), lerp(A.n + .75, -9, suave(1.1, 3.6, di))) : lerp(A.n + .3, h, suave(0, 3, A.d)); } else h = A.d < 0 ? Math.min(h, A.n - fundo * suave(.1, -1.3, A.d)) : lerp(Math.min(h, A.n + .32), h, suave(0, A.n > 4 ? 1.2 : 2.6, A.d)); }
  return h;
}
// centro e meia-largura do que a sombra de longe precisa cobrir
export const MEIO = [[-12, -14, 118], [0, -40, 112], [0, -20, 112], [0, -14, 116]][CAP - 1];
export const NX = Math.round(LARG / CEL) + 1, NZ = Math.round(PROF / CEL) + 1, H = new Float32Array(NX * NZ), CAM = new Float32Array(NX * NZ);
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = X0 + i * CEL, z = Z0 + j * CEL; H[j * NX + i] = conta(x, z); const pr = CAP === 3 ? Math.min(Math.hypot(x, z - 26) - 8.6, Math.hypot(x, z + 46) - 11) + (ruido(x * .7, z * .7) - .5) * 1.4 : R2 ? 9 : Math.hypot(x, z - 16) - 12 + (ruido(x * .7, z * .7) - .5) * 1.4; CAM[j * NX + i] = Math.max(1 - suave(-.6, .5, Math.min(noCaminho(x, z)[0] + (ruido(x * .8, z * .8) - .5) * 1.1, pr)), 1 - suave(-.4, .7, aguaDoce(x, z).d)); }
const le = (A, x, z) => { let u = (x - X0) / CEL, v = (z - Z0) / CEL; if (u < 0 || v < 0 || u >= NX - 1 || v >= NZ - 1) return A === H ? -8 : 0; const i = u | 0, j = v | 0; u -= i; v -= j; const k = j * NX + i, a = A[k], b = A[k + 1], c = A[k + NX], d = A[k + NX + 1]; return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v); };
export const altura = (x, z) => le(H, x, z), caminho = (x, z) => le(CAM, x, z);
export function inclinacao(x, z, o) { const e = .7; o.set(altura(x - e, z) - altura(x + e, z), 2 * e, altura(x, z - e) - altura(x, z + e)).normalize(); return o; }
