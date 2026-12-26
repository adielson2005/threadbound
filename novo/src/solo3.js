// O chão do sertão: areia com marcas de vento, terra rachada, capim seco que fica verde depois da
// chuva, e o mar de areia que cerca o mapa no lugar da água.
import * as THREE from 'three';
import { X0, Z0, LARG, PROF, LAGOA } from './mapa.js';
import { comum } from './materiais.js';
import { EST } from './estampas.js';
const n1 = v => v.toFixed(1);
// quanto o lugar já está verde: o oásis sempre, o resto só com a chuva; e a cor do capim
export const GLSL_GRAMA3 = `
 float verdeEm(vec2 p){ return max(uVerde,smoothstep(17.,11.,length(p-vec2(${n1(LAGOA.x)},${n1(LAGOA.z)})))); }
 vec3 corGrama(float n,vec2 p){ vec3 s=mix(vec3(.66,.47,.20),vec3(.80,.60,.27),smoothstep(.36,.41,n)); s=mix(s,vec3(.90,.73,.38),smoothstep(.52,.57,n)); vec3 g=mix(vec3(.17,.42,.13),vec3(.30,.55,.15),smoothstep(.36,.41,n)); g=mix(g,vec3(.48,.68,.20),smoothstep(.49,.54,n)); g=mix(g,vec3(.72,.78,.28),smoothstep(.62,.67,n)); return mix(s,g,verdeEm(p)); }`;
// areia: R1 e R2 são as manchas grandes e pequenas; perto = 1 junto da câmera (as ondinhas somem de longe)
const GLSL_AREIA = `
 vec3 areia3(vec2 p,vec4 R1,vec4 R2,float perto,out vec2 on){ float u=p.x*2.3+p.y*.7+R1.r*30.+R2.r*4.5, r=sin(u), k=perto*smoothstep(.40,.56,R1.g*.4+R2.r*.6); on=vec2(cos(u),cos(u)*.3)*k*.20; vec3 a=mix(vec3(.93,.62,.33),vec3(1.,.80,.50),smoothstep(.38,.62,R1.r)); return a*(.92+.16*R2.r)*(1.+r*k*.07); }`;
export const BARRANCO3 = 'kk<.25?vec3(.86,.48,.29):kk<.5?vec3(.96,.66,.40):kk<.75?vec3(.72,.36,.25):vec3(1.,.80,.56)';
export const SOLO3 = `
      float hh=vP.y, perto3=smoothstep(46.,14.,length(cameraPosition-vP)), vd=verdeEm(vP.xz); vec2 on3;
      float wa=smoothstep(.28,.72,vSolo.x+(R2.r-.5)*.9+(R1.r-.5)*.4);
      { vec4 rc=CHAO(tCor,.15,29.); re=CHAO(tRel,.15,29.).xyz-ZR; vec3 te=mix(vec3(.78,.47,.27),vec3(.90,.62,.38),smoothstep(.40,.60,R1.r))*(.88+.24*R2.r); cor=mix(te,rc.rgb*mix(vec3(1.),te*1.5,.5),rc.a*.8)*(1.+re.z*1.1); cor*=mix(vec3(1.),vec3(.74,.70,.72),uVerde); }
      gr*=.84+.36*R2.r; float gw=smoothstep(.30,.52,vSolo.y*(.42+.62*vd)+(R1.b-.5)*.8+(R2.r-.5)*.45)*(1.-wa); if(gw>.01){ vec4 gc=CHAO(tCor,.30,26.); vec3 g3=CHAO(tRel,.30,26.).xyz-ZR; vec3 q=mix(gr,gc.rgb*(.45+gr*1.2),gc.a*.5)*(1.+g3.z*1.1); q*=1.-.18*smoothstep(.55,.35,texture2D(tRuido,vP.xz*.31).r); cor=mix(cor,q,gw); re=mix(re,g3,gw); }
      if(wa>.01){ vec4 ac=CHAO(tCor,.17,27.); vec3 ar=CHAO(tRel,.17,27.).xyz-ZR; vec3 a3=areia3(vP.xz,R1,R2,perto3,on3); a3=mix(a3,a3*ac.rgb*1.35,ac.a*.7)*(1.+ar.z); cor=mix(cor,a3,wa); re=mix(re,ar+vec3(on3,0.),wa); }
      float bo=A.g+(R2.r-.5)*.3+(texture2D(tRuido,vP.xz*.5).r-.5)*.16, cm=smoothstep(.38,.5,bo), be=smoothstep(.16,.42,bo)*(1.-cm);
      float pd3=max(smoothstep(11.,9.,length(vP.xz-vec2(0.,26.))+(R2.r-.5)*3.),smoothstep(14.,12.,length(vP.xz-vec2(0.,-46.))+(R2.r-.5)*3.));
      if(be+cm>.01){ vec4 tc=CHAO(tCor,.30,28.); vec3 tr=CHAO(tRel,.30,28.).xyz-ZR; vec3 te=mix(vec3(.72,.45,.26)*(.8+.4*R2.r),tc.rgb*vec3(1.25,1.02,.85),tc.a)*(1.+tr.z); float q=smoothstep(.0,.5,be+cm*1.4+tr.z*.7); cor=mix(cor,te,q*.85); re=mix(re,tr,q); }
      cm*=pd3; if(cm>.01){ vec4 pd=CHAO(tCor,.2,30.); vec3 pr=CHAO(tRel,.2,30.).xyz-ZR; vec3 trilha=mix(vec3(.88,.62,.42),pd.rgb*vec3(1.08,1.,.92),pd.a)*(1.+pr.z)*(.88+.24*R2.r); cor=mix(cor,trilha,cm); re=mix(re,pr*1.1,cm); }
      float nv=0., brN=0.;`;
