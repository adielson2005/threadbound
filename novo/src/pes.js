// Os pés da heroína: assentam em ladeira e degrau, e cada passo soa, levanta poeira e deixa pegada
// na hora em que o pé encosta de verdade no chão.
import * as THREE from 'three';
import { caminho, inclinacao, CAP } from './mapa.js';
import { U } from './materiais.js';
import { chao } from './fisica.js';
import { mirar } from './personagens.js';
import { som } from './som.js';
const V = () => new THREE.Vector3(), a = V(), b = V(), c = V(), q = V(), n = V(), f = V(), cima = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(), R = new THREE.Quaternion(), P0 = new THREE.Quaternion(), cl = (v, x, y) => Math.max(x, Math.min(y, v)), g = {};
const NP = 44; // quantas pegadas ficam no chão
export function criarPes(J, h, P) {
  const O = P.ossos, S = { Left: { d: 0, alto: true, t: 0 }, Right: { d: 0, alto: true, t: 0 } }; let peso = 0, ip = 0;
  // pegadas: um pé desenhado na placa de vídeo, que some devagar
  const geo = new THREE.InstancedBufferGeometry(); { const p = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); geo.setAttribute('position', p.attributes.position); geo.setAttribute('uv', p.attributes.uv); geo.setIndex(p.index); } const onde = new THREE.InstancedBufferAttribute(new Float32Array(NP * 4), 4), como = new THREE.InstancedBufferAttribute(new Float32Array(NP * 4).fill(-99), 4), nor = new THREE.InstancedBufferAttribute(new Float32Array(NP * 3), 3); geo.setAttribute('aO', onde); geo.setAttribute('aC', como); geo.setAttribute('aN', nor); geo.instanceCount = NP;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { t: U.tempo, luz: U.luz }, vertexShader: 'attribute vec4 aO,aC; attribute vec3 aN; varying vec2 u; varying float k; varying float cor; uniform float t; void main(){ u=(uv-.5)*vec2(aC.y,1.); float s=sin(aO.w),c=cos(aO.w); vec3 p=vec3(position.x*.30,0.,position.z*.44); p=vec3(p.x*c+p.z*s,0.,-p.x*s+p.z*c); p.y=-(aN.x*p.x+aN.z*p.z)/max(aN.y,.3)+.016; float id=t-aC.x; k=smoothstep(0.,.05,id)*smoothstep(aC.w,aC.w*.55,id); cor=aC.z; gl_Position=projectionMatrix*viewMatrix*vec4(aO.xyz+p,1.); }',
    fragmentShader: 'varying vec2 u; varying float k,cor; uniform vec3 luz; void main(){ vec2 p=u*vec2(2.,2.); float sola=length((p-vec2(-.05,.30))*vec2(1.25,1.65)), salto=length((p-vec2(.02,-.58))*vec2(1.65,2.6)); float d=min(sola,salto); float a=smoothstep(1.,.78,d)*mix(.62,.55,cor), borda=smoothstep(.98,1.1,d)*smoothstep(1.4,1.14,d)*.5*step(0.,p.x*.7-p.y); if(k*(a+borda)<.01) discard; vec3 c=mix(vec3(.40,.24,.12),vec3(.36,.48,.72),cor)*luz*.8, l=mix(vec3(1.,.90,.68),vec3(1.),cor)*luz; gl_FragColor=vec4(mix(l,c,step(borda,a)),max(a,borda)*k);\n#include <colorspace_fragment>\n}' }); const malha = new THREE.Mesh(geo, m); malha.frustumCulled = false; malha.renderOrder = 1; J.cenaRaiz.add(malha);
  const pegada = (p, y, lado, neve) => { const i = ip++ % NP; inclinacao(p.x, p.z, n); onde.setXYZW(i, p.x, y, p.z, h.yaw); como.setXYZW(i, U.tempo.value, lado, neve ? 1 : 0, neve ? 16 : 9); nor.setXYZ(i, n.x, n.y, n.z); onde.needsUpdate = como.needsUpdate = nor.needsUpdate = true; };
  const pisou = (L, p, s) => {
    const nv = U.neve.value > .4 || J.T?.friagem > .5, F = h.formaChao, areia = !F && (CAP === 4 ? false : CAP === 3 ? caminho(p.x, p.z) < .5 : h.p.y < 1.5), corre = s > 4.4;
    som(h.fundo > .08 ? 'passoAgua' : F?.gelo ? 'passo' : F ? 'passoMadeira' : nv ? 'passoNeve' : areia ? 'passoAreia' : CAP === 4 || caminho(p.x, p.z) > .5 ? 'passoPedra' : 'passo', null, corre ? 1.5 : .8);
    if (h.fundo > .08) { b.copy(p).setY(h.p.y + h.fundo); J.E.solta(b, corre ? 6 : 3, { cor: ['#fff', '#bfeef6'], v: 1.6, up: 2, e: .14, g: 9, T: .5 }); J.E.anel(b, { r0: .1, r1: .7, T: .5, a: .4 }); return; }
    if (corre) { b.copy(p).setY(h.p.y + .05); J.E.solta(b, nv ? 3 : areia ? 3 : 1, { cor: nv ? '#fff' : areia ? '#f3d9a4' : U.molhado.value > .4 ? '#cfe6f2' : '#fff1d6', v: nv || areia ? 1 : .5, up: nv || areia ? 1.1 : .5, e: nv ? .2 : .3 + h.embalo * .12, T: .4 }); }
    if (!F && (nv || areia)) pegada(p, h.p.y, L === 'Left' ? 1 : -1, nv); };
  return { passo(dt, s) {
    const firme = h.noChao && !h.nada && !h.trilho && !h.montada && !h.morta && !(h.rola > 0) && h.tiro == null && !h.escondida; peso += ((firme ? 1 : 0) - peso) * Math.min(1, dt * (firme ? 14 : 30)); if (peso < .03) { for (const L in S) { S[L].d = 0; S[L].alto = true; } return; }
    P.raiz.updateMatrixWorld(true); let baixo = 0;
    for (const L in S) { const q0 = S[L]; O[L + 'Foot'].getWorldPosition(a); const y0 = a.y - h.p.y, G = chao(a.x, h.p.y + .12, a.z, 0, g, true), alvo = cl(G.y - h.p.y, -.34, .34); q0.d += (alvo - q0.d) * Math.min(1, dt * 18); baixo = Math.min(baixo, q0.d); q0.t += dt; (q0.p ??= V()).copy(a); O[L + 'ToeBase'].getWorldPosition(b); const y = Math.min(y0 - .055, b.y - h.p.y); q0.y = y;
      if (y > .075) q0.alto = true; else if (q0.alto && y < .045 && s > .7 && q0.t > .14 && firme) { q0.alto = false; q0.t = 0; b.lerp(a, .5); pisou(L, b, s); } }
    if (Math.abs(S.Left.d) + Math.abs(S.Right.d) < .03 || s > 9) return;
    P.corpo.position.y += baixo * peso; P.raiz.updateMatrixWorld(true); f.set(Math.sin(h.yaw), 0, Math.cos(h.yaw));
    for (const L in S) { const sobe = (S[L].d - baixo) * peso; const coxa = O[L + 'UpLeg'], perna = O[L + 'Leg'], pe = O[L + 'Foot']; coxa.getWorldPosition(a); perna.getWorldPosition(b); pe.getWorldPosition(c); pe.getWorldQuaternion(Q); const l1 = a.distanceTo(b), l2 = b.distanceTo(c); c.y += sobe; q.subVectors(c, a); const D = cl(q.length(), .05, (l1 + l2) * .998); q.normalize(); const co = cl((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1), si = Math.sqrt(1 - co * co); n.copy(f).addScaledVector(q, -f.dot(q)).normalize(); const alvo = c.clone(); mirar(coxa, perna, n.multiplyScalar(si).addScaledVector(q, co).clone()); perna.getWorldPosition(b); mirar(perna, pe, alvo.sub(b).clone());
      // a sola acompanha a ladeira quando está encostada
      if (!h.formaChao) { inclinacao(S[L].p.x, S[L].p.z, n); const k = cl(1 - S[L].y * 6, 0, 1) * peso; Q.premultiply(R.setFromUnitVectors(cima, b.set(n.x * k, 1 - (1 - n.y) * k, n.z * k).normalize())); } perna.getWorldQuaternion(P0).invert(); pe.quaternion.copy(P0.multiply(Q)); pe.updateWorldMatrix(false, true); } } };
}
