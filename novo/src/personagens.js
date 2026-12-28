// Personagens: malha esculpida (dados/bonecos.bin) no esqueleto animado, clipes e o que é feito por
// código por cima (mirar ossos, cabelo que balança, rosto, roupas, lenço que voa, coisas na mão).
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { comum, contorno, materialPano } from './materiais.js';
import { Rosto, ROSTOS } from './rosto.js';
import { carregarPecas, LEVE, montar, NARA } from './pecas.js';
import { abre, versoes } from './malhas.js';
const EU = new THREE.Euler(), V = () => new THREE.Vector3(), a1 = V(), a2 = V(), a3 = V(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion();
let indice, buf; // malhas esculpidas
const SOMBRA = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
function malhaDe(id, esqueleto, leve) {
  const p = indice[id], g = new THREE.BufferGeometry(), { v: u8, v16: i16, i8, i: F } = abre(p, buf, 28), pos = new Float32Array(p.v * 3), nor = new Int8Array(p.v * 4), cor = new Uint8Array(p.v * 4), tec = new Uint8Array(p.v * 4), os = new Uint8Array(p.v * 4), pe = new Uint8Array(p.v * 4), mapa = p.ossos.map(n => esqueleto.bones.findIndex(b => b.name.replace('mixamorig', '') === n));
  for (let i = 0; i < p.v; i++) { for (let j = 0; j < 3; j++) pos[i * 3 + j] = i16[i * 14 + j] / 32767 * p.e * 100; for (let j = 0; j < 4; j++) { os[i * 4 + j] = mapa[u8[i * 28 + 20 + j]]; pe[i * 4 + j] = u8[i * 28 + 24 + j]; if (j < 3) nor[i * 4 + j] = i8[i * 28 + 8 + j]; cor[i * 4 + j] = u8[i * 28 + 12 + j]; tec[i * 4 + j] = u8[i * 28 + 16 + j]; } }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('aCor', new THREE.BufferAttribute(cor, 4, true)); g.setAttribute('aTec', new THREE.BufferAttribute(tec, 4, true));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(os, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(pe, 4, true)); g.setIndex(new THREE.BufferAttribute(leve ? F.slice(p.f[0]) : F, 1)); versoes(g, leve ? p.f.slice(1) : p.f, leve ? [p.erroL * 100] : [LEVE, p.erroL * 100]); g.userData.cabeca = leve && p.cab2 || p.cab; g.userData.escala = p.cabeca; return g;
}
// vira o osso para que a ponta dele (filho) aponte para a direção (mundo), com peso p
export function mirar(osso, filho, dir, p = 1) {
  osso.getWorldPosition(a1); filho.getWorldPosition(a2); a2.sub(a1).normalize(); q1.setFromUnitVectors(a2, a3.copy(dir).normalize()); osso.getWorldQuaternion(q2); osso.parent.getWorldQuaternion(q3);
  q1.multiply(q2); q3.invert().multiply(q1); osso.quaternion.slerp(q3, p); osso.updateWorldMatrix(false, true);
}
export class Personagem {
  constructor(gltf, id) {
    this.raiz = new THREE.Group(); this.corpo = gltf.scene; this.raiz.add(this.corpo); this.raiz.rotation.order = 'YXZ'; this.ossos = {}; this.trans = 0;
    this.corpo.traverse(o => { if (o.isBone) this.ossos[o.name.replace('mixamorig', '')] = o; if (o.isSkinnedMesh) this.malha = o; });
    this.id = id; const esq = this.malha.skeleton; this.repouso = {}; esq.bones.forEach((b, i) => { const e = esq.boneInverses[i].clone().invert().elements; this.repouso[b.name.replace('mixamorig', '')] = { x: e[12] / 100, y: e[13] / 100, z: e[14] / 100 }; }); this.malha.geometry = id === 'nara' ? montar(this.visual = { ...NARA }, esq) : malhaDe(id, esq); this.material = materialPano({ corpo: true }); this.malha.material = this.material; this.malha.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 90, 0), 135); this.malha.frustumCulled = true; this.malha.castShadow = this.malha.receiveShadow = true;
    this.malha.customDepthMaterial = SOMBRA; const c = this.contorno = new THREE.SkinnedMesh(this.malha.geometry, contorno(true)); c.position.copy(this.malha.position); c.quaternion.copy(this.malha.quaternion); c.scale.copy(this.malha.scale); c.bind(esq, this.malha.bindMatrix); c.boundingSphere = this.malha.boundingSphere; this.malha.parent.add(c);
    this.mixer = new THREE.AnimationMixer(this.corpo); this.acoes = {}; for (const c of gltf.animations) { const a = this.acoes[c.name] = this.mixer.clipAction(c); a.play(); a.weight = 0; a.enabled = true; }
    this.pesos = {}; this.atual = null; this.camada = null;
    this.mexidos = new Map(); this.alt = 1; this.raiz.updateMatrixWorld(true); this.rosto = new Rosto(this, id, this.malha.geometry); this.mola = [V(), V(), V()]; this.cabecaAnt = null;
  }
  // veste um visual feito de peças (ver pecas.js); o rosto só é refeito quando muda
  montar(L) {
    this.visual = L; const g = montar(L, this.malha.skeleton, this.leve), velha = this.malha.geometry; this.malha.geometry = this.contorno.geometry = g; velha.dispose(); this.material.userData.uEst.value = -1; this.alt = L.alt || 1;
    const k = [L.olho, L.tamOlho, L.cilio, L.pele, L.corSob || L.corCabelo, L.cab, L.sob].join(); if (k !== this.chaveRosto) { this.chaveRosto = k; const r = ROSTOS.nara, t = L.tamOlho || 1, [c, y, w, e] = r.sob; this.rosto?.tirar(); const p = this.raiz.scale.x; this.raiz.scale.setScalar(1); this.raiz.updateMatrixWorld(true); this.rosto = new Rosto(this, 'nara', g, { iris: L.olho || r.iris, pele: L.pele || r.pele, cilio: L.cilio ?? 1, olho: [r.olho[0], r.olho[1], r.olho[2] * t, r.olho[3] * t * (t < .9 ? .94 : 1)], sob: [L.corSob || c, y - (1 - t) * .06, w * (L.sob === 2 ? 1.12 : 1), e * (L.sob === 2 ? 1.7 : L.sob === 0 ? .7 : 1)] }); this.raiz.scale.setScalar(p); }
    if (this.lenco) { const v = !!L.lenco; for (const f of this.lenco.fitas) f.m.visible = v; this.lenco.gola.visible = v; if (v) { this.lenco.material.color.set(L.lenco); this.lenco.material.emissive.set(L.lenco); } }
  }
  // versão leve (menos triângulos) para celular fraco ou para quem está longe
  detalhe(leve) { if (!!this.leve === !!leve) return; this.leve = leve; this.chaveRosto = null; if (this.visual) this.montar(this.visual); else this.restaurar(); }
  restaurar() { const v = this.malha.geometry; this.malha.geometry = this.contorno.geometry = malhaDe(this.id, this.malha.skeleton, this.leve); v.dispose(); this.rosto.tirar(); const p = this.raiz.scale.x; this.raiz.scale.setScalar(1); this.raiz.updateMatrixWorld(true); this.rosto = new Rosto(this, this.id, this.malha.geometry); this.raiz.scale.setScalar(p); this.chaveRosto = null; this.alt = 1; }
  // clipe que toca uma vez por cima da locomoção: de t0 a t1 (s), na velocidade v
  // soma um giro por cima do clipe (desfeito no quadro seguinte, para não acumular)
  somar(osso, x, y = 0, z = 0) { const o = this.ossos[osso]; if (!o) return; if (!this.mexidos.has(o)) this.mexidos.set(o, o.quaternion.clone()); o.quaternion.multiply(q1.setFromEuler(EU.set(x, y, z))); }
  // cabelo: mola que fica para trás do movimento da cabeça
  cabelo(dt, t) { if (!this.ossos.CabeloC1) return; const o = this.ossos.Head; o.getWorldPosition(a1); if (!this.cabecaAnt || this.cabecaAnt.distanceToSquared(a1) > 4) this.cabecaAnt = a1.clone(); a2.copy(a1).sub(this.cabecaAnt).divideScalar(Math.max(dt, .004)); this.cabecaAnt.copy(a1); this.raiz.getWorldQuaternion(q2).invert(); a2.applyQuaternion(q2).clampLength(0, 16); a2.x += Math.sin(t * 1.3) * .5; a2.z += Math.sin(t * 1.7 + 1) * .4;
    const [p, v] = this.mola; for (const e of ['x', 'y', 'z']) { v[e] += ((a2[e] - p[e]) * 120 - v[e] * 9) * Math.min(dt, .033); p[e] += v[e] * Math.min(dt, .033); } const fx = Math.max(-.12, Math.min(.42, p.z * .036 - p.y * .03)), fz = Math.max(-.3, Math.min(.3, -p.x * .04)); for (const l of ['C', 'L', 'R']) for (let i = 1; i <= 3; i++) this.somar('Cabelo' + l + i, fx * (.5 + i * .3), 0, fz * (.5 + i * .3) + (l === 'L' ? 1 : l === 'R' ? -1 : 0) * Math.max(0, -p.y) * .02); }
  tocar(nome, { t0 = 0, t1 = null, v = 1, entra = .07, sai = .16, segura = false } = {}) { const a = this.acoes[nome]; if (!a) return; this.camada = { a, nome, t: t0, t0, t1: t1 ?? a.getClip().duration, v, entra, sai, p: this.camada?.nome === nome ? .5 : 0, segura, d: 0 }; }
  parar() { if (this.camada) { this.camada.fim = true; } }
  // alvo: {nome: peso} da locomoção
  animar(dt, alvo, ritmo = 1, lerp = 12) {
    for (const [o, q] of this.mexidos) o.quaternion.copy(q); this.mexidos.clear(); const k = 1 - Math.exp(-lerp * dt); let soma = 0;
    for (const n in this.acoes) { const p = this.pesos[n] = (this.pesos[n] || 0) + ((alvo[n] || 0) - (this.pesos[n] || 0)) * k; soma += p; }
    const c = this.camada; let pc = 0; if (c) { c.t += dt * c.v; const fim = c.fim || (c.t >= c.t1 && !c.segura); c.t = Math.min(c.t, c.t1); c.p += ((fim ? 0 : 1) - c.p) * (1 - Math.exp(-dt / (fim ? c.sai : c.entra) * 3)); pc = c.p; if (fim && c.p < .02) this.camada = null; }
    for (const n in this.acoes) { const a = this.acoes[n]; let w = soma > .001 ? this.pesos[n] / soma * (1 - pc) : 0; a.timeScale = n === 'andar' || n === 'correr' ? ritmo : 1; if (c && this.camada && a === c.a) { a.timeScale = 0; a.time = Math.min(c.t, a.getClip().duration - .001); w = pc; } a.weight = w; a.enabled = w > .002; }
    this.mixer.update(dt); this.aposClipe?.(dt); this.raiz.updateMatrixWorld(true); this.cabelo(dt, (this.tempo = (this.tempo || 0) + dt)); this.raiz.updateMatrixWorld(true);
  }
  prender(obj, osso, pos, rot, e = 1) { const o = this.ossos[osso]; this.raiz.updateMatrixWorld(true); const s = o.getWorldScale(V()).x; const g = new THREE.Group(); g.scale.setScalar(e / s); g.position.set(...pos).divideScalar(s); g.rotation.set(...rot); g.add(obj); o.add(g); return g; }
}
// lenço comprido no pescoço: corrente de pontos com peso, vento e arrasto
export class Lenco {
  constructor(cena, dono, cor = '#ffc62e', n = 8, comp = .13, larg = .13, lados = 2) {
    this.dono = dono; this.fitas = []; this.comp = comp; this.n = n; const mt = comum(new THREE.MeshLambertMaterial({ color: cor, emissive: cor, emissiveIntensity: .28, side: THREE.DoubleSide }), null, 'lenco'); this.material = mt; dono.lenco = this;
    for (let l = 0; l < lados; l++) { const g = new THREE.BufferGeometry(), P = new Float32Array((n + 1) * 6), I = []; for (let i = 0; i < n; i++) { const o = i * 2; I.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((n + 1) * 6).fill(.57), 3)); g.setIndex(I); const m = new THREE.Mesh(g, mt); m.frustumCulled = false; m.castShadow = true; cena.add(m); this.fitas.push({ m, larg, lado: l ? 1 : -1, p: Array.from({ length: n + 1 }, V), v: Array.from({ length: n + 1 }, V), n: n - l * 2 }); }
    this.gola = new THREE.Mesh(new THREE.TorusGeometry(.078, .03, 10, 22), mt); this.gola.castShadow = true; dono.prender(this.gola, 'Neck', [0, .015, .012], [1.45, 0, 0]);
  }
  animar(dt, t) {
    const o = this.dono.ossos.Neck; o.getWorldPosition(a1); this.dono.raiz.getWorldQuaternion(q1);
    for (const f of this.fitas) { a2.set(f.lado * .035, -.01, -.1).applyQuaternion(q1).add(a1); f.p[0].copy(a2); if (f.p[1].distanceToSquared(a2) > 9) f.p.forEach((p, i) => p.copy(a2).y -= i * .1);
      for (let i = 1; i <= f.n; i++) { const p = f.p[i], v = f.v[i]; v.y -= 7 * dt; v.x += (Math.sin(t * 2.1 + i * .7 + f.lado) * 1.6 + 1.1) * dt; v.z += Math.cos(t * 1.7 + i * .6) * 1.4 * dt; v.multiplyScalar(Math.exp(-2.6 * dt)); a3.copy(p); p.addScaledVector(v, dt); const q = f.p[i - 1]; a2.copy(p).sub(q); const L = a2.length() || 1; p.copy(q).addScaledVector(a2, this.comp / L);
        a2.set(p.x - a1.x, 0, p.z - a1.z); const d = a2.length(); if (d < .2 && p.y < a1.y + .05) { a2.set(0, 0, -1).applyQuaternion(q1); p.addScaledVector(a2, .2 - d); } v.copy(p).sub(a3).divideScalar(Math.max(dt, .004)); if (v.lengthSq() > 200) v.setLength(14); }
      const P = f.m.geometry.attributes.position.array, N = f.m.geometry.attributes.normal.array; a2.set(1, 0, .15 * f.lado).applyQuaternion(q1); for (let i = 0; i <= this.n; i++) { const p = f.p[Math.min(i, f.n)], w = f.larg * (.38 + .62 * Math.min(1, i / f.n)) * .5; P[i * 6] = p.x - a2.x * w; P[i * 6 + 1] = p.y - a2.y * w; P[i * 6 + 2] = p.z - a2.z * w; P[i * 6 + 3] = p.x + a2.x * w; P[i * 6 + 4] = p.y + a2.y * w; P[i * 6 + 5] = p.z + a2.z * w; const o = f.p[Math.max(0, Math.min(i, f.n) - 1)], n = f.p[Math.min(i + 1, f.n)]; a3.copy(n).sub(o).cross(a2).normalize(); for (const k of [0, 3]) { N[i * 6 + k] = a3.x; N[i * 6 + k + 1] = a3.y; N[i * 6 + k + 2] = a3.z; } } f.m.geometry.attributes.position.needsUpdate = f.m.geometry.attributes.normal.needsUpdate = true; }
  }
}
export async function carregarPersonagens(ler) {
  const [ix, b, eB, eR] = await Promise.all([ler('bonecos.json', 'json'), ler('bonecos.bin', 'bin'), ler('nara.glb', 'bin'), ler('ravi.glb', 'bin'), carregarPecas(ler)]); indice = ix; buf = b; const L = new GLTFLoader(), g = async (id, e) => new Personagem(await L.parseAsync(e.slice(0), ''), id), r = {};
  for (const id of ['nara', 'bento', 'celeste', 'jatoba', 'noel']) r[id] = await g(id, eB); r.ravi = await g('ravi', eR); r.novo = async (L, leve) => { const p = await g('nara', eB); p.leve = leve; p.montar(L); return p; }; return r;
}
