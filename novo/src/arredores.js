// O que os dois capítulos têm em volta: peixes que pulam, o som de cada lugar e o nome dele na chegada.
import * as THREE from 'three';
import { altura, LUGARES, aguaDoce, CAP } from './mapa.js';
import { bonecoTinta } from './modelos.js';
import { materialPano, U } from './materiais.js';
import { aguaEm } from './agua.js';
import { ambiente } from './som.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V(), rnd = (x, y) => x + Math.random() * (y - x), cl = (v, x, y) => Math.max(x, Math.min(y, v));
export function arredores(J, W, onde) {
  const h = J.heroi, R = J.cenaRaiz;
  const peixes = onde.map(([x, z], i) => { const m = materialPano({ cel: true }); m.userData.uTinge.value.set(['#ff9a3c', '#6fc3ff', '#ffd23f', '#9adf7a'][i % 4]); const g = bonecoTinta('peixe', m); g.visible = false; R.add(g); return { g, x, z, t: rnd(2, 12), v: 0 }; });
  const pulo = (q, dt) => { q.t -= dt; if (q.t < 0 && !q.g.visible) { q.t = rnd(5, 14); if (Math.hypot(q.x - h.p.x, q.z - h.p.z) > 60) return; q.g.visible = true; q.k = 0; q.a = rnd(0, 6.28); q.n = aguaEm(q.x, q.z).n; if (aguaEm(q.x, q.z).gelo) { q.g.visible = false; return; } } if (!q.g.visible) return; q.k += dt / 1.05; const k = q.k; if (k >= 1 || (k < .05 && !q.s)) { J.E.anel(a.set(q.x + Math.sin(q.a) * k * 2.4, q.n + .03, q.z + Math.cos(q.a) * k * 2.4), { r1: 1, T: .7 }); J.E.solta(a, 5, { cor: ['#fff', '#9fe4f2'], v: 1.4, up: 2.4, e: .16, g: 10, T: .6 }); q.s = true; } if (k >= 1) { q.g.visible = false; q.s = false; return; } q.g.position.set(q.x + Math.sin(q.a) * k * 2.4, q.n + Math.sin(k * 3.14) * 1.5 - .1, q.z + Math.cos(q.a) * k * 2.4); q.g.rotation.set(-Math.cos(k * 3.14) * 1.1, q.a, 0, 'YXZ'); q.g.pecas.rabo.rotation.y = Math.sin(k * 40) * .5; };
  let aqui = null, tN = 0; W.lugar = () => aqui; W.conhecidos = new Set();
  let tS = 0; const A = {}, perto = (x, z, r0, r1) => 1 - cl((Math.hypot(h.p.x - x, h.p.z - z) - r0) / (r1 - r0), 0, 1);
  const soar = dt => { if ((tS -= dt) > 0) return; const D = aguaDoce(h.p.x, h.p.z); let m = 0; for (let i = 0; i < 8; i++) { const w = i * .785; for (const r of [7, 16]) if (altura(h.p.x + Math.cos(w) * r, h.p.z + Math.sin(w) * r) < -.1) m = Math.max(m, r < 9 ? 1 : .55); } A.mar = (CAP === 4 ? .34 : CAP === 3 ? 0 : Math.max(m, .12)) * (1 + U.onda.value * .5); A.rio = J.T.estacao() === 3 ? .3 : cl(1 - (D.d - 1) / 11, 0, 1); A.queda = CAP === 1 ? perto(17, -14.5, 3, 24) : CAP === 2 && J.H.soproOn ? perto(-10, -45.6, 4, 40) : 0; A.chuva = J.T.chuva; A.vento = CAP === 4 ? 0 : cl((J.T.vento - (CAP === 3 ? .35 : .8)) / 2.2 + Math.max(0, h.p.y - 14) * .02, 0, 1.2); A.noite = CAP === 4 ? 0 : J.T.noite; A.inverno = Math.max(U.est.value.w, J.T.friagem); A.agito = J.emLuta || J.chefe.ativo || !!J.desastre?.ativo; ambiente(.12, A); tS = .12; };
  const nomear = dt => { if ((tN -= dt) > 0) return; tN = .5; let m = null, md = 1; for (const l of LUGARES) { const d = Math.hypot(h.p.x - l.x, h.p.z - l.z) / l.r; if (d < md) { md = d; m = l; } } if (m && m !== aqui) { const novo = !W.conhecidos.has(m.id); W.conhecidos.add(m.id); if (aqui || novo) J.hud.lugar?.(m, novo); aqui = m; if (novo) J.contar?.('lugar', m.id); J.contar?.('passeio', m.id); } };
  return { peixes, pulo, soar, nomear };
}
