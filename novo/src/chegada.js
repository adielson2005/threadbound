// A volta para casa: de manhã a Soneca chega a Beira-Céu com todo mundo nas costas. É a cena que fecha
// os capítulos 1 e 2: cada morador acha quem faltava, e Filó dá um banquinho com nome para Nara.
import * as THREE from 'three';
import { altura, beira } from './mapa.js';
import { bonecoTinta } from './modelos.js';
import { materialPano } from './materiais.js';
import { deQuem } from './recados.js';
import { rota } from './voo.js';
import { som, trilha } from './som.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V(), raio = new THREE.Raycaster();
// quem vai onde nas costas da baleia: [nome, x, z]
const LUGAR = [['Bebel', 0, 9.4], ['Noronha', .9, 5.6], ['Zeca', -.9, 4.4], ['Jaci', .8, 2.2], ['Nilda', -.8, .8], ['Abelardo', .3, -1.8], ['Coralina', -.5, -4]];
export const passageiros = LUGAR;
// altura do dorso da baleia em cada lugar, medida uma vez na malha
export function dorso(q) { q.corpo.updateMatrixWorld(true); const M = q.corpo.matrixWorld.clone(), inv = M.clone().invert(); return (x, z) => { raio.set(a.set(x, 14, z).applyMatrix4(M), V(0, -1, 0)); const r = raio.intersectObject(q.corpo, false)[0]; return r ? r.point.applyMatrix4(inv).y : 0; }; }
export function criarChegada(J) {
  const H = J.H, h = J.heroi, R = J.cenaRaiz, F = H.falas;
  H.chegada = () => {
    H.espera = false; H.gente(); H.modo = 'casa'; const g = bonecoTinta('baleia', materialPano({ cel: true })), q = g.pecas; g.rotation.order = 'YXZ'; R.add(g); q.palpE.visible = q.palpD.visible = false; const topo = dorso(q), alt = LUGAR.map(([, x, z]) => topo(x, z)), altN = topo(-.7, 7.2);
    const mar = rota([[58, -16, 236], [44, 3, 196], [30, 13, 164], [15, 8, 134], [7, .6, 114], [5, 0, 106]]), nara = { position: V(), rotation: new THREE.Euler(), senta: true }, M = new THREE.Matrix4(); let T = 2.6, viagem = true; const N = H.npcs, povo = id => J.povo.L.find(n => n.id === id);
    J.T.ir(6.7); J.T.mudar('sol', 400, true); J.M.acenderCeu(true); J.T.livre = false; H.banquinhoNara(false); H.nuvem.visible = false; H.calmo = false; J.inimigos.limpar(); trilha('vila'); document.body.classList.add('cena');
    H.epil = (dt, t) => {
      if (!viagem) return; T += dt; const k = 1 - (1 - Math.min(1, T / 9)) ** 2; mar.getPointAt(k, a); const voa = Math.min(1, a.y / 3); g.position.set(a.x, 1.9 + a.y + Math.sin(t * 1.4) * (.16 + Math.max(0, voa) * .3), a.z); mar.getTangentAt(Math.min(.999, k), a); g.rotation.set(-a.y * .55 + Math.sin(t * .9) * .012, Math.atan2(a.x, a.z), 0); g.updateMatrixWorld(true); M.copy(g.matrixWorld);
      const w = t * 2; q.cauda.rotation.x = Math.sin(w) * .3; for (const [n, l] of [['nadE', 1], ['nadD', -1]]) q[n].rotation.set(0, l * Math.sin(w * .9) * .15, l * (Math.sin(w * .9 + 1) * .27 - .08));
      LUGAR.forEach(([nome, x, z], i) => { a.set(x, alt[i], z).applyMatrix4(M); N[nome].mudar(a.x, a.z, g.rotation.y + Math.sin(i * 2) * .4, a.y); }); a.set(-.7, altN, 7.2).applyMatrix4(M); nara.position.set(a.x, a.y - .62, a.z); nara.rotation.y = g.rotation.y; h.montada = nara;
      if (g.position.y < 3.4 && a.set(g.position.x, 0, g.position.z) && beira(a.x, a.z) > 4 && Math.random() < dt * 26) for (const l of [-1, 1]) J.E.solta(a.set(l * 3.4, -1.6, 9 - Math.random() * 14).applyMatrix4(M), 1, { cor: ['#fff', '#e9f4ff'], v: 1.4, up: 2, e: .5, g: 5, T: .8, r: .5 });
    };
    // reencontros na areia: o morador e quem ele esperava, um de frente para o outro
    const PAR = [[-3.3, 69.4], [-.5, 70.3], [4.6, 69.8], [7.6, 70.4], [10.8, 69.4]], NA_AREIA = ['joaquim', 'dandara', 'raimundo', 'iracema', 'teo'].map(deQuem);
    const areia = () => { viagem = false; h.montada = null; g.visible = false; H.postos = {}; NA_AREIA.forEach((r, i) => { const [x, z] = PAR[i], n = povo(r.de); H.postos[r.de] = [x - .6, z, 1.57]; N[r.para].mudar(x + .6, z, -1.57); if (n) { n.x = x - .6; n.z = z; } }); J.povo.reunir(); h.ir(15, 75, -1.9); J.E.solta(a.set(2, altura(2, 70) + 2.4, 70), 40, { cor: ['#ffd23f', '#ff8fb0', '#7fe6c8', '#fff'], v: 6, up: 5, e: .22, f: 3, g: 8, T: 1.8 }); som('vitoria'); };
    const arvore = () => { N['Coralina'].mudar(5.1, -45.6, 2.1); N['Anselmo'].mudar(6.1, -46.3, -.95); h.ir(-2, -34, 2.8); };
    const praca = () => { H.postos = { ...H.FESTA, dandara: [.6, 25, 2.8] }; H.gente(); N.Noronha.senta = false; N.Noronha.mudar(3.1, 20.7, 2.1); N.Juca.mudar(2.4, 22.9, 1.6); N.Juca.bp.set(1.4, 20, 24); N.Juca.parado = true; N['Anselmo'].mudar(-.6, 20.2, 1.5); N['Abelardo'].mudar(-.4, 22.6, 1.8); J.povo.reunir(); h.ir(2.4, 18.8, 1.5); R.remove(g); };
    const noite = () => { J.T.ir(20.6); J.M.vagaCeu.scale.setScalar(1.35); N.Noronha.mudar(4.1, 17.8, -.9); N.Noronha.senta = true; h.ir(.4, 22.4, .6); N.Juca.mudar(2.5, 22, -1.6); N['Anselmo'].mudar(1.1, 24.6, -2.9); N['Abelardo'].mudar(-1.7, 23.4, 2); H.postos = { ...H.FESTA, dandara: [-3.6, 18, 1.4] }; J.povo.reunir(); };
    const y = altura(5, 19);
    J.cena([
      { segue: (p, o, s) => { p.set(-9, 5.2 + s * .25, 100 - s * .7); o.copy(g.position); o.y += 1.6; o.x -= 1.5; }, p: V(), largo: true, o: V(), t: 6.6, txt: 'De manhã, uma baleia subiu pelas nuvens e trouxe todo mundo de volta.', ini: () => som('baleia') },
      { p: V(-1.4, altura(-1, 74) + 1.5, 74.4), largo: true, o: V(-1.9, altura(-1, 70) + .95, 70), t: 3.8, corta: true, txt: 'O Osvaldo achou a Bebel. A Jussara achou o Zeca.', ini: areia },
      { p: V(6.4, altura(6, 74) + 1.5, 74.4), largo: true, o: V(6.1, altura(6, 70) + .95, 70.1), corta: true, t: 4, txt: 'O Tião pediu desculpa pelo atraso. O capitão fingiu que estava bravo.' },
      { p: V(8.9, altura(8, -41) + 1.8, -41), o: V(5.4, altura(5, -46) + 1.35, -46), t: 3.6, corta: true, txt: 'A Coralina abraçou primeiro a árvore. Depois, o pai.', ini: arvore },
      { p: V(.6, y + 1.9, 23.4), o: V(4.6, y + 1, 19.4), t: 2.4, corta: true, txt: 'E faltava um banquinho. Eu contei.', ini: praca },
    ], () => { h.montada = null; J.camFala(N.Filó); J.hud.dialogo(F.volta1, () => {
      J.cena([{ p: V(3.85, y + 1.4, 22.2), o: V(4.62, y + .4, 21.25), t: 3.2, corta: true, ini: () => { H.banquinhoNara(true); som('item'); J.E.solta(a.set(4.6, y + .7, 21.3), 26, { cor: ['#ffd23f', '#fff', '#7fb0ff'], v: 3, up: 3, e: .22, f: 1, br: 1.6, T: 1 }); } }], () => { J.camFala(N.Filó); J.hud.dialogo(F.volta2, () => {
        J.cena([{ p: V(-1, y + 2.2, 27), o: V(3.4, y + 32, -70), t: 4.6, corta: true, txt: 'Naquela noite, todo mundo dormiu cedo. Menos as letras.', ini: noite }], () => { J.camFala(N.Juca); J.hud.dialogo(F.volta3, () => { H.epil = null; N.Juca.parado = false; H.casa(); J.salvar(); J.hud.fim(H); }); }); }); }); }); });
  };
}
