// Toda a água: o mar com ondas (a mesma conta aqui e na placa de vídeo, para os barcos e a Nara
// boiarem de verdade), as correntezas, o rio com a cachoeira e a lagoa que congela no inverno.
import * as THREE from 'three';
import { X0, Z0, LARG, PROF, CEL, NX, NZ, altura, ruido, aguaDoce, corrente, RIO, LAGOA, QUEDA, CAP, beira, GLSL_BEIRA } from './mapa.js';
import { criarAreal } from './solo3.js';
import { U, ligaTempo, ligaNevoa, GLSL_NEVOA } from './materiais.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), suave = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
// ondas do mar: direção, número de onda, velocidade, altura
const OND = [[.8, .6, .285, 1.05, .2], [-.32, .947, .46, 1.35, .12], [.96, -.28, .78, 1.75, .06], [.2, .98, .17, .82, .26]];
const forca = p => U.onda.value * (.1 + .9 * suave(.5, 5, p));
// parede d'água da onda gigante: crista na frente e o mar alto atrás dela
export const muroEm = (x, z) => { const m = U.muro.value; if (m.w <= 0) return 0; const s = x * m.x + z * m.y - m.z; return m.w * (Math.exp(-s * s / 60) * .85 + suave(4, -10, s)); };
export function nivelMar(x, z, t = U.tempo.value) { if (CAP > 2 || CAP === 1 && beira(x, z) < 0) return -50; /* no sertão o mar já foi embora; no museu ele está do lado de fora do vidro; em Beira-Céu ele acaba na beirada */ let a = 0; for (const [i, j, k, w, h] of OND) a += h * (Math.exp(Math.sin((x * i + z * j) * k + t * w) * .9 - .9) * 2 - .95); const n = U.mare.value + muroEm(x, z); return n + a * forca(n - altura(x, z)); }
// nível da água num ponto (mar ou água doce) e a força que ela faz em quem está nela
const o1 = {}, saida = { n: -99, vx: 0, vz: 0, doce: false, gelo: false, fundo: 0, corrente: 0 };
export const gelada = () => U.neve.value > .5;
export function aguaEm(x, z, t) { const h = altura(x, z), D = aguaDoce(x, z); saida.vx = saida.vz = saida.corrente = 0; saida.gelo = false; saida.fundo = h; saida.doce = false; const m = nivelMar(x, z, t); saida.n = m; if (D.d < .5 && D.n > m) { saida.n = D.n; saida.doce = true; saida.vx = D.vx; saida.vz = D.vz; saida.gelo = D.lagoa && gelada(); saida.corrente = D.lagoa ? 0 : 1; } else if (U.muro.value.w > .2 && h > 0 && h < m) { const q = U.muro.value, s = x * q.x + z * q.y - q.z, f = 9 * Math.exp(-s * s / 260); saida.vx = q.x * f; saida.vz = q.y * f; saida.corrente = 1; } else if (h < m) { corrente(x, z, o1); saida.vx = o1.x; saida.vz = o1.z; saida.corrente = o1.k; } return saida; }

const GLSL_ONDAS = `
 vec3 ondas(vec2 p,float t){ vec3 r=vec3(0.); vec2 d; float f,e;
 ${OND.map(([i, j, k, w, h]) => `d=vec2(${i.toFixed(3)},${j.toFixed(3)}); f=dot(p,d)*${k.toFixed(3)}+t*${w.toFixed(3)}; e=exp(sin(f)*.9-.9); r+=${h.toFixed(3)}*vec3(e*2.-.95,d*(1.8*${k.toFixed(3)})*e*cos(f));`).join('\n ')} return r; }`;
// céu que se vê na água: as mesmas cores do céu de verdade, com nuvens
const GLSL_CEU_AGUA = `uniform vec3 uAlto,uMeio,uNuL,uCorSol,uAgua; uniform float uNub,uRaio;
 vec3 ceuAgua(vec3 r){ float y=clamp(r.y*1.6,0.,1.); vec3 c=mix(mix(fogColor,uMeio,smoothstep(0.,.25,y)),uAlto,smoothstep(.2,1.,y)); vec2 pn=r.xz/(max(r.y,.02)+.16); return mix(c,uNuL,smoothstep(.5-uNub*.2,.62-uNub*.12,texture2D(tRuido,pn*.085+uTempo*vec2(.0016,.0006)).r)*.6*smoothstep(.02,.2,r.y)); }`;
