// Coisas que os dois capítulos usam do mesmo jeito: conchas, corações, baús, almofadas voadoras,
// tambores que quicam e estrelas-guia do laço.
import * as THREE from 'three';
import { altura } from './mapa.js';
import { chao, cilindro, caixa } from './fisica.js';
import { boneco, geometria } from './modelos.js';
import { solidoBoneco } from './casca.js';
import { materialPano } from './materiais.js';
import { som, moeda } from './som.js';
import { Lote } from './leveza.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V();
export function criarCoisas(J, H) {
  const R = J.cenaRaiz, h = J.heroi, C = {};
  const chaoY = (x, z) => chao(x, 60, z).y;
  const plats = []; const almofada = (x, y, z, o = {}) => { const g = boneco('almofada'); g.position.set(x, y, z); R.add(g); const e = o.e || 1; g.scale.setScalar(e); const f = caixa(x, z, 1.5 * e, 1.5 * e, 0, y - .75 * e, y, { move: !!o.vai, plataforma: true }); plats.push({ g, f, o, p: V(x, y, z), af: 0 }); return f; };
  const tambor = (x, z, forca = 17, dy = 0) => { const g = boneco('tambor'), y = altura(x, z) + dy; g.position.set(x, y - .08, z); R.add(g); const f = cilindro(x, z, 1.15, y - 1, y + .84, { quica: forca }); f.aoQuicar = () => g.userData.b = 1; plats.push({ g, tambor: true }); return f; };
  // estrelas-guia: onde o laço de luz prende
  const ancora = (x, y, z) => { const g = boneco('estrelaGuia', materialPano({ brilho: .5 })); g.position.set(x, y, z); R.add(g); J.ancoras.push({ p: g.position, g, alc: 15.5 }); };
  // --- coletáveis ---
  const gF = geometria('concha'), mF = materialPano({ brilho: .25 }), mC = materialPano({ brilho: .4 }), nF = 320, ob = new THREE.Object3D(), iF = new Lote(n => { const m = new THREE.InstancedMesh(gF, mF, n); m.castShadow = true; R.add(m); return m; }, nF, gF), lote = [];
  const concha = (x, z, dy = 1, y = null) => lote.push({ p: V(x, (y ?? chaoY(x, z)) + dy, z), v: V(), vivo: true, fixo: true, id: lote.length });
  const linhaF = (pts, n, dy = .95) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(p[0], 0, p[1]))); for (let i = 0; i < n; i++) { const p = c.getPointAt(i / (n - 1)); concha(p.x, p.z, dy); } };
  const especiais = []; const especial = (tipo, x, y, z, e = 1, dado = {}) => { const m = materialPano({ brilho: tipo === 'estrela' ? .55 : .5 }); if (dado.cor) m.userData.uTinge.value.set(dado.cor); const g = boneco(tipo, m); g.position.set(x, y, z); g.scale.setScalar(e); R.add(g); const q = { tipo, g, p: V(x, y, z), vivo: true, ...dado }; especiais.push(q); return q; };
  const bau = (x, z, ry, dentro) => { const g = boneco('bau'); g.position.set(x, chaoY(x, z), z); g.rotation.y = ry; R.add(g); solidoBoneco(g); cilindro(x, z, .7, g.position.y - .5, g.position.y + .9, { fina: true }); H.baus.push({ g, x, z, dentro, aberto: false, nome: 'bau', r: 2.1, id: H.baus.length }); };
  J.soltarConchas = (p, n) => { for (let i = 0; i < n; i++) { let o = lote.find(f => !f.fixo && !f.vivo); if (!o) { if (lote.length >= nF) break; o = { p: V(), v: V() }; lote.push(o); } o.vivo = true; o.t = 0; o.p.copy(p); o.p.y += .8; const q = Math.random() * 6.28; o.v.set(Math.cos(q) * 3, 6 + Math.random() * 2, Math.sin(q) * 3); } };
  J.soltarCoracao = p => { const q = especial('coracao', p.x, p.y + 1, p.z, 1.3, { cura: true }); q.v = V(0, 5, 0); };
  let seq = 0, tSeq = -9; // dez conchas sem parar valem mais três
  const ganhar = H.ganhar = n => { H.conchas += n; J.hud.conchas(H.conchas); };
  function abrir(b) { b.aberto = true; som('item'); J.E.solta(a.copy(b.g.position).setY(b.g.position.y + .8), 16, { cor: ['#ffd23f', '#fff'], v: 2, up: 4, e: .25, f: 1, br: 2, T: .8 }); if (b.dentro === 'coracao') { h.max++; h.vida = h.max; J.hud.vida(); J.hud.ganhou('Coração Extra', 'Sua vida máxima aumentou!'); } else { J.soltarConchas(b.g.position, 12); } J.salvar(); }
  C.mover = (dt, t) => { for (const q of plats) { if (q.tambor) { const b = q.g.userData.b = (q.g.userData.b || 0) * Math.exp(-7 * dt); q.g.scale.set(1 + b * .18, 1 - b * .4 * Math.cos(b * 9), 1 + b * .18); continue; } const cima = h.formaChao === q.f; q.af += ((cima ? .1 : 0) - q.af) * Math.min(1, 8 * dt); if (q.o.vai) { const [x, y, z] = q.o.vai(t), f = q.f, nx = q.p.x + x, ny = q.p.y + y, nz = q.p.z + z; f.vx = (nx - f.x) / dt; f.vy = (ny - f.y1) / dt; f.vz = (nz - f.z) / dt; f.y0 += ny - f.y1; f.x = nx; f.y1 = ny; f.z = nz; q.g.position.set(nx, ny - q.af, nz); } else q.g.position.y = q.p.y - q.af; q.g.rotation.z = Math.sin(t * .9 + q.p.x) * .025; } };
  C.passo = (dt, t) => {
    iF.n = 0; iF.ve = J.estado !== 'menu'; const alc = J.S.nivel.pos ? 6400 : 2600; lote.forEach((o, i) => { if (o.vivo) { const X = h.p.x - o.p.x, Y = h.p.y + .8 - o.p.y, Z = h.p.z - o.p.z, d = Math.hypot(X, Y, Z); if (o.fixo && !o.puxa && X * X + Z * Z > alc) return; if (!o.fixo && !o.puxa) { o.t += dt; o.v.y -= 18 * dt; o.p.addScaledVector(o.v, dt); const y = chao(o.p.x, o.p.y, o.p.z).y + .45; if (o.p.y < y) { o.p.y = y; o.v.y *= -.45; o.v.x *= .7; o.v.z *= .7; } if (o.t > 12) o.vivo = false; }
        if (d < (H.compras.ima ? 5.5 : 2.4) && (o.fixo || o.t > .45)) o.puxa = true; if (o.puxa) { const s = 13 * dt / d; o.p.x += X * s; o.p.y += Y * s; o.p.z += Z * s; } if (d < .65) { o.vivo = false; o.puxa = false; if (o.fixo) H.itens.push(o.id); ganhar(1); J.contar?.('concha'); seq = J.tempo - tSeq < 1.5 ? seq + 1 : 0; tSeq = J.tempo; moeda(seq); if (seq === 9) { seq = -1; ganhar(3); J.hud.sequencia(); J.E.solta(a.copy(h.p).setY(h.p.y + 1.6), 14, { cor: ['#ffd23f', '#fff', '#7fb0ff'], v: 3, up: 3, e: .22, f: 1, br: 2, T: .6 }); } J.E.solta(o.p, 5, { cor: ['#ffd23f', '#ff9a3c'], v: 2, up: 1.5, e: .16, f: 1, br: 1.8, T: .35 }); }
        ob.position.copy(o.p); ob.position.y += Math.sin(t * 2.4 + i) * .08; ob.rotation.set(0, t * 2.2 + i * .5, 0); ob.scale.setScalar(1); ob.updateMatrix(); iF.poe(ob.matrix); } });
    for (let i = especiais.length - 1; i >= 0; i--) { const q = especiais[i]; if (!q.vivo) continue; q.g.rotation.y = t * 1.6 + i; if (q.v) { q.v.y -= 16 * dt; q.p.y += q.v.y * dt; const y = chao(q.p.x, q.p.y, q.p.z).y + .5; if (q.p.y < y) { q.p.y = y; q.v.y = 0; } } q.g.position.copy(q.p); q.g.position.y += Math.sin(t * 2 + i) * .14; if (q.estrela && Math.random() < dt * 9 && q.p.distanceToSquared(h.p) < 3600) J.E.solta(q.p, 1, { cor: q.cor, v: .8, up: 1.4, e: .28, f: 1, br: 2, T: .9, r: .6 });
      if (q.preso || q.p.distanceTo(a.copy(h.p).setY(h.p.y + .8)) > (q.estrela ? 1.7 : 1.2)) continue; if (q.cura) { if (h.vida < h.max) { h.vida++; J.hud.vida(); } som('vida'); q.vivo = false; R.remove(q.g); especiais.splice(i, 1); } else C.aoPegar?.(q); }
    for (const b of H.baus) b.g.pecas.tampa.rotation.x += ((b.aberto ? -1.9 : 0) - b.g.pecas.tampa.rotation.x) * Math.min(1, 7 * dt);
    for (const q of J.ancoras) if (q.g) { q.g.rotation.y = Math.atan2(J.S.cam.position.x - q.p.x, J.S.cam.position.z - q.p.z); const s = 1 + Math.sin(t * 3 + q.p.x) * .06 + (J.ancoraMira === q ? .3 : 0); q.g.scale.setScalar(q.g.scale.x + (s - q.g.scale.x) * Math.min(1, 10 * dt)); }
  };
  return Object.assign(C, { chaoY, plats, almofada, tambor, ancora, lote, concha, linhaF, especiais, especial, bau, ganhar, abrir });
}
