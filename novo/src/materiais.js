// Luz, névoa e o material de tecido. Tudo usa a mesma luz macia: difusa "abraçada" (passa um pouco
// da borda da sombra, como em pano), sombra colorida, contraluz do céu e névoa que toma a cor do sol.
import * as THREE from 'three';
import { EST } from './estampas.js';
import { LUGAR, CAP, X0, Z0, CEL, NX, NZ } from './mapa.js';
export const U = { tempo: { value: 0 }, sol: { value: new THREE.Vector3(.45, .62, .5).normalize() }, corNevoa: { value: new THREE.Color('#bfe3f2') }, corNevoaSol: { value: new THREE.Color('#ffe2b0') }, densidade: { value: .0052 }, vento: { value: 1 }, heroi: { value: new THREE.Vector3() }, tinta: { value: 0 }, ruido: { value: null },
  // mexidos pelo relógio do mundo (tempo.js)
  est: { value: new THREE.Vector4(1, 0, 0, 0) }, neve: { value: 0 }, molhado: { value: 0 }, noite: { value: 0 }, luz: { value: new THREE.Color(1, 1, 1) }, lamp: { value: Array.from({ length: 5 }, () => new THREE.Vector4()) }, solCeu: { value: new THREE.Vector3(.45, .62, .5).normalize() }, lua: { value: new THREE.Vector3(0, .6, -.6) },
  alto: { value: new THREE.Color('#4b97dd') }, meio: { value: new THREE.Color('#91d1f3') }, nuvemL: { value: new THREE.Color('#fff8fb') }, nuvemS: { value: new THREE.Color('#cddffd') }, corSol: { value: new THREE.Color('#ffe0ae') }, aguaCor: { value: new THREE.Color(1, 1, 1) }, nublado: { value: 0 }, raio: { value: 0 }, arco: { value: 0 }, aurora: { value: 0 }, estrelas: { value: 0 }, chuva: { value: 0 }, nevando: { value: 0 }, muro: { value: new THREE.Vector4(0, -1, -150, 0) }, mare: { value: 0 }, onda: { value: 1 },
  // névoa do recife: nível, quanto fecha, força e os lugares limpos (x, y, z, raio)
  nv: { value: new THREE.Vector4(-3, .3, 0, 0) }, nvL: { value: Array.from({ length: 5 }, () => new THREE.Vector4(0, 0, 0, 0)) }, nvC: { value: new THREE.Color('#d6d3f2') },
  verde: { value: 0 },
  // sombra: x = largura da borda, y = liga o mapa de longe; chão: foto do terreno vista de cima (cor da luz que volta dele), onde ela está e a força
  somb: { value: new THREE.Vector4(1, 0, 0, 0) }, sombT: { value: null }, sombL: { value: null }, chao: { value: null }, chaoM: { value: new THREE.Vector4(0, 0, 100, 0) }, alt: { value: null } }; // o sertão antes (0) e depois (1) da chuva
