// O Recife do Assobio montado: palafitas e passarelas, corais no raso, o navio, o jardim, o arco e o
// Teatro do Silêncio. Só o que fica parado; o que canta, abre ou anda está em recife.js.
import * as THREE from 'three';
import { altura, caminho, LUGAR } from './mapa.js';
import { Lote } from './leveza.js';
import { instancias, bonecoTinta, PANO, riscar } from './modelos.js';
import { solido, solidosDe, solidoBoneco } from './casca.js';
import { nivelMar } from './agua.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const PISO_VILA = 3.2, DY_NAVIO = 5.4;
// o navio encalhado: lugar, rumo e a conta que leva um ponto dele para o mundo
const [NX, NZ] = LUGAR.navio || [0, 0];
export const NAVIO = { x: NX, z: NZ, y: DY_NAVIO, ry: .5 };
export const noNavio = (x, y, z) => { const c = Math.cos(NAVIO.ry), s = Math.sin(NAVIO.ry); return [NAVIO.x + x * c + z * s, NAVIO.y + y, NAVIO.z - x * s + z * c]; };
export const DECKS = [[-19, 30], [19, 30]];
// casa, x, z, virada (a porta olha para o meio da vila)
export const CASAS = [['palafitaA', 10.3, 40.3], ['palafitaB', 10.2, 19.8], ['palafitaC', -10.4, 19.6], ['palafitaA', -10.3, 40.3], ['palafitaB', -19.4, 41.4], ['palafitaC', 19.4, 18.4]];
export function montarRecife({ cena, M, L, por, cilindro, caixa, cai, rnd, folhagem, fio, nivel }) {
  const P = PISO_VILA, poe = (n, q) => { (L[n] ??= []).push(q); return q; };
  // --- passarela entre dois pontos: tábuas inteiras, inclinadas se for rampa ---
  const passa = (x0, y0, z0, x1, y1, z1) => { const dx = x1 - x0, dz = z1 - z0, d = Math.hypot(dx, dz), l = Math.hypot(d, y1 - y0), n = Math.max(1, Math.round(l / 4)), ry = Math.atan2(-dx, -dz), rx = Math.atan2(y1 - y0, d);
    for (let i = 0; i < n; i++) { const t = (i + .5) / n; poe('passarela', { x: x0 + dx * t, y: y0 + (y1 - y0) * t, z: z0 + dz * t, ry, rx, e: [1, 1, l / n / 4 * 1.01] }); }
    const m = Math.abs(y1 - y0) < .05 ? 1 : Math.ceil(d / .7); for (let i = 0; i < m; i++) { const t = (i + .5) / m, y = y0 + (y1 - y0) * t; caixa(x0 + dx * t, z0 + dz * t, .95, d / m / 2 + .02, ry, y - .3, y, { plataforma: true }); } };
  const deck = (x, z, y = P, ry = 0) => { poe('deque', { x, y, z, ry }); caixa(x, z, 3, 3, ry, y - .35, y, { plataforma: true }); };
  // --- Vila das Palafitas ---
  poe('dequeGrande', { x: 0, y: P, z: 30, ry: .2 }); cilindro(0, 30, 8, P - .35, P, { plataforma: true }); DECKS.forEach(([x, z]) => deck(x, z)); M.casas2 = [];
  const MEIA = { palafitaA: [2.1, 1.9], palafitaB: [1.8, 1.8], palafitaC: [2.4, 1.8] };
  CASAS.forEach(([n, x, z], i) => { const longe = i > 3, [ax, az] = longe ? (x < 0 ? [CASAS[3][1], CASAS[3][2]] : [CASAS[1][1], CASAS[1][2]]) : [0, 30], ry = Math.atan2(ax - x, az - z), [w, d] = MEIA[n], s = Math.sin(ry), c = Math.cos(ry); poe(n, { x, y: P, z, ry }); caixa(x, z, w + .7, d + .9, ry, P - .35, P, { plataforma: true }); caixa(x - s * .05, z - c * .05, w + .1, d - .1, ry, P, P + 3.4, { telha: 1 });
    const D = Math.hypot(ax - x, az - z), a = d + .75, b = longe ? D - (MEIA[CASAS[x < 0 ? 3 : 1][0]][0] + .5) : D - 7.7; if (b - a > .4) passa(x + s * a, P, z + c * a, x + s * b, P, z + c * b); M.casas2.push({ x, z, ry }); });
  passa(0, P, 37.8, 0, P, 46); passa(0, P, 46, 0, .95, 54.6); // entrada pela areia
  passa(-7.8, P, 30, -16, P, 30); passa(-22, P, 30, -29.4, .55, 30); passa(7.8, P, 30, 16, P, 30); passa(22, P, 30, 29.4, .55, 30); // oeste: navio; leste: jardim
  passa(0, P, 22.2, 0, P, 17.6); passa(0, P, 17.6, 0, .55, 9.4); // norte: baleia
  for (const [x, z, ry] of [[5.2, 35.4, -.8], [-5.2, 35.4, 3.6], [-6.6, 26, 2.4], [6.6, 26, .4], [-21.4, 32.4, 2.6], [21.4, 32.4, .4], [1.4, 46, 0], [2.2, 55.6, .5]]) { const y = z > 50 ? altura(x, z) : P; poe('posteMar', { x, y, z, ry }); M.luzes.push({ x: x + Math.cos(ry) * .7, y: y + 2.4, z: z - Math.sin(ry) * .7, f: 1.15 }); cilindro(x, z, .16, y - 1, y + 2.4, { vaza: true }); }
  M.bancos = []; for (const [x, z, y] of [[-3.5, 25.4, P], [4.4, 25.2, P], [-4.8, 74.6]]) { const ry = y ? Math.atan2(x, z - 30) : .1, q = poe('banco', { x, z, y: y ?? altura(x, z), ry }); caixa(x, z, .95, .35, ry, q.y - .5, q.y + .56, { vaza: true }); M.bancos.push(q); }
  { const x = -3.9, z = 32.4; poe('panelao', { x, y: P, z, ry: .4 }); cilindro(x, z, .75, P - .5, P + 1.1); M.luzes.push({ x, y: P + .9, z, f: .8, sempre: true }); }
  poe('rede', { x: -19.6, y: P, z: 28.2, ry: 1.57 });
  for (const [x, z, ry, e] of [[13.4, 47.8, .7, 1], [-7, 47.6, 2.2, .95], [25.6, 37.6, -.4, 1.1], [-27, 40, 1.9, 1]]) { const b = bonecoTinta('canoa', PANO); b.riscos.forEach(o => riscar.por(o)); b.position.set(x, 0, z); b.rotation.y = ry; b.scale.setScalar(e); cena.add(b); b.casca = solidoBoneco(b, { fixa: false }); const S = Math.sin(ry), C = Math.cos(ry); M.animar.push(t => { const y = nivelMar(x, z, t); b.position.y = y - .12; b.rotation.x = (nivelMar(x - S * 1.6, z - C * 1.6, t) - nivelMar(x + S * 1.6, z + C * 1.6, t)) * .28; b.rotation.z = Math.sin(t * .9 + x) * .04; b.updateMatrixWorld(true); b.casca.forEach(s => s.mover(b.pecas.m.matrixWorld)); }); }
  // --- coisas soltas para pegar, jogar e quebrar ---
  for (const [n, x, z, dy, y] of [['barril', 6.4, 31.4, 0, P], ['caixote', 6.6, 29.8, 0, P], ['barril', -21.2, 27.8, 0, P], ['caixote', 17, 27.8, 0, P], ['caixote', 17.4, 27.9, 1.02, P], ['barril', 4, 74, 0], ['caixote', -5.6, 71.4, 0], ['barril', -56, 14, 0], ['caixote', -57.6, 15, 0], ['caixote', -57.2, 14.8, 1.02], ['barril', -73, -4, 0], ['vaso', 58, 12.6, 0], ['vaso', 73.6, 9.4, 0], ['vaso', -97, 45.6, 0], ['barril', -104, 53.6, 0], ['caixote', -5.4, -11.4, 0]]) M.soltos.push({ n, x, z, y: (y ?? altura(x, z)) + dy, ry: x * 1.3 });
  // --- pedras e corais de pisar: mesas ---
  M.mesas = []; const mesa = (x, z, e = 1, y = null) => { const h = y ?? altura(x, z) - .1, q = poe('coralMesa', { x, y: h, z, ry: x, e }); cilindro(x, z, 1.6 * e, h, h + 1.2 * e, { plataforma: true }); M.mesas.push([x, z, h + 1.2 * e]); return q; };
  mesa(-33.6, 30.4, 1.25, -.3); mesa(-40.4, 28.8, 1.1, .1); mesa(33.6, 30.2, 1.2, -.3); mesa(42.4, 23, 1.2, .1); mesa(-6.4, -19.4, 1.1, -.35); mesa(-4.9, -24.8, 1.1, -.3); mesa(-4.4, -30.4, 1.15, -.25); mesa(-4.9, -36.4, 1.05, -.2);
  mesa(60.4, 13.4, 1.35); mesa(77.4, 14.4, 1.35); mesa(54.4, -5.6, 1.3); mesa(-80, 34, .9, -.3); mesa(21.6, -100, 1.3, -.5);
  // --- Navio Boa Viagem ---
  { const S = NAVIO, g = bonecoTinta('navio', PANO); g.riscos.forEach(o => riscar.por(o)); g.position.set(S.x, S.y, S.z); g.rotation.y = S.ry; cena.add(g); solidoBoneco(g, { chao: true }); const forma = (x, z, mx, mz, y0, y1, o) => { const [X, , Z] = noNavio(x, 0, z); caixa(X, Z, mx, mz, S.ry, S.y + y0, S.y + y1, o); };
    forma(0, 1, 2.9, 7, -3, 0); forma(0, -9, 2.8, 2.7, -3, 3.3); forma(0, -10, 2.1, 1.6, 3.3, 5.6); forma(0, 9.2, 2, 1.8, -3, .9); for (const l of [-1, 1]) forma(l * 3.3, 1, .3, 6.4, -3, 1.6, { vaza: true });
    const m = bonecoTinta('mastro', PANO); m.riscos.forEach(o => riscar.por(o)); { const [x, y, z] = noNavio(0, 0, 1.5); m.position.set(x, y, z); } m.rotation.y = S.ry; cena.add(m); m.updateMatrixWorld(true); solido(m.pecas.m.geometry, m.pecas.m.matrixWorld, { chao: true, vaza: true }); { const [x, , z] = noNavio(0, 0, 1.5); cilindro(x, z, .3, S.y, S.y + 13, { vaza: true }); } M.navio = g; M.mastro = m;
    // tábuas nas vergas: dá para pousar sem precisar de pontaria
    for (const [vy, meia] of [[4.72, 3.6], [8.32, 2.9]]) for (const l of [-1, 1]) { const c = l * (meia + .5) / 2, h2 = (meia - .5) / 2, [x, y, z] = noNavio(c, vy, 1.5); poe('tabuaVerga', { x, y, z, ry: S.ry + Math.PI / 2, e: [1, 1, h2 / 1.5] }); caixa(x, z, h2, .62, S.ry, y - .25, y, { plataforma: true }); }
    M.animar.push(t => { m.pecas.vela.rotation.x = Math.sin(t * .9) * .025; });
    const [ax, ay, az] = noNavio(3.7, 1.72, 0), [bx, , bz] = noNavio(11, 0, 0); passa(bx, altura(bx, bz) + .1, bz, ax, ay, az); // prancha de subir a bordo
    { const [x, , z] = noNavio(8.4, 0, 6.4); poe('ancoraNavio', { x, y: altura(x, z) - .15, z, ry: 1.2 }); cilindro(x, z, .6, 2, 5.4, { vaza: true }); } { const [x, , z] = noNavio(-8, 0, 4); poe('mastroQuebrado', { x, y: altura(x, z), z, ry: .9 }); }
    M.luzes.push({ x: S.x, y: S.y + 3, z: S.z, f: .9 }); for (const [x, z] of [[-1.7, -6.9], [1.7, -6.9]]) { const [X, Y, Z] = noNavio(x, 3.35, z); poe('posteMar', { x: X, y: Y, z: Z, ry: x < 0 ? S.ry + 3.14 : S.ry, e: .8 }); M.luzes.push({ x: X, y: Y + 2, z: Z, f: 1 }); } }
  // --- Arco do Eco, Teatro do Silêncio, naufrágio ---
  { const [x, z] = LUGAR.arco; const e = 2.2; poe('arcoCoral', { x, y: -1.9, z, ry: Math.PI / 2, e }); for (const l of [-1, 1]) cilindro(x, z + l * 6.6, 1.6, -4, 4, {}); M.topoArco = [x, -1.9 + 6.2 * e, z]; }
  { const [x, z] = LUGAR.arena; const g = bonecoTinta('teatro', PANO); g.riscos.forEach(o => riscar.por(o)); g.position.set(x, 4.9, z - 13); cena.add(g); solidoBoneco(g); caixa(x, z - 15.4, 11, 2.4, 0, 3, 13); M.teatro = g; for (const [w, n, e] of [[.75, 'coralTubo', 1.5], [-.75, 'coralGalho', 1.6], [1.25, 'orgaoCoral', .8], [-1.25, 'coralTubo', 1.7], [1.75, 'coralGalho2', 1.7], [-1.75, 'coralLeque', 1.7], [2.25, 'coralTubo', 1.4], [-2.25, 'coralGalho', 1.5]]) { const X = x + Math.sin(w) * 18.4, Z = z + Math.cos(w) * 18.4; poe(n, { x: X, y: altura(X, Z) - .25, z: Z, ry: w + 3.14, e, firme: true }); } for (const w of [-2.05, 2.05, .4, -.4]) { const X = x + Math.sin(w) * 16.8, Z = z + Math.cos(w) * 16.8; poe('posteMar', { x: X, y: altura(X, Z), z: Z, ry: w }); M.luzes.push({ x: X, y: altura(X, Z) + 2.4, z: Z, f: 1.2 }); } }
  { const [x, z] = LUGAR.naufrago; const q = por('mastroQuebrado', x - 3, z - 3, { ry: 2 }); cilindro(q.x, q.z, .5, q.y, q.y + 1.4); const c = por('canoa', x + 4.6, z + 4.4, { ry: .9, rz: .5, dy: .25 }); cilindro(c.x, c.z, 1.1, c.y - .5, c.y + .7); por('panelao', x + 1.8, z - 1.4, { ry: 1 }); M.luzes.push({ x: x + 1.8, y: altura(x, z) + .9, z: z - 1.4, f: .8 }); }
  // --- terra firme: rochas, corais altos, coqueiros e arbustos ---
  for (const [x, z, e] of [[-9.6, 80, 1.1], [8.8, 69.8, .9], [-52, -6, 1.3], [-74, 14, 1.2], [-78, -2, 1.1], [52, 14, 1], [82, 8, 1.4], [59, -13, 1.5], [83.4, -6, 1.2], [-108, 47, 1.1], [-95, 58, 1], [-13.4, 71, .8]]) { const q = por('rochaMar', x, z, { ry: x, e, dy: -.35 }); cilindro(x, z, 1.05 * e, q.y - .5, q.y + 1.15 * e); }
  for (const [n, x, z, e] of [['coralGalho', 58.4, 6, 1.5], ['coralLeque', 56, 1, 1.5], ['coralTubo', 64, 16.4, 1.35], ['coralGalho2', 74.4, 14.8, 1.5], ['coralCerebro', 81.6, 1, 1.4], ['coralLeque', 71.6, 10.6, 1.4], ['coralGalho', 60.4, -4.6, 1.35], ['coralTubo', 76, -8.4, 1.5], ['coralGalho2', 65, -10.6, 1.3], ['coralLeque', 67, 13.8, 1.1], ['coralCerebro', 62, -10, .9], ['coralGalho2', 66.4, -4.6, .8], ['coralTubo', 73.6, -4.8, .8], ['coralGalho', -8.6, 73, .9], ['coralLeque', 9.8, 80, 1], ['coralTubo', -70, 16.6, 1.3], ['coralGalho', -58, -9, 1.3], ['coralGalho2', -1.4, -13.6, 1], ['coralLeque', -104.6, 45, 1.2]]) poe(n, { x, y: altura(x, z) - .15, z, ry: x * 2, e, firme: true });
  const coq = []; for (const [x, z] of [[-6.6, 84], [6.8, 85], [10.4, 76], [-11, 76.6], [-4.4, 66.4], [-52.4, 5], [-77, 8.4], [-70, -9], [-60, 19.4], [-103, 54.6], [-94, 45], [-106.6, 51.6], [53, 8.6], [79.4, 12.8]]) { const y = altura(x, z), e = rnd(.95, 1.3); coq.push({ x, z, y: y - .1, ry: rnd(0, 6), e }); cilindro(x, z, .26, y - 1, y + 3, { vaza: true }); } L.coqueiro = coq; folhagem(cena, [], coq);
  // --- fundo do mar raso: um jardim de corais que se vê pela água ---
  const raso = {}, tipos = [['coralGalho', .75, 1.25], ['coralGalho2', .75, 1.2], ['coralCerebro', .55, 1.1], ['coralLeque', .7, 1.2], ['coralTubo', .6, 1], ['anemona', .8, 1.3], ['alga', .7, 1.05], ['estrelaMar', .8, 1.3], ['anemona', .8, 1.3], ['coralGalho', .6, 1.1]], alt = { coralGalho: 1.6, coralGalho2: 1.6, coralTubo: 1.5, coralLeque: 1.6, alga: 2.6 };
  const feitos = []; for (let i = 0; i < 2400 && feitos.length < 190; i++) { const x = rnd(-112, 98), z = rnd(-140, 92), y = altura(x, z); if (y > -.75 || y < -2.7 || caminho(x, z) > 0) continue; if (Math.abs(x) < 3.4 && z > 2 && z < 56 || feitos.some(q => Math.hypot(q[0] - x, q[1] - z) < 2.9)) continue; const T = tipos[feitos.length % tipos.length], e = rnd(T[1], T[2]); feitos.push([x, z]); (raso[T[0]] ??= []).push({ x, z, y: y - .12, ry: rnd(0, 6.28), e: Math.min(e, alt[T[0]] ? (-y + .1) / alt[T[0]] * 1.05 : 9) }); }
  const longe = []; for (const n in raso) longe.push(Lote.de(instancias(n, raso[n], PANO), cena, false));
  M.animar.push(() => { for (const l of longe) l.alc = M.longe ? 66 : 48; });
  for (const [x, z, y, e] of [[-210, -120, -5, 28], [220, -60, -4, 26], [-240, 90, -4, 27], [180, 170, -5, 24], [60, -300, 4, 34], [-110, -280, -4, 26]]) poe('ilhaLonge', { x, z, y, ry: x, e });
  // areia das ilhas: conchas, tufos de capim e troncos que o mar largou
  const praia = (n, qt, d, y0, y1, f) => { const F = []; for (let i = 0; i < 3000 && F.length < qt; i++) { const x = rnd(-116, 98), z = rnd(-60, 92), y = altura(x, z); if (y < y0 || y > y1 || caminho(x, z) > .1 || Math.abs(altura(x + .8, z) - altura(x - .8, z)) + Math.abs(altura(x, z + .8) - altura(x, z - .8)) > .55 || F.some(q => Math.hypot(q[0] - x, q[1] - z) < d) || coq.some(q => Math.hypot(q.x - x, q.z - z) < 1)) continue; F.push([x, z]); f(x, z); } };
  praia('conchinhas', 40, 3.4, .5, 2.4, (x, z) => por('conchinhas', x, z, { ry: rnd(0, 6), e: rnd(.85, 1.4), dy: -.012 })); praia('capimPraia', 34, 2.6, 1.1, 3.4, (x, z) => { por('capimPraia', x, z, { ry: rnd(0, 6), e: rnd(.7, 1.2), dy: -.05 }); if (x > z) por('capimPraia', x + .7, z + .4, { ry: x, e: rnd(.5, .8), dy: -.05 }); });
  praia('madeiraMar', 5, 30, .5, 1.8, (x, z) => { if (Math.hypot(x, z - 76) < 10) return; const ry = rnd(0, 6), q = por('madeiraMar', x, z, { ry, e: rnd(.95, 1.25), dy: -.08 }); caixa(x, z, 1.2, .24, ry, q.y - .4, q.y + .4); });
  return { casas: [], arv: [] };
}
// peças do recife que a heroína atravessa sem bater
export const MOLES2 = new Set(['anemona', 'alga', 'estrelaMar', 'rede']);
