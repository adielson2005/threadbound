// Rosto vivo: olhos que piscam, olham e brilham, boca que fala, sobrancelhas. Tudo desenhado no
// shader (nítido de perto) sobre a superfície esculpida da cabeça.
import * as THREE from 'three';
import { comum, GLSL_CEL } from './materiais.js';
import { Boca } from './vozes.js';
// alturas na pose de origem do esqueleto (m)
export const ROSTOS = { // medidas da cabeça antes da escala de cartum (a escala vem com a malha)
  nara: { olho: [.074, 1.44, .066, .078], iris: '#e08a1e', pele: '#c08a70', cilio: 1, boca: [1.318, .062, .05], sob: ['#1c1024', 1.55, .042, .0095] },
  bento: { olho: [.076, 1.447, .068, .07], iris: '#a35a24', pele: '#b07c60', cilio: 0, boca: [1.322, .08, .06], sob: ['#1c1024', 1.54, .046, .013] },
  celeste: { olho: [.08, 1.44, .056, .058], iris: '#8a5226', pele: '#a87459', cilio: 1, boca: [1.31, .06, .046], sob: ['#efe9f5', 1.522, .04, .011] },
  jatoba: { olho: [.064, 1.47, .052, .054], iris: '#2f8fd0', pele: '#e6b698', cilio: 0, boca: [1.33, .05, .045], sob: ['#ffffff', 1.55, .05, .019] },
  noel: { olho: [.068, 1.462, .05, .053], iris: '#3f8f56', pele: '#d79a78', cilio: 0, boca: [1.318, .055, .046], sob: ['#ffffff', 1.527, .046, .016] },
  ravi: { olho: [.064, 1.632, .052, .058], iris: '#d8263f', pele: '#e3b99b', cilio: 0, boca: [1.532, .056, .044], sob: ['#1c1024', 1.708, .044, .0115], um: -1 },
};
const lisa = o => new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, ...o });
// olho de cartum: branco grande, risco grosso em volta, íris chapada com pupila e um brilho; a
// pálpebra corta reto e muda a expressão
const matOlho = u => comum(lisa(), s => { Object.assign(s.uniforms, u);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n attribute float aLado; varying vec2 vQ; varying float vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vQ=uv; vL=aLado;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
    varying vec2 vQ; varying float vL; uniform vec2 uOlhar; uniform float uPisca,uBravo,uRiso,uSusto,uCilio; uniform vec3 uIris,uPele; float gPele;
    float asa(vec2 p,vec2 a,vec2 b,float r0,float r1){ vec2 d=b-a; float t=clamp(dot(p-a,d)/dot(d,d),0.,1.); return length(p-a-d*t)-mix(r0,r1,t); }`)
    .replace('#include <color_fragment>', `{ vec2 q=vQ; float x=q.x*vL, px=fwidth(q.y)*.9+.004; vec3 tinta=vec3(.012,.005,.018);
      float r=pow(pow(abs(q.x),2.3)+pow(abs(q.y),2.3),1./2.3); float den=smoothstep(1.+px,1.-px,r), bo=mix(1.055,1.13,smoothstep(-.5,.35,q.y)), fora=smoothstep(bo+px,bo-px,r); vec3 beira=mix(uPele*.42,tinta,smoothstep(-.45,.2,q.y));
      vec2 o=uOlhar*vec2(.3,.22)+vec2(-vL*.14,-.12); float d=length((q-o)*vec2(1.,.9)), R=mix(.6,.34,uSusto);
      vec3 c=vec3(1.); c=mix(c,tinta,smoothstep(R+.07+px,R+.07-px,d)); c=mix(c,uIris,smoothstep(R+px,R-px,d)); c=mix(c,tinta,smoothstep(R*.56+px,R*.56-px,d)); c=mix(c,vec3(1.),smoothstep(.13+px,.13-px,length(q-o-vec2(-.13,.17))));
      float cima=mix(1.1-.3*(1.-uSusto)-max(uBravo,0.)*(.55-.5*x)-max(-uBravo,0.)*(.35+.4*x),-.72+.18*x*x,uPisca), baixo=-1.2+max(uRiso-.6,0.)*1.25*(1.-uPisca)-.22*x*x*smoothstep(.6,1.,uRiso);
      float pal=max(smoothstep(cima-px,cima+px,q.y),smoothstep(baixo+px,baixo-px,q.y)); float ris=max(smoothstep(.075+px,.075-px,abs(q.y-cima)),smoothstep(.06+px,.06-px,abs(q.y-baixo)));
      c=mix(c,uPele,pal); gPele=pal*den; c=mix(c,tinta,ris); gPele*=1.-ris; float tapa=max(smoothstep(cima-.02,cima+.1,q.y)*step(.001,1.-cima),smoothstep(baixo+.02,baixo-.08,q.y)*step(-1.1,baixo)); float tr=max(1.-den,0.); c=mix(c,beira,tr); gPele*=1.-tr;
      float ci=0.; if(uCilio>.5){ float f=1.-uPisca*1.7; ci=max(smoothstep(px,-px,asa(vec2(x,q.y),vec2(.9,.5*f),vec2(1.32,.78*f),.13,.02)),smoothstep(px,-px,asa(vec2(x,q.y),vec2(.62,.86*f),vec2(.92,1.24*f),.12,.02))); ci=max(ci,smoothstep(px,-px,asa(vec2(x,q.y),vec2(1.02,.12*f),vec2(1.34,.26*f),.1,.02))); }
      c=mix(c,tinta,ci*(1.-den)); gPele*=1.-ci*(1.-den); diffuseColor.rgb=c; diffuseColor.a=max(max(fora*(1.-tapa),ris*fora),ci); if(diffuseColor.a<.01) discard; }`)
    .replace('void main() {', GLSL_CEL + '\nvoid main() {').replace('#include <opaque_fragment>', 'outgoingLight=mix(diffuseColor.rgb*1.02,chapado(diffuseColor.rgb,reflectedLight.directDiffuse,normal),gPele);\n#include <opaque_fragment>'); }, 'olho');
const matBoca = u => { const m = comum(new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), s => { Object.assign(s.uniforms, u);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n varying vec2 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vQ=uv;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n varying vec2 vQ; uniform float uAbre,uRiso,uTorta,uLarga;')
    .replace('#include <color_fragment>', `{ vec2 q=vQ; float px=fwidth(q.y)*1.3+.006; float bico=max(-uLarga,0.), estica=max(uLarga,0.), uR=uRiso*(1.-.75*bico); float w=(.6+.2*uR-.2*uAbre*(1.-max(uR,0.)))*(1.-.44*bico+.16*estica); float x=q.x/w, k=1.-x*x; float yc=uR*.42*x*x-uR*.14+uTorta*.2*x; float s=sqrt(max(k,0.));
      float topo=yc+.03+uAbre*(.24+.12*bico)*s, fundo=yc-.03-uAbre*mix(.78,.62,max(uR,0.))*(1.-.22*estica-.15*bico)*s; float d=min(topo-q.y,q.y-fundo); float cap=step(0.,k);
      float dentro=smoothstep(-px,px,d-.02)*cap, labio=smoothstep(-px,px,d+.075)*smoothstep(-.14,-.06,k); float cov=smoothstep(.07+px,.07-px,abs(abs(q.x)-w)+max(abs(q.y-uR*.28-uTorta*.2*sign(x))-.09,0.)); labio=max(labio,cov*step(-.1,uR));
      vec3 c=mix(vec3(.34,.03,.06),vec3(.13,.0,.03),smoothstep(-.4,.2,q.y)); c=mix(c,vec3(.95,.36,.40),smoothstep(px,-px,length((q-vec2(0.,fundo+.05))*vec2(.9,1.15))-.34)); c=mix(c,vec3(1.,.98,.95),smoothstep(-px,px,q.y-(topo-.07-(.17+.14*estica)*uAbre))*smoothstep(.18,.32,uAbre)*(1.-.85*bico));
      diffuseColor.rgb=mix(vec3(.012,.005,.018),c,dentro*smoothstep(.04,.14,uAbre)); diffuseColor.a=labio; }`)
    .replace('#include <opaque_fragment>', 'outgoingLight=diffuseColor.rgb;\n#include <opaque_fragment>'); }, 'boca'); return m; };
const EMO = { // bravo, riso, susto, sobrancelha (altura), boca aberta
  neutro: [0, .55, 0, 0, 0], feliz: [0, 1, 0, .35, .45], bravo: [.85, -.35, 0, -.5, .12], susto: [0, -.1, 1, 1, .75], dor: [.55, -.7, .2, .3, .5], esforco: [.6, -.2, 0, -.3, .35], calmo: [0, .8, 0, .15, 0], triste: [-.45, -.7, 0, .5, 0], mau: [.6, .75, 0, -.25, 0] };
export class Rosto {
  constructor(P, id, geo, muda) { // geo: malha na pose de origem (cm); a primeira peça é a cabeça
    const c = this.c = { ...ROSTOS[id], ...muda }, [ke, y0, dy] = geo.userData.escala, Y = y => y0 + (y - y0) * ke - dy, h = P.repouso.Head, V3 = THREE.Vector3; this.P = P; const pos = geo.attributes.position.array, ix = geo.index.array.subarray(0, geo.userData.cabeca);
    const sup = (x, y) => { let m = -9; x *= 100; y *= 100; for (let i = 0; i < ix.length; i += 3) { const a = ix[i] * 3, b = ix[i + 1] * 3, d = ix[i + 2] * 3; if (pos[a + 2] < 2) continue; const x0 = pos[a] - x, y0 = pos[a + 1] - y, x1 = pos[b] - x, y1 = pos[b + 1] - y, x2 = pos[d] - x, y2 = pos[d + 1] - y; if (Math.abs(x0) > 12 || Math.abs(y0) > 12) continue; const u = x1 * y2 - x2 * y1, v = x2 * y0 - x0 * y2, w = x0 * y1 - x1 * y0, s = u + v + w; if ((u >= 0 && v >= 0 && w >= 0 || u <= 0 && v <= 0 && w <= 0) && s) m = Math.max(m, (u * pos[a + 2] + v * pos[b + 2] + w * pos[d + 2]) / s); } return m / 100; };
    const X = .005, [dx, ey, rx, ry] = c.olho.map((v, i) => i === 1 ? Y(v) : v * ke), oy = ey; const lados = c.um ? [c.um] : [-1, 1];
    this.u = { uOlhar: { value: new THREE.Vector2() }, uPisca: { value: 0 }, uBravo: { value: 0 }, uRiso: { value: .5 }, uSusto: { value: 0 }, uCilio: { value: c.cilio }, uIris: { value: new THREE.Color(c.iris) }, uPele: { value: new THREE.Color(c.pele) }, uAbre: { value: 0 }, uTorta: { value: 0 }, uLarga: { value: 0 } };
    const Po = [], T = [], La = [], I = [], n = 18; for (const l of lados) { const n0 = La.length; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = (i / n * 2 - 1) * 1.38, y = -1.15 + j / n * 2.7, r = x * x + y * y, px = X + l * dx + x * rx, py = oy + y * ry; let z = sup(px, py); if (z < 0) z = sup(X + l * dx + x * rx * .8, py); Po.push(px - h.x, py - h.y, z + .0016 + .004 * Math.max(0, 1 - r) - h.z); T.push(x, y); La.push(l); if (i < n && j < n) { const p = n0 + j * (n + 1) + i; I.push(p, p + 1, p + n + 2, p, p + n + 2, p + n + 1); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(Po, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setAttribute('aLado', new THREE.Float32BufferAttribute(La, 1)); g.setIndex(I); g.computeVertexNormals();
    const olhos = new THREE.Mesh(g, matOlho(this.u)); olhos.receiveShadow = true; olhos.renderOrder = 1;
    const [by, bw, bh] = c.boca.map((v, i) => i ? v * ke : Y(v)), G = new THREE.PlaneGeometry(2, 2, 10, 8), gp = G.attributes.position, gu = G.attributes.uv; for (let i = 0; i < gp.count; i++) { const x = gp.getX(i), y = gp.getY(i); gu.setXY(i, x, y); gp.setXYZ(i, X + x * bw - h.x, by + y * bh - h.y, sup(X + x * bw, by + y * bh) + .0035 - h.z); } G.computeVertexNormals(); const boca = new THREE.Mesh(G, matBoca(this.u)); boca.renderOrder = 1; this.boca = boca;
    const ms = comum(new THREE.MeshBasicMaterial({ color: c.sob[0] }), null, 'sob'); this.sob = lados.map(l => { const sy = Y(c.sob[1]), sw = c.sob[2] * ke, sr = c.sob[3] * ke, pts = [-1, -.35, .35, 1].map(k => { const x = X + l * (dx + k * sw); return new V3(l * k * sw, (1 - k * k) * .012, sup(x, sy) + .003 - sup(X + l * dx, sy)); }), cu = new THREE.CatmullRomCurve3(pts), tg = new THREE.TubeGeometry(cu, 14, sr, 8), tp = tg.attributes.position, m = new V3(); for (let a = 0; a <= 14; a++) { const w = a / 14, f = Math.sin(Math.PI * Math.min(1, w * 1.6 + .16)) ** .5 * (w > .52 ? 1 - ((w - .52) / .48) ** 1.6 * .93 : 1); cu.getPointAt(w, m); for (let b = 0; b <= 8; b++) { const i = a * 9 + b; tp.setXYZ(i, m.x + (tp.getX(i) - m.x) * f, m.y + (tp.getY(i) - m.y) * f, m.z + (tp.getZ(i) - m.z) * f * .55); } } const q = new THREE.Mesh(tg, ms); q.position.set(X + l * dx - h.x, sy - h.y, sup(X + l * dx, sy) - h.z); q.userData = { y: q.position.y, l }; return q; });
    const gr = this.grupo = new THREE.Group(); gr.add(olhos, boca, ...this.sob); P.prender(gr, 'Head', [0, 0, 0], [0, 0, 0], P.ossos.Head.getWorldScale(new V3()).x);
    this.emo = 'neutro'; this.tEmo = 0; this.v = [...EMO.neutro]; this.tp = 1 + Math.random() * 3; this.pisca = 0; this.tOlho = 0; this.alvoOlho = new THREE.Vector2(); this.fala = 0;
  }
  tirar() { this.grupo.parent?.removeFromParent(); this.grupo.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); }
  sentir(e, t = 1) { this.emo = e; this.tEmo = t; }
  animar(dt, t, base = 'neutro', olhar = null, falando = false) {
    const u = this.u; if (this.tEmo > 0 && (this.tEmo -= dt) <= 0) this.emo = null; const a = EMO[this.tEmo > 0 ? this.emo : base] || EMO.neutro, k = 1 - Math.exp(-14 * dt); for (let i = 0; i < 5; i++) this.v[i] += (a[i] - this.v[i]) * k;
    if ((this.tp -= dt) < 0) { this.pisca = 1; this.tp = Math.random() < .2 ? .22 : 1.6 + Math.random() * 3.4; } this.pisca = Math.max(0, this.pisca - dt * 6.5); u.uPisca.value = Math.sin(Math.min(1, this.pisca) * 3.1416) ** .7 * .999 || 0;
    if (olhar) this.alvoOlho.set(Math.max(-1, Math.min(1, olhar[0])), Math.max(-1, Math.min(1, olhar[1]))); else if ((this.tOlho -= dt) < 0) { this.tOlho = .7 + Math.random() * 2; this.alvoOlho.set((Math.random() - .5) * 1.1, (Math.random() - .4) * .5); } u.uOlhar.value.lerp(this.alvoOlho, 1 - Math.exp(-18 * dt));
    // com voz gravada, a boca segue o desenho de cada som; sem voz, abre e fecha no ritmo
    const voz = falando && Boca.dur > 0; this.voz = (this.voz || 0) + ((voz ? 1 : 0) - (this.voz || 0)) * (1 - Math.exp(-22 * dt)); this.fala += ((falando && !voz ? .35 + .5 * Math.abs(Math.sin(t * 13) * Math.sin(t * 7.3 + 1)) : 0) - this.fala) * (1 - Math.exp(-26 * dt));
    u.uBravo.value = this.v[0]; u.uRiso.value = this.v[1] * (1 - .35 * this.voz); u.uSusto.value = this.v[2]; const solto = Math.max(this.v[4], this.fala); u.uAbre.value = voz ? solto * (1 - this.voz) + Boca.abre * this.voz : solto * (1 - this.voz); u.uLarga.value = voz ? Boca.larga : u.uLarga.value * Math.exp(-12 * dt); const forca = voz ? Boca.forca : 0;
    for (const s of this.sob) { s.position.y = s.userData.y + this.v[3] * .026 + (voz ? forca * .011 : falando ? Math.sin(t * 5) * .003 : 0); s.rotation.z = s.userData.l * (this.v[0] * .5 - .17); }
  }
}
