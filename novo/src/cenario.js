// O mundo visível: terreno macio em manchas de cor, mar, céu, grama, árvores e as construções.
import * as THREE from 'three';
import { X0, Z0, LARG, PROF, CEL, NX, NZ, H, altura, caminho, ruido, fbm, inclinacao, LUGAR, noPiso } from './mapa.js';
import { U, comum, estampas, GLSL_CONTRALUZ, materialPano } from './materiais.js';
import { instancias, boneco, bonecoTinta, geometria, riscar, PANO } from './modelos.js';
import { cilindro as cil, caixa as cai, ventos, formas, remover } from './fisica.js';
import { solido, solidosDe, solidoBoneco } from './casca.js';
// para a heroína vale a malha do objeto; a forma simples serve aos inimigos, à câmera e de reserva
const cilindro = (x, z, r, y0, y1, o) => cil(x, z, r, y0, y1, { fina: true, ...o }), caixa = (x, z, mx, mz, ry, y0, y1, o) => cai(x, z, mx, mz, ry, y0, y1, { fina: true, ...o });
const VAZA = new Set(['cerca', 'poste', 'placa', 'tronco', 'coqueiro']);
import { naObra } from './brinquedos.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
let sem = 11; export const rnd = (a = 0, b = 1) => { sem = (sem * 16807) % 2147483647; return a + (b - a) * sem / 2147483647; };
let texAlt, texRuido;
function texturas() {
  const d = new Uint16Array(NX * NZ * 4), F = THREE.DataUtils.toHalfFloat, n = V(0, 0, 0);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i, x = X0 + i * CEL, z = Z0 + j * CEL, h = H[k], c = caminho(x, z), ny = inclinacao(x, z, n).y;
    const g = h > 1.7 && ny > .82 && !noPiso(x, z) ? Math.max(0, 1 - c * 1.6) * Math.min(1, (h - 1.7) / .8) * Math.min(1, (ny - .82) / .06) : 0; d.set([F(h), F(c), F(g), F(ny)], k * 4); }
  texAlt = new THREE.DataTexture(d, NX, NZ, THREE.RGBAFormat, THREE.HalfFloatType); texAlt.minFilter = texAlt.magFilter = THREE.LinearFilter; texAlt.needsUpdate = true;
  const N = 128, r = new Uint8Array(N * N * 4), R = (x, y, f) => { const u = x / N * f, v = y / N * f, h = (i, j) => { const s = Math.sin(((i % f + f) % f) * 127.1 + ((j % f + f) % f) * 311.7 + f) * 43758.5; return s - Math.floor(s); }, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b); return (h(i, j) * (1 - s) + h(i + 1, j) * s) * (1 - t) + (h(i, j + 1) * (1 - s) + h(i + 1, j + 1) * s) * t; };
  const A = (x, y) => R(x, y, 4) * .5 + R(x, y, 8) * .27 + R(x, y, 16) * .15 + R(x, y, 32) * .08;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = A(x, y), dx = A((x + 1) % N, y) - A((x + N - 1) % N, y), dy = A(x, (y + 1) % N) - A(x, (y + N - 1) % N); r.set([a * 255, 128 + dx * 900, 128 + dy * 900, R(x, y, 64) * 255], (y * N + x) * 4); }
  texRuido = new THREE.DataTexture(r, N, N); texRuido.wrapS = texRuido.wrapT = THREE.RepeatWrapping; texRuido.minFilter = THREE.LinearMipmapLinearFilter; texRuido.magFilter = THREE.LinearFilter; texRuido.generateMipmaps = true; texRuido.needsUpdate = true; U.ruido.value = texRuido;
}
const n1 = v => v.toFixed(1);
// cor do chão: a mesma conta serve ao terreno e às folhas de grama, que nascem da cor de baixo
const GLSL_CHAO = `
 float lgN(vec2 p){ return length(p-vec2(${n1(LUGAR.natal[0])},${n1(LUGAR.natal[1])})); } float lgE(vec2 p){ return length(p-vec2(${n1(LUGAR.enigmas[0])},${n1(LUGAR.enigmas[1])})); }
 float neve(vec2 p,float r){ return smoothstep(25.,22.5,lgN(p)+(r-.5)*7.); }
 vec3 corGrama(float n,vec2 p){ vec3 g=mix(vec3(.13,.35,.12),vec3(.22,.47,.12),smoothstep(.36,.41,n)); g=mix(g,vec3(.37,.58,.14),smoothstep(.49,.54,n)); g=mix(g,vec3(.54,.66,.18),smoothstep(.62,.67,n)); float e=smoothstep(26.,23.,lgE(p)); return mix(g,vec3(.10,.40,.38)*(.55+n)+vec3(.10,.02,.10)*smoothstep(.5,.6,n),e*.8); }`;
const LIM = `vec2((X-${X0.toFixed(1)}+${(CEL / 2).toFixed(2)})/${(NX * CEL).toFixed(3)},(Z-${Z0.toFixed(1)}+${(CEL / 2).toFixed(2)})/${(NZ * CEL).toFixed(3)})`, uvAlt = (x, z) => LIM.replace('X', x).replace('Z', z).replace(/--/g, '+');