const RECIFE = CAP === 2;
// quanto do caminho do olhar passa por dentro da névoa, descontando as bolhas de ar limpo
export const GLSL_NEVOA = !RECIFE ? '' : `
#ifndef NEVOA2
#define NEVOA2
 uniform vec4 uNv; uniform vec4 uNvL[5]; uniform vec3 uNvC;
 float naNevoa(vec3 o,vec3 d,float L,float t){ if(uNv.z<.01) return 0.; L=min(L,85.); float dy=abs(d.y)<1e-3?1e-3:d.y; float tc=clamp((uNv.x-o.y)/dy,0.,L); vec2 pe=o.xz+d.xz*tc; float n=uNv.x+(sin(pe.x*.31+t*.55)+sin(pe.y*.27-t*.42)+sin((pe.x-pe.y)*.62+t*.9)*.45)*.17; tc=(n-o.y)/dy; float a=0.,b=L; if(o.y>n){ if(dy>0.||tc>L) return 0.; a=tc; } else if(dy>0.) b=min(tc,L);
  float l=b-a; for(int i=0;i<5;i++){ vec4 q=uNvL[i]; if(q.w<.05) continue; vec3 m=o-q.xyz; float e=dot(m,d), h=e*e-dot(m,m)+q.w*q.w; if(h<=0.) continue; h=sqrt(h); l-=max(min(-e+h,b)-max(-e-h,a),0.); }
  return (1.-exp(-max(l,0.)*uNv.y))*uNv.z; }
#endif
`;
export const ligaNevoa = u => RECIFE ? Object.assign(u, { uNv: U.nv, uNvL: U.nvL, uNvC: U.nvC }) : u;
// estações, neve, chuva e lampiões: o mesmo trecho entra em todo material do mundo
const p2 = l => `vec2(${l[0].toFixed(1)},${l[1].toFixed(1)})`;
// fiapos de vento em espiral numa coluna: somem na beirada (dd = quanto a parede olha para a câmera), para ela não parecer papel
export const GLSL_FIAPO = `uniform sampler2D tRuido; vec2 fiapo(vec2 u,float t,float dd){ vec4 a=texture2D(tRuido,vec2(u.x*2.-t*.42+u.y*1.3,u.y*.55-t*.16)), b=texture2D(tRuido,vec2(u.x*3.-t*.63+u.y*2.1,u.y*1.1-t*.27)); return vec2((smoothstep(.40,.66,a.r)*.7+smoothstep(.46,.74,b.r)*.6)*smoothstep(0.,.6,dd),b.r); }`;
export const GLSL_TEMPO = `
#ifndef TEMPO
#define TEMPO
 vec3 lampW=vec3(0.); uniform vec4 uEstac; uniform float uNeve,uMolhado,uNoite,uVerde; uniform vec3 uLuz; uniform vec4 uLamp[5];
 float lgN(vec2 p){ return length(p-${p2(LUGAR.natal)}); } float lgE(vec2 p){ return length(p-${p2(LUGAR.enigmas)}); }
 vec4 estacao(vec2 p){ vec4 e=mix(uEstac,vec4(0.,0.,0.,1.),smoothstep(34.,24.,lgN(p))); return mix(e,vec4(0.,1.,0.,0.),smoothstep(34.,24.,lgE(p))); }
 float neve(vec2 p,float r){ float g=uNeve*smoothstep(24.,34.,lgE(p)); return max(smoothstep(25.,22.5,lgN(p)+(r-.5)*7.),smoothstep(r,r+.2,g*1.22)); }
 vec3 lampioes(vec3 p,vec3 n){ vec3 s=vec3(0.); if(uLamp[0].w+uLamp[1].w+uLamp[2].w+uLamp[3].w+uLamp[4].w<.01) return s; for(int i=0;i<5;i++){ vec4 l=uLamp[i]; if(l.w<.01) continue; vec3 d=l.xyz-p; float q=dot(d,d); s+=l.w*exp(-q*.028)*(.35+.65*max(dot(n,d)/sqrt(q+.01),0.)); } return s*vec3(1.,.66,.3)*2.3; }
#endif
`;
export const ligaTempo = u => Object.assign(u, { uEstac: U.est, uNeve: U.neve, uMolhado: U.molhado, uNoite: U.noite, uVerde: U.verde, uLuz: U.luz, uLamp: U.lamp });
export const TOM = `vec3 tomJogo(vec3 c){ c*=.97; float lu=dot(c,vec3(.3,.6,.1)); c=max(vec3(0.),mix(vec3(lu),c,1.05)); float x=min(c.r,min(c.g,c.b)); float o=x<.08?x-6.25*x*x:.04; c-=o; float p=max(c.r,max(c.g,c.b)); if(p<.72) return c; float n=1.-.28*.28/(p+.28-.72); c*=n/p; float g=1.-1./(.18*(p-n)+1.); return mix(c,vec3(n),g); }`;
const C = THREE.ShaderChunk;
C.tonemapping_pars_fragment = C.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', TOM + ' vec3 CustomToneMapping( vec3 color ) { return tomJogo(color*toneMappingExposure); }');
C.lights_lambert_pars_fragment = C.lights_lambert_pars_fragment.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );', `float nl = dot( geometryNormal, directLight.direction );
#ifdef LUZ_CHAPADA
 float dotNL = mix(smoothstep(-.18,.95,nl),smoothstep(.02,.22,nl)*.86,.7);
#else
 float dotNL = mix(smoothstep(-.14,1.02,nl)*1.04,smoothstep(.0,.42,nl)*.86,.28); // o cenário mostra a forma: ladeira, telhado e pedra vão escurecendo aos poucos
