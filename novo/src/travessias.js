// Travessias malucas: dois caminhos por cima do mar e três canhões de gente. Cair só devolve Nara ao
// último lugar firme; nada aqui tira vida.
//  - Rolos (bosque -> Ilha dos Enigmas): rolo que gira, disco com barra, ponte dos martelos.
//  - Doce (moinho -> Ilha do Noel): biscoitos que caem, roda-gigante, balanço.
import * as THREE from 'three';
import { altura } from './mapa.js';
import { materialPano } from './materiais.js';
import { boneco } from './modelos.js';
import { cilindro, caixa } from './fisica.js';
import { solido, solidoBoneco } from './casca.js';
import { Pilha, inflar, bolaG, gomosBola } from './brinquedos.js';
import { som } from './som.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), VERM = '#e0353f', BRAN = '#fff6e8', VERD = '#3f9f62', AMAR = '#ffc62e', ROXO = '#7b62c9', LILA = '#c3b1f2', TURQ = '#2fb3b0', AZUL = '#3a8fd0', BISC = '#c98a4e';
// começo e rumo da travessia doce; ponto a s metros do começo
const D0 = [-62.3, -27.2], DU = [-.55, -.835], doce = (s, l = 0) => [D0[0] + DU[0] * s - DU[1] * l, D0[1] + DU[1] * s + DU[0] * l], RUMO = Math.atan2(DU[0], DU[1]);
export function criarTravessias(J, H, { concha }) {
  const R = J.cenaRaiz, h = J.heroi, mat = materialPano({ brilho: .06 }), B = { usar: [] }, a = V(), b = V(); let fixo = new Pilha();
  const fecha = () => { const m = fixo.malha(mat); R.add(m); solido(m.geometry, m.matrixWorld, { chao: false, vaza: true }); fixo = new Pilha(); };
  // disco inflável de pé: r raio, topo em y
  const prato = (P, r, c1, c2, borda = BRAN, fatias = 12) => { P.faces(new THREE.RingGeometry(.01, r, fatias * 4, 5).rotateX(-Math.PI / 2), (_, q) => { const s = q % (fatias * 4), a = q / (fatias * 4) | 0; return a ? (s + a >> 2) % 2 ? c1 : c2 : borda; }).por(new THREE.TorusGeometry(r, .3, 10, 40), borda, { pos: [0, -.27, 0], rot: [Math.PI / 2, 0, 0] }).por(new THREE.SphereGeometry(r, 28, 8, 0, 6.2832, Math.PI / 2, Math.PI / 2), c1, { pos: [0, -.27, 0], e: [1, .4, 1] }); return P; };
  const firme = (x, y, z, r, c1, c2) => { const m = prato(new Pilha(), r, c1, c2).malha(mat); m.position.set(x, y, z); R.add(m); m.updateMatrixWorld(); solido(m.geometry, m.matrixWorld, { chao: false }); const g = Math.max(altura(x, z), -3); inflar(fixo, [[x, g - .4, z], [x, (g + y) / 2, z], [x, y - .6, z]], Math.min(.7, r * .38), [c2, BRAN], .9, 12); return cilindro(x, z, r + .1, y - .6, y, { plataforma: true }); };
  const arco = (x, y, z, rumo, cores) => { const p = []; for (let i = 0; i <= 14; i++) { const w = i / 14 * Math.PI, l = Math.cos(w) * 2.3; p.push([x + Math.cos(rumo) * l, y - .2 + Math.sin(w) * 4.1, z - Math.sin(rumo) * l]); } inflar(fixo, p, .4, cores, .8, 14); for (const l of [-2.3, 2.3]) { const X = x + Math.cos(rumo) * l, Z = z - Math.sin(rumo) * l; fixo.por(new THREE.TorusGeometry(.5, .2, 10, 18), AMAR, { pos: [X, y + .1, Z], rot: [Math.PI / 2, 0, 0] }); } fixo.por(bolaG(.46), AMAR, { pos: [x, y + 4.35, z] }); };
  const move = (f, x, y, z, dt) => { const d = Math.max(dt, .001); f.vx = (x - f.x) / d; f.vy = (y - f.y1) / d; f.vz = (z - f.z) / d; f.y0 += y - f.y1; f.x = x; f.y1 = y; f.z = z; };
  const bate = (dx, dz, f = 9, up = 6.5) => { if (h.tombo > 0 || h.inv > 0 || h.morta || J.estado !== 'jogo') return; const d = Math.hypot(dx, dz) || 1; h.trombar(dx / d * f, up, dz / d * f); };

  // ===== Rolos: do bosque à Ilha dos Enigmas =====
  const Z = -2; arco(65.6, altura(65.6, Z), Z, Math.PI / 2, [ROXO, BRAN]); firme(69.3, 6.72, Z, 1.75, ROXO, LILA);
  const rolo = (x0, x1, y, r, cs) => { const P = new Pilha(), n = 7; for (let i = 0; i < n; i++) P.faces(new THREE.CylinderGeometry(r, r, (x1 - x0) / n, 24, 1, true).rotateZ(Math.PI / 2), (_, q) => (q + i * 2 >> 2) % 2 ? cs[0] : cs[1], { pos: [x0 + (i + .5) / n * (x1 - x0) - (x0 + x1) / 2, 0, 0], esc: 1 }); for (const l of [-1, 1]) P.por(new THREE.TorusGeometry(r * .9, .2, 10, 24), AMAR, { pos: [l * (x1 - x0) / 2, 0, 0], rot: [0, Math.PI / 2, 0] }).por(new THREE.CircleGeometry(r * .92, 24).rotateY(l * Math.PI / 2), BRAN, { pos: [l * (x1 - x0) / 2, 0, 0] }); const m = P.malha(mat); m.position.set((x0 + x1) / 2, y - r, Z); R.add(m); m.updateMatrixWorld(); solido(m.geometry, m.matrixWorld, { chao: false }); return { m, r, f: caixa((x0 + x1) / 2, Z, (x1 - x0) / 2, .62, 0, y - .5, y, { plataforma: true, move: true }) }; };
  const rolos = [rolo(71.7, 79.4, 6.6, .85, [TURQ, BRAN])]; firme(81.9, 6.4, Z, 1.6, TURQ, '#8fe3dc');
  const DX = 87.3, DY = 6.2, DR = 3.1, disco = prato(new Pilha(), DR, AMAR, '#ffe07a', BRAN, 10).malha(mat); disco.position.set(DX, DY, Z); R.add(disco); disco.updateMatrixWorld(); solido(disco.geometry, disco.matrixWorld, { chao: false }); inflar(fixo, [[DX, -3, Z], [DX, 1, Z], [DX, DY - .8, Z]], .85, [VERM, BRAN], .9, 14); const fD = cilindro(DX, Z, DR + .1, DY - .6, DY, { plataforma: true, move: true });
  const pb = new Pilha(); inflar(pb, [[-DR, .62, 0], [0, .62, 0], [DR, .62, 0]], .3, [VERM, BRAN], .7, 12); pb.por(new THREE.CylinderGeometry(.42, .55, 1.1, 18), TURQ, { pos: [0, .5, 0] }).por(bolaG(.45, 18, 12), AMAR, { pos: [0, 1.15, 0] }); const barra = pb.malha(mat); barra.position.set(DX, DY, Z); R.add(barra); cilindro(DX, Z, .5, DY - .1, DY + 1.3, { vaza: true });
  firme(92.6, 6.1, Z, 1.6, VERM, '#ff8a8f');
  { const x0 = 94.4, x1 = 99.8, y = 5.9, m = (x0 + x1) / 2; for (const l of [-1, 1]) inflar(fixo, [[x0, y - .1, Z + l * .95], [m, y - .1, Z + l * .95], [x1, y - .1, Z + l * .95]], .2, [ROXO, BRAN], .8, 10); fixo.faces(new THREE.BoxGeometry(x1 - x0, .3, 1.7, 18, 1, 3), p => Math.floor((p.x + 60.3) / .9) % 2 ? LILA : ROXO, { pos: [m, y - .15, Z] }); caixa(m, Z, (x1 - x0) / 2, 1.0, 0, y - .45, y, { plataforma: true }); for (const x of [x0 + .5, x1 - .5]) { inflar(fixo, [[x, -3, Z], [x, 1, Z], [x, y - .3, Z]], .34, [AMAR, BRAN], .9, 10); for (const l of [-1, 1]) inflar(fixo, [[x, y - .2, Z + l * 1.0], [x, y + 3, Z + l * 2.4], [x, y + 5.6, Z + l * .3]], .2, [TURQ, BRAN], .9, 9); } inflar(fixo, [[x0 + .3, y + 5.7, Z], [m, y + 5.7, Z], [x1 - .3, y + 5.7, Z]], .24, [AMAR, BRAN], .9, 10); }
  const mart = [95.9, 98.3].map((x, i) => { const P = new Pilha().por(new THREE.CylinderGeometry(.75, .75, 1.3, 22).rotateX(Math.PI / 2), VERM, { pos: [0, -4.45, 0] }).por(new THREE.CylinderGeometry(.08, .08, 4, 8), BRAN, { pos: [0, -1.9, 0] }); for (const l of [-1, 1]) P.por(new THREE.TorusGeometry(.7, .13, 8, 22), BRAN, { pos: [0, -4.45, l * .62] }).por(new THREE.CircleGeometry(.7, 22).rotateY(l > 0 ? 0 : Math.PI), AMAR, { pos: [0, -4.45, l * .655] }); const m = P.malha(mat); m.position.set(x, 11.6, Z); R.add(m); return { m, x, f: i * 2.2 }; });
  { const g = boneco('tambor'); g.position.set(103.2, altura(103.2, Z) - .08, Z); R.add(g); const f = cilindro(103.2, Z, 1.15, g.position.y - 1, g.position.y + .92, { quica: 17.5 }); f.aoQuicar = () => g.userData.b = 1; B.tb = g; }
  fecha();

  // ===== Doce: do moinho à Ilha do Noel =====
  { const [x, z] = doce(-2.4); arco(x, altura(x, z), z, RUMO, [VERM, BRAN]); }
  const biscoitos = [2.7, 5.4, 8.1, 10.8, 13.5].map((s, i) => { const [x, z] = doce(s, i % 2 ? .9 : -.9), y = 12.9 - i * .32, P = new Pilha(); P.por(new THREE.CylinderGeometry(1.28, 1.2, .34, 30, 1), BISC, { pos: [0, -.17, 0] }).por(new THREE.TorusGeometry(1.24, .15, 8, 32), '#a86a34', { pos: [0, -.17, 0], rot: [Math.PI / 2, 0, 0] }).por(new THREE.TorusGeometry(.92, .055, 6, 32), BRAN, { pos: [0, .02, 0], rot: [Math.PI / 2, 0, 0] }); for (let k = 0; k < 6; k++) { const w = k * 1.047; P.por(bolaG(.12, 10, 6), [VERM, VERD, AMAR][k % 3], { pos: [Math.cos(w) * .62, .02, Math.sin(w) * .62], e: [1, .5, 1] }); } P.por(bolaG(.17, 12, 6), BRAN, { pos: [0, .02, 0], e: [1, .5, 1] }); const m = P.malha(mat); m.position.set(x, y, z); R.add(m); return { m, x, y, z, t: 0, k: 0, f: cilindro(x, z, 1.32, y - .4, y, { plataforma: true, move: true }) }; });
  { const [x, z] = doce(16.8); firme(x, 11.2, z, 1.75, VERD, '#8fd6a4'); }
  const [RX, RZ] = doce(23.1), RY = 8.4, RR = 4.3, roda = new Pilha(); // o eixo da roda é perpendicular ao caminho: x local anda com ele
  for (const l of [-1, 1]) { roda.por(new THREE.TorusGeometry(RR, .17, 10, 60), (p) => Math.floor((Math.atan2(p.y, p.x) / 6.2832 + 1) * 18 + .001) % 2 ? VERM : BRAN, { pos: [0, 0, l * 1.5] }).por(new THREE.TorusGeometry(RR * .45, .11, 8, 40), AMAR, { pos: [0, 0, l * 1.5] }); for (let k = 0; k < 3; k++) roda.por(new THREE.CylinderGeometry(.09, .09, RR * 2, 8), BRAN, { pos: [0, 0, l * 1.5], rot: [0, 0, k * 1.0472] }); } roda.por(new THREE.CylinderGeometry(.24, .24, 4.1, 14).rotateX(Math.PI / 2), AMAR); for (const l of [-1, 1]) roda.por(bolaG(.5, 18, 12), VERM, { pos: [0, 0, l * 2.0] });
  const mR = roda.malha(mat); mR.position.set(RX, RY, RZ); mR.rotation.y = Math.atan2(-DU[1], DU[0]); R.add(mR);
  for (const l of [-1, 1]) for (const s of [-1, 1]) { const [x0, z0] = doce(23.1 + s * 2.6, l * 2.35), [x1, z1] = doce(23.1, l * 2.15); inflar(fixo, [[x0, -3.4, z0], [(x0 + x1) / 2, 2.6, (z0 + z1) / 2], [x1, RY, z1]], .27, [VERD, BRAN], .9, 10); }
  const cestos = Array.from({ length: 6 }, (_, i) => { const P = prato(new Pilha(), 1.2, [VERM, VERD, AZUL][i % 3], BRAN, BRAN, 8); const m = P.malha(mat); R.add(m); const f = cilindro(RX, RZ, 1.3, RY - .6, RY, { plataforma: true, move: true }); return { m, f, i }; });
  const [BX, BZ] = doce(30.5), bal = prato(new Pilha(), 1.45, AZUL, '#a9d4f2').malha(mat); R.add(bal); const fB = cilindro(BX, BZ, 1.55, 3.9, 4.5, { plataforma: true, move: true });
  fecha();

  // ===== Canhões =====
  const CAN = [
    { x: 107.8, z: -5.4, ate: [58, -3], nome: 'bosque' }, { x: -106.5, z: -55.5, ate: [-112, 20.5], nome: 'ilhota' }, { x: -109, z: 15.9, ate: [-96, -57.5], nome: 'ilha do Noel' }].map(o => {
    const g = boneco('canhao'), y = altura(o.x, o.z), ry = Math.atan2(o.ate[0] - o.x, o.ate[1] - o.z); g.position.set(o.x, y - .05, o.z); g.rotation.y = ry; g.pecas.cano.rotation.x = -.8; R.add(g); solidoBoneco(g, { vaza: true }); cilindro(o.x, o.z, 1.15, y - 1, y + 1.6, { fina: true, vaza: true });
    const c = { ...o, g, nome: 'canhao', rot: 'Entrar', r: 2.7, y, ry, rec: 0, destino: o.nome, usar: () => disparar(c) }; B.usar.push(c); return c; });
  let tiro = null; function disparar(c) {
    const y1 = altura(...c.ate), carona = { position: V(c.x, c.y + .5, c.z), rotation: new THREE.Euler(0, c.ry, 0), voa: true }; tiro = { c, t: 0, de: V(c.x + Math.sin(c.ry) * .9, c.y + 1.7, c.z + Math.cos(c.ry) * .9), ate: V(c.ate[0], y1, c.ate[1]), carona }; tiro.d = Math.hypot(c.ate[0] - c.x, c.ate[1] - c.z); tiro.T = 1.5 + tiro.d / 42; h.montada = carona; som('abre'); J.hud.dica(`Próxima parada: ${c.destino}!`); }
  // ===== conchas =====
  for (let i = 0; i < 5; i++) concha(73.4 + i * 1.3, Z, 0, 7.6); for (let i = 0; i < 6; i++) { const w = i / 6 * 6.283; concha(DX + Math.cos(w) * 2.1, Z + Math.sin(w) * 2.1, 0, DY + 1); } for (let i = 0; i < 3; i++) concha(95 + i * 2.1, Z, 0, 6.9);
  for (const q of biscoitos) concha(q.x, q.z, 0, q.y + 1); for (let i = 0; i < 3; i++) { const [x, z] = doce(19.7 + i * 3.4); concha(x, z, 0, 14 - Math.abs(i - 1) * .9); }
  B.presentes = [[92.6, 7.1, Z], (() => { const [x, z] = doce(23.1); return [x, 14.3, z]; })()]; // onde ficam dois dos presentes do Noel

  let dR = 0, dD = 0;
  B.passo = (dt, t) => {
    const joga = J.estado === 'jogo' && !h.montada, px = h.p.x, py = h.p.y, pz = h.p.z;
    if (joga && !dR && px > 61 && px < 72 && Math.abs(pz - Z) < 6 && py > 5) { dR = 1; J.hud.dica('Travessia dos Rolos: ande contra o giro para não escorregar!'); }
    if (joga && !dD && px < -57 && pz < -21 && pz > -30 && py > 12) { dD = 1; J.hud.dica('Travessia Doce: o biscoito cai logo depois que você pisa!'); }
    if (B.tb) { const k = B.tb.userData.b = (B.tb.userData.b || 0) * Math.exp(-7 * dt); B.tb.scale.set(1 + k * .18, 1 - k * .4 * Math.cos(k * 9), 1 + k * .18); }
    const vis = (x, z, d = 85) => Math.hypot(px - x, pz - z) < d;
    // --- rolos ---
    if (vis(84, Z)) {
      for (const q of rolos) { const w = 1.7 * Math.sin(t * .35) > 0 ? 1.7 : -1.7; q.w = (q.w || 0) + (w - (q.w || 0)) * Math.min(1, 1.5 * dt); q.m.rotation.x += q.w * dt; q.f.vz = q.w * q.r; }
      disco.rotation.y -= .7 * dt; barra.rotation.y += 1.15 * dt; if (h.formaChao === fD) { fD.vx = -(pz - Z) * .7; fD.vz = (px - DX) * .7; } else fD.vx = fD.vz = 0;
      if (joga) { const X = px - DX, L = pz - Z, y = py - DY, d = Math.hypot(X, L); if (d < DR + .4 && d > .35 && y > -.3 && y < .9) { if (Math.abs(X * Math.sin(barra.rotation.y) + L * Math.cos(barra.rotation.y)) < .58) bate(L + X * .4, -X + L * .4, 8.5); } }
      for (const q of mart) { const w = Math.sin(t * 1.5 + q.f) * 1.0; q.m.rotation.x = w; if (joga && Math.abs(px - q.x) < 1.4) { const cy = 11.6 - Math.cos(w) * 4.45, cz = Z - Math.sin(w) * 4.45, y = Math.max(py + .3, Math.min(py + 1.3, cy)); if (Math.hypot(px - q.x, y - cy, pz - cz) < 1.12) bate((px - q.x) * .5, -Math.cos(t * 1.5 + q.f), 8.5); } } }
    // --- doce ---
    if (vis(-73, -44)) {
      for (const q of biscoitos) { if (h.formaChao === q.f && !q.t) { q.t = .001; som('botao'); } if (q.t) { q.t += dt; const treme = q.t < .75; let y = q.y; if (treme) { q.m.position.x = q.x + Math.sin(q.t * 60) * .035; q.m.rotation.z = Math.sin(q.t * 45) * .03; } else if (q.t < 3) { const s = q.t - .75; y = q.y - 11 * s * s; q.f.ativa = s < .3; q.m.rotation.z = s * .7; if (!q.caiu) { q.caiu = 1; som('solta'); } } else { q.t = 0; q.caiu = 0; q.f.ativa = true; q.k = 0; q.m.rotation.z = 0; q.m.position.x = q.x; } move(q.f, q.x, q.f.ativa ? y : q.y, q.z, dt); q.m.position.y = y; } else { q.f.vx = q.f.vy = q.f.vz = 0; q.k = Math.min(1, q.k + dt * 2.5); q.m.position.y = q.y + Math.sin(t * 1.4 + q.x) * .02; } q.m.scale.setScalar(Math.max(.01, 1 - (1 - q.k) ** 3 * (q.t ? 0 : 1))); }
      const w0 = t * .42; mR.rotation.z = -w0; for (const q of cestos) { const w = w0 - q.i / 6 * 6.2832, s = -Math.cos(w) * RR, y = RY + Math.sin(w) * RR, x = RX + DU[0] * s, z = RZ + DU[1] * s; move(q.f, x, y, z, dt); q.m.position.set(x, y, z); q.m.rotation.set(Math.sin(t * 1.3 + q.i) * .03, 0, Math.cos(t * 1.1 + q.i) * .03); }
      const l = Math.sin(t * .95) * 2.7, [x, z] = doce(30.5, l), y = 4.5 + (1 - Math.cos(l * .32)) * 1.5; move(fB, x, y, z, dt); bal.position.set(x, y, z); bal.rotation.set(0, RUMO, 0); bal.rotateZ(l * .06); }
    // --- tiro de canhão ---
    for (const c of CAN) { c.rec += (0 - c.rec) * Math.min(1, 5 * dt); c.g.pecas.cano.position.z = -c.rec * .4; const s = 1 + c.rec * .12; c.g.pecas.cano.scale.set(s, s, 1 - c.rec * .12); }
    if (tiro) { const q = tiro, k0 = q.t; q.t += dt; const ESP = .7, C = q.carona.position; if (q.t < ESP) { C.set(q.c.x, q.c.y + .35, q.c.z); q.c.rec = Math.sin(q.t * 40) * .06 * q.t; h.escondida = true; h.tiro = null; } else { if (k0 < ESP) { h.escondida = false; q.c.rec = 1; som('canhao'); J.tremer(.45); J.vibra(30); J.E.solta(q.de, 26, { cor: ['#fff', '#ffe0b0'], v: 5, up: 3, e: .8, T: .8 }); J.E.solta(q.de, 26, { cor: [VERM, AMAR, AZUL, VERD], v: 6, up: 7, e: .2, f: 3, g: 9, T: 1.6 }); }
        const k = Math.min(1, (q.t - ESP) / q.T); C.lerpVectors(q.de, q.ate, k); C.y += Math.sin(k * Math.PI) * (9 + q.d * .16) - .62 * (1 - k); q.carona.rotation.y = q.c.ry; q.giro = k; if (Math.random() < dt * 40) J.E.solta(C, 1, { cor: ['#fff', AMAR, VERM], v: .8, up: .6, e: .3, f: 1, br: 1.6, T: .7 }); let g = (q.c.ry - J.cam.yaw) % 6.2832; if (g > 3.1416) g -= 6.2832; if (g < -3.1416) g += 6.2832; J.cam.yaw += g * Math.min(1, 4 * dt);
        if (k >= 1) { h.montada = null; h.p.copy(q.ate); h.v.set(0, 0, 0); h.seguro.copy(h.p); h.yaw = h.alvoYaw = q.c.ry; h.noChao = true; h.formaChao = null; J.cam.y = h.p.y; som('pouso'); J.E.anel(h.p, { r1: 2.4 }); J.E.solta(h.p, 14, { cor: '#fff1d6', v: 4, up: 1.6, e: .6, T: .6 }); h.festejar?.(1); tiro = null; } } }
    h.tiro = tiro && tiro.t > .7 ? tiro.giro : null;
  };
  return B;
}
