// Fase 1, Vila de Maré Alta: o desenho da ilha (alturas, caminhos, lugares). Só dados e contas.
export const X0 = -130, Z0 = -142, LARG = 286, PROF = 236, CEL = 1.1;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); }, lerp = (a, b, t) => a + (b - a) * t;
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function ruido(x, y) { const i = Math.floor(x), j = Math.floor(y), u = suave(0, 1, x - i), v = suave(0, 1, y - j); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); }
export const fbm = (x, y) => ruido(x, y) * .5 + ruido(x * 2.1 + 9, y * 2.1) * .3 + ruido(x * 4.3, y * 4.3 + 5) * .2;
export const LUGAR = { inicio: [0, 71], praca: [0, 16], moinho: [-46, -22], bosque: [46, -12], arvore: [2, -52], arena: [0, -114], pier: [-58, 34], ilhota: [-112, 26], natal: [-98, -68], enigmas: [122, 2] };
// [x, z, raio, altura, borda]
const ZONAS = [
  [0, 4, 58, 2.6, 15], [0, 60, 20, 1.4, 14], [0, 16, 24, 4, 9], [-36, -10, 25, 7, 6], [-46, -22, 15, 13, 3.2], [46, -12, 26, 6.5, 8], [2, -52, 15, 11, 5],
  [-112, 26, 11.5, 4.2, 3.5], [0, -114, 19.5, 6, 3.5], [30, 40, 16, 2.4, 13], [-34, 34, 17, 2.4, 13],
  [-98, -68, 20, 5, 5], [122, 2, 19, 5, 4],
];
// caminhos: pontos [x, z, altura] e largura
// pisos de pedra onde a grama não nasce: x, z, meia largura, meia fundura, redondo?
export const PISOS = [[122, 2, 2.4, 2.4, 1], [121, 12.6, 4.8, 4.8, 1], [130.4, 3, 4.9, 4.9, 0]];
export const noPiso = (x, z, f = .9) => PISOS.some(([X, Z, a, b, r]) => r ? Math.hypot(x - X, z - Z) < a + f : Math.abs(x - X) < a + f && Math.abs(z - Z) < b + f);
export const CAMINHOS = [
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
function conta(x, z) {
  const n = fbm(x * .055, z * .055) - .5, n2 = ruido(x * .16, z * .16) - .5; let h = -8;
  for (const [a, b, r, alt, borda] of ZONAS) { const d = Math.hypot(x - a, z - b) + n * 13 * Math.min(1, r / 24) + n2 * 1.6, w = suave(r + borda, r, d); const q = lerp(-8, alt, w); if (q > h) h = q; }
  if (h > .6) h += n2 * .7 * suave(.6, 3, h);
  const [d, ch] = noCaminho(x, z); if (d < 4) h = lerp(ch, h, suave(-.4, 4, d));
  for (const [a, b, r, alt] of [[0, 16, 15, 4], [46, -12, 15, 6.5], [2, -52, 7, 11], [0, -114, 17, 6], [-46, -22, 7, 13], [-98, -68, 13, 5], [122, 2, 14, 5]]) h = lerp(alt, h, suave(r, r + 4, Math.hypot(x - a, z - b)));
  return h;
}
export const NX = Math.round(LARG / CEL) + 1, NZ = Math.round(PROF / CEL) + 1, H = new Float32Array(NX * NZ), CAM = new Float32Array(NX * NZ);
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = X0 + i * CEL, z = Z0 + j * CEL; H[j * NX + i] = conta(x, z); const pr = Math.hypot(x, z - 16) - 12 + (ruido(x * .7, z * .7) - .5) * 1.4; CAM[j * NX + i] = 1 - suave(-.6, .5, Math.min(noCaminho(x, z)[0] + (ruido(x * .8, z * .8) - .5) * 1.1, pr)); }
const le = (A, x, z) => { let u = (x - X0) / CEL, v = (z - Z0) / CEL; if (u < 0 || v < 0 || u >= NX - 1 || v >= NZ - 1) return A === H ? -8 : 0; const i = u | 0, j = v | 0; u -= i; v -= j; const k = j * NX + i, a = A[k], b = A[k + 1], c = A[k + NX], d = A[k + NX + 1]; return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v); };
export const altura = (x, z) => le(H, x, z), caminho = (x, z) => le(CAM, x, z);
export function inclinacao(x, z, o) { const e = .7; o.set(altura(x - e, z) - altura(x + e, z), 2 * e, altura(x, z - e) - altura(x, z + e)).normalize(); return o; }