#endif`);
// sombra em dois mapas: o de perto é nítido e anda com a heroína; o de longe cobre o resto da ilha e quase nunca é refeito.
// Na beirada a sombra passa por um tom quente, como luz de verdade atravessando a borda das coisas.
// A comparação de profundidade é feita pela placa de vídeo (sampler2DShadow), que já lê 4 pontos de cada vez: 4 leituras
// dão a mesma conta que antes gastava 16. Com o mapa grande (uSomb.x menor que 1) são 9, para a borda continuar macia.
C.shadowmask_pars_fragment = '';
C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace(/uniform sampler2D directionalShadowMap\[ NUM_DIR_LIGHT_SHADOWS \];/, 'uniform highp sampler2DShadow tSomb,tSombL;').replace(/#endif\s*$/, `
 uniform vec4 uSomb;
 float sombraSuave(highp sampler2DShadow m,vec2 tam,vec3 c){ vec2 t=vec2(1.)/tam, uv=c.xy, f=fract(uv*tam+.5); uv-=f*t;
  if(uSomb.x>.75){ vec2 a=2.-f, b=1.+f, pa=(1./a-1.)*t, pb=(1.+f/b)*t; return (texture(m,vec3(uv+pa,c.z))*a.x*a.y+texture(m,vec3(uv+vec2(pb.x,pa.y),c.z))*b.x*a.y+texture(m,vec3(uv+vec2(pa.x,pb.y),c.z))*a.x*b.y+texture(m,vec3(uv+pb,c.z))*b.x*b.y)/9.; }
  vec2 w0=4.-3.*f, w2=1.+3.*f, p0=((3.-2.*f)/w0-2.)*t, p1=((3.+f)/7.)*t, p2=(f/w2+2.)*t; vec3 wx=vec3(w0.x,7.,w2.x), px=vec3(p0.x,p1.x,p2.x);
  float s=0.; s+=dot(wx,vec3(texture(m,vec3(uv+vec2(px.x,p0.y),c.z)),texture(m,vec3(uv+vec2(px.y,p0.y),c.z)),texture(m,vec3(uv+vec2(px.z,p0.y),c.z))))*w0.y; s+=dot(wx,vec3(texture(m,vec3(uv+vec2(px.x,p1.y),c.z)),texture(m,vec3(uv+vec2(px.y,p1.y),c.z)),texture(m,vec3(uv+vec2(px.z,p1.y),c.z))))*7.; s+=dot(wx,vec3(texture(m,vec3(uv+vec2(px.x,p2.y),c.z)),texture(m,vec3(uv+vec2(px.y,p2.y),c.z)),texture(m,vec3(uv+vec2(px.z,p2.y),c.z))))*w2.y; return s/144.; }
 vec3 bordaQuente(float s){ return mix(vec3(s),pow(vec3(max(s,1e-4)),vec3(.62,1.02,1.5)),.85); }
#endif`);
C.lights_fragment_begin = C.lights_fragment_begin.replace(/#if \( NUM_DIR_LIGHTS > 0 \) && defined\( RE_Direct \)[\s\S]*?#pragma unroll_loop_end\s*#endif/, `#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
 { DirectionalLight luzD=directionalLights[0]; getDirectionalLightInfo(luzD,directLight);
 #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  if(receiveShadow){ vec3 c0=vDirectionalShadowCoord[0].xyz; c0.z+=directionalLightShadows[0].shadowBias; vec2 q0=abs(c0.xy-.5); float bd=smoothstep(.44,.495,max(q0.x,q0.y)), sm=1.; if(bd<1.&&c0.z<=1.) sm=sombraSuave(tSomb,directionalLightShadows[0].shadowMapSize,c0);
  #if NUM_DIR_LIGHT_SHADOWS > 1
   if(bd>0.&&uSomb.y>.5){ vec3 c1=vDirectionalShadowCoord[1].xyz; c1.z+=directionalLightShadows[1].shadowBias; vec2 q1=abs(c1.xy-.5); float s1=1.; if(max(q1.x,q1.y)<.5&&c1.z<=1.) s1=texture(tSombL,c1); sm=mix(sm,s1,bd); } else sm=mix(sm,1.,bd);
  #else
   sm=mix(sm,1.,bd);
  #endif
  directLight.color*=bordaQuente(sm); }
 #endif
 RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight ); }
