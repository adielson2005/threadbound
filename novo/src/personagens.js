// Brisa e Ravi: esqueleto, clipes e o que é feito por código por cima (mirar ossos, roupa de chita,
// lenço que voa, armas na mão ou nas costas).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { comum, estampas, GLSL_CONTRALUZ } from './materiais.js';
import { boneco } from './modelos.js';
const V = () => new THREE.Vector3(), a1 = V(), a2 = V(), a3 = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion();
export const ROUPAS = {
  lilas: { nome: 'Lilás de Aurélia', cor: null, sapato: null, lenco: '#ffc62e', preco: 0 },
  chita: { nome: 'Chita Vermelha', cor: '#d8203f', est: 1, esc: 2.6, sapato: '#ffc62e', lenco: '#2f9f6a', preco: 15 },
  mar: { nome: 'Renda do Mar', cor: '#1f83c4', est: 3, esc: 5, sapato: '#ffffff', lenco: '#ff7a5a', preco: 20 },
  junina: { nome: 'Noite de São João', cor: '#f0842a', est: 2, esc: 4.5, sapato: '#6b4aa0', lenco: '#6b4aa0', preco: 25 },
  ouro: { nome: 'Fio de Ouro', cor: '#f2b01e', est: 7, esc: 2.4, sapato: '#b3123b', lenco: '#b3123b', preco: -1 },
};
function materialCorpo(map, pele) {
  const u = { uRoupa: { value: new THREE.Color() }, uSapato: { value: new THREE.Color() }, uEst: { value: -1 }, uEscR: { value: 3 }, uSap: { value: 0 }, uDano: { value: 0 }, uContra: { value: 1.15 }, uSome: { value: 0 } };
  const m = comum(new THREE.MeshLambertMaterial({ map, side: pele ? THREE.FrontSide : THREE.DoubleSide }), s => { const e = estampas(); Object.assign(s.uniforms, u, { tCor: { value: e.cor }, tRel: { value: e.rel } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n varying vec3 vObj,vNb;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vObj=position*.01; vNb=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n precision highp sampler2DArray; uniform sampler2DArray tCor,tRel; uniform vec3 uRoupa,uSapato; uniform float uEst,uEscR,uSap,uDano,uContra,uSome; varying vec3 vObj,vNb;')
      .replace('#include <color_fragment>', `{ vec3 c=diffuseColor.rgb, s=sqrt(max(c,0.)); float lu=dot(s,vec3(.33));
        if(uEst>-.5){ float roupa=smoothstep(.015,.055,s.b-s.g)*smoothstep(-.03,.02,s.b-s.r)*smoothstep(.45,.62,lu); vec3 n=pow(abs(normalize(vNb)),vec3(4.)); n/=n.x+n.y+n.z; vec3 p=vObj*uEscR; vec4 e=texture(tCor,vec3(p.zy,uEst))*n.x+texture(tCor,vec3(p.xz,uEst))*n.y+texture(tCor,vec3(p.xy,uEst))*n.z; vec3 b=mix(sqrt(uRoupa),sqrt(e.rgb/max(e.a,.01)),e.a); b*=b; c=mix(c,b*pow(lu/.86,2.4),roupa);
          float sa=uSap*smoothstep(.10,.2,s.r-s.g)*smoothstep(.02,.08,s.b-s.g)*smoothstep(.4,.55,lu)*(1.-roupa); c=mix(c,uSapato*pow(lu/.7,2.),sa); }
        diffuseColor.rgb=c*1.06; }`)
      .replace('#include <opaque_fragment>', GLSL_CONTRALUZ + 'outgoingLight=mix(outgoingLight,vec3(1.3,1.1,.95),uDano);\n#include <opaque_fragment>'); }, 'corpo');
  m.userData = u; return m;
}
// vira o osso para que a ponta dele (filho) aponte para a direção (mundo), com peso p
export function mirar(osso, filho, dir, p = 1) {
  osso.getWorldPosition(a1); filho.getWorldPosition(a2); a2.sub(a1).normalize(); q1.setFromUnitVectors(a2, a3.copy(dir).normalize()); osso.getWorldQuaternion(q2); osso.parent.getWorldQuaternion(q3);
  q1.multiply(q2); q3.invert().multiply(q1); osso.quaternion.slerp(q3, p); osso.updateWorldMatrix(false, true);
}
export class Personagem {
  constructor(gltf, tex, heroina) {
    this.raiz = new THREE.Group(); this.corpo = gltf.scene; this.raiz.add(this.corpo); this.raiz.rotation.order = 'YXZ'; this.ossos = {}; this.trans = 0;
    tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = true; tex.anisotropy = 4;
    this.corpo.traverse(o => { if (o.isBone) this.ossos[o.name.replace('mixamorig', '')] = o; if (o.isSkinnedMesh) this.malha = o; });
    this.material = materialCorpo(tex, heroina); this.malha.material = this.material; this.malha.frustumCulled = false; this.malha.castShadow = this.malha.receiveShadow = true;
    this.mixer = new THREE.AnimationMixer(this.corpo); this.acoes = {}; for (const c of gltf.animations) { const a = this.acoes[c.name] = this.mixer.clipAction(c); a.play(); a.weight = 0; a.enabled = true; }
    this.pesos = {}; this.atual = null; this.camada = null;
    this.raiz.updateMatrixWorld(true); const cx = new THREE.Box3().setFromObject(this.malha); this.altura = heroina ? 1.7 : 1.85;
  }
  vestir(id) { const r = ROUPAS[id], u = this.material.userData; u.uEst.value = r.cor ? r.est : -1; if (r.cor) { u.uRoupa.value.set(r.cor); u.uSapato.value.set(r.sapato); u.uSap.value = 1; u.uEscR.value = r.esc; } else u.uSap.value = 0; this.lenco?.material.color.set(r.lenco); }
  // clipe que toca uma vez por cima da locomoção: de t0 a t1 (s), na velocidade v
  tocar(nome, { t0 = 0, t1 = null, v = 1, entra = .07, sai = .16, segura = false } = {}) { const a = this.acoes[nome]; if (!a) return; this.camada = { a, nome, t: t0, t0, t1: t1 ?? a.getClip().duration, v, entra, sai, p: this.camada?.nome === nome ? .5 : 0, segura, d: 0 }; }
  parar() { if (this.camada) { this.camada.fim = true; } }
  // alvo: {nome: peso} da locomoção
  animar(dt, alvo, ritmo = 1, lerp = 12) {
    const k = 1 - Math.exp(-lerp * dt); let soma = 0;
    for (const n in this.acoes) { const p = this.pesos[n] = (this.pesos[n] || 0) + ((alvo[n] || 0) - (this.pesos[n] || 0)) * k; soma += p; }
    const c = this.camada; let pc = 0; if (c) { c.t += dt * c.v; const fim = c.fim || (c.t >= c.t1 && !c.segura); c.t = Math.min(c.t, c.t1); c.p += ((fim ? 0 : 1) - c.p) * (1 - Math.exp(-dt / (fim ? c.sai : c.entra) * 3)); pc = c.p; if (fim && c.p < .02) this.camada = null; }
    for (const n in this.acoes) { const a = this.acoes[n]; let w = soma > .001 ? this.pesos[n] / soma * (1 - pc) : 0; a.timeScale = n === 'andar' || n === 'correr' ? ritmo : 1; if (c && this.camada && a === c.a) { a.timeScale = 0; a.time = Math.min(c.t, a.getClip().duration - .001); w = pc; } a.weight = w; a.enabled = w > .002; }
    this.mixer.update(dt); this.raiz.updateMatrixWorld(true);
  }
  prender(obj, osso, pos, rot, e = 1) { const o = this.ossos[osso]; this.raiz.updateMatrixWorld(true); const s = o.getWorldScale(V()).x; const g = new THREE.Group(); g.scale.setScalar(e / s); g.position.set(...pos).divideScalar(s); g.rotation.set(...rot); g.add(obj); o.add(g); return g; }
}
// lenço comprido no pescoço: corrente de pontos com peso, vento e arrasto
export class Lenco {
  constructor(cena, dono, cor = '#ffc62e', n = 8, comp = .13, larg = .13, lados = 2) {
    this.dono = dono; this.fitas = []; this.comp = comp; this.n = n; const mt = comum(new THREE.MeshLambertMaterial({ color: cor, side: THREE.DoubleSide }), null, 'lenco'); this.material = mt; dono.lenco = this;
    for (let l = 0; l < lados; l++) { const g = new THREE.BufferGeometry(), P = new Float32Array((n + 1) * 6), I = []; for (let i = 0; i < n; i++) { const o = i * 2; I.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((n + 1) * 6).fill(.57), 3)); g.setIndex(I); const m = new THREE.Mesh(g, mt); m.frustumCulled = false; m.castShadow = true; cena.add(m); this.fitas.push({ m, larg, lado: l ? 1 : -1, p: Array.from({ length: n + 1 }, V), v: Array.from({ length: n + 1 }, V), n: n - l * 2 }); }
    this.gola = new THREE.Mesh(new THREE.TorusGeometry(.082, .032, 8, 18), mt); this.gola.castShadow = true; dono.prender(this.gola, 'Neck', [0, .015, .012], [1.45, 0, 0]);
  }
  animar(dt, t) {
    const o = this.dono.ossos.Neck; o.getWorldPosition(a1); this.dono.raiz.getWorldQuaternion(q1);
    for (const f of this.fitas) { a2.set(f.lado * .035, -.01, -.1).applyQuaternion(q1).add(a1); f.p[0].copy(a2); if (f.p[1].distanceToSquared(a2) > 9) f.p.forEach((p, i) => p.copy(a2).y -= i * .1);
      for (let i = 1; i <= f.n; i++) { const p = f.p[i], v = f.v[i]; v.y -= 7 * dt; v.x += (Math.sin(t * 2.1 + i * .7 + f.lado) * 1.6 + 1.1) * dt; v.z += Math.cos(t * 1.7 + i * .6) * 1.4 * dt; v.multiplyScalar(Math.exp(-2.6 * dt)); a3.copy(p); p.addScaledVector(v, dt); const q = f.p[i - 1]; a2.copy(p).sub(q); const L = a2.length() || 1; p.copy(q).addScaledVector(a2, this.comp / L);
        a2.set(p.x - a1.x, 0, p.z - a1.z); const d = a2.length(); if (d < .2 && p.y < a1.y + .05) { a2.set(0, 0, -1).applyQuaternion(q1); p.addScaledVector(a2, .2 - d); } v.copy(p).sub(a3).divideScalar(Math.max(dt, .004)); if (v.lengthSq() > 200) v.setLength(14); }
      const P = f.m.geometry.attributes.position.array, N = f.m.geometry.attributes.normal.array; a2.set(1, 0, .15 * f.lado).applyQuaternion(q1); for (let i = 0; i <= this.n; i++) { const p = f.p[Math.min(i, f.n)], w = f.larg * (.38 + .62 * Math.min(1, i / f.n)) * .5; P[i * 6] = p.x - a2.x * w; P[i * 6 + 1] = p.y - a2.y * w; P[i * 6 + 2] = p.z - a2.z * w; P[i * 6 + 3] = p.x + a2.x * w; P[i * 6 + 4] = p.y + a2.y * w; P[i * 6 + 5] = p.z + a2.z * w; const o = f.p[Math.max(0, Math.min(i, f.n) - 1)], n = f.p[Math.min(i + 1, f.n)]; a3.copy(n).sub(o).cross(a2).normalize(); for (const k of [0, 3]) { N[i * 6 + k] = a3.x; N[i * 6 + k + 1] = a3.y; N[i * 6 + k + 2] = a3.z; } } f.m.geometry.attributes.position.needsUpdate = f.m.geometry.attributes.normal.needsUpdate = true; }
  }
}
export async function carregarPersonagens(ler, imagem) {
  const L = new GLTFLoader(), g = async (n, h) => { const [b, t] = await Promise.all([ler(n + '.glb', 'bin'), imagem(n + '_cor.jpg')]); return new Personagem(await L.parseAsync(b, ''), t, h); };
  return Promise.all([g('brisa', true), g('ravi', false)]);
}