function terreno(cena) {
  const g = new THREE.BufferGeometry(), P = new Float32Array(NX * NZ * 3), N = new Float32Array(NX * NZ * 3), n = V(0, 0, 0);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const k = j * NX + i, x = X0 + i * CEL, z = Z0 + j * CEL; P.set([x, H[k], z], k * 3); inclinacao(x, z, n); N.set([n.x, n.y, n.z], k * 3); }
  const m = comum(new THREE.MeshLambertMaterial(), s => { const e = estampas(); Object.assign(s.uniforms, { tCor: { value: e.cor }, tRel: { value: e.rel }, tRuido: { value: texRuido }, tAlt: { value: texAlt }, uContra: { value: .35 } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n varying vec3 vP; varying vec3 vNo;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vP=position; vNo=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      precision highp sampler2DArray; uniform sampler2DArray tCor,tRel; uniform sampler2D tRuido,tAlt; uniform float uContra,uTempo; varying vec3 vP; varying vec3 vNo; vec3 gN; ${GLSL_CHAO}
      float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5); }`)
      .replace('#include <color_fragment>', `{
      vec4 R1=texture2D(tRuido,vP.xz*.021), R2=texture2D(tRuido,vP.xz*.13); vec4 A=texture2D(tAlt,${uvAlt('vP.x', 'vP.z')});
      float n=R1.r+(R2.r-.5)*.1; vec3 gr=corGrama(n,vP.xz); // manchas de cor soltas, sem grade
      vec3 re=(texture(tRel,vec3(vP.xz*.55,8.)).xyz-vec3(.502,.502,.627))*.3; 
      gr*=(.80+.42*R2.r)*(1.+re.z*.9); gr*=1.-.22*smoothstep(.55,.35,texture2D(tRuido,vP.xz*.31).r); // moitas mais escuras

      vec3 cor=gr; 
      vec3 areia=mix(vec3(.96,.75,.44),vec3(1.,.86,.60),smoothstep(.4,.6,R1.r))*(.86+.28*R2.r); areia*=1.-.1*smoothstep(.35,.65,sin((vP.x+vP.z*.4+R1.r*9.)*2.6)*.5+.5);
      float hh=vP.y+(R2.r-.5)*.9; cor=mix(areia,cor,smoothstep(1.45,1.8,hh));
      vec4 pd=texture(tCor,vec3(vP.xz*.2,9.)); vec3 pr=texture(tRel,vec3(vP.xz*.2,9.)).xyz-vec3(.502,.502,.627); vec3 trilha=mix(sqrt(vec3(.86,.62,.42)),sqrt(pd.rgb/max(pd.a,.01)),pd.a); trilha*=trilha*(1.+pr.z)*(.85+.3*R2.r);
      float bo=A.g+(R2.r-.5)*.3+(texture2D(tRuido,vP.xz*.5).r-.5)*.16, cm=smoothstep(.38,.5,bo); cor=mix(cor,vec3(.42,.30,.17)*(.8+.4*R2.r),smoothstep(.2,.4,bo)*.75*step(1.4,vP.y)); trilha=mix(trilha,cor*1.1,.35*smoothstep(.62,.72,R2.r)); cor=mix(cor,trilha,cm); re=mix(re,pr*1.25,cm);
      float nv=neve(vP.xz,R2.r)*smoothstep(1.2,1.9,hh); float on=sin(vP.x*.55+vP.z*.95+R1.r*9.)*.5+.5; vec3 cn=mix(vec3(.70,.84,1.),vec3(1.,.985,.95),smoothstep(.30,.62,R1.r*.62+on*.26+(R2.r-.5)*.35)); cor=mix(cor,cn,nv*(1.-cm*.72)); re*=1.-nv*.6; float brN=step(.93,texture2D(tRuido,vP.xz*1.7).a)*nv;
      // barranco: camadas de terra empilhadas
      float ing=smoothstep(.80,.70,vNo.y); float cy=vP.y*1.15+(R1.r-.5)*2.2, fa=floor(cy), fr=fract(cy); float kk=h1(vec2(fa,3.)); vec3 b1=kk<.25?vec3(.70,.42,.28):kk<.5?vec3(.80,.58,.38):kk<.75?vec3(.60,.35,.26):vec3(.86,.70,.50);
      b1*=(.62+.45*smoothstep(0.,.5,fr))*(.85+.3*R2.r); 
      b1=mix(b1,vec3(.62,.74,.92)*(.6+.5*fr),smoothstep(26.,24.,lgN(vP.xz))*.7); b1=mix(b1,vec3(.45,.40,.62)*(.6+.5*fr),smoothstep(26.,24.,lgE(vP.xz))*.6); cor=mix(cor,b1,ing); cor=mix(cor,gr*.8,ing*smoothstep(.62,.72,R2.r+.25*fr)*.55*(1.-nv)*step(1.6,vP.y)); re*=1.-ing; cor+=brN*(1.-ing)*.5; float molhado=smoothstep(.75,.1,vP.y); cor*=mix(1.,.62,molhado); gN=vec3(re.x,0.,re.y)*(1.-molhado);
      diffuseColor.rgb=cor; }`)
      .replace('#include <normal_fragment_maps>', 'normal=normalize(normal+(viewMatrix*vec4(gN,0.)).xyz*.8);')
      .replace('#include <opaque_fragment>', GLSL_CONTRALUZ + '\n#include <opaque_fragment>'); }, 'terreno');
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  // em ladrilhos, para não desenhar o que está fora da tela; fundo do mar longe da praia não entra
  const Q = 34; for (let a = 0; a < NZ - 1; a += Q) for (let b = 0; b < NX - 1; b += Q) { const I = []; for (let j = a; j < Math.min(a + Q, NZ - 1); j++) for (let i = b; i < Math.min(b + Q, NX - 1); i++) { const k = j * NX + i; if (Math.max(H[k], H[k + 1], H[k + NX], H[k + NX + 1]) < -5.5) continue; I.push(k, k + NX, k + 1, k + 1, k + NX, k + NX + 1); }
    if (!I.length) continue; const t = new THREE.BufferGeometry(); t.setAttribute('position', g.attributes.position); t.setAttribute('normal', g.attributes.normal); t.setIndex(I); const cx = X0 + (b + Q / 2) * CEL, cz = Z0 + (a + Q / 2) * CEL; t.boundingSphere = new THREE.Sphere(V(cx, 3, cz), Q * CEL * .8); const o = new THREE.Mesh(t, m); o.receiveShadow = true; o.castShadow = false; cena.add(o); }
}

function mar(cena, reflexo) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, defines: reflexo ? { REFLEXO: 1 } : {}, uniforms: { uTempo: U.tempo, uSol: U.sol, tRuido: { value: texRuido }, tAlt: { value: texAlt }, fogColor: U.corNevoa, uNevoaSol: U.corNevoaSol, fogDensity: U.densidade },
    vertexShader: `varying vec3 vP; uniform float uTempo; void main(){ vec4 p=modelMatrix*vec4(position,1.); float d=length(p.xz-cameraPosition.xz); p.y+=(sin(p.x*.13+uTempo*.9)+sin(p.z*.17-uTempo*.7))*.09*smoothstep(90.,10.,d); vP=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }`,
    fragmentShader: `varying vec3 vP; uniform float uTempo,fogDensity; uniform vec3 uSol,fogColor,uNevoaSol; uniform sampler2D tRuido,tAlt; ${GLSL_CHAO}
      float alt(vec2 p){ vec2 q=${uvAlt('p.x', 'p.y')}; return (q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)?texture2D(tAlt,q).r:-8.; }
      void main(){ vec2 u=${uvAlt('vP.x', 'vP.z')}; float h=(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)?texture2D(tAlt,u).r:-8.; vec3 v=cameraPosition-vP; float d=length(v); v/=d;
      vec4 a=texture2D(tRuido,vP.xz*.045+uTempo*vec2(.012,.008)), b=texture2D(tRuido,vP.xz*.11-uTempo*vec2(.016,-.011)); vec2 g=(a.gb+b.gb-1.); vec3 n=normalize(vec3(g.x,2.1+d*.02,g.y));
      float prof=clamp(-h+vP.y,0.,8.); vec3 raso=vec3(.38,.86,.74),medio=vec3(.06,.55,.62),fundo=vec3(.02,.25,.46); vec3 c=mix(raso,medio,smoothstep(.2,2.6,prof)); c=mix(c,fundo,smoothstep(2.,7.5,prof));
      float cau=smoothstep(.10,.0,abs(texture2D(tRuido,vP.xz*.09+uTempo*.02).r-texture2D(tRuido,vP.xz*.09-uTempo*.017+.4).r)); c+=vec3(.6,1.,.85)*cau*.34*smoothstep(4.5,.3,prof); c*=.9+.22*smoothstep(.35,.65,texture2D(tRuido,vP.xz*.012+uTempo*.001).r);
      float fr=pow(1.-max(dot(n,v),0.),4.); vec3 rf=reflect(-v,n); vec3 ceu=mix(vec3(.66,.90,1.),vec3(.16,.50,.92),clamp(rf.y*1.6,0.,1.)); { vec2 pn=rf.xz/(max(rf.y,.02)+.16); ceu=mix(ceu,vec3(1.),smoothstep(.5,.62,texture2D(tRuido,pn*.085+uTempo*vec2(.0016,.0006)).r)*.55*smoothstep(.02,.2,rf.y)); }
      #ifdef REFLEXO
      { rf.y=abs(rf.y)+.02; rf=normalize(rf); float t=1.2; for(int i=0;i<11;i++){ vec3 q=vP+rf*t; float hq=alt(q.xz); if(hq>q.y){ vec3 k=hq>2.6?corGrama(texture2D(tRuido,q.xz*.021).r,q.xz)*.8:vec3(.75,.55,.38); k=mix(k,vec3(.62,.42,.30),smoothstep(1.2,3.,hq-q.y)); k=mix(k,vec3(.85,.93,1.),neve(q.xz,.5)); ceu=mix(k*.9,ceu,smoothstep(20.,75.,t)); fr=max(fr,.3); break; } t*=1.46; } }
      #endif
      c=mix(c,ceu,fr*.8+.07);
      vec3 hv=normalize(v+uSol); float s=pow(max(dot(n,hv),0.),420.)+step(.84,b.a)*pow(max(dot(n,hv),0.),60.)*1.9; c+=vec3(1.,.88,.62)*s*2.6;
      // espuma de renda: duas barras de semicírculos que vão e vêm na praia
      float al=1.; { float o=prof+(a.r-.5)*.55; float t=uTempo*.24; float e=0.; for(int i=0;i<3;i++){ float f=fract(t+float(i)/3.); float l=(1.-f)*1.7; float w=.05+.05*f; float x=(vP.x+vP.z*.8)*1.3; float bico=abs(sin(x*1.6+float(i)))*.16; float dd=o-l+bico; e+=smoothstep(w,.0,abs(dd))*sin(f*3.14159); e+=smoothstep(.02,.0,abs(dd-.17))*.5*step(.35,fract(x))*sin(f*3.14159); } e+=smoothstep(.16,.02,o); c=mix(c,vec3(1.,.98,.94),clamp(e,0.,.92)*step(h,2.)); al=smoothstep(.0,.55,prof)*.88+.1; al=max(al,clamp(e,0.,.95)); al=mix(al,1.,smoothstep(2.,6.,prof)); }
      float fF=1.-exp(-pow(max(d-18.,0.)*fogDensity*.62,1.25)); float sF=pow(max(dot(-v,uSol),0.),5.); c=mix(c,mix(fogColor,uNevoaSol,sF*.75),min(fF,.97));
      gl_FragColor=vec4(c,al);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
  const g = new THREE.PlaneGeometry(1400, 1400, 90, 90).rotateX(-Math.PI / 2), o = new THREE.Mesh(g, m); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / 700, z = p.getZ(i) / 700; p.setX(i, x * Math.abs(x) * 700); p.setZ(i, z * Math.abs(z) * 700); }
  o.frustumCulled = false; o.renderOrder = 2; cena.add(o); return o;
}

function ceu(cena) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { uSol: U.sol, uTempo: U.tempo, tRuido: { value: texRuido }, fogColor: U.corNevoa, uNevoaSol: U.corNevoaSol, uTinta: U.tinta },
    vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform vec3 uSol,fogColor,uNevoaSol; uniform float uTempo,uTinta; uniform sampler2D tRuido;
      float N(vec2 p){ return texture2D(tRuido,p).r; }
      void main(){ vec3 d=normalize(vD); float y=max(d.y,0.); float s=max(dot(d,uSol),0.);
      vec3 alto=mix(vec3(.07,.31,.72),vec3(.16,.09,.30),uTinta), meio=mix(vec3(.28,.64,.90),vec3(.62,.22,.36),uTinta); vec3 c=mix(meio,alto,smoothstep(.12,.75,y)); c=mix(mix(fogColor,uNevoaSol,pow(s,5.)*.75),c,smoothstep(0.,.26,y));
      c+=vec3(1.,.8,.5)*(pow(s,900.)*7.+pow(s,60.)*.35+pow(s,8.)*.12);
      if(d.y>.01){ // nuvens de algodão, com barriga lilás e borda acesa
        vec2 p=d.xz/(d.y+.2), w=uTempo*vec2(.0016,.0006), l=normalize(uSol.xz)*.34;
        #define NU(q) (N((q)*.074+w)*.60+N((q)*.21+w*1.6)*.27+N((q)*.55-w)*.16)
        float a=NU(p), b=NU(p+l); float n=smoothstep(.515,.565,a); float luz=clamp(.55+(a-b)*4.6+(.62-a)*1.6,0.,1.); luz=mix(luz,smoothstep(.36,.52,luz),.55); vec3 nu=mix(mix(vec3(.62,.74,.98),vec3(.40,.22,.42),uTinta),mix(vec3(1.12,1.06,.98),vec3(1.0,.62,.5),uTinta),luz); nu+=vec3(1.,.8,.55)*pow(s,6.)*.35; c=mix(c,nu,n*smoothstep(.02,.16,d.y)*.95); }
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 20), m); o.frustumCulled = false; o.renderOrder = -10; cena.add(o);
}

