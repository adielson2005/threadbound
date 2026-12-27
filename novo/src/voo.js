// O Trovão em movimento: bater de asas, voo por uma curva e câmera que vai junto.
import * as THREE from 'three';
import { giraPara } from './heroi.js';
const p = new THREE.Vector3(), d = new THREE.Vector3();
// b: 0 parado no chão, 1 voando
export function asas(n, t, b) {
  const q = n.pecas, w = Math.sin(t * (b > .1 ? 11 : 2)) * (.15 + b * .75); q.asaE.rotation.z = -w - .2; q.asaD.rotation.z = w + .2;
  q.cabeca.rotation.x = Math.sin(t * 1.4) * .08; q.cabeca.rotation.y = b > .1 ? 0 : Math.sin(t * .6) * .2; q.rabo.rotation.x = Math.sin(t * 2.3) * .15 + b * .7;
  for (let i = 0; i < 4; i++) q['perna' + i].rotation.x = b > .15 ? (i < 2 ? -.8 : .7) + Math.sin(t * 6 + i) * .12 : 0;
}
export const rota = L => new THREE.CatmullRomCurve3(L.map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, 'centripetal');
export function voar(n, curva, k, t, dt, chao = 0) {
  curva.getPointAt(Math.min(1, Math.max(0, k)), p); curva.getTangentAt(Math.min(.999, Math.max(0, k)), d); n.position.copy(p); n.position.y += Math.sin(t * 5.5) * .12 * (1 - chao);
  n.rotation.set(-Math.max(-.35, Math.min(.35, d.y * .7)) * (1 - chao), giraPara(n.rotation.y, Math.atan2(d.x, d.z), Math.min(1, 3 * dt)), 0); asas(n, t, 1 - chao);
}
// plano de câmera preso a quem voa: x para o lado, y para cima, z para a frente dele
export const junto = (n, de, para) => (P, O) => { const pe = innerWidth < innerHeight, s = Math.sin(n.rotation.y), c = Math.cos(n.rotation.y), m = (v, r) => r.set(n.position.x + v[0] * c + v[2] * s, n.position.y + v[1], n.position.z - v[0] * s + v[2] * c); m(pe ? [de[0] * .45, de[1], de[2] * 1.25] : de, P); m(pe ? [0, para[1], para[2]] : para, O); };