export const AREIA_FORA = GLSL_AREIA;
// --- mar de areia: dunas até o horizonte. Dentro do mapa fica escondido por baixo do terreno ---
export function criarAreal(cena, texRuido, detalhe) {
  const G = n => { const g = new THREE.PlaneGeometry(1500, 1500, n, n).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) for (const e of ['X', 'Z']) { const x = p['get' + e](i) / 750; p['set' + e](i, (Math.abs(x) ** 2.2 * .86 + Math.abs(x) * .14) * Math.sign(x) * 750); } return g; };
  const cx = X0 + LARG / 2, cz = Z0 + PROF / 2;
  const m = comum(new THREE.MeshLambertMaterial(), s => { Object.assign(s.uniforms, { tRuido: { value: texRuido }, uContra: { value: .3 } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      varying vec3 vP; float dn(vec2 p){ float u=p.x*.021+p.y*.008+sin(p.y*.019+p.x*.006)*1.3+sin(p.x*.011-p.y*.031)*.7, f=fract(u); return f<.68?smoothstep(0.,.68,f):1.-smoothstep(.68,1.,f); }
      float alt3(vec2 p){ vec2 q=abs(p-vec2(${n1(cx)},${n1(cz)}))-vec2(${n1(LARG / 2)},${n1(PROF / 2)}); float d=max(q.x,q.y); return d<-1.5?-4.:mix(.9,1.+dn(p)*(9.+6.*sin(p.x*.013+p.y*.009)),smoothstep(0.,60.,d)); }`)
      .replace('#include <beginnormal_vertex>', 'vec4 w0=modelMatrix*vec4(position,1.); float a0=alt3(w0.xz); vec3 objectNormal=normalize(vec3(a0-alt3(w0.xz+vec2(2.,0.)),2.,a0-alt3(w0.xz+vec2(0.,2.))));')
      .replace('#include <begin_vertex>', 'vec3 transformed=vec3(position.x,a0,position.z); vP=vec3(w0.x,a0,w0.z);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n varying vec3 vP; uniform sampler2D tRuido; ${GLSL_AREIA}`)
      .replace('#include <color_fragment>', '{ vec2 o3; diffuseColor.rgb=areia3(vP.xz,texture2D(tRuido,vP.xz*.021),texture2D(tRuido,vP.xz*.13),smoothstep(46.,14.,length(cameraPosition-vP)),o3); }'); }, 'areal');
  const o = new THREE.Mesh(G(detalhe ? 150 : 96), m); o.frustumCulled = false; o.receiveShadow = false; cena.add(o);
  return { o, trocar(d) { o.geometry.dispose(); o.geometry = G(d ? 150 : 96); } };
}