// grama e flores: uma malha que anda com a heroína; a placa de vídeo lê a altura do mapa
function tufos(cena, n, raio, flores) {
  const g = new THREE.InstancedBufferGeometry(), P = [], C = [];
  if (!flores) for (let i = 0; i < 5; i++) { const a = i * 1.257 + .3, r = .13, x = Math.cos(a) * r, z = Math.sin(a) * r, w = .05, dx = -Math.sin(a) * w, dz = Math.cos(a) * w, h = .75 + (i % 3) * .16, cx = Math.cos(a) * .16, cz = Math.sin(a) * .16; P.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + dx * .8 + cx * .35, h * .55, z + dz * .8 + cz * .35, x - dx, 0, z - dz, x + dx * .8 + cx * .35, h * .55, z + dz * .8 + cz * .35, x - dx * .8 + cx * .35, h * .55, z - dz * .8 + cz * .35, x - dx * .8 + cx * .35, h * .55, z - dz * .8 + cz * .35, x + dx * .8 + cx * .35, h * .55, z + dz * .8 + cz * .35, x + cx, h, z + cz); C.push(0, 0, .55, 0, .55, .55, .55, .55, 1); }
  else { P.push(-.012, 0, 0, .012, 0, 0, 0, .52, 0); C.push(0, 0, 0); for (let i = 0; i < 6; i++) { const a = i * 1.047, b = a + .5, c = a - .5, r = .13; P.push(0, .5, 0, Math.cos(c) * r, .55, Math.sin(c) * r, Math.cos(a) * r * 1.35, .57, Math.sin(a) * r * 1.35, 0, .5, 0, Math.cos(a) * r * 1.35, .57, Math.sin(a) * r * 1.35, Math.cos(b) * r, .55, Math.sin(b) * r); C.push(1, 1, 1, 1, 1, 1); } for (let i = 0; i < 4; i++) { const a = i * 1.57, b = a + 1.57; P.push(0, .6, 0, Math.cos(b) * .05, .56, Math.sin(b) * .05, Math.cos(a) * .05, .56, Math.sin(a) * .05); C.push(2, 2, 2); } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(C, 1)); const I = new Float32Array(n * 4); for (let i = 0; i < n; i++) I.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4); g.setAttribute('aI', new THREE.InstancedBufferAttribute(I, 4)); g.instanceCount = n;
  const m = comum(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), s => { Object.assign(s.uniforms, { tAlt: { value: texAlt }, tRuido: { value: texRuido }, uRaio: { value: raio } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aI; attribute float aK; uniform sampler2D tAlt,tRuido; uniform float uRaio,uTempo,uVento; uniform vec3 uHeroi; varying vec3 vCorG; ${GLSL_CHAO}`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(vec3(position.x*.9,1.,position.z*.9));')
      .replace('#include <begin_vertex>', `
      vec2 L=vec2(uRaio*2.); vec2 b=(aI.xy*L-mod(uHeroi.xz,L)); b=mod(b,L)-uRaio; vec2 w=uHeroi.xz+b; vec4 A=texture2D(tAlt,${uvAlt('w.x', 'w.y')}); float dist=length(b)/uRaio; vec4 R=texture2D(tRuido,w*.03); float nR=texture2D(tRuido,w*.021).r; A.b*=1.-neve(w,.5);
      float viva=step(aI.z*.75+.12${flores ? '+(R.r<.56?9.:0.)' : ''},A.b)*(1.-smoothstep(.72,1.,dist)); float esc=viva*(${flores ? '.8+.5*aI.w' : '.30+.42*aI.w*R.r+.24*R.r'}); float an=aI.w*6.28; mat2 ro=mat2(cos(an),-sin(an),sin(an),cos(an));
      vec3 transformed=position*esc; transformed.xz=ro*transformed.xz; float alt=position.y; vec4 V1=texture2D(tRuido,w*.012-uTempo*vec2(.035,.02)); float ve=(V1.r-.42)*uVento; transformed.xz+=vec2(1.,.6)*ve*alt*alt*esc*1.5+vec2(sin(uTempo*3.+an*9.),cos(uTempo*2.6+an*5.))*.03*alt;
      vec2 af=w-uHeroi.xz; float da=length(af); float pis=smoothstep(1.,.15,da)*step(abs(uHeroi.y-A.r),.9); transformed.xz+=normalize(af+1e-4)*pis*alt*.55*esc; transformed.y*=1.-pis*.55; transformed+=vec3(w.x,A.r-.03,w.y);
      vec2 q=w/6.4+(R.gb-.5)*.0; ${flores ? 'vec3 fl=aI.w<.25?vec3(1.,.32,.36):aI.w<.5?vec3(1.,.78,.15):aI.w<.75?vec3(1.,.95,.92):vec3(.72,.45,.95); vCorG=aK<.5?vec3(.2,.5,.15):aK<1.5?fl:vec3(1.,.6,.1);' : 'vec3 pe=corGrama(nR,w)*.82, po=pe*1.55+vec3(.10,.10,.0)*(.4+aI.z); vCorG=mix(pe,po,aK*aK*.6+aK*.4)*(.96+ve*1.5*aK);'}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n varying vec3 vCorG;').replace('#include <color_fragment>', 'diffuseColor.rgb=vCorG;').replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;'); }, 'tufo' + flores);
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; cena.add(o); return o;
}

function folhagem(cena, arvores, coqueiros) {
  // folhas de feltro num canvas
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); let s0 = 5; const r = () => (s0 = s0 * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 120; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 100, l = 128 + i / 120 * 112 + r() * 15 | 0; x.save(); x.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); x.rotate(a + (r() - .5) * 1.6); x.fillStyle = `rgb(${l},${l},${l})`; x.beginPath(); x.moveTo(-17, 0); x.quadraticCurveTo(-1, -16, 20, 0); x.quadraticCurveTo(-1, 16, -17, 0); x.fill(); x.strokeStyle = `rgba(90,90,90,.35)`; x.lineWidth = 1.3; x.beginPath(); x.moveTo(-12, 0); x.lineTo(15, 0); x.stroke(); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const P = [], N = [], T = [], I = [], bolhas = [[0, 3.6, 0, 1.55], [1.25, 3.1, .45, 1.05], [-1.1, 3.35, -.45, 1.1], [.2, 3.2, 1.05, 1.0], [-.1, 3.1, -1.15, 1.0], [.1, 4.6, 0, 1.0]], q = new THREE.Quaternion(), v = V(0, 0, 0), n = V(0, 0, 0);
  bolhas.forEach(([a, b, d, R], k) => { const m = k ? 12 : 18; for (let i = 0; i < m; i++) { const y = 1 - 2 * (i + .5) / m, w = i * 2.4 + k, h = Math.sqrt(1 - y * y); n.set(Math.cos(w) * h, y, Math.sin(w) * h); q.setFromUnitVectors(V(0, 0, 1), n.clone().add(V(r() - .5, r() - .5, r() - .5)).normalize()); const o = P.length / 3; for (const [u, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(u * R * .72, z * R * .72, 0).applyQuaternion(q).add(n.clone().multiplyScalar(R * .62)).add(V(a, b, d)); P.push(v.x, v.y, v.z); const nn = v.clone().sub(V(0, 3.1, 0)).normalize(); N.push(nn.x, nn.y, nn.z); T.push(u / 2 + .5, z / 2 + .5); } I.push(o, o + 1, o + 2, o, o + 2, o + 3); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I);
  const balanco = 'float bf=sin(uTempo*1.3+instanceMatrix[3].x*.6+position.y)*.06+sin(uTempo*3.1+position.x*3.+position.z*2.)*.025; transformed.xz+=bf*uVento*(position.y*.3);';
  const mat = map => comum(new THREE.MeshLambertMaterial({ map, alphaTest: .45, side: THREE.DoubleSide }), s => { s.uniforms.uContra = { value: .5 }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n uniform float uTempo,uVento; varying float vAl;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vAl=position.y;' + balanco);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n varying float vAl; uniform float uContra;').replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;').replace('#include <opaque_fragment>', 'outgoingLight*=mix(vec3(.60,.60,.72),vec3(1.16,1.1,.86),smoothstep(1.9,4.9,vAl)); { float ctl=pow(max(dot(normalize(vMundoF),uSol),0.),3.); outgoingLight+=diffuseColor.rgb*vec3(1.,.95,.35)*(ctl*.9+.10)*smoothstep(1.8,4.,vAl); }' + GLSL_CONTRALUZ + '\n#include <opaque_fragment>'); }, 'folha' + !!map);
  const m = mat(t), ob = new THREE.Object3D(), cr = new THREE.Color(), prof = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: .45 });
  // copas em blocos de 24 m: o que está fora da vista não é desenhado
  const blocos = new Map(); for (const a of arvores) { const k = Math.floor(a.x / 24) + ',' + Math.floor(a.z / 24); blocos.has(k) ? blocos.get(k).push(a) : blocos.set(k, [a]); }
  for (const bl of blocos.values()) { const o = new THREE.InstancedMesh(g, m, bl.length); bl.forEach((a, i) => { ob.position.set(a.x, a.y, a.z); ob.rotation.set(0, a.ry, 0); ob.scale.set(a.e, a.e, a.e); ob.updateMatrix(); o.setMatrixAt(i, ob.matrix); o.setColorAt(i, cr.set(a.cor)); }); o.castShadow = o.receiveShadow = true; o.customDepthMaterial = prof; o.computeBoundingSphere(); cena.add(o); }
  // palmas
  const p2 = [], n2 = [], i2 = [], u2 = []; for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283 + (k % 2) * .2, L = 2.5 + (k % 3) * .3, q0 = p2.length / 3; for (let i = 0; i <= 7; i++) { const s = i / 7, R = s * L, y = .55 * Math.sin(s * 2.1) * 1.2 - s * s * (1.5 + (k % 2) * .5), w = Math.sin(Math.min(1, s * 1.15 + .1) * 3.14) * .46 * (i % 2 ? .62 : 1) + .02; for (const l of [-1, 0, 1]) { p2.push(1.6 + Math.cos(a) * R - Math.sin(a) * w * l, 4.95 + y - Math.abs(l) * w * .5, Math.sin(a) * R + Math.cos(a) * w * l); n2.push(Math.cos(a) * .3 - Math.sin(a) * l * .5, 1, Math.sin(a) * .3 + Math.cos(a) * l * .5); u2.push(0, 0); } if (i) for (const l of [0, 1]) { const e = q0 + (i - 1) * 3 + l; i2.push(e, e + 3, e + 1, e + 1, e + 3, e + 4); } } }
  const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(p2, 3)); g2.setAttribute('normal', new THREE.Float32BufferAttribute(n2, 3)); g2.setAttribute('uv', new THREE.Float32BufferAttribute(u2, 2)); g2.setIndex(i2);
  const o2 = new THREE.InstancedMesh(g2, mat(null), coqueiros.length); coqueiros.forEach((a, i) => { ob.position.set(a.x, a.y, a.z); ob.rotation.set(0, a.ry, 0); ob.scale.setScalar(a.e); ob.updateMatrix(); o2.setMatrixAt(i, ob.matrix); o2.setColorAt(i, cr.set(i % 3 ? '#4fa84a' : '#86c04a')); }); o2.castShadow = o2.receiveShadow = true; o2.computeBoundingSphere(); cena.add(o2);
}

// ar: pólen dourado boiando pela ilha; na ilha do Noel vira neve caindo
function ar(cena, n) {
  const g = new THREE.BufferGeometry(), P = new Float32Array(n * 3), K = new Float32Array(n); for (let i = 0; i < n; i++) { P.set([Math.random(), Math.random(), Math.random()], i * 3); K[i] = Math.random(); } g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aK', new THREE.BufferAttribute(K, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTempo: U.tempo, uHeroi: U.heroi, uAlt: { value: 400 } }, vertexShader: `attribute float aK; uniform float uTempo,uAlt; uniform vec3 uHeroi; varying float vA,vN; void main(){ vec3 L=vec3(30.,13.,30.); float nv=smoothstep(34.,24.,length(uHeroi.xz-vec2(${n1(LUGAR.natal[0])},${n1(LUGAR.natal[1])}))); vN=nv; vec3 q=position*L; q.y-=uTempo*mix(.12,1.5+aK,nv); q.x+=sin(uTempo*.5+aK*40.)*mix(1.2,.5,nv)+uTempo*.35; q.z+=cos(uTempo*.4+aK*70.)*.8; q=mod(q-uHeroi,L)-L*.5; vec3 w=uHeroi+q+vec3(0.,4.,0.); vec4 p=viewMatrix*vec4(w,1.); gl_Position=projectionMatrix*p; float d=length(q.xz)/15.; vA=(1.-smoothstep(.7,1.,d))*smoothstep(1.2,3.,-p.z)*mix(step(aK,.16)*(.45+.4*sin(uTempo*2.+aK*90.)),.95,nv); gl_PointSize=vA<.01?0.:uAlt*mix(.05,.075+.05*aK,nv)/max(-p.z,.5); }`,
    fragmentShader: `varying float vA,vN; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,mix(.0,.55,vN),r)*vA; if(a<.01) discard; gl_FragColor=vec4(mix(vec3(1.5,1.25,.6),vec3(1.05,1.08,1.15),vN),a);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` });
  const o = new THREE.Points(g, m), t = new THREE.Vector2(); o.frustumCulled = false; o.renderOrder = 6; o.onBeforeRender = r => { r.getDrawingBufferSize(t); m.uniforms.uAlt.value = t.y; }; cena.add(o); return o;
}

