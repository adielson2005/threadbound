// Rosto vivo: olhos que piscam, olham e brilham, boca que fala, sobrancelhas. Tudo desenhado no
// shader (nítido de perto) sobre a superfície esculpida da cabeça.
import * as THREE from 'three';
import { comum } from './materiais.js';
// alturas na pose de origem do esqueleto (m)
const ROSTOS = {
  brisa: { olho: [.088, 1.438, .058, .07], iris: '#6b3416', luz: '#e39a3e', pele: '#9a5a36', cilio: 1, boca: [1.322, .062, .05], labio: '#b8394a', sob: ['#2a130d', 1.532, .044, .009] },
  bento: { olho: [.094, 1.455, .056, .066], iris: '#3a1d10', luz: '#a8642c', pele: '#8a4b2c', cilio: .2, boca: [1.338, .07, .055], labio: '#a83a38', sob: ['#2a1512', 1.545, .044, .011] },
  celeste: { olho: [.08, 1.44, .046, .054], iris: '#4a2a18', luz: '#b8763a', pele: '#7d4429', cilio: .7, boca: [1.322, .06, .045], labio: '#c23a4e', sob: ['#d8cfe6', 1.532, .044, .011] },
  tome: { olho: [.074, 1.462, .04, .046], iris: '#1f5a86', luz: '#6fc4ea', pele: '#dc9c74', cilio: .1, boca: [1.325, .058, .045], labio: '#9a4038', sob: ['#ffffff', 1.535, .05, .017] },
  ravi: { olho: [.07, 1.651, .05, .058], iris: '#7a0f24', luz: '#ff5a4d', pele: '#d9a27a', cilio: .6, boca: [1.545, .062, .048], labio: '#8a2a3a', sob: ['#1d1a2b', 1.733, .046, .012], um: -1 },
};
const matOlho = u => comum(new THREE.MeshLambertMaterial(), s => { Object.assign(s.uniforms, u);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n attribute float aLado; varying vec2 vQ; varying float vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vQ=uv; vL=aLado;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
    varying vec2 vQ; varying float vL; uniform vec2 uOlhar; uniform float uPisca,uBravo,uRiso,uSusto,uCilio; uniform vec3 uIris,uLuz,uPele; float gEm;`)
    .replace('#include <color_fragment>', `{ vec2 q=vQ; float r=length(q), px=fwidth(q.y)*1.2+.004; float dentro=-vL*q.x;
      vec2 o=uOlhar*vec2(.26,.2)+vec2(dentro*0.-vL*.05,0.); vec2 e=(q-o)*vec2(1.,.84); float d=length(e), R=mix(.62,.5,uSusto);
      vec3 c=vec3(1.,.985,.97)*mix(1.,.66,smoothstep(.25,.95,q.y))*mix(1.,.86,smoothstep(.7,1.,r));
      vec3 ir=mix(uIris,uLuz,smoothstep(.25,-.62,e.y)*.95); ir*=.82+.18*sin(atan(e.y,e.x)*26.)*smoothstep(.18,.5,d); ir=mix(ir,uIris*.22,smoothstep(R-.13,R-.02,d)); ir=mix(ir,vec3(.012,.006,.012),smoothstep(R*.52+px,R*.52-px,d)); ir*=mix(1.,.5,smoothstep(-.1,.7,q.y));
      c=mix(c,ir,smoothstep(R+px,R-px,d));
      float br=smoothstep(.17+px,.17-px,length(q-o-vec2(-.2,.27)))+smoothstep(.075+px,.075-px,length(q-o-vec2(.22,-.26)))*.8; c=mix(c,vec3(1.),min(br,1.)); gEm=min(br,1.);
      float cima=mix(1.02,-.6,uPisca)-.16*q.x*q.x*(1.-uPisca)-uBravo*(.34+.42*dentro)+uSusto*.1; float baixo=-1.05+uRiso*(.5-.25*q.x*q.x);
      float pal=max(smoothstep(cima-px,cima+px,q.y),smoothstep(baixo+px,baixo-px,q.y)); vec3 pe=uPele*mix(.8,1.06,smoothstep(-.6,.9,q.y)); 
      float linha=smoothstep(.11+.05*uCilio+px,.11+.05*uCilio-px,abs(q.y-cima-.03)); vec3 ci=vec3(.03,.012,.016); c=mix(c,pe,pal); gEm*=1.-pal; c=mix(c,ci,linha*step(r,1.));
      c=mix(c,ci,smoothstep(.86-.1*uCilio,.93-.06*uCilio,r)*smoothstep(-.15,.35,q.y)*(1.-uPisca)); diffuseColor.rgb=c; }`)
    .replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,diffuseColor.rgb,.3)+vec3(1.1)*gEm; { vec3 V=normalize(vViewPosition); float f=pow(1.-clamp(dot(normal,V),0.,1.),3.); outgoingLight+=vec3(.6,.78,1.)*f*.35*(1.-uPisca); }\n#include <opaque_fragment>'); }, 'olho');
const matBoca = u => { const m = comum(new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), s => { Object.assign(s.uniforms, u);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n varying vec2 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vQ=uv;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n varying vec2 vQ; uniform float uAbre,uRiso,uTorta; uniform vec3 uLabio;')
    .replace('#include <color_fragment>', `{ vec2 q=vQ; float px=fwidth(q.y)*1.3+.006; float w=.6+.2*uRiso-.2*uAbre*(1.-max(uRiso,0.)); float x=q.x/w, k=1.-x*x; float yc=uRiso*.42*x*x-uRiso*.14+uTorta*.2*x; float s=sqrt(max(k,0.));
      float topo=yc+.03+uAbre*.24*s, fundo=yc-.03-uAbre*mix(.78,.62,max(uRiso,0.))*s; float d=min(topo-q.y,q.y-fundo); float cap=step(0.,k);
      float dentro=smoothstep(-px,px,d-.05*s)*cap, labio=smoothstep(-px,px,d+.085*s+.01)*cap*smoothstep(0.,.1,k+.04);
      vec3 c=mix(vec3(.34,.03,.06),vec3(.13,.0,.03),smoothstep(-.4,.2,q.y)); c=mix(c,vec3(.95,.36,.40),smoothstep(px,-px,length((q-vec2(0.,fundo+.05))*vec2(.9,1.15))-.34)); c=mix(c,vec3(1.,.98,.95),smoothstep(-px,px,q.y-(topo-.07-.17*uAbre))*smoothstep(.18,.32,uAbre));
      diffuseColor.rgb=mix(uLabio,c,dentro*smoothstep(.04,.14,uAbre)); diffuseColor.a=labio; }`)
    .replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*.18;\n#include <opaque_fragment>'); }, 'boca'); return m; };
const EMO = { // bravo, riso, susto, sobrancelha (altura), boca aberta
  neutro: [0, .55, 0, 0, 0], feliz: [0, 1, 0, .35, .45], bravo: [.85, -.35, 0, -.5, .12], susto: [0, -.1, 1, 1, .75], dor: [.55, -.7, .2, .3, .5], esforco: [.6, -.2, 0, -.3, .35], calmo: [0, .8, 0, .15, 0], triste: [-.45, -.7, 0, .5, 0], mau: [.6, .75, 0, -.25, 0] };
export class Rosto {
  constructor(P, id, geo) { // geo: malha do corpo na pose de origem (cm)
    const c = this.c = ROSTOS[id], h = P.repouso.Head, V3 = THREE.Vector3; this.P = P; const pos = geo.attributes.position.array, ix = geo.index.array;
    const sup = (x, y) => { let m = -9; x *= 100; y *= 100; for (let i = 0; i < ix.length; i += 3) { const a = ix[i] * 3, b = ix[i + 1] * 3, d = ix[i + 2] * 3; if (pos[a + 2] < 2) continue; const x0 = pos[a] - x, y0 = pos[a + 1] - y, x1 = pos[b] - x, y1 = pos[b + 1] - y, x2 = pos[d] - x, y2 = pos[d + 1] - y; if (Math.abs(x0) > 8 || Math.abs(y0) > 8) continue; const u = x1 * y2 - x2 * y1, v = x2 * y0 - x0 * y2, w = x0 * y1 - x1 * y0, s = u + v + w; if ((u >= 0 && v >= 0 && w >= 0 || u <= 0 && v <= 0 && w <= 0) && s) m = Math.max(m, (u * pos[a + 2] + v * pos[b + 2] + w * pos[d + 2]) / s); } return m / 100; };
    const X = .005, [dx, oy, rx, ry] = c.olho; const lados = c.um ? [c.um] : [-1, 1];
    this.u = { uOlhar: { value: new THREE.Vector2() }, uPisca: { value: 0 }, uBravo: { value: 0 }, uRiso: { value: .5 }, uSusto: { value: 0 }, uCilio: { value: c.cilio }, uIris: { value: new THREE.Color(c.iris) }, uLuz: { value: new THREE.Color(c.luz) }, uPele: { value: new THREE.Color(c.pele) }, uAbre: { value: 0 }, uTorta: { value: 0 }, uLabio: { value: new THREE.Color(c.labio) } };
    const Po = [], N = [], T = [], La = [], I = []; for (const l of lados) { const z0 = sup(X + l * dx, oy) - rx * (c.um ? .08 : .3), vira = l * .3, cv = Math.cos(vira), sv = Math.sin(vira), n0 = Po.length / 3, A = 28, B = 6; for (let b = 0; b <= B; b++) for (let a = 0; a < A; a++) { const r = Math.sin(b / B * 1.5708), w = a / A * 6.2832, x = Math.cos(w) * r, y = Math.sin(w) * r, z = Math.sqrt(Math.max(0, 1 - r * r)), px = x * rx, pz = z * rx * .62; Po.push(X + l * dx + px * cv + pz * sv - h.x, oy + y * ry - h.y, z0 + pz * cv - px * sv - h.z); const nx = x / rx, nz = z / (rx * .62), n = new V3(nx * cv + nz * sv, y / ry, nz * cv - nx * sv).normalize(); N.push(n.x, n.y, n.z); T.push(x, y); La.push(l); if (b < B) { const p = n0 + b * A + a, q = n0 + b * A + (a + 1) % A; I.push(p, p + A, q, q, p + A, q + A); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Po, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('aLado', new THREE.Float32BufferAttribute(La, 1)); g.setIndex(I);
    const olhos = new THREE.Mesh(g, matOlho(this.u)); olhos.receiveShadow = true;
    const [by, bw, bh] = c.boca, G = new THREE.PlaneGeometry(2, 2, 10, 8), gp = G.attributes.position, gu = G.attributes.uv; for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), y = gp.getY(i); gu.setXY(i, x, y); gp.setXYZ(i, X + x * bw - h.x, by + y * bh - h.y, sup(X + x * bw, by + y * bh) + .0035 - h.z); } G.computeVertexNormals(); const boca = new THREE.Mesh(G, matBoca(this.u)); boca.renderOrder = 1; this.boca = boca;
    const ms = comum(new THREE.MeshLambertMaterial({ color: c.sob[0] }), null, 'sob'); this.sob = lados.map(l => { const [, sy, sw, sr] = c.sob, pts = [-1, -.35, .35, 1].map(k => { const x = X + l * (dx + k * sw); return new V3(l * k * sw, (1 - k * k) * .012, sup(x, sy) + .003 - sup(X + l * dx, sy)); }), q = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, sr, 6), ms); q.scale.y = 1; const s = new THREE.Mesh(new THREE.SphereGeometry(sr, 6, 5), ms); s.position.copy(pts[0]); const f = s.clone(); f.position.copy(pts[3]); q.add(s, f); q.position.set(X + l * dx - h.x, sy - h.y, sup(X + l * dx, sy) - h.z); q.userData = { y: q.position.y, l }; return q; });
    const gr = new THREE.Group(); gr.add(olhos, boca, ...this.sob); P.prender(gr, 'Head', [0, 0, 0], [0, 0, 0]);
    this.emo = 'neutro'; this.tEmo = 0; this.v = [...EMO.neutro]; this.tp = 1 + Math.random() * 3; this.pisca = 0; this.tOlho = 0; this.alvoOlho = new THREE.Vector2(); this.fala = 0;
  }
  sentir(e, t = 1) { this.emo = e; this.tEmo = t; }
  animar(dt, t, base = 'neutro', olhar = null, falando = false) {
    const u = this.u; if (this.tEmo > 0 && (this.tEmo -= dt) <= 0) this.emo = null; const a = EMO[this.tEmo > 0 ? this.emo : base] || EMO.neutro, k = 1 - Math.exp(-14 * dt); for (let i = 0; i < 5; i++) this.v[i] += (a[i] - this.v[i]) * k;
    if ((this.tp -= dt) < 0) { this.pisca = 1; this.tp = Math.random() < .2 ? .22 : 1.6 + Math.random() * 3.4; } this.pisca = Math.max(0, this.pisca - dt * 6.5); u.uPisca.value = Math.sin(Math.min(1, this.pisca) * 3.1416) ** .7 * .999 || 0;
    if (olhar) this.alvoOlho.set(Math.max(-1, Math.min(1, olhar[0])), Math.max(-1, Math.min(1, olhar[1]))); else if ((this.tOlho -= dt) < 0) { this.tOlho = .7 + Math.random() * 2; this.alvoOlho.set((Math.random() - .5) * 1.1, (Math.random() - .4) * .5); } u.uOlhar.value.lerp(this.alvoOlho, 1 - Math.exp(-18 * dt));
    this.fala += ((falando ? .35 + .5 * Math.abs(Math.sin(t * 13) * Math.sin(t * 7.3 + 1)) : 0) - this.fala) * (1 - Math.exp(-26 * dt));
    u.uBravo.value = this.v[0]; u.uRiso.value = this.v[1]; u.uSusto.value = this.v[2]; u.uAbre.value = Math.max(this.v[4], this.fala);
    for (const s of this.sob) { s.position.y = s.userData.y + this.v[3] * .016 + (falando ? Math.sin(t * 5) * .003 : 0); s.rotation.z = s.userData.l * (this.v[0] * .5 - .17); }
  }
}