const uCeu = { uAlto: U.alto, uMeio: U.meio, uNuL: U.nuvemL, uCorSol: U.corSol, uAgua: U.aguaCor, uNub: U.nublado, uRaio: U.raio };
const NEVOA = `float fF=1.-exp(-pow(max(d-18.,0.)*fogDensity*NEV,1.25)); float sF=pow(max(dot(-v,uSol),0.),5.); c=mix(c,mix(fogColor,uNevoaSol,sF*.75),min(fF,.97)); ${GLSL_NEVOA && 'float nV=naNevoa(cameraPosition,-v,d,uTempo); c=mix(c,uNvC,nV); al=max(al,nV);'}`;
const FIM = `gl_FragColor=vec4(c,al);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`;

export function criarAgua(cena, { texAlt, texRuido, uvAlt, chao, nivel }) {
  const A = { animar: null }, base = () => ligaNevoa(ligaTempo({ uTempo: U.tempo, uSol: U.sol, tRuido: { value: texRuido }, tAlt: { value: texAlt }, fogColor: U.corNevoa, uNevoaSol: U.corNevoaSol, fogDensity: U.densidade, uMare: U.mare, uMuro: U.muro, uOnda: U.onda, uChuva: U.chuva, ...uCeu }));
  // mapa das correntezas: distância ao longo dela, desvio para o lado e força
  const w = 143, a = 118, F = THREE.DataUtils.toHalfFloat, fl = new Uint16Array(w * a * 4); for (let j = 0; j < a; j++) for (let i = 0; i < w; i++) { corrente(X0 + i / (w - 1) * LARG, Z0 + j / (a - 1) * PROF, o1); fl.set([F(o1.s), F(o1.l), F(o1.k), 0], (j * w + i) * 4); } const tFl = new THREE.DataTexture(fl, w, a, THREE.RGBAFormat, THREE.HalfFloatType); tFl.minFilter = tFl.magFilter = THREE.LinearFilter; tFl.needsUpdate = true;
  const uvFl = p => `(${p}-vec2(${X0.toFixed(1)},${Z0.toFixed(1)}))/vec2(${LARG.toFixed(1)},${PROF.toFixed(1)})`;
  const mMar = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, defines: nivel.pos ? { REFLEXO: 1 } : {}, uniforms: { ...base(), tFluxo: { value: tFl } },
    vertexShader: `varying vec3 vP; varying vec3 vO; uniform vec4 uMuro; uniform float uTempo,uMare,uOnda; uniform sampler2D tAlt; ${GLSL_ONDAS}
      varying float vM; void main(){ vec4 p=modelMatrix*vec4(position,1.); vec2 q=${uvAlt('p.x', 'p.z')}; float h=mix(-8.,texture2D(tAlt,clamp(q,0.,1.)).r,smoothstep(0.,.09,min(min(q.x,1.-q.x),min(q.y,1.-q.y)))); /* o raso some aos poucos na beira do mapa */ float d=length(p.xz-cameraPosition.xz); float s=dot(p.xz,uMuro.xy)-uMuro.z, m=uMuro.w*(exp(-s*s/60.)*.85+smoothstep(4.,-10.,s))*smoothstep(420.,200.,abs(p.x)); float f=uOnda*(.1+.9*smoothstep(.5,5.,uMare+m-h)); vec3 o=ondas(p.xz,uTempo)*f; o*=smoothstep(330.,90.,d); p.y=uMare+m+o.x; vM=uMuro.w>.05?exp(-s*s/34.)*min(uMuro.w,3.)*.33:0.; vO=o; vP=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }`,
    fragmentShader: `varying vec3 vP; varying vec3 vO; varying float vM; uniform float uTempo,fogDensity,uOnda,uMare,uChuva; uniform vec3 uSol,fogColor,uNevoaSol; uniform sampler2D tRuido,tAlt,tFluxo; ${chao} ${GLSL_CEU_AGUA} ${GLSL_NEVOA} ${CAP === 1 ? GLSL_BEIRA : ''}
      float alt(vec2 p){ vec2 q=${uvAlt('p.x', 'p.y')}; return mix(-8.,texture2D(tAlt,clamp(q,0.,1.)).r,smoothstep(0.,.09,min(min(q.x,1.-q.x),min(q.y,1.-q.y)))); /* o raso some aos poucos na beira do mapa */ }
      void main(){ ${CAP === 1 ? 'float bE=beira(vP.xz); if(bE<0.) discard;' : ''} float h=alt(vP.xz); vec3 v=cameraPosition-vP; float d=length(v); v/=d;
      vec4 a=texture2D(tRuido,vP.xz*.045+uTempo*vec2(.012,.008)), b=texture2D(tRuido,vP.xz*.11-uTempo*vec2(.016,-.011)); vec2 g=(a.gb+b.gb-1.); vec3 n=normalize(vec3(g.x-vO.y*1.5,2.1+d*.02,g.y-vO.z*1.5));
      float prof=clamp(-h+vP.y,0.,8.); vec3 raso=vec3(.38,.86,.74),medio=vec3(.05,.52,.62),fundo=vec3(.015,.22,.45); vec3 c=mix(raso,medio,smoothstep(.2,2.6,prof)); c=mix(c,fundo,smoothstep(2.,7.5,prof));
      c+=vec3(.05,.34,.30)*smoothstep(.05,.55,vO.x)*smoothstep(1.,4.,prof)*(.5+.5*max(dot(-v,uSol),0.)); // a crista deixa a luz passar
      float cau=smoothstep(.10,.0,abs(texture2D(tRuido,vP.xz*.09+uTempo*.02).r-texture2D(tRuido,vP.xz*.09-uTempo*.017+.4).r)); c+=vec3(.6,1.,.85)*cau*.34*smoothstep(4.5,.3,prof)*(1.-uNoite*.7); c*=.9+.22*smoothstep(.35,.65,texture2D(tRuido,vP.xz*.012+uTempo*.001).r); c*=uAgua;
      float fr=pow(1.-max(dot(n,v),0.),4.); vec3 rf=reflect(-v,n); vec3 ceu=ceuAgua(rf);
      #ifdef REFLEXO
      { rf.y=abs(rf.y)+.02; rf=normalize(rf); float t=1.2; for(int i=0;i<11;i++){ vec3 q=vP+rf*t; float hq=alt(q.xz); if(hq>q.y){ vec3 k=hq>2.6?corGrama(texture2D(tRuido,q.xz*.021).r,q.xz)*.8:vec3(.75,.55,.38); k=mix(k,vec3(.62,.42,.30),smoothstep(1.2,3.,hq-q.y)); k=mix(k,vec3(.85,.93,1.),neve(q.xz,.5)); ceu=mix(k*.9*uLuz,ceu,smoothstep(20.,75.,t)); fr=max(fr,.3); break; } t*=1.46; } }
      #endif
      c=mix(c,ceu,fr*.8+.07); c+=lampioes(vP,vec3(0.,1.,0.))*(.06+fr*.5)*step(.45,b.r);
      vec3 hv=normalize(v+uSol); float s=pow(max(dot(n,hv),0.),420.)+step(.84,b.a)*pow(max(dot(n,hv),0.),60.)*1.9; c+=uCorSol*s*2.6;
      // correnteza: riscos de espuma que andam com ela
      vec3 fx=texture2D(tFluxo,${uvFl('vP.xz')}).rgb; float al=1., e=0.; if(fx.z>.03){ float r1=texture2D(tRuido,vec2(fx.x*.018-uTempo*.12,fx.y*.21)).r, r2=texture2D(tRuido,vec2(fx.x*.043-uTempo*.21,fx.y*.47+.3)).r; float st=smoothstep(.55,.68,r1*.6+r2*.45); e+=st*fx.z*.85; c=mix(c,c*1.18+vec3(.02,.06,.07),fx.z*.6); e+=smoothstep(.35,.2,abs(fract(fx.x*.09-uTempo*.55)-.5+abs(fx.y)*.09-.1))*step(abs(fx.y),1.5)*fx.z*.22; }
      // crista quebrando quando o mar engrossa
      float cr=smoothstep(.42,.95,vO.x+(a.r-.5)*.55+(b.r-.5)*.3); e+=cr*smoothstep(.7,1.6,uOnda)*.9; if(vM>.02) e+=smoothstep(.35,.75,vM+(a.r-.5)*.8+(b.r-.5)*.5); e+=uChuva*step(.965,texture2D(tRuido,vP.xz*.37+floor(uTempo*9.)*.173).a)*.35*smoothstep(45.,5.,d);
      // espuma de renda: barras de semicírculos que vão e vêm na praia
      { float o=prof+(a.r-.5)*.55; float t=uTempo*.24; for(int i=0;i<3;i++){ float f=fract(t+float(i)/3.); float l=(1.-f)*1.7*(.8+.5*uOnda); float w=.05+.05*f; float x=(vP.x+vP.z*.8)*1.3; float bico=abs(sin(x*1.6+float(i)))*.16; float dd=o-l+bico; e+=smoothstep(w,.0,abs(dd))*sin(f*3.14159)*step(h,uMare+2.); e+=smoothstep(.02,.0,abs(dd-.17))*.5*step(.35,fract(x))*sin(f*3.14159); } e+=smoothstep(.16,.02,o); e=clamp(e,0.,.92); c=mix(c,vec3(1.,.98,.94)*uLuz,e); al=smoothstep(.0,.55,prof)*.88+.1; al=max(al,e); al=mix(al,1.,smoothstep(2.,6.,prof)); }
      ${CAP === 1 ? '{ float k=smoothstep(16.,0.,bE), w=atan(vP.z,vP.x)*46.; float r1=texture2D(tRuido,vec2(w*.05,bE*.05+uTempo*.10)).r, r2=texture2D(tRuido,vec2(w*.17,bE*.11+uTempo*.19)).r; float e2=smoothstep(.52,.66,r1*.6+r2*.45)*k+smoothstep(2.6,.3,bE+(r2-.5)*2.)*.85; c=mix(c,c*1.2+vec3(.03,.10,.11)*uLuz,k*.6); c=mix(c,vec3(1.,.98,.94)*uLuz,clamp(e2,0.,.92)); al=1.; }' : ''}
      ${NEVOA.replace('NEV', '.62')} ${FIM}` });
  const malha = n => n.aa > 2 ? 170 : n.pos ? 128 : 104, G = n => { const g = new THREE.PlaneGeometry(1500, 1500, n, n).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) for (const e of ['X', 'Z']) { const x = p['get' + e](i) / 750; p['set' + e](i, (Math.abs(x) ** 2.35 * .93 + Math.abs(x) * .07) * Math.sign(x) * 750); } return g; };
  const areal = CAP === 3 && criarAreal(cena, texRuido, nivel.pos), mar = areal ? areal.o : CAP === 4 ? new THREE.Object3D() : new THREE.Mesh(G(malha(nivel)), mMar); if (!areal && CAP !== 4) { mar.frustumCulled = false; mar.renderOrder = 2; cena.add(mar); }

  // --- água doce ---
  const mDoce = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: base(),
    vertexShader: 'attribute vec4 aF; varying vec3 vP; varying vec4 vF; void main(){ vP=position; vF=aF; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
    // vF: caminho andado, lado (-1 a 1), queda (0 a 1), lagoa
    fragmentShader: `varying vec3 vP; varying vec4 vF; uniform float uTempo,fogDensity,uChuva; uniform vec3 uSol,fogColor,uNevoaSol; uniform sampler2D tRuido,tAlt; ${chao} ${GLSL_CEU_AGUA} ${GLSL_NEVOA}
      void main(){ vec3 v=cameraPosition-vP; float d=length(v); v/=d; float qd=vF.z, lg=vF.w; float h=texture2D(tAlt,${uvAlt('vP.x', 'vP.z')}).r, prof=mix(max(vP.y-h,0.),1.,step(.02,qd)); float vel=mix(.10,.55,qd);
      vec2 fu=vec2(vF.x*.045-uTempo*vel*1.2,vF.y*.34); vec4 a=mix(texture2D(tRuido,fu),texture2D(tRuido,vP.xz*.07+uTempo*vec2(.006,.004)),lg), b=mix(texture2D(tRuido,vec2(vF.x*.11-uTempo*vel*2.1,vF.y*.8+.4)),texture2D(tRuido,vP.xz*.16-uTempo*vec2(.008,-.006)),lg); vec2 g=a.gb+b.gb-1.; vec3 n=normalize(vec3(g.x,mix(1.7,4.5,lg),g.y));
      vec3 c=mix(vec3(.42,.84,.70),vec3(.05,.42,.48),smoothstep(.1,1.7,prof)); float cau=smoothstep(.09,.0,abs(texture2D(tRuido,vP.xz*.12+uTempo*.02).r-texture2D(tRuido,vP.xz*.12-uTempo*.017+.4).r)); c+=vec3(.6,1.,.85)*cau*.24*smoothstep(1.8,.2,prof)*(1.-uNoite*.7); c*=uAgua;
      float fr=pow(1.-max(dot(n,v),0.),4.); c=mix(c,ceuAgua(reflect(-v,n)),(fr*.75+.10)*(1.-qd)); vec3 hv=normalize(v+uSol); c+=uCorSol*(pow(max(dot(n,hv),0.),260.)*2.2)*(1.-qd); c+=lampioes(vP,vec3(0.,1.,0.))*(.05+fr*.4);
      float e=smoothstep(.55,.66,a.r*.62+b.r*.42)*mix(.55,.0,lg)+smoothstep(.20,.03,prof+(b.r-.5)*.2)*(1.-qd)*.8; float q1=texture2D(tRuido,vec2(vF.y*.55,vF.x*.05-uTempo*.62)).r, q2=texture2D(tRuido,vec2(vF.y*1.3+.2,vF.x*.09-uTempo*.95)).r; e=mix(e,smoothstep(.40,.62,q1*.6+q2*.45),qd); e+=uChuva*step(.96,texture2D(tRuido,vP.xz*.37+floor(uTempo*9.)*.173).a)*.4;
      c=mix(c,vec3(1.,.99,.97)*uLuz,clamp(e,0.,.93)); float al=mix(smoothstep(.0,.35,prof)*.82+.12,.9,qd); al=max(al,clamp(e,0.,.95));
      float gelo=smoothstep(.42,.62,uNeve)*lg; { vec2 p=vP.xz*.5; float r1=texture2D(tRuido,p*.23).r, tr=smoothstep(.022,.0,abs(texture2D(tRuido,p*.11).r-.5))+smoothstep(.014,.0,abs(texture2D(tRuido,p*.19+.3).r-.47)); vec3 ge=mix(vec3(.60,.82,.95),vec3(.86,.95,1.),smoothstep(.35,.65,r1)); ge=mix(ge,vec3(1.),clamp(tr,0.,1.)*.7); ge=ge*uLuz+uCorSol*pow(max(dot(normalize(vec3(g.x*.2,3.,g.y*.2)),hv),0.),90.)*.8; ge=mix(ge,ceuAgua(reflect(-v,vec3(0.,1.,0.))),pow(1.-max(v.y,0.),3.)*.5); c=mix(c,ge,gelo); al=mix(al,.97,gelo); }
      ${NEVOA.replace('NEV', '1.')} ${FIM}` });
  if (CAP !== 4 && (RIO.length || LAGOA.r)) {
  const P = [], K = [], I = [], qdo = i => i >= 0 && RIO[i][2] - RIO[i + 1]?.[2] > 1.2;
  RIO.forEach((q, i) => { const a = RIO[Math.max(0, i - 1)], b = RIO[Math.min(RIO.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, w = q[3] + .9; for (let k = 0; k <= 6; k++) { const u = k / 3 - 1; P.push(q[0] + nx * w * u, q[2], q[1] + nz * w * u); K.push(q[4], u * w, 0, 0); } if (i && !qdo(i - 1)) for (let k = 0; k < 6; k++) { const o = (i - 1) * 7 + k; I.push(o, o + 7, o + 1, o + 1, o + 7, o + 8); } });
  // cachoeira: a lâmina sai do planalto, faz a curva e cai na poça
  if (RIO.length) { const o = P.length / 3, Q = QUEDA, n = 12, s0 = RIO.find(q => Math.abs(q[0] - Q.x) < .1)?.[4] || 0; for (let i = 0; i <= n; i++) { const t = i / n, y = Q.y0 - (Q.y0 - Q.y1) * t ** 1.7, x = Q.x + .5 - 2.3 * Math.sqrt(t) - .25; for (let k = 0; k <= 6; k++) { const u = k / 3 - 1; P.push(x - (1 - u * u) * .25 * t, y - (i === n ? .1 : 0), Q.z + u * (Q.larg + .15 + t * .25)); K.push(s0 + t * 6, u * 2, suave(0, .22, t), 0); } if (i) for (let k = 0; k < 6; k++) { const e = o + (i - 1) * 7 + k; I.push(e, e + 7, e + 1, e + 1, e + 7, e + 8); } } }
  { const o = P.length / 3, L = LAGOA, n = 44, an = 7; P.push(L.x, L.n, L.z); K.push(0, 0, 0, 1); for (let r = 1; r <= an; r++) for (let i = 0; i < n; i++) { const a = i / n * 6.2832, R = (L.r + 1.8) * r / an; P.push(L.x + Math.cos(a) * R, L.n, L.z + Math.sin(a) * R); K.push(0, 0, 0, 1); const j = (i + 1) % n, e = o + 1 + (r - 1) * n; if (r === 1) I.push(o, e + j, e + i); else I.push(e - n + i, e - n + j, e + i, e + i, e - n + j, e + j); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(K, 4)); g.setIndex(I); g.computeBoundingSphere(); const doce = new THREE.Mesh(g, mDoce); doce.renderOrder = 2; cena.add(doce); A.doce = doce; }
  A.passo = c => { const p = 2; mar.position.set(Math.round(c.x / p) * p, 0, Math.round(c.z / p) * p); };
  A.trocar = n => { if (areal) return areal.trocar(n.pos); if (CAP === 4) return; mMar.defines = n.pos ? { REFLEXO: 1 } : {}; mMar.needsUpdate = true; mar.geometry.dispose(); mar.geometry = G(malha(n)); };
  A.mar = mar; return A;
}