function fio(cena, pts, r, cor, brilho = 1, seg = 60) { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), seg, r, 6), m = new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(brilho) }); comum(m, null, 'basico'); const o = new THREE.Mesh(g, m); cena.add(o); return o; }

export function criarCenario(cena, nivel) {
  riscar.liga = nivel.pos; const doCenario = n => { const g = bonecoTinta(n, PANO); g.riscos.forEach(o => riscar.por(o)); return g; }; texturas(); ceu(cena); terreno(cena); const agua = mar(cena, nivel.pos);
  const M = { animar: [], objetos: {} }, L = {}, por = (n, x, z, o = {}) => { const q = { x, z, y: altura(x, z) + (o.dy || 0), ...o }; (L[n] ??= []).push(q); return q; };
  const olhar = (x, z, a, b) => Math.atan2(a - x, b - z);
  // --- vila em volta da praça ---
  const casas = [['casaA', -17, 24, 1.15], ['casaB', -19, 11, 1.1], ['casaC', 18, 25, 1.12], ['casaA', 20, 11.5, 1.05], ['casaB', -10, 33, 1.0], ['casaC', 12, 0, 1.05], ['casaB', -12, -.5, 1.05], ['casaA', 30, 36, 1.1], ['casaC', -32, 38, 1.05], ['casaB', 37, 27, 1.05]];
  for (const [n, x, z, e] of casas) { const ry = olhar(x, z, ...(Math.hypot(x, z - 16) < 24 ? [0, 16] : [x * .4, 20])); const q = por(n, x, z, { ry, e, dy: -.05 }); const [w, h, d] = n === 'casaA' ? [1.9, 1.45, 1.7] : n === 'casaB' ? [1.6, 1.75, 1.5] : [2.2, 1.35, 1.6]; const y = q.y; caixa(x, z, (w + .32) * e, (d + .3) * e, ry, y - 1, y + (h + 1.85) * e, { telha: 1.35 / w }); }
  const f = por('fonte', 0, 16, { e: 1 }); cilindro(0, 16, 2.35, f.y - 1, f.y + .66); cilindro(0, 16, .5, f.y, f.y + 2.6);
  { const b = por('barraca', 8.6, 21.5, { ry: olhar(8.6, 21.5, 0, 16) }); caixa(b.x, b.z, 1.7, 1.15, b.ry, b.y - 1, b.y + 1.1); caixa(b.x, b.z, 1.85, 1.45, b.ry, b.y + 2.35, b.y + 3.0, { telha: 0, plataforma: true }); }
  { const q = por('arvoreCeu', ...LUGAR.arvore, { ry: 0, dy: -.2 }); cilindro(q.x, q.z, 2.1, q.y - 1, q.y + 7.5); }
  { const [x, z] = LUGAR.moinho, m = doCenario('moinho'); m.position.set(x, altura(x, z) - .1, z); m.rotation.y = .7; m.scale.setScalar(1.15); cena.add(m); m.updateMatrixWorld(true); for (const k of ['corpo', 'det']) solido(m.pecas[k].geometry, m.pecas[k].matrixWorld); cilindro(x, z, 2.35, m.position.y - 1, m.position.y + 7.4, { cone: .75 }); M.moinho = m; M.animar.push(t => { m.pecas.pas.rotation.z = -t * .55; }); }
  // --- cercas, postes, tralhas ---
  for (const [x, z, a] of [[-9.5, 27.5, .3], [9.6, 29, -.35], [15.5, 18.5, 1.57], [-15.5, 17.5, 1.57], [25, 31, .6], [-24, 33, -.5], [-27.5, 36, .8]]) { const q = por('cerca', x, z, { ry: a }); caixa(x, z, 1.55, .14, a, q.y - .5, q.y + .85, { vaza: true }); }
  for (const [x, z, a] of [[5.5, 9, 2.2], [-5.5, 9, .9], [6.2, 27, -2.2], [-6, 24.5, -.6], [-24, 7.5, 0], [25.5, 8, 3], [3.2, 44, 3.1], [-1.2, -13, 0], [-5, -27, 0], [5, -43, 2.6]]) { const q = por('poste', x, z, { ry: a, e: Math.hypot(x, z - 16) < 14 ? 1.75 : 1.12 }); cilindro(x, z, .2, q.y - 1, q.y + 3.2, { vaza: true }); }
  for (const [n, x, z, r, h] of [['barril', 13.6, 22, .5, 1.05], ['barril', 14.6, 21, .5, 1.05], ['caixote', 11.8, 24.4, .5, 1], ['barril', -15.4, 14.2, .5, 1.05], ['caixote', -54, 36.2, .5, 1], ['barril', -53, 31.8, .5, 1.05], ['caixote', 8, 62, .5, 1]]) { const q = por(n, x, z, { ry: x * 1.3 }); n === 'barril' ? cilindro(x, z, r, q.y - .5, q.y + h) : caixa(x, z, r, r, x * 1.3, q.y - .5, q.y + h); }
  for (const [x, z, a] of [[4.7, 53.6, -.35], [-16.5, 8.6, 3.6], [16.4, 8.6, -.5], [-2.6, 1, 1.4], [-17, 23.2, 2.9]]) por('placa', x, z, { ry: a });
  for (const [x, z, e, h] of [[-26, -12, 1, 2], [-24, -16.5, .8, 1.6], [32, -26, 1.25, 2.5], [59, -2, 1.1, 2.2], [-13, 58, 1, 2], [-98, 37, 1.5, 3], [14, -106, 1.3, 2.6], [-14, -121, 1.2, 2.4]]) { const q = por('vaso', x, z, { ry: x, e, dy: -.12 }); cilindro(x, z, e, q.y, q.y + h); }
  for (const [x, z, e] of [[-29, 14, 1.3], [27, 15, 1.1], [55, -24, 1.5], [-9, -36, 1.2], [13, -46, 1.3], [-56, -14, 1.2]]) { const q = por('arbusto', x, z, { ry: x, e }); cilindro(x, z, .85 * e, q.y - .5, q.y + 1.0 * e); }
  for (const [x, z, a] of [[34, 6, .4], [-14, -40, -.5], [62, -16, 1.4], [-116, 20, .5]]) { const q = por('cristal', x, z, { ry: a, rz: .1, dy: -.5, e: 1.15 }); cilindro(x, z, .55, q.y, q.y + 4); }
  for (let i = 0; i < 5; i++) { const q = por('bola', [10, -8, 24, -20, 40][i], [50, 52, -6, -24, 12][i], { e: [1.1, .8, 1.2, .9, 1][i], rx: i, dy: .6 }); cilindro(q.x, q.z, q.e * .92, q.y - 1, q.y + q.e * .8); }
  // --- píer e barcos ---
  M.pier = []; for (let i = 0; i < 4; i++) { const x = -56 - i * 4, z = 34; (L.pier ??= []).push({ x, z, y: 1.35, ry: Math.PI / 2 }); } cai(-62, 34, 8, 1.1, 0, -3, 1.36);
  const barcos = [[-66, 39, .5], [14, 74, 1.1], [-20, 76, -.7]].map(([x, z, a]) => { const b = doCenario('barco'); b.position.set(x, 0, z); b.rotation.y = a; b.scale.setScalar(1.25); cena.add(b); b.casca = solidoBoneco(b, { fixa: false }); return b; }); M.animar.push(t => barcos.forEach((b, i) => { b.position.y = -.35 + Math.sin(t * .9 + i * 2) * .12; b.rotation.z = Math.sin(t * .8 + i) * .06; b.rotation.x = Math.sin(t * .63 + i) * .04; b.updateMatrixWorld(true); b.casca.forEach(s => s.mover(b.pecas.m.matrixWorld)); }));
  // --- pedras no mar e em terra ---
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283 + rnd(0, .1), r = rnd(74, 88), x = Math.cos(a) * r * .98 - 4, z = Math.sin(a) * r - 2, y = altura(x, z); if (y > .6 || y < -7.6 || (x < -50 && z > 18 && z < 48)) continue; (L.pedra2 ??= []).push({ x, z, y: Math.max(y - .4, -2.4), ry: rnd(0, 6), e: rnd(1.3, 2.6) }); }
  for (let i = 0; i < 60; i++) { const x = rnd(-66, 68), z = rnd(-66, 74), y = altura(x, z); if (y < .8 || caminho(x, z) > .05 || Math.hypot(x, z - 16) < 25 || Math.hypot(x - 46, z + 12) < 16 || Math.hypot(x - 2, z + 52) < 8) continue; const e = rnd(.5, 1.25); por('pedra1', x, z, { ry: rnd(0, 6), e, dy: -.1 }); if (e > .7) cilindro(x, z, .85 * e, y - 1, y + .85 * e); }
  for (const [x, z, y, e] of [[-200, -130, -6, 30], [-250, 50, -4, 26], [190, -150, 6, 32], [225, 60, -5, 27], [50, -310, 10, 40], [-90, -290, 24, 24], [130, 230, -5, 28], [110, -210, 34, 16], [-150, 160, 26, 18]]) (L.ilhaLonge ??= []).push({ x, z, y, ry: x, e });
  // --- árvores: ipês e mangueiras ---
  const arv = [], coq = [], cores = ['#5fae3c', '#86bf43', '#3f9a50', '#4aa35a', '#79b83e', '#5fae3c', '#a3c94a', '#62a94c'];
  const livre = (x, z, d) => altura(x, z) > 2 && caminho(x, z) < .04 && Math.hypot(x, z - 16) > 21.5 && Math.hypot(x + 46, z + 22) > 9 && Math.hypot(x - 2, z + 52) > 10 && Math.hypot(x + 36, z + 8) > 9 && !casas.some(c => Math.hypot(c[1] - x, c[2] - z) < 5.5) && !arv.some(a => Math.hypot(a.x - x, a.z - z) < d);
  for (let i = 0; i < 900 && arv.length < 74; i++) { const nb = i < 420, a = rnd(0, 6.283), r = rnd(16.5, 27), x = nb ? 46 + Math.cos(a) * r : rnd(-62, 66), z = nb ? -12 + Math.sin(a) * r : rnd(-60, 52); if (nb && arv.length > 34) continue; if (Math.hypot(x - 46, z + 12) < 15.5 || !livre(x, z, nb ? 3.4 : 5)) continue; const e = rnd(1.0, 1.65); arv.push({ x, z, y: altura(x, z) - .1, ry: rnd(0, 6), e, cor: nb && i % 5 ? '#ffbf2e' : cores[Math.floor(rnd(0, 7.99))] }); cilindro(x, z, .34 * e, altura(x, z) - 1, altura(x, z) + 2.6 * e, { vaza: true }); }
  // abre espaço para os brinquedos
  const limpa = (lista, r) => { for (let i = lista.length - 1; i >= 0; i--) { const q = lista[i]; if (!naObra(q.x, q.z, r)) continue; const f = formas.find(f => f.x === q.x && f.z === q.z); if (f) remover(f); lista.splice(i, 1); } }; limpa(arv, 2.2); for (const n of ['pedra1', 'bola', 'vaso', 'arbusto']) limpa(L[n], .8);
  L.tronco = arv;
  for (const [x, z] of [[-9, 63], [9, 66], [-16, 66], [18, 60], [-5, 77], [25, 56], [-26, 52], [32, 53], [-44, 42], [-49, 28], [44, 40], [-107, 21], [-117, 31], [-113, 34], [15, 71], [57, 14]]) { const y = altura(x, z); if (y < .3) continue; const e = rnd(.95, 1.35); coq.push({ x, z, y: y - .1, ry: rnd(0, 6), e }); cilindro(x, z, .26, y - 1, y + 3, { vaza: true }); }
  L.coqueiro = coq; folhagem(cena, arv, coq);
  // --- arena do chefe ---
  { const [x, z] = LUGAR.arena; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283 + .35; if (Math.abs(Math.sin(a) - 1) < .1) continue; const X = x + Math.cos(a) * 17.6, Z = z + Math.sin(a) * 17.6; if (Z > z + 15) continue; const q = por('cristal', X, Z, { ry: a, e: i % 2 ? 1.3 : .95, dy: -.4 }); cilindro(X, Z, i % 2 ? .7 : 1.6, q.y - 1, q.y + 4); } }
  for (const n in L) { const qtd = { casaA: 2, casaB: 2, casaC: 2, arvoreCeu: 2 }[n] || 1; const blocos = new Map(); for (const q of L[n]) { const ch = n === 'ilhaLonge' ? 0 : Math.floor(q.x / 48) + ',' + Math.floor(q.z / 48); blocos.has(ch) ? blocos.get(ch).push(q) : blocos.set(ch, [q]); }
    for (const b of blocos.values()) for (let k = 0; k < qtd; k++) { const o = instancias(n, b, PANO, k); if (n === 'pedra2' || n === 'ilhaLonge') o.castShadow = false; cena.add(o); if (n !== 'ilhaLonge') solidosDe(o, { vaza: VAZA.has(n), chao: n !== 'pier' }); } }
  // --- bandeirinhas de festa junina na praça ---
  { const B = [], cs = ['#d1503c', '#f3ead6', '#e3ae3f', '#f3ead6', '#4a7f97', '#f3ead6'], P0 = [[5.5, 9], [-5.5, 9], [-6, 24.5], [6.2, 27]].map(([x, z]) => V(x, altura(x, z) + 5.35, z)); const pares = [[P0[0], P0[1]], [P0[1], P0[2]], [P0[2], P0[3]], [P0[3], P0[0]], [P0[0], P0[2]], [P0[1], P0[3]]];
    for (const [a, b] of pares) { const n = Math.round(a.distanceTo(b) / .5), pt = []; for (let i = 0; i <= n; i++) { const t = i / n, p = a.clone().lerp(b, t); p.y -= Math.sin(t * Math.PI) * a.distanceTo(b) * .045; pt.push(p); if (i && i < n) B.push({ x: p.x, y: p.y, z: p.z, ry: Math.atan2(b.x - a.x, b.z - a.z) + Math.PI / 2, e: 1.05, cor: cs[(B.length * 7) % 6] }); } fio(cena, pt, .012, '#fff3d6', 1, 24); }
    const o = instancias('bandeirinha', B); cena.add(o); }
  // --- estrelas: aparecem na abertura (e se apagam uma a uma) e voltam no fim do capítulo ---
  const topoF = V(2, altura(2, -52) + 14.2, -52); M.topoArvore = topoF;
  { const N = 26, q = Array.from({ length: N }, (_, i) => { const a = i * 2.4, r = 22 + 92 * Math.sqrt((i + .5) / N); return { x: 6 + Math.cos(a) * r * 1.35, y: 66 + Math.sin(a) * r * .42, z: -168 + Math.sin(i * 7.3) * 14, e: 3.6 + (i * 5 % 4) * 1.1 }; });
    const o = new THREE.InstancedMesh(geometria('estrela'), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd75a').multiplyScalar(1.7), fog: false }), N), ob = new THREE.Object3D(); o.frustumCulled = false; o.visible = false; cena.add(o); let t0 = null, volta = true;
    M.acenderCeu = v => { t0 = null; volta = v; o.visible = true; }; M.apagaCeu = () => { o.visible = false; };
    M.animar.push(t => { if (!o.visible) return; t0 ??= t; const T = t - t0; q.forEach((s, i) => { const k = volta ? Math.min(1, Math.max(0, (T - i * .1) * 2.4)) : 1 - Math.min(1, Math.max(0, (T - .7 - i * .27) * 2.6)), p = k * k * (3 - 2 * k); ob.position.set(s.x, s.y, s.z); ob.rotation.set(0, Math.sin(t * .8 + i) * .35, Math.sin(t * .5 + i * 2) * .2); ob.scale.setScalar(Math.max(.001, s.e * p * (1 + Math.sin(t * 3 + i) * .06 + Math.sin(k * 3.14) * .5))); ob.updateMatrix(); o.setMatrixAt(i, ob.matrix); }); o.instanceMatrix.needsUpdate = true; }); }
  // --- ventos (colunas de ar que levantam a sombrinha) ---
  M.vento = (x, z, r, y0, y1, forca = 1) => { ventos.push({ x, z, r, y0, y1, forca }); const g = new THREE.CylinderGeometry(r, r * .85, y1 - y0, 20, 1, true), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTempo: U.tempo }, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 vUv; uniform float uTempo; void main(){ float a=0.; for(int i=0;i<3;i++){ float k=float(i); float l=fract(vUv.y*1.4-uTempo*(.55+k*.13)+vUv.x*(2.+k)+k*.37); a+=smoothstep(.09,.0,abs(l-.5))*smoothstep(.25,.6,fract(vUv.x*3.+k*.31+uTempo*.05)); } a*=smoothstep(0.,.12,vUv.y)*smoothstep(1.,.65,vUv.y); gl_FragColor=vec4(vec3(1.,1.,.95),a*.5); }' }), o = new THREE.Mesh(g, m); o.position.set(x, (y0 + y1) / 2, z); o.renderOrder = 4; cena.add(o); };
  const plantar = n => { for (const o of [M.grama, M.flores, M.ar]) if (o) { cena.remove(o); o.geometry.dispose(); o.material.dispose(); } M.grama = tufos(cena, n.grama, n.raioGrama, false); M.flores = tufos(cena, Math.round(n.grama * .1), n.raioGrama, true); M.ar = ar(cena, n.pos ? 420 : 180); }; plantar(nivel); M.trocar = n => { riscar.trocar(n.pos); plantar(n); agua.material.defines = n.pos ? { REFLEXO: 1 } : {}; agua.material.needsUpdate = true; }; M.agua = agua; M.arv = arv; return M;
}
