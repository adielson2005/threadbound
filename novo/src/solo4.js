// O chão e o fundo do mar do museu: ladrilho em roda em volta do centro de cada sala, areia juntada nas beiradas,
// o jardim do fundo com a luz da água dançando em cima, e a redoma de vidro que segura o mar do lado de fora.
import * as THREE from 'three';
import { SALAS, PASSOS, POCO, FUNDO } from './mapa4.js';
import { U, comum, ligaTempo, GLSL_TEMPO } from './materiais.js';
import { EST } from './estampas.js';
const n1 = v => v.toFixed(1), TODAS = [...Object.values(SALAS), ...Object.values(PASSOS)];
export const REDOMA = [0, -14, 164]; // centro x, z e raio
// luz da água: duas redes de ondinhas que se cruzam
export const GLSL_CAUSTICA = `
#ifndef CAUSTICA
#define CAUSTICA
 float caustica(sampler2D t,vec2 p,float s){ float a=texture2D(t,p*.052+s*vec2(.011,.007)).r, b=texture2D(t,p*.052-s*vec2(.009,-.010)+.37).r, c=texture2D(t,p*.121+s*vec2(-.013,.011)).r, d=texture2D(t,p*.121+s*vec2(.012,-.008)+.21).r; return pow(clamp(1.-abs(a-b)*9.,0.,1.),2.2)+.6*pow(clamp(1.-abs(c-d)*8.,0.,1.),2.); }
#endif
`;
export const GLSL_GRAMA4 = `
 vec3 corGrama(float n,vec2 p){ vec3 g=mix(vec3(.05,.42,.42),vec3(.10,.58,.50),smoothstep(.36,.41,n)); g=mix(g,vec3(.34,.76,.56),smoothstep(.49,.54,n)); return mix(g,vec3(.98,.50,.60),smoothstep(.61,.66,n)); }
 const vec3 SA[${TODAS.length}]=vec3[${TODAS.length}](${TODAS.map(([x, z, r]) => `vec3(${n1(x)},${n1(z)},${n1(r)})`).join(',')});
 const vec3 PO4=vec3(${POCO.map(n1).join(',')});`;
// a borda do buraco também junta areia
export const BARRANCO4 = 'kk<.25?vec3(.46,.44,.70):kk<.5?vec3(.66,.60,.82):kk<.75?vec3(.36,.38,.64):vec3(.86,.70,.80)';
export const SOLO4 = `
      float hh=vP.y; vec3 sa=vec3(0.); float ds=1e4, qual=0.; for(int i=0;i<${TODAS.length};i++){ float e=length(vP.xz-SA[i].xy)-SA[i].z; if(e<ds){ ds=e; sa=SA[i]; qual=float(i); } } ds=max(ds,PO4.z-length(vP.xz-PO4.xy));
      vec2 qs=vP.xz-sa.xy; float Rr=length(qs), pix=max(length(gx),length(gy)); vec2 cel; float ju, id, an4=0.;
      float bo=A.g+(R2.r-.5)*.10, cm=smoothstep(.42,.5,bo)*smoothstep(-3.4,-2.2,ds);
      if(cm>.5){ vec2 g4=vP.xz/1.55, f4=fract(g4); cel=floor(g4); vec2 m4=min(f4,1.-f4)*1.55; ju=min(m4.x,m4.y); id=h1(cel+3.); an4=mod(cel.x+cel.y,2.); }
      else { float an=Rr/1.75, ii=floor(an), ns=max(6.,floor(6.2832*(ii+.5)*1.75/2.05)), s4=(atan(qs.y,qs.x)/6.2832+.5)*ns+mod(ii,2.)*.5; vec2 f4=vec2(fract(an),fract(s4)); cel=vec2(ii,floor(s4)); ju=min(min(f4.x,1.-f4.x)*1.75,min(f4.y,1.-f4.y)*6.2832*Rr/ns); id=h1(cel*1.7+qual); an4=mod(ii,4.); }
      vec4 pd=CHAO(tCor,.16,30.); vec3 pr=CHAO(tRel,.16,30.).xyz-ZR; float lp=dot(pd.rgb,vec3(.3,.6,.1));
      vec3 la=mix(vec3(.97,.90,.80),vec3(.85,.80,.93),step(.62,id)); la=mix(la,vec3(.98,.80,.74),step(.90,id)); la=cm>.5?mix(la,vec3(.36,.47,.80),an4*.72):mix(la,mix(vec3(.30,.42,.78),vec3(.42,.56,.88),id),step(2.5,an4)*step(an4,3.5));
      la*=(.90+.16*R2.r)*mix(1.,.55+lp*.9,.4); float jt=smoothstep(.10+pix,.035,ju); la=mix(la,cm>.5?vec3(.60,.52,.60):mix(vec3(.62,.54,.66),vec3(.96,.72,.30),step(2.5,an4)),jt*.8); cor=la; re=pr*.35*(1.-jt);
      float wa=smoothstep(.34,.60,vSolo.x+(R2.r-.5)*.45); if(wa>.01){ vec4 ac=CHAO(tCor,.19,27.); vec3 ar=CHAO(tRel,.19,27.).xyz-ZR; vec3 areia=mix(vec3(.96,.80,.62),vec3(1.,.90,.78),smoothstep(.4,.6,R1.r))*(.88+.24*R2.r); areia=mix(areia,ac.rgb*vec3(1.08,1.02,1.04),ac.a*.7)*(1.+ar.z); cor=mix(cor,areia,wa); re=mix(re,ar,wa); }
      gr*=.84+.36*R2.r; float gw=smoothstep(.34,.55,vSolo.y+(R2.r-.5)*.5); if(gw>.01){ vec4 gc=CHAO(tCor,.30,26.); vec3 g3=CHAO(tRel,.30,26.).xyz-ZR; cor=mix(cor,mix(gr,gc.rgb*(.45+gr*1.2),gc.a*.45)*(1.+g3.z*1.1),gw); re=mix(re,g3,gw); }
      cm=0.; float nv=0., brN=0.;`;
