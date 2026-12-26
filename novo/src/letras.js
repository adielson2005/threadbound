// Letras do sertão: as placas da vila (apagadas até os nomes voltarem), as letras que voam no vento e
// as folhas do caderno da Zefa, tudo escrito com a letra do jogo.
import * as THREE from 'three';
import { comum, U } from './materiais.js';
const pincel = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }, textura = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const pronta = f => { f(); document.fonts?.load('60px Caneta').then(f).catch(() => { }); }; // pinta já e repinta quando a letra chegar
// placa pintada na parede: k = 0 só a mancha clara de onde a tinta saiu; k = 1, o nome inteiro
export function fazLetreiro(texto, larg) {
  const [c, g] = pincel(512, 96), t = textura(c); let k = 0;
  const pinta = () => { g.clearRect(0, 0, 512, 96); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '84px Caneta, cursive'; const e = Math.min(1, 470 / g.measureText(texto).width); g.save(); g.translate(256, 50); g.scale(e, 1); g.lineJoin = 'round'; g.globalAlpha = .34 * (1 - k); g.fillStyle = '#fff7e2'; g.fillText(texto, 0, 0); if (k > 0) { g.beginPath(); g.rect(-260 / e, -60, 520 / e * k, 120); g.clip(); g.globalAlpha = 1; g.strokeStyle = '#fff7e2'; g.lineWidth = 9; g.strokeText(texto, 0, 2); g.fillStyle = '#2b3f9a'; g.fillText(texto, 0, 2); } g.restore(); t.needsUpdate = true; };
  pronta(pinta); const m = comum(new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), null, 'folha'), o = new THREE.Mesh(new THREE.PlaneGeometry(larg, larg * 96 / 512), m); o.renderOrder = 1;
  return { o, texto, get k() { return k; }, escreve(v) { v = Math.max(0, Math.min(1, v)); if (v === k) return; k = v; pinta(); } };
}
// folha do caderno: papel encurvado, com o nome de quem ela guarda
export function fazFolha(nome) {
  const [c, g] = pincel(256, 336), t = textura(c);
  pronta(() => { g.fillStyle = '#fbf3df'; g.fillRect(0, 0, 256, 336); g.strokeStyle = '#a9bce8'; g.lineWidth = 2; for (let y = 66; y < 336; y += 38) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } g.strokeStyle = '#e2503c'; g.beginPath(); g.moveTo(34, 0); g.lineTo(34, 336); g.stroke(); g.fillStyle = '#2b49b8'; g.font = '96px Caneta, cursive'; const e = Math.min(1, 200 / g.measureText(nome).width); g.save(); g.translate(46, 100); g.scale(e, 1); g.fillText(nome, 0, 0); g.restore(); g.font = '34px Caneta, cursive'; g.globalAlpha = .75; ['nasceu aqui', 'mora aqui', 'gosta de vento', 'não esquecer'].forEach((s, i) => g.fillText(s, 46, 176 + i * 38)); g.globalAlpha = 1; t.needsUpdate = true; });
  const q = new THREE.PlaneGeometry(.95, 1.25, 6, 10), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(y * 3.2) * .12 + x * x * .22); } q.computeVertexNormals();
  const m = comum(new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide, emissive: '#fff', emissiveMap: t, emissiveIntensity: .35 }), null, 'folhaE'), o = new THREE.Mesh(q, m); o.castShadow = true; return o;
}
// uma nuvem de letras soltas no ar: um desenho só, cada letra num ponto
const ABC = 'NARABENTOILMZQUIDFV';
export function letrasSoltas(n, tam = .5) {
  const [c, g] = pincel(1024, 64), t = textura(c); pronta(() => { g.clearRect(0, 0, 1024, 64); g.font = '62px Caneta, cursive'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; for (let i = 0; i < 16; i++) g.fillText(ABC[i], 32 + i * 64, 34); t.needsUpdate = true; });
  const q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0], 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); q.setIndex([0, 1, 2, 0, 2, 3]); const P = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), K = new Float32Array(n * 2); for (let i = 0; i < n; i++) { K[i * 2] = i % 16; K[i * 2 + 1] = Math.random() * 6.28; } P.setUsage(THREE.DynamicDrawUsage); q.setAttribute('aP', P); q.setAttribute('aL', new THREE.InstancedBufferAttribute(K, 2)); q.instanceCount = n;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: U.tempo, m: { value: t }, c: { value: new THREE.Color('#2b49b8') }, e: { value: tam } }, vertexShader: 'attribute vec4 aP; attribute vec2 aL; uniform float t,e; varying vec2 u; void main(){ u=vec2((uv.x+aL.x)/16.,uv.y); float a=sin(t*1.7+aL.y)*.5; vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*position.xy; q.x*=cos(t*1.3+aL.y*2.)*.35+.75; vec4 v=viewMatrix*vec4(aP.xyz,1.); v.xy+=q*e*aP.w; gl_Position=projectionMatrix*v; }', fragmentShader: 'varying vec2 u; uniform sampler2D m; uniform vec3 c; void main(){ float a=texture2D(m,u).a; if(a<.05) discard; gl_FragColor=vec4(c,a);\n#include <colorspace_fragment>\n}' });
  const o = new THREE.Mesh(q, m); o.frustumCulled = false; o.renderOrder = 5; return { o, P, n, cor: m.uniforms.c.value, por(i, x, y, z, k) { P.setXYZW(i, x, y, z, k); }, manda() { P.needsUpdate = true; } };
}
