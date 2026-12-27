// Ilha do Noel: a casa, a missão dos seis presentes, a roupa e o trenó voador (viagem entre as ilhas).
// Quem entrega os seis presentes ganha a Roupa de Papai Noel; ela também se compra na barraca da Filó.
import * as THREE from 'three';
import { altura } from './mapa.js';
import { Lote } from './leveza.js';
import { boneco, bonecoTinta, instancias } from './modelos.js';
import { materialPano } from './materiais.js';
import { cilindro } from './fisica.js';
import { solidosDe, solidoBoneco } from './casca.js';
import { som } from './som.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V(), FESTA = ['#e0353f', '#3f9f62', '#ffc62e', '#fff'];
// paradas do trenó: nome, x, z, para onde ele olha
const PARADAS = [['Ilha do Noel', -90.4, -71.5, 1.9], ['Praça', 9.5, 27.5, -2.4], ['Ilha dos Enigmas', 108.6, 8.2, 1.2], ['Ilhota', -105.2, 27.6, -1.2]];
const ONDE = ['na Travessia dos Rolos', 'no alto da roda-gigante', 'no enigma da luz', 'no enigma da música', 'no enigma dos blocos', 'perto da Dormideira'];
const N = { // falas do Noel
  oi: [['Noel', 'Ho, ho, ho! Uma visita! Entra, entra, que o frio não morde. Só belisca.'], ['Noel', 'Eu me guio pelas estrelas. Roubaram o céu, o trenó se perdeu, e seis presentes caíram pelo mundo.'], ['Nara', 'Mais um roubado! Eu sou detetive, seu Noel. Eu acho os seis.'], ['Noel', 'Eu sei quem você é, Nara. Está na minha lista. Dos bonzinhos, por pouco. Aquela vez da bicicleta...'], ['Nara', 'Aquilo foi INVESTIGAÇÃO!'], ['Noel', 'Pega o trenó emprestado, ele leva você de ilha em ilha. E traz os meus presentes, que a recompensa é das boas!']],
  fim: [['Noel', 'Os seis! Você salvou o Natal, detetive!'], ['Noel', 'Esta roupa era para alguém que ajudasse sem perguntar o que ia ganhar. Serve certinho em você.'], ['Nara', 'Ficou quentinha! Obrigada, Noel.']],
};
export function criarNatal(J, H, { trav, enig, criar }) {
  const R = J.cenaRaiz, h = J.heroi, B = { L: [], conheceu: false, entregues: 0, feito: false, parada: 0, usar: [], tMimo: 90 };
  // --- a vila do Noel ---
  const poe = (nome, x, z, ry, raio, alto, o = {}) => { const g = boneco(nome); g.position.set(x, altura(x, z) - .04, z); g.rotation.y = ry; g.scale.setScalar(o.e || 1); R.add(g); solidoBoneco(g, o); if (raio) cilindro(x, z, raio, g.position.y - 1, g.position.y + alto, { fina: true }); return g; };
  poe('casaNoel', -105.4, -75, .82, 3.1, 3.2); poe('arvoreNatal', -94, -79.5, 0, .9, 8); poe('bonecoNeve', -89.6, -57.4, .5, .75, 2.6); poe('bonecoNeve', -109.5, -64.5, 1.4, .6, 2.1, { e: .78 });
  { const L = []; for (let i = 0; i < 26; i++) { const w = i / 26 * 6.283 + Math.sin(i * 7.1) * .1, r = 14.6 + Math.sin(i * 3.7) * 1.7, x = -98 + Math.cos(w) * r, z = -68 + Math.sin(w) * r, longe = (X, Z, d) => Math.hypot(x - X, z - Z) > d; if (altura(x, z) > 4.6 && longe(-86, -60, 5.5) && longe(-106.5, -55.5, 5) && longe(-105.4, -75, 6) && longe(-94, -79.5, 5) && longe(-90.4, -71.5, 4.5) && longe(-96, -57.5, 5) && longe(-89.6, -57.4, 2.5)) L.push({ x, y: altura(x, z) - .1, z, ry: i * 2.1, e: .72 + (Math.sin(i * 5.3) * .5 + .5) * .5 }); } const g = instancias('pinheiro', L); Lote.de(g, R); solidosDe(g); for (const q of L) cilindro(q.x, q.z, .45 * q.e, q.y - 1, q.y + 4 * q.e, { fina: true }); }
  for (const [n, x, z, ry, e] of [['presenteA', -96.6, -76.2, .3, .9], ['presenteB', -92.2, -76.4, 1.1, 1], ['presenteC', -94.6, -75.6, 2, .8], ['presenteA', -101.4, -76.9, .6, .7]]) poe(n, x, z, ry, .55 * e, .9 * e, { e });
  const noel = criar('noel', 'Noel', -98.6, -68.6, .95, 3);
  // --- presentes perdidos ---
  [...trav.presentes, ...enig.presentes, [-13.5, altura(-13.5, -47.5) + 1, -47.5]].forEach((p, i) => { const m = materialPano({ brilho: .2 }), g = bonecoTinta('presente' + 'ABC'[i % 3], m), q = { i, g, p: Array.isArray(p) ? V(...p) : p.clone(), vivo: true, some: i > 1 && i < 5, k: 1 }; g.position.copy(q.p); g.visible = !q.some; R.add(g); B.L.push(q); });
  B.mostrar = i => { B.L[i].some = false; B.L[i].k = 0; B.L[i].g.visible = true; };
  B.achados = () => B.L.filter(q => !q.vivo).length;
  const pegar = q => { q.vivo = false; q.g.visible = false; const n = B.achados(); som('item'); som('guizo'); J.vibra(18); h.festejar(1.4); J.E.solta(q.p, 28, { cor: FESTA, v: 5, up: 6, e: .24, f: 3, g: 9, T: 1.3 }); J.hud.ganhou(`Presente ${n}/6`, n === 6 ? 'São todos! Leve ao Noel, na ilha com neve.' : B.conheceu ? 'O Noel vai gostar.' : 'Tem um laço e um bilhete: "Do Noel, da ilha com neve".'); J.salvar(); };
  // --- conversa ---
  const mimo = () => { B.tMimo = 0; som('guizo'); if (h.vida < h.max) { h.vida = h.max; J.hud.vida(); som('vida'); J.hud.dica('Chocolate quente! Vida cheia.'); } else { a.set(noel.x, noel.g.position.y, noel.z); J.soltarConchas(a, 8); J.hud.dica('O Noel achou umas conchas no fundo do saco!'); } };
  noel.usar = () => { noel.alvo = true; J.camFala(noel); const n = B.achados();
    if (!B.conheceu) return J.hud.dialogo(N.oi, () => { B.conheceu = true; som('guizo'); J.hud.ganhou('Trenó Voador', 'Chegue perto do trenó para viajar entre as ilhas.'); J.salvar(); });
    if (n === 6 && !B.feito) return J.hud.dialogo(N.fim, () => { B.feito = true; B.entregues = 6; const tinha = H.roupas.includes('noel'); if (tinha) { J.soltarConchas(a.set(noel.x, noel.g.position.y, noel.z), 40); J.hud.ganhou('Saco de conchas', 'Você já tinha a roupa, então o Noel deu 40 conchas.'); } else { H.roupas.push('noel'); J.hud.ganhou('Roupa de Papai Noel', 'Já está vestida. Troque quando quiser em Roupas.'); } H.vestir('noel'); som('vitoria'); h.festejar(2.2); J.E.solta(a.copy(h.p).setY(h.p.y + 1), 50, { cor: FESTA, v: 6, up: 7, e: .24, f: 3, g: 9, T: 1.8 }); });
    const falta = B.L.find(q => q.vivo), txt = B.feito ? 'Ho, ho, ho! O Natal está salvo, e a roupa ficou linda em você.' : n > B.entregues ? `Que beleza, já são ${n}! Um dos que faltam está ${ONDE[falta.i]}.` : `Faltam ${6 - n}. Um deles está ${ONDE[falta.i]}.`; B.entregues = n;
    J.hud.escolha(['Noel', txt], [['Um mimo?', () => B.tMimo > 90 ? mimo() : J.hud.dica('O chocolate ainda está esquentando.')], B.parada ? ['Chamar o trenó', () => { B.parada = 0; largar(); som('guizo'); J.E.solta(a.copy(tr.position).setY(tr.position.y + 1), 20, { cor: ['#fff', '#ffe9a0'], v: 3, up: 3, e: .3, f: 1, br: 1.8, T: .9 }); }] : null, ['Até logo', () => { }]].filter(Boolean)); };
  // --- trenó voador ---
  const tr = bonecoTinta('treno'); R.add(tr); const fT = cilindro(0, 0, 1.15, 0, 1, { vaza: true }), T = { nome: 'treno', rot: 'Viajar', r: 2.9, g: tr, x: 0, z: 0, se: () => B.conheceu && !voo, usar: () => J.hud.escolha(['Trenó', 'Para onde vamos?'], [...PARADAS.map((p, i) => i === B.parada ? null : [p[0], () => partir(i)]).filter(Boolean), ['Ficar', () => { }]]) }; B.usar.push(noel, T); let voo = null;
  function largar() { const [, x, z, ry] = PARADAS[B.parada], y = altura(x, z); tr.position.set(x, y + .02, z); tr.rotation.set(0, ry, 0); T.x = fT.x = x; T.z = fT.z = z; fT.y0 = y - 1; fT.y1 = y + 1.3; fT.ativa = true; }
  function partir(i) { const [, x, z] = PARADAS[i], de = tr.position.clone(), ate = V(x, altura(x, z) + .02, z), d = de.distanceTo(ate); voo = { i, t: 0, de, ate, alto: 16 + d * .1, T: 3.2 + d / 38, r0: tr.rotation.y, carona: { position: V(), rotation: new THREE.Euler(), senta: true } }; h.montada = voo.carona; fT.ativa = false; som('guizo'); }
  largar();
  B.passo = (dt, t) => {
    if (J.estado !== 'fala') B.tMimo += dt;
    for (const q of B.L) { if (!q.vivo || q.some) continue; q.k = Math.min(1, q.k + dt * 1.6); const d = q.p.distanceTo(h.p); q.g.visible = d < 110; if (!q.g.visible) continue; q.g.position.copy(q.p); q.g.position.y += Math.sin(t * 2 + q.i) * .13 - .2; q.g.rotation.set(Math.sin(t * 1.4 + q.i) * .08, t * 1.1 + q.i, 0); q.g.scale.setScalar(Math.max(.01, 1.15 * q.k)); if (d < 60 && Math.random() < dt * 7) J.E.solta(q.p, 1, { cor: ['#ffe9a0', '#fff'], v: .7, up: 1.3, e: .26, f: 1, br: 2, T: .9, r: .6 }); if (J.estado === 'jogo' && q.k === 1 && !h.montada && a.copy(h.p).setY(h.p.y + .8).distanceTo(q.p) < 1.6) pegar(q); }
    if (voo) { const q = voo; q.t += dt; const k = Math.min(1, q.t / q.T), s = k * k * (3 - 2 * k), dx = q.ate.x - q.de.x, dz = q.ate.z - q.de.z, rumo = Math.atan2(dx, dz), p0 = tr.position.y; tr.position.lerpVectors(q.de, q.ate, s); tr.position.y = q.de.y + (q.ate.y - q.de.y) * s + Math.sin(Math.min(1, k * 1.02) * Math.PI) ** .8 * q.alto; const vy = (tr.position.y - p0) / Math.max(dt, .001), giro = (de, ate, f) => { let d = (ate - de) % 6.2832; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; return de + d * f; };
      tr.rotation.set(-Math.max(-.4, Math.min(.4, vy * .02)), k < .86 ? giro(tr.rotation.y, rumo, Math.min(1, 3 * dt)) : giro(tr.rotation.y, PARADAS[q.i][3], Math.min(1, 3.4 * dt)), Math.sin(t * 1.6) * .05, 'YXZ'); a.set(0, -.12, -.5).applyEuler(tr.rotation); q.carona.position.copy(tr.position).add(a); q.carona.rotation.y = tr.rotation.y; J.cam.yaw = giro(J.cam.yaw, tr.rotation.y + (k < .8 ? .75 : 0), Math.min(1, 1.6 * dt));
      for (const l of [-1, 1]) if (Math.random() < dt * 34) { a.set(l * .6, .1, -1.5).applyEuler(tr.rotation).add(tr.position); J.E.solta(a, 1, { cor: ['#ffe9a0', '#fff', '#ffc62e'], v: .5, up: -.3, e: .32, f: 1, br: 2, T: 1.5, g: .6 }); } if ((q.g = (q.g || 0) + dt) > .9) { q.g = 0; som('guizo'); }
      if (k >= 1) { B.parada = q.i; voo = null; h.montada = null; largar(); const [, x, z, ry] = PARADAS[q.i], X = x + Math.cos(ry) * 1.9, Z = z - Math.sin(ry) * 1.9; h.p.set(X, altura(X, Z), Z); h.v.set(0, 0, 0); h.seguro.copy(h.p); h.yaw = h.alvoYaw = ry; h.noChao = true; h.formaChao = null; J.cam.y = h.p.y; som('pouso'); J.E.solta(tr.position, 16, { cor: q.i ? '#fff1d6' : '#fff', v: 4, up: 1.4, e: .6, T: .7 }); J.salvar(); } }
    if (!B.viu && J.estado === 'jogo' && h.noChao && Math.hypot(h.p.x + 98, h.p.z + 68) < 19) { B.viu = true; if (!B.conheceu) J.hud.dica('Que frio! Tem alguém perto da casa vermelha.'); }
  };
  B.guardar = () => ({ c: +B.conheceu, f: +B.feito, e: B.entregues, a: B.L.filter(q => !q.vivo).map(q => q.i), t: B.parada });
  // os três enigmas já resolvidos deixam o presente à mostra
  B.carregar = (s, feitos = []) => { feitos.forEach((v, i) => { if (v) B.L[2 + i].some = false; }); if (!s) return; B.conheceu = !!s.c; B.feito = !!s.f; B.entregues = s.e || 0; B.parada = PARADAS[s.t] ? s.t : 0; for (const i of s.a || []) if (B.L[i]) { B.L[i].vivo = false; B.L[i].g.visible = false; } largar(); };
  return B;
}