// --- fundo do mar: areia ondulada com luz dançando, que vai sumindo no azul ---
export function criarFundo(cena, texRuido) {
  const g = new THREE.PlaneGeometry(900, 900, 90, 90).rotateX(-Math.PI / 2), p = g.attributes.position, d = (x, z) => Math.hypot(x - REDOMA[0], z - REDOMA[1]);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = Math.max(0, Math.min(1, (d(x, z) - 150) / 90)); p.setY(i, FUNDO + .5 + Math.sin(x * .07 + z * .03) * .5 + Math.sin(z * .09) * .5 + k * k * (14 + 22 * Math.abs(Math.sin(x * .021 + 1) * Math.cos(z * .026)))); } g.computeVertexNormals();
  const m = comum(new THREE.MeshLambertMaterial(), s => { Object.assign(s.uniforms, { tRuido: { value: texRuido }, tCor: EST.cor, uContra: { value: .3 } }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n precision highp sampler2DArray; uniform sampler2DArray tCor; varying vec3 vP; uniform sampler2D tRuido; uniform float uTempo; ${GLSL_CAUSTICA}`).replace('#include <color_fragment>', `{ vec4 a=texture2D(tRuido,vP.xz*.021), b=texture2D(tRuido,vP.xz*.13); vec3 c=mix(vec3(.62,.74,.78),vec3(.90,.86,.78),smoothstep(.36,.62,a.r))*(.86+.28*b.r); float u=sin(vP.x*1.9+vP.z*.8+a.r*30.+b.r*4.); c*=1.+u*.05; float f1=texture2D(tRuido,vP.xz*.034+.3).r; vec3 cc=b.r<.45?vec3(.94,.42,.56):b.r<.55?vec3(.50,.44,.84):vec3(.24,.70,.62); c=mix(c,cc,smoothstep(.52,.62,f1)*.75); c+=vec3(.55,.8,.8)*caustica(tRuido,vP.xz*.55,uTempo)*.26*step(vP.y,2.); diffuseColor.rgb=c; }`); }, 'fundo4');
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = false; cena.add(o); return o;
}
// --- a redoma: gomos de vidro com nervuras de latão, borda acesa e o mar escuro atrás ---
export function criarRedoma(cena, texRuido) {
  const [X, Z, R] = REDOMA, N = 20, q = Math.PI / 2, uni = ligaTempo({ uTempo: U.tempo, uSol: U.sol, uCorSol: U.corSol, fogColor: U.corNevoa, tRuido: { value: texRuido }, uMeio: U.meio });
  const vidro = new THREE.Mesh(new THREE.SphereGeometry(R, 60, 22, 0, 6.2832, 0, q * 1.06), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: uni, vertexShader: 'varying vec3 vP,vN; varying vec2 u; void main(){ u=uv; vN=normalize(position); vec4 p=modelMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `varying vec3 vP,vN; varying vec2 u; uniform float uTempo; uniform vec3 uSol,uCorSol,fogColor,uMeio; uniform sampler2D tRuido; ${GLSL_TEMPO} ${GLSL_CAUSTICA} void main(){ vec3 v=normalize(cameraPosition-vP); float f=pow(1.-abs(dot(v,vN)),2.6); vec2 g=vec2(u.x*${N}.,(1.-u.y)*7.), q=abs(fract(g)-.5); vec2 w=fwidth(g)*1.2; float ne=max(smoothstep(.5-.022-w.x,.5-.012,q.x),smoothstep(.5-.03-w.y,.5-.018,q.y)); ne*=smoothstep(.02,.10,u.y<.999?1.-u.y+.02:0.); vec3 h=normalize(v+uSol); float br=pow(abs(dot(h,vN)),70.); vec3 lt=vec3(.98,.76,.40)*(.35+.75*uLuz); float li=caustica(tRuido,vP.xz*.30+vP.y*.3,uTempo)*.10*smoothstep(8.,70.,vP.y); float al=clamp(f*.30+li+br*.5,0.,.55); vec3 c=mix(uMeio*1.25+.12,uCorSol,br); c=mix(c,lt,ne*.8); al=mix(al,.62,ne); float d=length(cameraPosition-vP); al*=mix(1.,.45,smoothstep(60.,260.,d)); gl_FragColor=vec4(c,al);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }));
  vidro.position.set(X, FUNDO + 1, Z); vidro.renderOrder = 6; cena.add(vidro); return vidro;
}