#endif`);
C.fog_pars_vertex = '#ifdef USE_FOG\n varying vec3 vMundoF;\n#endif';
C.fog_vertex = '#ifdef USE_FOG\n vMundoF = (vec4(mvPosition.xyz,0.)*viewMatrix).xyz;\n#endif';
C.fog_pars_fragment = '#ifdef USE_FOG\n uniform vec3 fogColor; uniform float fogDensity; varying vec3 vMundoF; uniform vec3 uSol; uniform vec3 uNevoaSol;' + (RECIFE ? ' uniform float uNvT;' + GLSL_NEVOA : '') + '\n#endif';
C.fog_fragment = `#ifdef USE_FOG
 float dF=length(vMundoF); float fF=1.-exp(-pow(max(dF-18.,0.)*fogDensity,1.25)); float sF=pow(max(dot(vMundoF/dF,uSol),0.),5.);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(fogColor,uNevoaSol,sF*.75),min(fF,.93));${RECIFE ? ' gl_FragColor.rgb=mix(gl_FragColor.rgb,uNvC,naNevoa(cameraPosition,vMundoF/dF,dF,uNvT));' : ''}
#endif`;
THREE.MeshLambertMaterial.prototype.onBeforeCompile = s => { s.uniforms.uSomb = U.somb; s.uniforms.tSomb = U.sombT; s.uniforms.tSombL = U.sombL; }; // o material simples também lê os mapas de sombra
// liga os uniformes comuns a qualquer material do three
export function comum(m, extra, chave = '') {
  m.fog = true;
  m.onBeforeCompile = s => { s.uniforms.uSol = U.sol; s.uniforms.uNevoaSol = U.corNevoaSol; s.uniforms.uTempo = U.tempo; s.uniforms.uVento = U.vento; s.uniforms.uHeroi = U.heroi; s.uniforms.uSomb = U.somb; s.uniforms.tSomb = U.sombT; s.uniforms.tSombL = U.sombL; ligaTempo(s.uniforms); if (RECIFE) { ligaNevoa(s.uniforms); s.uniforms.uNvT = U.tempo; } extra?.(s); mundo(m, s); if (s.fragmentShader.includes('chapado(')) s.fragmentShader = '#define LUZ_CHAPADA\n' + s.fragmentShader; if (!m.userData.cel && s.fragmentShader.includes('#include <lights_fragment_end>')) { s.uniforms.tNuvem = U.ruido; s.uniforms.uTempoN = U.tempo; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n uniform sampler2D tNuvem; uniform float uTempoN;').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + GLSL_NUVEM); } };
  m.customProgramCacheKey = () => 'fio' + chave; return m;
}
// luz que bate no chão e volta: o que está perto da grama fica esverdeado por baixo, perto da areia fica dourado; e o pé das coisas escurece
const mundoAlt = `(vec2(p.x-(${X0.toFixed(1)}),p.z-(${Z0.toFixed(1)}))+${(CEL / 2).toFixed(3)})/vec2(${(NX * CEL).toFixed(3)},${(NZ * CEL).toFixed(3)})`;
const GLSL_VOLTA = ` uniform sampler2D tChao,tAltG; uniform vec4 uChaoM;
 void voltaChao(vec3 p,vec3 n,vec3 cor,inout vec3 dir,inout vec3 ind){ if(uChaoM.w<.01) return; vec2 ua=${mundoAlt}; if(ua.x<0.||ua.x>1.||ua.y<0.||ua.y>1.) return; float h=max(p.y-texture2D(tAltG,ua).r,0.), lado=smoothstep(.96,.35,n.y);
  float pe=1.-.42*exp(-h*2.6)*lado; dir*=mix(1.,pe,.6); ind*=pe; float b=clamp(.52-n.y*.62,0.,1.)*exp(-h*.24)*uChaoM.w; if(b>.004) ind+=cor*textureLod(tChao,(p.xz-uChaoM.xy)/(2.*uChaoM.z)+.5,1.5).rgb*b; }`;
// neve no que olha para cima, chuva que escurece, lampiões à noite; personagens recebem a cor da hora
function mundo(m, s) {
  if (!s.fragmentShader.includes('#include <lights_lambert_fragment>')) return; const neva = m.userData.neva, volta = !m.userData.chao; if (volta) { s.uniforms.tChao = U.chao; s.uniforms.uChaoM = U.chaoM; s.uniforms.tAltG = U.alt; }
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL_TEMPO + (volta ? GLSL_VOLTA : '')).replace('#include <lights_lambert_fragment>', `
   vec3 pW=cameraPosition+vMundoF, nW=normalize((vec4(normal,0.)*viewMatrix).xyz);
   ${neva ? `{ float kN=0.; if(uNeve>.001||lgN(pW.xz)<30.){ float lN=length(vMundoF)*.03; kN=neve(pW.xz,textureLod(tNuvem,pW.xz*.13,log2(max(lN,1.))).r*.75)*smoothstep(.22,.6,nW.y+(textureLod(tNuvem,pW.xz*.9,log2(max(lN*7.,1.))).r-.5)*.3)*step(.25,pW.y); } diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.28*uMolhado*smoothstep(-.3,.6,nW.y)),vec3(.90,.95,1.),kN); }` : ''}
   #include <lights_lambert_fragment>`).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n lampW=lampioes(pW,nW); reflectedLight.indirectDiffuse+=diffuseColor.rgb*lampW*.42;' + (volta ? ' voltaChao(pW,nW,diffuseColor.rgb,reflectedLight.directDiffuse,reflectedLight.indirectDiffuse);' : ''));
}
// sombra das nuvens passando devagar por cima de tudo
const GLSL_NUVEM = CAP === 4 ? /* a luz da água dançando em cima de tudo */ `{ vec2 pN=(cameraPosition+vMundoF).xz*.30, tN=uTempoN*vec2(.030,.022); float aN=texture2D(tNuvem,pN*.13+tN*.5).r, bN=texture2D(tNuvem,pN*.13-tN*.42+.37).r, cN=texture2D(tNuvem,pN*.31-tN.yx*.9).r, dN=texture2D(tNuvem,pN*.31+tN*.8+.21).r; float k=pow(clamp(1.-abs(aN-bN)*9.,0.,1.),2.2)+.6*pow(clamp(1.-abs(cN-dN)*8.,0.,1.),2.); reflectedLight.directDiffuse*=mix(.84+k*.62,.92+k*.3,uNoite); }` : `{ vec2 pN=(cameraPosition+vMundoF).xz*.0068+uTempoN*vec2(.0021,.0008); float nN=texture2D(tNuvem,pN).r*.8+texture2D(tNuvem,pN*3.1).r*.2; reflectedLight.directDiffuse*=mix(vec3(1.),vec3(.52,.55,.66),smoothstep(.53,.62,nN)*(1.-uNoite)); }`;
export const GLSL_CONTRALUZ = `{ float nv=clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.); vec3 cima=(vec4(normal,0.)*viewMatrix).xyz; outgoingLight+=diffuseColor.rgb*pow(nv,2.6)*(.25+.75*saturate(cima.y*.5+.6))*vec3(.62,.72,.85)*uContra; }`;
// lustro: brilho do sol e reflexo do céu, mais forte em vinil, louça e verniz do que em pano
export const GLSL_LUSTRO_F = `
float lustro(float c){ return c>18.5?(c>23.5&&c<24.5?.42:c>19.5&&c<20.5?.12:c>21.5&&c<22.5?.26:.05):c>12.5&&c<13.5?.08:c>11.5&&c<12.5?.3:c>10.5&&c<11.5?1.:c>7.5&&c<8.5?.06:c>8.5&&c<9.5?.34:c>6.5&&c<7.5?.4:c>3.5&&c<4.5?.3:c>4.5&&c<5.5?.1:c>13.5?.1:.24; }
vec3 ceuR(vec3 r){ float y=r.y; vec3 c=mix(vec3(.95,.93,.86),vec3(.30,.62,1.),smoothstep(.0,.75,y)); c=mix(vec3(.42,.40,.30),c,smoothstep(-.25,.05,y)); return (c+vec3(1.,.92,.75)*smoothstep(.55,.8,sin(r.x*3.+1.)*.5+y*.6)*.35)*uLuz; }`;
export const GLSL_LUSTRO = `
#if NUM_DIR_LIGHTS > 0
{ vec3 Vv=normalize(vViewPosition), Lv=directionalLights[0].direction; float nv=clamp(dot(normal,Vv),0.,1.), nh=clamp(dot(normal,normalize(Vv+Lv)),0.,1.);
  float som=clamp(dot(reflectedLight.directDiffuse,vec3(.333))/(dot(diffuseColor.rgb,vec3(.333))*.8+.004),0.,1.);
  float esp=pow(nh,mix(14.,150.,gLustro))*mix(.25,2.6,gLustro*gLustro)+pow(nh,mix(6.,22.,gLustro))*.16*gLustro;
  vec3 Rw=(vec4(reflect(-Vv,normal),0.)*viewMatrix).xyz; float fr=.05+.95*pow(1.-nv,4.);
  outgoingLight+=vec3(1.,.93,.8)*esp*som*.1+ceuR(Rw)*fr*gLustro*.12*clamp(vLustroAO,0.,1.); }
#endif
`;
// desenho animado: cor chapada em dois tons, com a sombra seca, e contorno de tinta
export const GLSL_CEL = `
vec3 chapado(vec3 cor,vec3 luz,vec3 n){ float l=0.;
#if NUM_DIR_LIGHTS > 0
 l=dot(luz,vec3(.333))/max(dot(directionalLights[0].color,vec3(.333))*.3183*dot(cor,vec3(.333)),1e-4);
#endif
 return cor*(mix(vec3(.97,.91,1.02),vec3(1.46,1.42,1.36),smoothstep(.3,.36,l))*uLuz+lampW*.5); }`;
