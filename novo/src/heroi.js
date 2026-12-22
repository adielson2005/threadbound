// Brisa: movimento, gravidade, linha (pêndulo), sombrinha, combate e pose.
import * as THREE from 'three';
import { altura, inclinacao } from './mapa.js';
import { chao, paredes, teto, ventos } from './fisica.js';
import { boneco } from './modelos.js';
import { mirar, Lenco } from './personagens.js';
import { som } from './som.js';
import { comum } from './materiais.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V(), b = V(), c = V(), cl = (v, a, b) => Math.max(a, Math.min(b, v));
export const giraPara = (de, para, k) => { let d = (para - de) % 6.28318; if (d > 3.14159) d -= 6.28318; if (d < -3.14159) d += 6.28318; return de + d * k; };
// gravidade: leve na subida, pesada na queda (o pulo "responde"), segurar o botão pula mais alto
const FIS = { subida: 23, solto: 46, queda: 36, max: 24, pulo: 9.1, pulo2: 8.3, corre: 7.4, acel: 46, freia: 40, ar: 20, coiote: .13, guarda: .15, plana: 2.1 };
const GOLPES = [
  { clipe: 'golpeArma', t0: .55, t1: 1.75, v: 2.7, ini: .13, fim: .27, dur: .42, dano: 1, alc: 2.3, ang: 1.35, avanco: 5, empurra: 5, som: 'corte', arco: { incl: -.45 } },
  { clipe: 'soco4', t0: .1, t1: .83, v: 1.75, ini: .13, fim: .26, dur: .38, dano: 1, alc: 2.7, ang: .75, avanco: 7, empurra: 5, som: 'estocada', arco: { incl: .5, vira: -1 } },
  { clipe: 'chute', t0: .35, t1: 1.95, v: 2.9, ini: .16, fim: .4, dur: .58, dano: 2, alc: 2.7, ang: 3.3, avanco: 4.5, empurra: 10, som: 'giro', arco: { volta: true, T: .32, r: 2.5 } },
];
export function criarHeroi(J) {
  const P = J.brisa, h = { p: V(0, 0, 0), v: V(), yaw: Math.PI, alvoYaw: Math.PI, noChao: true, tAr: 0, coiote: 0, guardaPulo: 0, pulos: 0, planando: false, golpe: null, combo: 0, tCombo: 0, filaGolpe: 0, dash: 0, recDash: 0, inv: 0, vida: 5, max: 5, linha: null, morta: false, temAgulha: false, temSombrinha: false, dano: 1, seguro: V(), mergulho: false, afrouxa: 0, agua: 0, preso: 0, formaChao: null, parada: 0, quique: 0, corrida: 0 };
  J.cenaRaiz.add(P.raiz); new Lenco(J.cenaRaiz, P); J.cenaRaiz.add(P.raiz);
  const agMao = P.prender(boneco('agulha'), 'RightHand', [.0, .07, .03], [Math.PI / 2, 0, 0], 1), agCosta = P.prender(boneco('agulha'), 'Spine2', [-.17, .27, -.17], [Math.PI, 0, -.62], 1);
  const somb = P.prender(boneco('sombrinha'), 'RightHand', [0, .07, .02], [0, 0, 0], .92); h.agMao = agMao; let abre = 0, sacada = 0, esq = 0, vira = 0, tPasso = 0;
  const linhaM = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, 1, 5).translate(0, .5, 0), comum(new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb52e').multiplyScalar(2) }), null, 'basico')); linhaM.visible = false; linhaM.frustumCulled = false; J.cenaRaiz.add(linhaM);
  const mancha = new THREE.Mesh(new THREE.CircleGeometry(.42, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#1c1030', transparent: true, opacity: .3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); mancha.renderOrder = 1; J.cenaRaiz.add(mancha);
  h.ir = (x, z, yaw = 0, y = null) => { h.p.set(x, y ?? chao(x, 60, z).y, z); h.v.set(0, 0, 0); h.yaw = h.alvoYaw = yaw; h.seguro.copy(h.p); h.linha = null; h.golpe = null; h.noChao = true; J.cam.yaw = yaw; J.cam.pos0 = true; };
  h.quicar = f => { h.v.y = f; h.noChao = false; h.pulos = 1; h.planando = false; h.mergulho = false; h.quique = 1; esq = -.3; };
  h.soltar = (boost = true) => { if (!h.linha) return; h.linha = null; som('solta'); if (boost) { const s = Math.hypot(h.v.x, h.v.z), k = Math.min(1.18, 14 / Math.max(s, 1)); h.v.x *= k; h.v.z *= k; h.v.y = Math.max(h.v.y * .7 + 5, 6.5); h.pulos = 1; } h.tAr = .1; };
  h.ferir = (d, de, forca = 7) => { if (h.inv > 0 || h.morta || J.estado !== 'jogo') return false; h.vida = Math.max(0, h.vida - d); h.inv = 1.3; h.golpe = null; h.linha = null; h.mergulho = false; h.preso = .28; a.copy(h.p).sub(de).setY(0).normalize(); h.v.set(a.x * forca, 5, a.z * forca); h.noChao = false; som('dano'); J.tremer(.35); J.pausaGolpe(.07); J.hud.dano(); J.E.solta(b.copy(h.p).setY(h.p.y + 1), 12, { cor: ['#fff', '#f7a8c6', '#c9b3f0'], v: 4, up: 3, e: .12, f: 3, g: 8 }); if (h.vida <= 0) { h.morta = true; P.tocar('morte', { t0: .2, t1: 3.4, v: 1.6, segura: true }); J.aoMorrer(); } return true; };
  h.ancora = () => { let m = null, mp = 0; for (const q of J.ancoras) { if (q.cond && !q.cond()) continue; b.copy(q.p).sub(h.p); const d = b.length(), dh = Math.hypot(b.x, b.z); if (d > (q.alc || 15) || b.y < 1.2 || (h.ultAncora === q && h.tAncora > 0)) continue; const k = (b.x * Math.sin(J.cam.yaw) + b.z * Math.cos(J.cam.yaw)) / Math.max(dh, .5); if (k < .1 && dh > 3) continue; const s = k + 1 - d / 22; if (s > mp) { mp = s; m = q; } } return m; };
  function pular() { const f = h.formaChao; if (h.linha) { h.soltar(); som('pulo'); return; } if (h.noChao || h.coiote > 0) { h.v.y = FIS.pulo; if (f) { h.v.x += f.vx; h.v.z += f.vz; } h.pulos = 1; som('pulo'); J.E.solta(h.p, 6, { cor: '#fff1d6', v: 2, up: .8, e: .4, T: .4 }); } else if (h.pulos < 2) { h.v.y = FIS.pulo2; h.pulos = 2; som('pulo2'); J.E.anel(h.p, { r1: 1.1, T: .3 }); J.E.solta(h.p, 9, { cor: ['#ffd23f', '#fff', '#f7a8c6'], v: 2.4, up: .4, e: .13, f: 2 }); vira = 1; } else return false; h.noChao = false; h.coiote = 0; h.guardaPulo = 0; h.golpe = null; h.planando = false; esq = -.22; h.segura = true; return true; }
  function golpear() { const i = h.tCombo > 0 ? h.combo % 3 : 0, g = GOLPES[i]; h.golpe = { ...g, t: 0, feitos: new Set(), i }; h.combo = i + 1; h.tCombo = .75; h.filaGolpe = 0; sacada = 4; P.tocar(g.clipe, { t0: g.t0, t1: g.t1, v: g.v, entra: .05 }); som(g.som); const al = J.alvoProximo(h.p, 4.6, h.alvoYaw); if (al) { h.alvoYaw = Math.atan2(al.p.x - h.p.x, al.p.z - h.p.z); h.yaw = giraPara(h.yaw, h.alvoYaw, .8); } const d = al ? Math.hypot(al.p.x - h.p.x, al.p.z - h.p.z) - al.r : 9, av = d < 1.3 ? 0 : g.avanco; h.v.x = Math.sin(h.alvoYaw) * av; h.v.z = Math.cos(h.alvoYaw) * av; }
  h.passo = (dt, e) => {
    for (const k of ['coiote', 'guardaPulo', 'tCombo', 'recDash', 'inv', 'preso', 'tAncora', 'filaGolpe']) h[k] = Math.max(0, (h[k] || 0) - dt);
    if (h.morta) { e = { x: 0, z: 0 }; }
    if (e.pulo) h.guardaPulo = FIS.guarda; if (e.golpe && h.temAgulha) h.filaGolpe = .22; if (!e.segura) h.segura = false;
    const mx = e.x || 0, mz = e.z || 0, m = Math.min(1, Math.hypot(mx, mz)), sy = Math.sin(J.cam.yaw), cy = Math.cos(J.cam.yaw), wx = mz * sy - mx * cy, wz = mz * cy + mx * sy; // direção no mundo
    const livre = h.preso <= 0 && !h.morta;
    if (h.guardaPulo > 0 && livre && h.dash <= .05) pular();
    if (e.dash && livre && h.recDash <= 0 && !h.linha) { h.dash = .24; h.recDash = .62; h.inv = Math.max(h.inv, .3); h.golpe = null; h.planando = false; h.mergulho = false; if (m > .1) h.alvoYaw = Math.atan2(wx, wz); h.yaw = h.alvoYaw; som('dash'); J.E.solta(b.copy(h.p).setY(h.p.y + .4), 8, { cor: '#fff1d6', v: 2, up: .8, e: .5, T: .45 }); }
    if (e.linha && livre) { if (h.linha) h.soltar(); else { const q = h.ancora(); if (q) { if (q.puxa) { q.puxa(); } else { b.copy(h.p).setY(h.p.y + 1.2); const d = b.distanceTo(q.p); h.linha = { q, L: Math.max(4, Math.min(d, 13)), t: 0 }; h.ultAncora = q; h.tAncora = 1.2; h.golpe = null; h.planando = false; h.mergulho = false; if (h.noChao) { h.v.y = 6; h.noChao = false; } b.copy(q.p).sub(h.p).setY(0).normalize(); const s = Math.max(8.5, Math.hypot(h.v.x, h.v.z)); h.v.x = b.x * s; h.v.z = b.z * s; } som('linha'); h.fioVis = { p: q.p, t: .3 }; } } }
    if (h.filaGolpe > 0 && livre && !h.linha && h.dash <= 0) { if (!h.noChao && !h.mergulho && h.p.y - chao(h.p.x, h.p.y, h.p.z).y > 1.4) { h.mergulho = true; h.planando = false; h.golpe = null; h.v.set(h.v.x * .3, 4, h.v.z * .3); h.filaGolpe = 0; sacada = 4; P.tocar('golpeArma', { t0: .5, t1: 1.05, v: 2, segura: true }); som('giro'); } else if (h.noChao && (!h.golpe || h.golpe.t > h.golpe.dur * .72)) golpear(); }
    // --- velocidade ---
    if (h.linha) { const L = h.linha, q = L.q.p; L.t += dt; const lim = Math.max(3.6, q.y - Math.max(chao(h.p.x, h.p.y, h.p.z).y, 0) - 2.2); if (L.L > lim) L.L = Math.max(lim, L.L - 9 * dt); h.v.y -= 21 * dt; h.v.x += wx * 11 * dt; h.v.z += wz * 11 * dt; }
    else if (h.dash > 0) { h.dash -= dt; const s = 15.5 * (h.dash > .06 ? 1 : .7); h.v.set(Math.sin(h.yaw) * s, h.noChao ? h.v.y : 0, Math.cos(h.yaw) * s); }
    else {
      const g = h.golpe, travado = g && h.noChao || !livre, vmax = h.planando ? 8.2 : FIS.corre; let ac = h.noChao ? FIS.acel : FIS.ar; const tx = travado ? 0 : wx * vmax, tz = travado ? 0 : wz * vmax; if (h.noChao && m < .05 && !travado) ac = FIS.freia; if (g && h.noChao) ac = 26; if (!livre) ac = 9; if (!h.noChao && m < .05) ac = 6;
      const dx = tx - h.v.x, dz = tz - h.v.z, d = Math.hypot(dx, dz), s = Math.min(d, ac * dt); if (d > 1e-4) { h.v.x += dx / d * s; h.v.z += dz / d * s; }
      if (m > .1 && !travado) h.alvoYaw = Math.atan2(wx, wz);
      const vento = h.temSombrinha && ventos.find(q => (h.p.x - q.x) ** 2 + (h.p.z - q.z) ** 2 < q.r * q.r && h.p.y > q.y0 - .5 && h.p.y < q.y1);
      if (!h.noChao && h.temSombrinha && !h.mergulho && !h.golpe && e.segura && h.v.y < (h.segura ? (vento ? 2 : -2) : 3) && h.tAr > .16 && livre) { if (!h.planando) { h.planando = true; som('abre'); } } else if (h.planando && (!e.segura || h.noChao)) h.planando = false;
      if (h.planando) { if (vento) h.v.y += (8.5 - h.v.y) * Math.min(1, 4 * dt); else h.v.y += (-FIS.plana - h.v.y) * Math.min(1, 7 * dt); }
      else if (h.mergulho) h.v.y -= 95 * dt; else h.v.y -= (h.v.y > 0 ? (h.segura || h.quique > 0 ? FIS.subida : FIS.solto) : FIS.queda) * dt; if (h.v.y <= 0) h.quique = 0; h.v.y = Math.max(h.v.y, h.mergulho ? -32 : -FIS.max);
    }
    // --- mover em passos pequenos ---
    const n = Math.max(1, Math.ceil(dt * 90)), q = dt / n; const vyAntes = h.v.y;
    for (let i = 0; i < n; i++) { const f = h.formaChao; if (h.noChao && f && f.move) { h.p.x += f.vx * q; h.p.y += f.vy * q; h.p.z += f.vz * q; }
      h.p.addScaledVector(h.v, q);
      if (h.linha) { const A = h.linha.q.p; b.copy(h.p); b.y += 1.2; b.sub(A); const d = b.length(); if (d > h.linha.L) { b.divideScalar(d); h.p.copy(A).addScaledVector(b, h.linha.L); h.p.y -= 1.2; const r = h.v.dot(b); if (r > 0) h.v.addScaledVector(b, -r); } }
      const bateu = paredes(h.p, .34, 1.6, h.v); if (bateu && h.linha && h.linha.t > .4) h.soltar(false);
      if (h.v.y > 0) { const t = teto(h.p, 1.7); if (h.p.y + 1.7 > t) { h.p.y = t - 1.7; h.v.y = 0; } }
      const G = chao(h.p.x, h.p.y - Math.min(0, h.v.y * q), h.p.z, .2, c); const cola = h.noChao && h.v.y <= 0 ? .42 : 0;
      if (h.v.y <= .01 && h.p.y <= G.y + cola) { h.p.y = G.y; const f = G.f; if (!h.noChao) aterrissar(vyAntes, f); if (h.noChao || !f?.quica) { h.v.y = 0; h.formaChao = f; } } else { if (h.noChao) { h.coiote = FIS.coiote; h.tAr = 0; if (h.formaChao?.move) { h.v.x += h.formaChao.vx; h.v.z += h.formaChao.vz; } } h.noChao = false; h.formaChao = null; } }
    if (h.noChao) { h.tAr = 0; if (h.linha) h.linha = null; if (altura(h.p.x, h.p.z) > .5 && !h.formaChao && inclinacao(h.p.x, h.p.z, b).y > .85) h.seguro.copy(h.p); else if (h.formaChao && !h.formaChao.move && h.formaChao.y1 > 1) h.seguro.copy(h.p); } else h.tAr += dt;
    if (h.p.y < -.75 && !h.morta) { som('agua'); J.E.anel(a.set(h.p.x, .05, h.p.z), { r1: 2.6, T: .7 }); J.E.solta(a, 22, { cor: ['#fff', '#9fe4f2'], v: 3.5, up: 6, e: .3, g: 13, T: .8 }); h.v.set(0, 0, 0); h.linha = null; h.golpe = null; h.mergulho = false; J.renascer(); }
    // --- golpe acertando ---
    if (h.golpe) { const g = h.golpe; g.t += dt; if (!g.arcoF && g.t > g.ini - .04) { g.arcoF = true; J.E.arco(b.copy(h.p).setY(h.p.y + 1.02), h.yaw, { r: g.alc * .92, ...g.arco }); } if (g.t > g.ini && g.t < g.fim) J.acertar(h.p, h.yaw, g, h.dano); if (g.t > g.dur) h.golpe = null; }
    const giro = h.golpe ? 16 : h.noChao ? 15 : 9; h.yaw = giraPara(h.yaw, h.linha ? Math.atan2(h.v.x, h.v.z) : h.alvoYaw, 1 - Math.exp(-giro * dt));
  };
  function aterrissar(vy, f) { h.noChao = true; h.pulos = 0; h.planando = false; const forte = vy < -13;
    if (h.mergulho) { h.mergulho = false; P.parar(); som('estrondo'); J.tremer(.45); J.pausaGolpe(.05); J.E.anel(h.p, { r1: 4, cor: '#ffd98a', T: .5 }); J.E.solta(h.p, 18, { cor: ['#fff1d6', '#ffd23f'], v: 6, up: 2, e: .45 }); J.acertar(h.p, 0, { alc: 3.4, ang: 4, dano: 2, empurra: 9, feitos: new Set(), alto: 2 }, h.dano); if (!f?.quica) h.preso = .16; }
    if (f?.quica) { h.quicar(f.quica); som('tambor'); f.aoQuicar?.(); J.E.anel(h.p, { r1: 2, cor: '#ffe58a' }); h.noChao = false; return; }
    if (vy < -4) { som('pouso'); esq = Math.min(.3, -vy * .014); J.E.solta(h.p, forte ? 12 : 5, { cor: '#fff1d6', v: forte ? 3.4 : 1.8, up: .7, e: .45, T: .45 }); if (!h.golpe && !h.camadaLivre) P.tocar('aterrissar', { t0: .1, t1: .5, v: 1.7, sai: .22 }); } }
  h.pose = (dt, t) => {
    const s = Math.hypot(h.v.x, h.v.z), alvo = {}; h.parada = s < .3 && h.noChao ? h.parada + dt : 0; if (sacada > 0) sacada -= dt; if (J.emLuta) sacada = Math.max(sacada, 1.2);
    if (!h.noChao || h.linha) { alvo[h.v.y > 1.5 && !h.linha && !h.planando ? 'puloInicio' : 'queda'] = 1; } else if (h.dash > 0) alvo.correr = 1; else { const v = s; if (v < .25) { alvo.parada = 1; } else if (v < 2.6) { const k = Math.min(1, v / 1.3); alvo.parada = 1 - k; alvo.andar = k; } else { const k = cl((v - 2.6) / 2.2, 0, 1); alvo.andar = 1 - k; alvo.correr = k; } if (h.formaChao?.move && s < .3) alvo.parada = 1; }
    if (h.camadaFim && h.noChao) h.camadaFim = false;
    P.raiz.position.copy(h.p); const incl = h.linha ? cl(-h.v.y * .02, -.4, .4) : h.noChao ? Math.min(.16, s * .017) : h.planando ? .12 : cl(s * .02, 0, .16); let d = (h.alvoYaw - h.yaw) % 6.283; if (d > 3.14) d -= 6.283; if (d < -3.14) d += 6.283; vira = Math.max(0, vira - dt * 2.4);
    P.inclX = (P.inclX || 0) + (incl - (P.inclX || 0)) * Math.min(1, 9 * dt); P.inclZ = (P.inclZ || 0) + (cl(-d * .22, -.24, .24) * Math.min(1, s / 5) - (P.inclZ || 0)) * Math.min(1, 8 * dt);
    esq += -esq * Math.min(1, 11 * dt); P.raiz.rotation.set(P.inclX, h.yaw, P.inclZ); P.raiz.scale.set(1 + esq * .5, 1 - esq, 1 + esq * .5);
    // cambalhota do pulo duplo: gira em volta do meio do corpo
    P.corpo.rotation.x = 0; P.corpo.position.set(0, 0, 0); if (vira > 0 && !h.planando && !h.linha && !h.mergulho) { const k = 1 - vira, w = k * k * (3 - 2 * k) * 6.283; P.corpo.rotation.x = w; P.corpo.position.set(0, .85 - Math.cos(w) * .85, -Math.sin(w) * .85); }
    P.animar(dt, alvo, h.pesoRitmo ?? (h.dash > 0 ? 2.2 : s < 2.6 ? cl(s / 1.43, .7, 1.7) : cl(s / 5.6, .7, 1.45)));
    const O = P.ossos, sn = Math.sin(h.yaw), cs = Math.cos(h.yaw), dir = (x, y, z) => b.set(x * cs + z * sn, y, -x * sn + z * cs);
    abre += ((h.planando ? 1 : 0) - abre) * Math.min(1, 13 * dt); somb.visible = abre > .04; if (somb.visible) { const k = Math.min(1, abre * 1.6); mirar(O.RightArm, O.RightForeArm, dir(-.22, 1, .12), k); mirar(O.RightForeArm, O.RightHand, dir(.1, 1, .16), k); mirar(O.LeftArm, O.LeftForeArm, dir(.85, .1 + Math.sin(t * 2.6) * .12, .1), k * .8); mirar(O.LeftUpLeg, O.LeftLeg, dir(.12, -1, .28 + Math.sin(t * 3) * .1), k * .7); mirar(O.RightUpLeg, O.RightLeg, dir(-.1, -1, -.1 - Math.sin(t * 3) * .1), k * .7); O.RightHand.updateWorldMatrix(true, false); O.RightHand.getWorldQuaternion(somb.quaternion).invert(); const gi = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(t * 2) * .06 + .08, h.yaw + t * .5, Math.sin(t * 1.6) * .08)); somb.quaternion.multiply(gi); somb.children[0].scale.set(abre, .55 + .45 * abre, abre); }
    if (h.linha) { b.copy(h.linha.q.p).sub(h.p); b.y -= 1.2; const D = b.normalize().clone(); mirar(O.RightArm, O.RightForeArm, D, .95); mirar(O.RightForeArm, O.RightHand, D, .95); mirar(O.LeftArm, O.LeftForeArm, dir(.75, -.25, -.35), .7); mirar(O.LeftUpLeg, O.LeftLeg, dir(.08, -.8, .65 - h.v.y * .05), .8); mirar(O.RightUpLeg, O.RightLeg, dir(-.08, -1, -.25 - h.v.y * .05), .8); mirar(O.RightLeg, O.RightFoot, dir(-.05, -.6, -.9), .7); }
    if (h.mergulho) { mirar(O.RightArm, O.RightForeArm, dir(-.1, h.v.y > 0 ? 1 : -.7, .55), .9); mirar(O.RightForeArm, O.RightHand, dir(.1, h.v.y > 0 ? 1 : -1, .35), .9); }
    const naMao = h.temAgulha && !h.planando && !h.linha && (sacada > 0 || h.golpe || h.mergulho); agMao.visible = naMao; agCosta.visible = h.temAgulha && !naMao; agMao.rotation.set(Math.PI / 2 * (h.mergulho ? 2 : 1), 0, 0);
    if (h.fioVis) { h.fioVis.t -= dt; if (h.fioVis.t <= 0) h.fioVis = null; } const alvoF = h.linha ? h.linha.q.p : h.fioVis?.p; linhaM.visible = !!alvoF; if (alvoF) { O.RightHand.getWorldPosition(a); b.copy(alvoF).sub(a); linhaM.position.copy(a); linhaM.scale.set(1, b.length(), 1); linhaM.quaternion.setFromUnitVectors(c.set(0, 1, 0), b.normalize()); }
    P.lenco.animar(Math.min(dt, .033), t); P.material.userData.uDano.value = h.inv > 1 ? .6 : 0; P.raiz.visible = !(h.inv > 0 && h.inv < 1 && !h.dash && h.recDash < .3 && Math.sin(t * 40) > .4 && !h.morta);
    const G = chao(h.p.x, h.p.y + .1, h.p.z); mancha.position.set(h.p.x, Math.max(G.y, 0) + .03, h.p.z); const al = h.p.y - G.y; mancha.visible = al > .25; mancha.scale.setScalar(1.15 - Math.min(.5, al * .05));
    if (h.noChao && s > 2) { tPasso += s * dt; if (tPasso > 1.75) { tPasso = 0; som('passo'); if (s > 5) J.E.solta(h.p, 1, { cor: '#fff1d6', v: .5, up: .5, e: .32, T: .4 }); } }
    if (h.dash > 0 || (h.linha && Math.random() < .5)) J.E.solta(b.copy(h.p).setY(h.p.y + .8), 1, { cor: ['#ffd23f', '#f7a8c6', '#9fe4f2'], v: .4, up: .2, e: .14, f: 3, T: .5, r: .3 });
  };
  return h;
}
