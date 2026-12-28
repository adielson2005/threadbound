// Vico fora da luta: aparece no Recife para escutar a voz da irmã. Fica de longe, conversa e mergulha.
import * as THREE from 'three';
import { mirar, Lenco } from './personagens.js';
import { giraPara } from './heroi.js';
import { som } from './som.js';
import { aceno } from './vozes.js';
const V = () => new THREE.Vector3(), a = V(), b = V();
export function criarRavi(J) {
  const P = J.ravi, g = P.raiz, W = { g, P, nome: 'Vico', x: 0, z: 0, yaw: 0, on: false, salto: null, cara: 'triste' }; J.cenaRaiz.add(g); g.visible = false; new Lenco(J.cenaRaiz, P, '#b3123b', 9, .16, .2, 2); g.scale.setScalar(1.22);
  P.aposClipe = () => { const t = J.tempo; P.somar('Spine1', Math.sin(t * 2.1) * .03 + .06, 0, 0); P.somar('Head', J.hud.quem === 'Vico' ? .04 + aceno(t) * .8 : .06, Math.sin(t * .8) * .1, 0); };
  W.por = (x, y, z, yaw) => { g.position.set(x, y, z); W.x = x; W.z = z; W.yaw = yaw; W.salto = null; W.on = true; };
  W.sumir = () => { if (!W.on) return; W.on = false; J.E.solta(a.copy(g.position).setY(g.position.y + 1), 26, { cor: ['#b3123b', '#3f6b50', '#ffd23f'], v: 4, up: 3, e: .3, f: 3, T: 1 }); som('dash'); };
  W.pular = (x, y, z, alto = 4, T = 1.1, fim) => { W.salto = { de: g.position.clone(), para: new THREE.Vector3(x, y, z), alto, T, t: 0, fim }; W.on = true; som('pulo'); };
  W.passo = (dt, t) => {
    g.visible = W.on; P.lenco.fitas.forEach(f => f.m.visible = W.on); if (!W.on) return; const alvo = {}, q = W.salto;
    if (q) { q.t += dt; const k = Math.min(1, q.t / q.T); g.position.lerpVectors(q.de, q.para, k); g.position.y += Math.sin(k * 3.1416) * q.alto; W.yaw = Math.atan2(q.para.x - q.de.x, q.para.z - q.de.z); alvo[k < .3 ? 'puloInicio' : 'queda'] = 1; if (k >= 1) { W.salto = null; W.x = g.position.x; W.z = g.position.z; q.fim?.(); } }
    else { alvo.parada = 1; const h = J.heroi.p, d = Math.hypot(h.x - W.x, h.z - W.z); if (d < 9 && !W.olha) W.yaw = giraPara(W.yaw, Math.atan2(h.x - W.x, h.z - W.z), Math.min(1, 5 * dt)); else if (W.olha !== undefined) W.yaw = giraPara(W.yaw, W.olha, Math.min(1, 5 * dt)); }
    g.rotation.set(0, W.yaw, 0); P.animar(dt, alvo, 1); if (!q) { const O = P.ossos, s = Math.sin(W.yaw), c = Math.cos(W.yaw), dir = (x, y, z) => b.set(x * c + z * s, y, -x * s + z * c); for (const l of [-1, 1]) { const S = l > 0 ? 'Left' : 'Right'; mirar(O[S + 'Arm'], O[S + 'ForeArm'], dir(l * .5, -1, .05), .8); mirar(O[S + 'ForeArm'], O[S + 'Hand'], dir(l * .2, -1, .3), .8); } }
    P.rosto.animar(dt, t, J.hud.quem === 'Vico' ? W.cara : 'neutro', null, J.hud.quem === 'Vico'); P.lenco.animar(Math.min(dt, .033), t);
  };
  return W;
}