export const contorno = (pele = false) => comum(Object.assign(new THREE.MeshBasicMaterial({ color: '#1c1024', side: THREE.BackSide }), { userData: { tinta: true } }), s => {
  s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '').replace('#include <common>', `#include <common>
${pele ? 'attribute vec4 aTec;' : ''}`).replace(/#if defined \( USE_ENVMAP \) \|\| defined \( USE_SKINNING \)[\s\S]*?#endif/, `${THREE.ShaderChunk.beginnormal_vertex}
#include <morphnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>`).replace('#include <project_vertex>', `#include <project_vertex>
    mvPosition.xyz-=normalize(transformedNormal)*clamp(-mvPosition.z*.0052,.004,.0175)${pele ? '*aTec.w' : ''}; gl_Position=projectionMatrix*mvPosition;`);
}, 'contorno' + pele);

export function materialPano({ contra = 1, brilho = 0, corpo = false, cel = corpo } = {}) {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff }); const uDano = { value: 0 }, uTinge = { value: new THREE.Color(1, 1, 1) }, uBrilho = { value: brilho }, uSome = { value: 0 }, roupa = corpo ? { uRoupa: { value: new THREE.Color() }, uSapato: { value: new THREE.Color() }, uEst: { value: -1 }, uEscR: { value: 5 }, uTecS: { value: 11 } } : null;
  m.userData = { cel, neva: !cel, uDano, uTinge, uBrilho, uSome, ...roupa };
  return comum(m, s => {
    Object.assign(s.uniforms, { tCor: EST.cor, tRel: EST.rel, uDano, uTinge, uBrilho, uSome, uContra: { value: contra }, ...roupa });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aCor; attribute vec4 aTec; uniform float uEsc; varying vec4 vCorP; varying vec3 vObj; varying vec3 vNObj; flat varying vec3 vTec;
      #ifdef USE_INSTANCING_COLOR
      varying vec3 vInst;
      #endif`).replace('#include <begin_vertex>', `#include <begin_vertex>
      vCorP=vec4(aCor.rgb*aCor.rgb,aCor.a); vObj=position*uEsc; vNObj=normal; vTec=vec3(aTec.x*255.,aTec.y*10.2,aTec.z*255.);`)
      .replace('uniform float uEsc;', `const float uEsc=${corpo ? '.01' : '1.'};`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      precision highp sampler2DArray; float vLustroAO=1.; ${GLSL_LUSTRO_F} uniform sampler2DArray tCor; uniform sampler2DArray tRel; uniform float uDano,uBrilho,uContra,uSome; uniform vec3 uTinge; uniform float uTempo;
      varying vec4 vCorP; varying vec3 vObj; varying vec3 vNObj; flat varying vec3 vTec; vec3 gRel; float gLustro,gCam; ${corpo ? 'uniform vec3 uRoupa,uSapato; uniform float uEst,uEscR;' : ''}`)
      .replace('#include <color_fragment>', `
      { vec3 nO=normalize(vNObj+1e-4); vec3 w=pow(abs(nO),vec3(5.)); w/=w.x+w.y+w.z; float cam=floor(vTec.x+.5), escT=vTec.y; vec3 corV=vCorP.rgb; ${corpo ? 'if(uEst>-.5){ if(vTec.z>1.5) corV=uSapato; else if(vTec.z>.5){ corV=uRoupa; cam=uEst; escT=uEscR; } }' : ''} ${cel ? 'if(!(cam>.5&&cam<3.5||cam>6.5&&cam<7.5||cam>9.5&&cam<10.5||cam>14.5)) cam=0.;' : ''} vec3 p=vObj*escT*.8; gCam=cam; gLustro=lustro(cam);
        // cada lado do desenho só é lido se aparece (personagem de cor lisa não lê nenhum); nm: nível de detalhe, pelo tamanho do ponto na tela
        vec3 px=dFdx(vObj), py=dFdy(vObj); float a2=dot(px,px), b2=dot(py,py), nm=.25*log2(max(a2*b2,1e-20))+log2(escT*.8*float(textureSize(tCor,0).x)); vec4 e=vec4(0.); w=max(w-.03,0.); w/=w.x+w.y+w.z;
        ${cel ? 'if(cam>.5){ if(w.x>0.) e+=textureLod(tCor,vec3(p.zy,cam),nm)*w.x; if(w.y>0.) e+=textureLod(tCor,vec3(p.xz,cam),nm)*w.y; if(w.z>0.) e+=textureLod(tCor,vec3(p.xy,cam),nm)*w.z; }' : `const vec3 ZR=vec3(.502,.502,.627); gRel=vec3(0.); float claro=1., fR=smoothstep(uSomb.z,uSomb.z*.6,length(vViewPosition)); vec3 r;
        if(w.x>0.){ e+=textureLod(tCor,vec3(p.zy,cam),nm)*w.x; if(fR>0.){ r=(textureLod(tRel,vec3(p.zy,cam),nm).xyz-ZR)*(w.x*fR); gRel.zy+=r.xy; claro+=r.z*.9; } }
        if(w.y>0.){ e+=textureLod(tCor,vec3(p.xz,cam),nm)*w.y; if(fR>0.){ r=(textureLod(tRel,vec3(p.xz,cam),nm).xyz-ZR)*(w.y*fR); gRel.xz+=r.xy; claro+=r.z*.9; } }
        if(w.z>0.){ e+=textureLod(tCor,vec3(p.xy,cam),nm)*w.z; if(fR>0.){ r=(textureLod(tRel,vec3(p.xy,cam),nm).xyz-ZR)*(w.z*fR); gRel.xy+=r.xy; claro+=r.z*.9; } }`}
        vec3 base=mix(sqrt(max(corV*uTinge,0.)),sqrt(e.rgb),e.a); base*=base; 
        #if defined(USE_COLOR)||defined(USE_INSTANCING_COLOR)
        base*=vColor;
        #endif
        float ao=clamp(vCorP.a,0.,1.); vLustroAO=ao; ${cel ? 'diffuseColor.rgb=base; gRel=vec3(0.);' : 'diffuseColor.rgb=base*claro*mix(vec3(.42,.3,.46),vec3(1.),ao);'}
        if(uSome>0.){ float r=fract(sin(dot(floor(vObj*26.),vec3(12.99,78.2,37.7)))*43758.5); if(r<uSome) discard; } }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      normal=normalize(normal+normalize(normalMatrixF*(gRel+1e-5))*length(gRel)*.9);`)
      .replace('varying vec4 vCorP;', 'varying vec4 vCorP; varying mat3 normalMatrixF;')
      .replace('#include <opaque_fragment>', (cel ? 'outgoingLight=chapado(diffuseColor.rgb,reflectedLight.directDiffuse,normal);' : GLSL_CONTRALUZ + GLSL_LUSTRO) + `outgoingLight=mix(outgoingLight,vec3(1.,.95,.85)*1.3,uDano); outgoingLight+=diffuseColor.rgb*uBrilho;${corpo ? '' : ' if(vTec.z>2.5) outgoingLight+=vec3(1.,.62,.24)*uNoite*1.5;'}\n#include <opaque_fragment>`)
      .replace('void main() {', (cel ? GLSL_CEL : '') + '\nvoid main() {');
    s.vertexShader = s.vertexShader.replace('varying vec4 vCorP;', 'varying vec4 vCorP; varying mat3 normalMatrixF;').replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>
      normalMatrixF=normalMatrix;
      #ifdef USE_SKINNING
      normalMatrixF=normalMatrix*mat3(skinMatrix);
      #endif
      #ifdef USE_INSTANCING
      normalMatrixF=normalMatrix*mat3(instanceMatrix);
      #endif`);
  }, 'pano' + contra + corpo + cel);
}
