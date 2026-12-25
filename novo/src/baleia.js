// Dorminhoca, a baleia: dorme no remanso, acorda com o Canto e leva Nara nas costas até o teatro.
// Quem está em cima dela anda junto; por isso dá para pular e lutar durante a viagem.
import * as THREE from 'three';
import { LUGAR } from './mapa.js';
import { caixa } from './fisica.js';
import { bonecoTinta } from './modelos.js';
import { solido } from './casca.js';
import { materialPano } from './materiais.js';
import { nivelMar } from './agua.js';
import { som, trilha } from './som.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V(), b = V(), cl = (v, x = 0, y = 1) => Math.max(x, Math.min(y, v));
const [BX, BZ] = LUGAR.baleia || [0, 0], CASA = [BX, BZ, Math.PI], ARENA = [27, -100, Math.PI];
const ROTA = [[-10, -38], [-11, -52], [-1, -60.5], [12, -62], [26, -62], [38, -63.5], [44, -73], [39, -84], [29.5, -91], [27, -100]];
export function criarBaleia(J, H) {
  const h = J.heroi, N = J.nevoa, g = bonecoTinta('baleia', materialPano({ cel: true })), q = g.pecas, B = { g, est: 'dorme', emCasa: true, p: V(CASA[0], 2, CASA[1]), yaw: CASA[2], t: 0, onda: 0 }; J.cenaRaiz.add(g); g.rotation.order = 'YXZ';
  const f = caixa(B.p.x, B.p.z, 2.4, 7.3, B.yaw, 0, 2, { plataforma: true, move: true }), M = new THREE.Matrix4(), ant = new THREE.Matrix4(), inv = new THREE.Matrix4(), curva = new THREE.CatmullRomCurve3(ROTA.map(([x, z]) => V(x, 0, z)), false, 'centripetal'), LONGO = curva.getLength(); let sol = null, prox = B.yaw;
  const poe = () => { g.position.copy(B.p); g.rotation.set(B.incl || 0, B.yaw, B.rola || 0); g.updateMatrixWorld(true); M.copy(g.matrixWorld); a.set(0, 0, 1).applyMatrix4(M); f.x = a.x; f.z = a.z; f.y1 = a.y; f.y0 = a.y - 3; f.c = Math.cos(B.yaw); f.s = Math.sin(B.yaw); }; poe(); ant.copy(M); sol = solido(q.corpo.geometry, q.corpo.matrixWorld, { fixa: false, chao: true });
  const emCima = p => { b.copy(p).applyMatrix4(inv); return Math.abs(b.x) < 5 && Math.abs(b.z) < 14 && b.y > -2 && b.y < 11; };
  B.lombo = () => { a.set(0, .1, 1).applyMatrix4(M); return [a.x, a.z, B.yaw, a.y]; };
  B.ir = l => { const [x, z, y] = l === 'casa' ? CASA : ARENA; B.emCasa = l === 'casa'; B.est = H.etapa >= 6 || l !== 'casa' ? 'parada' : 'dorme'; B.p.set(x, 2, z); B.yaw = y; B.incl = B.rola = 0; poe(); ant.copy(M); sol.mover(q.corpo.matrixWorld); };
  B.voltar = () => { N.fixo = null; J.inimigos.limpar(e => e.grupo === 'baleia'); B.ir('casa'); B.est = 'dorme'; };
  const mundo = (x, y, z) => V(x, y, z).applyMatrix4(M);
  B.acordar = () => { B.est = 'acorda'; B.t = 0; H.viajando = true; const c = [CASA[0], 2, CASA[1]]; J.depois(.5, () => { som('baleia'); J.tremer(.3); J.cena([{ p: V(CASA[0] - 9.5, 2.9, CASA[1] - 15.4), o: V(CASA[0] - 2.6, 1.9, CASA[1] - 9.6), t: 3, txt: 'Três vozes e um nome. A Dorminhoca abre um olho.', ini: () => { const [x, z, y, Y] = B.lombo(); h.ir(x, z, y, Y); B.ergue = 1; J.depois(1.3, () => { B.olho = true; som('flor'); }); } }, { p: V(CASA[0] + 23, 9, CASA[1] - 15), o: V(CASA[0], 4.4, CASA[1] - 2), t: 3, corta: true, txt: 'Ela esperou esse canto por muito tempo.', ini: () => { B.olho = true; B.ergue = 0; B.abana = 1; som('sopro'); J.E.solta(mundo(0, 1, 7.6), 40, { cor: ['#fff', '#bfeef6'], v: 5, up: 13, e: .5, g: 14, T: 1.5, r: .5 }); } }], () => { const [x, z, y, Y] = B.lombo(); h.ir(x, z, y, Y); B.est = 'viaja'; B.ergue = 0; B.s = 0; B.vel = 0; B.onda = 0; N.fixo = { n: 1.5, f: 1, v: .7 }; trilha('luta'); J.hud.objetivo(H.objetivo()[0], true); }); }); };
  function chegou() { B.est = 'parada'; B.emCasa = false; H.viajando = false; N.fixo = null; J.inimigos.limpar(e => e.grupo === 'baleia'); som('baleia'); trilha('recife'); H.avanca(6); J.hud.dica('Pule para o coral e suba até o teatro.'); }
  const ONDAS = [[.1, [['mariposa', 6, 4], ['mariposa', -6, 2]]], [.36, [['mariposa', 7, 6], ['mariposa', -7, 6]]], [.63, [['sussurro', 0, 6], ['mariposa', 7, 0]]]];
  // roda antes do passo da heroína: move a baleia e leva junto quem está em cima
  B.mover = (dt, t) => {
    B.t += dt; const mar = nivelMar(B.p.x, B.p.z, t); let dyaw = 0;
    if (B.est === 'viaja') {
      if (J.estado === 'jogo' || J.estado === 'espera') { B.vel += (5 * cl((LONGO - B.s) / 7 + .12) - B.vel) * Math.min(1, .7 * dt); B.s = Math.min(LONGO, B.s + B.vel * dt); } const k = B.s / LONGO; curva.getPointAt(k, a); B.p.x = a.x; B.p.z = a.z; curva.getTangentAt(Math.min(1, k + .012), a); let y = Math.atan2(a.x, a.z), d = (y - B.yaw) % 6.2832; if (d > 3.1416) d -= 6.2832; if (d < -3.1416) d += 6.2832; dyaw = d * Math.min(1, 1.6 * dt); B.yaw += dyaw; B.rola = (B.rola || 0) + (-dyaw / Math.max(dt, .001) * .16 - (B.rola || 0)) * Math.min(1, 2 * dt);
      if (B.onda < ONDAS.length && k > ONDAS[B.onda][0]) { for (const [tp, x, z] of ONDAS[B.onda][1]) { mundo(x, 0, z); const p = mundo(x, 1, z); J.inimigos.novo(tp, p.x, p.z, { y: p.y + (tp === 'mariposa' ? 0 : 1), surgir: true, alcance: 60, grupo: 'baleia' }); } B.onda++; if (B.onda === 3 && h.vida < h.max) { h.vida = Math.min(h.max, h.vida + 2); J.hud.vida(); som('vida'); N.notas(mundo(0, 1.6, 8), 10, { up: 3 }); J.hud.dica('A Dorminhoca canta junto. Você se sente melhor.'); } }
      if (k > .999 && B.est === 'viaja' && !J.inimigos.vivos('baleia')) chegou(); else if (k > .999 && (B.espera = (B.espera || 0) + dt) > 7) chegou();
    }
    B.p.y = 2 + mar * .35 + Math.sin(t * (B.est === 'dorme' ? .8 : 1.5)) * (B.est === 'dorme' ? .1 : .14); B.sobe = (B.sobe || 0) + ((B.est === 'acorda' && B.ergue ? 1 : 0) - (B.sobe || 0)) * Math.min(1, 1.6 * dt); B.incl = Math.sin(t * .9) * .012 - B.sobe * .2; B.p.y += B.sobe * .5; inv.copy(ant).invert(); const longe = B.p.distanceToSquared(h.p) > 8100; g.visible = B.p.distanceToSquared(J.S.cam.position) < 26000; poe();
    if (!longe) { for (const e of J.inimigos.L) if (e.grupo === 'baleia') { e.p.applyMatrix4(inv).applyMatrix4(M); e.casa.applyMatrix4(inv).applyMatrix4(M); e.yaw += dyaw; } if (emCima(h.p) && !h.montada) { h.p.applyMatrix4(inv).applyMatrix4(M); h.yaw += dyaw; h.alvoYaw += dyaw; if (B.est === 'viaja') { J.cam.yaw += dyaw; J.cam.y = undefined; } } sol.mover(q.corpo.matrixWorld); } ant.copy(M);
    if (B.est === 'viaja' && J.estado === 'jogo' && (h.nada || h.p.y < .3 || !emCima2())) J.renascer();
  };
  const emCima2 = () => { b.copy(h.p).applyMatrix4(inv.copy(M).invert()); return Math.abs(b.x) < 11 && Math.abs(b.z) < 19; };
  B.passo = (dt, t) => {
    if (!g.visible) return; const v = B.est === 'viaja' || B.est === 'leva' ? 1 : 0, w = t * (v ? 2.1 : .8), am = (v ? .3 : .08) + (B.abana = Math.max(0, (B.abana || 0) - dt * .4)) * .4; q.cauda.rotation.x = Math.sin(w) * am; for (const [n, l] of [['nadE', 1], ['nadD', -1]]) q[n].rotation.set(0, l * Math.sin(w * .9) * am * .5, l * (Math.sin(w * .9 + 1) * am * .9 - .08)); const acesa = B.est !== 'dorme' && (B.est !== 'acorda' || B.olho), pisca = acesa && (t % 4.7) < .16; q.palpE.visible = q.palpD.visible = !acesa || pisca;
    if (B.est === 'dorme' && Math.random() < dt * .8 && B.p.distanceToSquared(h.p) < 3600) N.notas(mundo(0, 1.4, 11), 1, { up: 1.4, T: 2, e: .6 });
    if (v && Math.random() < dt * 30) for (const l of [-1, 1]) J.E.solta(mundo(l * 3.4, -1.7, 9 - Math.random() * 14), 1, { cor: ['#fff', '#e9e4ff'], v: 1.4, up: 2, e: .5, g: 5, T: .8, r: .5 });
    if (B.est === 'parada' && H.etapa >= 6 && J.estado === 'jogo') { const d = l => Math.hypot(h.p.x - l[0], h.p.z - l[1]), dc = d(CASA), da = d(ARENA); if (Math.min(dc, da) > 52 && (dc < da) !== B.emCasa) B.ir(dc < da ? 'casa' : 'arena'); }
  };
  // depois da primeira viagem ela vai e volta quantas vezes quiser
  const cortina = document.querySelector('#cortina'), viajar = () => { cortina.classList.add('v'); J.estado = 'espera'; som('baleia'); J.depois(.6, () => { B.ir(B.emCasa ? 'arena' : 'casa'); const [x, z, y, Y] = B.lombo(); h.ir(x, z, y, Y); J.estado = 'jogo'; cortina.classList.remove('v'); J.hud.dica(B.emCasa ? 'De volta ao remanso.' : 'O teatro fica logo ali.'); }); };
  B.usar = [{ g: { get position() { return a.set(0, .1, 1).applyMatrix4(M); } }, get x() { return M.elements[12]; }, get z() { return M.elements[14]; }, r: 5, nome: 'baleia', get rot() { return B.emCasa ? 'Ir ao teatro' : 'Voltar à vila'; }, se: () => B.est === 'parada' && H.etapa !== 7, fazer: viajar }];
  return B;
}
