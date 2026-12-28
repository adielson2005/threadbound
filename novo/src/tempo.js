// Relógio do mundo: hora do dia, as quatro estações e o clima. É ele quem pinta a luz, o céu, a névoa
// e o mar a cada quadro, e quem decide se o chão está molhado ou coberto de neve.
import * as THREE from 'three';
import { U } from './materiais.js';
import { LUGAR, CAP } from './mapa.js';
import { som } from './som.js';
import { PARTES_DIA, parteDe } from './momentos.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
export const ESTACOES = ['Primavera', 'Verão', 'Outono', 'Inverno'];
// no sertão a poeira do ar doura o horizonte e o céu fica mais fundo
const SERTAO = {
  7.3: ['#ffcf90', 2.7, '#b9c8f4', '#e0a070', 1.34, '#f6dcb8', '#ffd596', '#3f7fd0', '#a9cfe2', '#fff0dc', '#c6bbe0', '#fff2e2', '#ffffff'],
  10: ['#ffdca4', 3.5, '#aecdfa', '#e0a26c', 1.44, '#f3dfbf', '#ffdda0', '#3b8ad9', '#a6d6ea', '#fffaf2', '#d6dcf4', '#ffffff', '#ffffff'],
  15.4: ['#ffd89c', 3.5, '#b4cbf6', '#e0a068', 1.42, '#f7dcb2', '#ffd896', '#3f86d2', '#b2d4e0', '#fff4e2', '#d2cbe8', '#fffaf2', '#ffffff'],
  16.9: ['#ffc07c', 3.25, '#c2c0ee', '#dc9462', 1.36, '#fbd09a', '#ffca80', '#4678c0', '#dcc8b4', '#ffe0b4', '#c39fc6', '#ffeed8', '#fff0e2'],
};
// no museu a luz atravessa o mar antes de chegar: tudo puxa para o verde e o azul, e a noite tem brilho de alga
const MUSEU = {
  0: ['#8fb4ff', 1.15, '#4a6ad0', '#3a3568', 1.1, '#1d3f7c', '#3f74b4', '#0c1c50', '#1d4a86', '#8fe0e8', '#1f3a70', '#9cb4ee', '#5468a8'],
  5.8: ['#ffb0a0', 1.5, '#b4b0f0', '#9a7288', 1.24, '#dcaac6', '#ffc6a8', '#4a6cc0', '#c79ac8', '#ffe0d0', '#7c74b8', '#f0cedb', '#d0b8d0'],
  7.3: ['#ffd8a8', 2.5, '#a6d6ff', '#b99ca8', 1.32, '#a8e0e4', '#ffe4b8', '#2f86c8', '#7fd0dc', '#fffbe8', '#a8d0e8', '#fff6ec', '#f2f4ff'],
  10: ['#fff0c8', 3.2, '#9edcff', '#b0a8b8', 1.42, '#86dce4', '#fff2c4', '#2a8fd6', '#6fd2e2', '#ffffff', '#b8e6f4', '#ffffff', '#ffffff'],
  16.9: ['#ffce8c', 3, '#b4c4f2', '#c0949a', 1.34, '#e8c8b4', '#ffd69a', '#3f78c0', '#c8b8c8', '#ffeccc', '#b09cce', '#fff0e0', '#fff0e2'],
  18.2: ['#ff8a58', 2.6, '#c49ae0', '#a86a74', 1.26, '#e88a96', '#ffb070', '#4a3f96', '#d8708e', '#ffc49c', '#8a5ca4', '#ffd2c0', '#ffc0a8'],
  19.2: ['#b890e4', .8, '#7a80d8', '#5c4a78', 1.12, '#6460ac', '#b8809c', '#1f2866', '#5450a0', '#a894d0', '#3f4086', '#b8b0ea', '#8a80c4'],
}; MUSEU[4.7] = MUSEU[20.4] = MUSEU[24] = MUSEU[0]; MUSEU[15.4] = MUSEU[10];
const LUZES = { 3: SERTAO, 4: MUSEU }[CAP] || {};
// hora: sol e força, luz de cima, luz do chão e força, névoa, névoa perto do sol, céu alto, céu baixo, nuvem clara, nuvem escura, tom dos personagens, tom do mar
const CH = [
  [0, '#a9bcff', 1.15, '#5a74cc', '#443a63', 1.02, '#2c4078', '#4d63a6', '#0d1740', '#24387a', '#5f73b4', '#1f2d5c', '#98a6e2', '#5468a8'],
  [4.7, '#a9bcff', 1.05, '#5a74cc', '#443a63', 1.02, '#2f427c', '#56659f', '#0f1a48', '#2b3f82', '#6478b8', '#22305f', '#98a6e2', '#5468a8'],
  [5.8, '#ffb48c', .7, '#a59be6', '#94656a', 1.1, '#eab2a6', '#ffc98e', '#4c62b0', '#d79bb4', '#ffcbaa', '#8273b2', '#e2bfd0', '#c8b0c8'],
  [7.3, '#ffd49c', 2.6, '#aecbff', '#d9a878', 1.32, '#d3e6ee', '#ffdfa6', '#4a86cf', '#a3d0ea', '#fff0dc', '#b6c5ec', '#fff3e6', '#f2f4ff'],
  [10, '#ffe0ae', 3.45, '#a4d2ff', '#d9a878', 1.42, '#b4e4f6', '#ffe2b0', '#4b97dd', '#91d1f3', '#fff8fb', '#cddffd', '#ffffff', '#ffffff'],
  [15.4, '#ffe0ae', 3.45, '#a4d2ff', '#d9a878', 1.42, '#b4e4f6', '#ffe2b0', '#4b97dd', '#91d1f3', '#fff8fb', '#cddffd', '#ffffff', '#ffffff'],
  [16.9, '#ffca88', 3.2, '#b8c8f4', '#d99a68', 1.36, '#f3dcba', '#ffd593', '#4a83c8', '#b4d2e2', '#ffe6c0', '#bba9d2', '#fff0de', '#fff0e2'],
  [18.2, '#ff9052', 2.5, '#c9a4e4', '#b8705a', 1.25, '#f7a483', '#ffbb66', '#4a4a9e', '#ea8296', '#ffb988', '#9a68aa', '#ffd6ba', '#ffc0a8'],
  [19.2, '#c79ae0', .7, '#8484d6', '#6a4c70', 1.12, '#7c6cb0', '#cc8a9c', '#232a6a', '#6353a4', '#aa8cc6', '#4a4388', '#bcb0ea', '#8a80c4'],
  [20.4, '#a9bcff', 1.15, '#5a74cc', '#443a63', 1.02, '#2c4078', '#4d63a6', '#0d1740', '#24387a', '#5f73b4', '#1f2d5c', '#98a6e2', '#5468a8'],
  [24, '#a9bcff', 1.15, '#5a74cc', '#443a63', 1.02, '#2c4078', '#4d63a6', '#0d1740', '#24387a', '#5f73b4', '#1f2d5c', '#98a6e2', '#5468a8'],
].map(k => (LUZES[k[0]] ? [k[0], ...LUZES[k[0]]] : k).map(v => typeof v === 'string' ? new THREE.Color(v) : v));
const DUELO = ['#ffc3a0', 3.3, '#c9a4e4', '#d9a078', 1.15, '#f0a9a4', '#ffb98a', '#6f5794', '#ce8ea6', '#ffd0bb', '#a883af', '#fff0e8', '#ffd2c4'].map(v => typeof v === 'string' ? new THREE.Color(v) : v);
// nuvem, chuva, neve, vento, escuro
export const CLIMAS = {
  sol: { nome: 'Sol', nu: 0, ch: 0, ne: 0, ve: 1, es: 0 }, nublado: { nome: 'Nublado', nu: .55, ch: 0, ne: 0, ve: 1.3, es: .3 }, garoa: { nome: 'Garoa', nu: .65, ch: .35, ne: 0, ve: 1.1, es: .32 },
  chuva: { nome: 'Chuva', nu: .85, ch: .75, ne: 0, ve: 1.6, es: .5 }, tempestade: { nome: 'Tempestade', nu: 1, ch: 1, ne: 0, ve: 2.7, es: .74, raio: 1 }, ventania: { nome: 'Ventania', nu: .3, ch: 0, ne: 0, ve: 3, es: .08 },
  neve: { nome: 'Neve', nu: .55, ch: 0, ne: .7, ve: .8, es: .18 }, nevasca: { nome: 'Nevasca', nu: 1, ch: 0, ne: 1, ve: 3, es: .42 },
};
const SORTE = [{ sol: 6, nublado: 2, garoa: 2, chuva: 1.4 }, { sol: 8, nublado: 1, tempestade: 1.6 }, { sol: 3, nublado: 2.4, ventania: 3, garoa: 1.6 }, { sol: 3, nublado: 1, neve: 5, nevasca: .7 }];
const DIA = 640, POR_ESTACAO = 1.5; // segundos de um dia inteiro; dias por estação
export function criarTempo(J, M) {
  const T = { hora: 8, ano: 0, dia: 1, clima: 'sol', resta: 150, livre: false, chuva: 0, neve: 0, nuvem: 0, escuro: 0, noite: 0, vento: 1, luzes: M.luzes, friagem: 0, sertao: 0, parado: false, raioEm: 6, forca: 1 };
  const v = CH[0].map(k => k?.isColor ? k.clone() : k), cinza = new THREE.Color(), tc = new THREE.Color(), alvoE = [1, 0, 0, 0], lampadas = U.lamp.value.map(() => ({ q: null, k: 0 })); let tL = 0, ultE = 0;
  T.estacao = () => Math.floor(T.ano) % 4; T.nomeEstacao = () => ESTACOES[T.estacao()]; T.parte = () => PARTES_DIA[parteDe(T.hora)][0]; T.relogio = () => String(Math.floor(T.hora)).padStart(2, '0') + ':' + String(Math.floor(T.hora % 1 * 6) * 10).padStart(2, '0');
  T.ir = (h, ja = true) => { T.hora = h; if (ja) T.passo(0, true); };
  T.irEstacao = (i, ja = false) => { T.ano = i + .02; T.resta = Math.min(T.resta, 8); if (ja) { alvoE.fill(0); alvoE[i] = 1; U.est.value.fromArray(alvoE); U.neve.value = i === 3 ? .8 : 0; } };
  T.mudar = (n, dura = 60, ja = false) => { T.clima = n; T.resta = dura; if (ja) { const c = CLIMAS[n]; T.chuva = c.ch; T.neve = c.ne; T.nuvem = c.nu; T.escuro = c.es; T.vento = c.ve; } };
  const sorteia = () => { const s = SORTE[T.estacao()], n = Object.keys(s); let r = Math.random() * n.reduce((a, k) => a + s[k], 0); for (const k of n) if ((r -= s[k]) < 0) return k; return 'sol'; };
  T.relampago = (f = 1) => { U.raio.value = f; J.depois(.25 + Math.random() * 1.3, () => som('trovao')); };
  T.passo = (dt, ja = false) => {
    if (CAP > 1) T.ano = 1.25; // fora de Beira-Céu é sempre verão
    const h = J.heroi?.p, anda = !T.parado && !J.chefe?.ativo && (J.estado === 'jogo' || J.estado === 'fala' || J.estado === 'menu');
    if (anda) { const n = T.hora < 5.4 || T.hora > 19.4; T.hora += dt * 24 / DIA * (n ? 1.7 : .8) * (J.estado === 'menu' ? .6 : 1); if (T.hora >= 24) { T.hora -= 24; T.dia++; } if (J.estado !== 'menu') T.ano = (T.ano + dt / DIA / POR_ESTACAO) % 4; if ((T.resta -= dt) < 0 && T.livre && !J.desastre?.ativo) { const antes = T.clima; T.clima = sorteia(); T.resta = 55 + Math.random() * 75; if (['chuva', 'garoa', 'tempestade'].includes(antes) && !CLIMAS[T.clima].ch && T.hora > 7 && T.hora < 17.6) T.arco = 45; } }
    // regiões com clima próprio: a Ilha do Arrepio vive no inverno; a Ilha do Quebra-Quengo, no verão
    if (h) { const d = (l, a, b) => suave(a, b, Math.hypot(h.x - l[0], h.z - l[1])); T.friagem = d(LUGAR.natal, 42, 24); T.sertao = d(LUGAR.enigmas, 44, 26); }
    const f = T.ano % 1, e = T.estacao(), pr = (e + 1) % 4, w = suave(.86, 1, f); alvoE.fill(0); alvoE[e] = 1 - w; alvoE[pr] += w; const kE = ja ? 1 : Math.min(1, dt * .5); U.est.value.x += (alvoE[0] - U.est.value.x) * kE; U.est.value.y += (alvoE[1] - U.est.value.y) * kE; U.est.value.z += (alvoE[2] - U.est.value.z) * kE; U.est.value.w += (alvoE[3] - U.est.value.w) * kE;
    if (e !== ultE) { ultE = e; T.aoMudarEstacao?.(e); }
    // clima: valores que vão chegando devagar
    const c = CLIMAS[T.clima], k = ja ? 1 : Math.min(1, dt * .28), seco = (1 - T.friagem) * (1 - T.sertao); T.chuva += (c.ch * seco - T.chuva) * k; T.neve += (Math.max(c.ne * (1 - T.sertao), T.friagem * .8) - T.neve) * k; T.nuvem += (Math.max(c.nu * (1 - T.sertao * .85), T.friagem * .3) - T.nuvem) * k; T.escuro += (c.es * (1 - T.sertao) * (1 - T.friagem * .6) - T.escuro) * k; T.vento += (c.ve * (T.forca || 1) - T.vento) * k; T.arco = Math.max(0, (T.arco || 0) - dt);
    U.neve.value += ((U.est.value.w > .5 ? .62 + .38 * T.neve : 0) - U.neve.value) * (ja ? 1 : Math.min(1, dt * .12)); U.molhado.value += (T.chuva - U.molhado.value) * (ja ? 1 : Math.min(1, dt * (T.chuva > U.molhado.value ? .25 : .035)));
    if (c.raio && T.chuva > .5 && (T.raioEm -= dt) < 0) { T.raioEm = 5 + Math.random() * 11; T.relampago(.75 + Math.random() * .4); } U.raio.value *= Math.exp(-dt * 5.5);
    // cor do momento
    const H = T.hora; let i = 0; while (CH[i + 1][0] < H) i++; const A = CH[i], B = CH[i + 1], q = suave(0, 1, (H - A[0]) / (B[0] - A[0] || 1)), ti = U.tinta.value; for (let j = 1; j < A.length; j++) { if (v[j].isColor) { v[j].copy(A[j]).lerp(B[j], q); if (ti > .01) v[j].lerp(DUELO[j - 1], ti); } else { v[j] = A[j] + (B[j] - A[j]) * q; if (ti > .01) v[j] += (DUELO[j - 1] - v[j]) * ti; } }
    const es = T.escuro, dia = suave(5, 7, H) * suave(20, 18.4, H); T.noite = 1 - dia; U.noite.value = cl(suave(.35, .8, T.noite) + suave(.4, .75, es) * .8);
    // onde estão o sol e a lua; a luz troca de dono quando está mais fraca
    const as = cl((H - 5.2) / 13.6, -.1, 1.1) * Math.PI, hl = H < 12 ? H + 24 : H, al = cl((hl - 18.6) / 11.2, -.1, 1.1) * Math.PI; U.solCeu.value.set(Math.cos(as) * .92, Math.sin(as) * .74 + .02, -.2).normalize(); /* o sol não sobe até o topo: sombra comprida desenha melhor a ilha */ U.lua.value.set(Math.cos(al) * .8, Math.sin(al) * .72 + .1, -.55).normalize(); const deDia = H > 5.35 && H < 19; const L = deDia ? U.solCeu.value : U.lua.value; U.sol.value.set(L.x, Math.max(L.y, .24), L.z).normalize(); const troca = Math.min(1, Math.min(Math.abs(H - 5.35), Math.abs(H - 19)) * 3.2);
    const S = J.S, lum = c2 => .3 * c2.r + .6 * c2.g + .1 * c2.b, apaga = (a, k2) => a.lerp(cinza.setScalar(lum(a)).multiplyScalar(.82).lerp(tc.set('#8fa0b8').multiplyScalar(lum(a) * 1.6), .35), k2);
    S.sol.color.copy(v[1]); S.sol.intensity = v[2] * (1 - es * .72) * troca; S.hemi.color.copy(v[3]); S.hemi.groundColor.copy(v[4]); S.hemi.intensity = v[5] * (1 - es * .12) + U.raio.value * 2.6; for (const j of [6, 7, 8, 9, 10, 11]) apaga(v[j], Math.min(1, es * 1.15)); if (es > .05) { v[8].multiplyScalar(1 - es * .35); v[9].multiplyScalar(1 - es * .3); v[10].multiplyScalar(1 - es * .42); v[11].multiplyScalar(1 - es * .4); v[6].multiplyScalar(1 - es * .18); }
    S.cena.fog.color.copy(v[6]); U.corNevoaSol.value.copy(v[7]).lerp(v[6], es); U.alto.value.copy(v[8]); U.meio.value.copy(v[9]); U.nuvemL.value.copy(v[10]); U.nuvemS.value.copy(v[11]); U.luz.value.copy(v[12]).multiplyScalar(1 - es * .2 + U.raio.value * .7); U.aguaCor.value.copy(v[13]).multiplyScalar(1 - es * .3); U.corSol.value.copy(v[1]).multiplyScalar((1 - es) * troca);
    U.densidade.value = (T.limpa ?? 1) * (CAP === 3 ? .0040 : CAP === 1 ? .0043 : CAP === 4 ? .0046 : .0050) + T.chuva * .0032 + Math.max(0, T.neve - .72) * .05 * (T.friagem > .5 && T.clima !== 'nevasca' ? 0 : 1) + T.noite * .0012 + (J.desastre?.nevoa || 0) + (T.bruma || 0); S.cena.fog.density = U.densidade.value; U.nublado.value = T.nuvem; U.vento.value = T.vento; U.chuva.value = T.chuva; U.nevando.value = T.neve; U.arco.value += (Math.min(1, T.arco / 8) * dia * (1 - es) - U.arco.value) * Math.min(1, dt * .8); U.aurora.value = T.friagem * suave(.6, 1, T.noite) * (1 - es); U.estrelas.value += ((T.ceuAceso ? 1 : 0) * suave(.5, .95, T.noite) * (1 - T.nuvem * .85) - U.estrelas.value) * (ja ? 1 : Math.min(1, dt * .8));
    // as cinco luzes mais perto da heroína iluminam o chão e as pessoas de verdade
    if (h && (ja || (tL -= dt) < 0)) { tL = .3; for (const l of T.luzes) l.d = (l.x - h.x) ** 2 + (l.y - h.y) ** 2 + (l.z - h.z) ** 2; const p = T.luzes.filter(l => l.d < 1200 && l.f !== 0).sort((a, b) => a.d - b.d).slice(0, lampadas.length); for (const s of lampadas) if (s.q && !p.includes(s.q)) s.sai = true; else s.sai = false; for (const l of p) if (!lampadas.some(s => s.q === l)) { const s = lampadas.find(s => !s.q); if (s) { s.q = l; s.k = 0; s.sai = false; } } }
    lampadas.forEach((s, i) => { s.k = cl(s.k + (s.sai ? -dt : dt) * 2.4); if (s.sai && s.k === 0) s.q = null; const u = U.lamp.value[i]; if (!s.q) { u.w = 0; return; } u.set(s.q.x, s.q.y, s.q.z, s.k * (s.q.f || 1) * (s.q.sempre ? 1 : U.noite.value) * (1 + Math.sin(J.tempo * 7 + i * 3) * .04)); });
  };
  T.guardar = () => ({ h: +T.hora.toFixed(2), a: +T.ano.toFixed(3), d: T.dia }); T.carregar = s => { if (!s) return; T.hora = s.h ?? 9; T.ano = s.a ?? 0; T.dia = s.d || 1; ultE = T.estacao(); T.passo(0, true); };
  return T;
}
