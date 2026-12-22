// Luz, névoa e o material de tecido. Tudo usa a mesma luz macia: difusa "abraçada" (passa um pouco
// da borda da sombra, como em pano), sombra colorida, contraluz do céu e névoa que toma a cor do sol.
import * as THREE from 'three';
import { criarEstampas } from './estampas.js';
export const U = { tempo: { value: 0 }, sol: { value: new THREE.Vector3(.45, .62, .5).normalize() }, corNevoa: { value: new THREE.Color('#bfe3f2') }, corNevoaSol: { value: new THREE.Color('#ffe2b0') }, densidade: { value: .0052 }, vento: { value: 1 }, heroi: { value: new THREE.Vector3() }, tinta: { value: 0 } };
export const TOM = `vec3 tomJogo(vec3 c){ c*=.95; float x=min(c.r,min(c.g,c.b)); float o=x<.08?x-6.25*x*x:.04; c-=o; float p=max(c.r,max(c.g,c.b)); if(p<.72) return c; float n=1.-.28*.28/(p+.28-.72); c*=n/p; float g=1.-1./(.18*(p-n)+1.); return mix(c,vec3(n),g); }`;
const C = THREE.ShaderChunk;
C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', TOM + ' vec3 CustomToneMapping( vec3 color ) { return tomJogo(color*toneMappingExposure); }');
C.lights_lambert_pars_fragment = C.lights_lambert_pars_fragment.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );', 'float nl = dot( geometryNormal, directLight.direction ); float dotNL = smoothstep(-.18,.95,nl)*1.02;');
C.fog_pars_vertex = '#ifdef USE_FOG\n varying vec3 vMundoF;\n#endif';
C.fog_vertex = '#ifdef USE_FOG\n vMundoF = (vec4(mvPosition.xyz,0.)*viewMatrix).xyz;\n#endif';
C.fog_pars_fragment = '#ifdef USE_FOG\n uniform vec3 fogColor; uniform float fogDensity; varying vec3 vMundoF; uniform vec3 uSol; uniform vec3 uNevoaSol;\n#endif';
C.fog_fragment = `#ifdef USE_FOG
 float dF=length(vMundoF); float fF=1.-exp(-pow(max(dF-18.,0.)*fogDensity,1.25)); float sF=pow(max(dot(vMundoF/dF,uSol),0.),5.);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(fogColor,uNevoaSol,sF*.75),min(fF,.93));
#endif`;
// liga os uniformes comuns a qualquer material do three
export function comum(m, extra, chave = '') {
  m.fog = true;
  m.onBeforeCompile = s => { s.uniforms.uSol = U.sol; s.uniforms.uNevoaSol = U.corNevoaSol; s.uniforms.uTempo = U.tempo; s.uniforms.uVento = U.vento; s.uniforms.uHeroi = U.heroi; extra?.(s); };
  m.customProgramCacheKey = () => 'fio' + chave; return m;
}
export const GLSL_CONTRALUZ = `{ float nv=clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.); vec3 cima=(vec4(normal,0.)*viewMatrix).xyz; outgoingLight+=diffuseColor.rgb*pow(nv,2.6)*(.25+.75*saturate(cima.y*.5+.6))*vec3(.62,.72,.85)*uContra; }`;
let est = null; export const estampas = () => (est ??= criarEstampas());

export function materialPano({ planar = false, contra = 1, dano = false, brilho = 0 } = {}) {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff }); const uDano = { value: 0 }, uTinge = { value: new THREE.Color(1, 1, 1) }, uBrilho = { value: brilho }, uSome = { value: 0 };
  m.userData = { uDano, uTinge, uBrilho, uSome };
  return comum(m, s => {
    const e = estampas(); Object.assign(s.uniforms, { tCor: { value: e.cor }, tRel: { value: e.rel }, uDano, uTinge, uBrilho, uSome, uContra: { value: contra } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aCor; attribute vec4 aTec; uniform float uEsc; varying vec4 vCorP; varying vec3 vObj; varying vec3 vNObj; flat varying vec2 vTec;
      #ifdef USE_INSTANCING_COLOR
      varying vec3 vInst;
      #endif`).replace('#include <begin_vertex>', `#include <begin_vertex>
      vCorP=vec4(aCor.rgb*aCor.rgb,aCor.a); vObj=position*uEsc; vNObj=normal; vTec=vec2(aTec.x*255.,aTec.y*10.2);`)
      .replace('uniform float uEsc;', 'const float uEsc=1.;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      precision highp sampler2DArray; uniform sampler2DArray tCor; uniform sampler2DArray tRel; uniform float uDano,uBrilho,uContra,uSome; uniform vec3 uTinge; uniform float uTempo;
      varying vec4 vCorP; varying vec3 vObj; varying vec3 vNObj; flat varying vec2 vTec; vec3 gRel;`)
      .replace('#include <color_fragment>', `
      { vec3 nO=normalize(vNObj+1e-4); vec3 w=pow(abs(nO),vec3(5.)); w/=w.x+w.y+w.z; float cam=floor(vTec.x+.5); vec3 p=vObj*vTec.y*.8;
        vec4 a=texture(tCor,vec3(p.zy,cam)),b=texture(tCor,vec3(p.xz,cam)),c=texture(tCor,vec3(p.xy,cam)); vec4 e=a*w.x+b*w.y+c*w.z;
        vec3 ra=texture(tRel,vec3(p.zy,cam)).xyz-vec3(.502,.502,.627), rb=texture(tRel,vec3(p.xz,cam)).xyz-vec3(.502,.502,.627), rc=texture(tRel,vec3(p.xy,cam)).xyz-vec3(.502,.502,.627);
        gRel=vec3(0.,ra.y,ra.x)*w.x+vec3(rb.x,0.,rb.y)*w.y+vec3(rc.x,rc.y,0.)*w.z; float claro=1.+(ra.z*w.x+rb.z*w.y+rc.z*w.z)*.9;
        vec3 base=mix(sqrt(max(vCorP.rgb*uTinge,0.)),sqrt(e.rgb/max(e.a,.01)),e.a); base*=base; 
        #if defined(USE_COLOR)||defined(USE_INSTANCING_COLOR)
        base*=vColor;
        #endif
        float ao=clamp(vCorP.a,0.,1.); diffuseColor.rgb=base*claro*mix(vec3(.42,.3,.46),vec3(1.),ao);
        if(uSome>0.){ float r=fract(sin(dot(floor(vObj*26.),vec3(12.99,78.2,37.7)))*43758.5); if(r<uSome) discard; } }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      normal=normalize(normal+normalize(normalMatrixF*(gRel+1e-5))*length(gRel)*.9);`)
      .replace('varying vec4 vCorP;', 'varying vec4 vCorP; varying mat3 normalMatrixF;')
      .replace('#include <opaque_fragment>', GLSL_CONTRALUZ + 'outgoingLight=mix(outgoingLight,vec3(1.,.95,.85)*1.3,uDano); outgoingLight+=diffuseColor.rgb*uBrilho;\n#include <opaque_fragment>');
    s.vertexShader = s.vertexShader.replace('varying vec4 vCorP;', 'varying vec4 vCorP; varying mat3 normalMatrixF;').replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>
      normalMatrixF=normalMatrix;
      #ifdef USE_INSTANCING
      normalMatrixF=normalMatrix*mat3(instanceMatrix);
      #endif`);
  }, 'pano' + contra);
}
