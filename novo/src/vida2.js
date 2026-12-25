// Os bichos do recife: tartarugas que passeiam no raso, medusas pequenas que acendem à noite e peixes.
import * as THREE from 'three';
import { altura } from './mapa.js';
import { bonecoTinta } from './modelos.js';
import { materialPano, U } from './materiais.js';
import { nivelMar } from './agua.js';
import { som } from './som.js';
import { arredores } from './arredores.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V();
export function criarVida2(J, H) {
  const R = J.cenaRaiz, h = J.heroi, W = { usar: [], trocarEpoca() { }, sino() { } };
  const { peixes, pulo, soar, nomear } = arredores(J, W, [[-22, 52], [24, 50], [-46, 34], [48, 30], [-20, 6], [20, 4], [-86, 34], [-28, -44], [14, -84], [84, 24]]);
  // --- tartarugas: dão voltas no raso e deixam fazer carinho quando passam perto ---
  const tart = [[14, 58, 9, 1, .9], [-24, 60, 10, -1, 1.1], [-44, 6, 7, 1, .8], [42, 4, 8, -1, 1], [6, -22, 8, 1, .85]].map(([x, z, r, s, e], i) => { const g = bonecoTinta('tartaruga', materialPano({ cel: true })); g.scale.setScalar(e); g.rotation.order = 'YXZ'; R.add(g); const q = { g, x, z, r, s, w: i * 2, mimo: 0, p: V() }; W.usar.push({ g, get x() { return q.p.x; }, get z() { return q.p.z; }, r: 2.4, nome: 'tartaruga', rot: 'Fazer carinho', se: () => q.mimo <= 0, fazer: () => { q.mimo = 12; som('flor'); h.festejar(1.1); J.E.solta(a.copy(q.p).setY(q.p.y + .9), 8, { cor: '#ff6f91', v: 1.2, up: 1.8, e: .22, f: 2, T: 1 }); J.contar?.('carinho', 'tartaruga'); } }); return q; });
  // --- medusas miúdas: só enfeite, bem embaixo d'água; de noite viram lanternas ---
  const mM = materialPano({ cel: true, brilho: .25 }), miudas = [[-12, 62], [10, 52], [-34, 44], [40, 38], [-48, 24], [52, 24], [8, 8], [-18, -20], [2, -30], [-88, 42], [34, -52], [18, -70], [-14, -100], [16, -130]].map(([x, z], i) => { const g = bonecoTinta('medusa', mM); g.scale.setScalar(.55 + i % 3 * .18); Object.values(g.pecas).forEach(m => { m.castShadow = false; }); R.add(g); return { g, x, z, f: i * 1.9 }; });
  W.passo = (dt, t) => {
    soar(dt); if (J.estado === 'jogo') nomear(dt); if (J.estado === 'pausa') return; for (const q of peixes) pulo(q, dt);
    for (const q of tart) { const g = q.g; q.mimo = Math.max(0, q.mimo - dt); q.w += dt * q.s * (q.mimo > 9 ? 0 : .1); q.p.set(q.x + Math.cos(q.w) * q.r, 0, q.z + Math.sin(q.w) * q.r * .8); const d = Math.hypot(q.p.x - h.p.x, q.p.z - h.p.z); g.visible = d < 80; if (!g.visible) continue; q.p.y = Math.max(nivelMar(q.p.x, q.p.z, t) - .22, altura(q.p.x, q.p.z) + .25); g.position.copy(q.p); g.rotation.set(Math.sin(t * 1.1 + q.x) * .06, Math.atan2(-Math.sin(q.w) * q.s, Math.cos(q.w) * .8 * q.s), q.s * .08); const w = Math.sin(t * 1.9 + q.x), p = g.pecas; p.nE.rotation.z = w * .5; p.nD.rotation.z = -w * .5; p.nE.rotation.y = -Math.cos(t * 1.9 + q.x) * .3; p.nD.rotation.y = Math.cos(t * 1.9 + q.x) * .3; p.tE.rotation.y = w * .3; p.tD.rotation.y = -w * .3; }
    mM.userData.uBrilho.value = .2 + U.noite.value * .7; for (const q of miudas) { const g = q.g, d = Math.hypot(q.x - h.p.x, q.z - h.p.z); g.visible = d < 55; if (!g.visible) continue; const x = q.x + Math.sin(t * .21 + q.f) * 2.4, z = q.z + Math.cos(t * .17 + q.f) * 2.4, w = Math.sin(t * 1.7 + q.f); g.position.set(x, Math.max(-.55 + Math.sin(t * .5 + q.f) * .3, altura(x, z) + .5), z); g.pecas.sino.scale.set(1 + w * .1, 1 - w * .12, 1 + w * .1); g.pecas.tent.rotation.set(Math.sin(t + q.f) * .15, 0, Math.cos(t * .8 + q.f) * .15); }
  };
  W.guardar = () => ({ lug: [...W.conhecidos] }); W.carregar = s => { W.conhecidos = new Set(s?.lug || []); }; return W;
}
