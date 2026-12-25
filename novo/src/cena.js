// Renderizador: luz, sombras que acompanham a heroína, brilho (bloom) e acabamento de cor.
import * as THREE from 'three';
import { U, TOM } from './materiais.js';
export const NIVEIS = {
  leve: { dpr: 1, sombra: 1024, grama: 4500, raioGrama: 17, pos: false, aa: 0 },
  medio: { dpr: 1.35, sombra: 1536, grama: 13000, raioGrama: 23, pos: true, aa: 2 },
  lindo: { dpr: 1.8, sombra: 2048, grama: 26000, raioGrama: 30, pos: true, aa: 4 },
};
export function criarCena(canvas, nome) {
  let quadro = false, nivel = NIVEIS[nome]; const R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.info.autoReset = false;
  const cena = new THREE.Scene(); cena.fog = new THREE.FogExp2(0xbfe3f2, U.densidade.value); U.corNevoa.value = cena.fog.color; cena.fog.color.set('#b4e4f6');
  const sol = new THREE.DirectionalLight('#ffe0ae', 3.45), hemi = new THREE.HemisphereLight('#a4d2ff', '#d9a878', 1.42); cena.add(sol, sol.target, hemi);
  sol.castShadow = true; sol.shadow.mapSize.set(nivel.sombra, nivel.sombra); const A = 27; Object.assign(sol.shadow.camera, { left: -A, right: A, top: A, bottom: -A, near: 1, far: 130 }); sol.shadow.normalBias = .035; sol.shadow.bias = -.0002; sol.shadow.radius = 3;
  const cam = new THREE.PerspectiveCamera(52, 1, .15, 900); let escala = 1, rt, b1, b2; const tela = new THREE.Vector2();
  const q = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))), cq = new THREE.OrthographicCamera(); q.frustumCulled = false;
  const pas = (f, u) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), vertexShader: 'varying vec2 u; void main(){ u=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: f });
  const claro = pas('varying vec2 u; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 o=vec2(float(i%2)*2.-1.,float(i/2)*2.-1.); c+=min(texture2D(t,u+o*px).rgb,vec3(6.)); } c*=.25; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.85,1.7,l),1.); }', { t: null, px: new THREE.Vector2() });
  const borra = pas('varying vec2 u; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=texture2D(t,u).rgb*.227; c+=(texture2D(t,u+d*1.38).rgb+texture2D(t,u-d*1.38).rgb)*.316; c+=(texture2D(t,u+d*3.23).rgb+texture2D(t,u-d*3.23).rgb)*.07; gl_FragColor=vec4(c,1.); }', { t: null, d: new THREE.Vector2() });
  const fim = pas(TOM + 'varying vec2 u; uniform sampler2D t,b; uniform float uDano,uTinta; uniform vec3 uSolT; void main(){ vec3 c=texture2D(t,u).rgb+texture2D(b,u).rgb*.2; if(uSolT.z>.01){ vec3 r=vec3(0.); float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5); for(int i=0;i<10;i++){ float k=(float(i)+g)*.1; r+=texture2D(b,mix(u,uSolT.xy,k*.85)).rgb*(1.-k); } c+=r*vec3(1.,.86,.6)*.05*uSolT.z; } c=tomJogo(c); float l=dot(c,vec3(.3,.6,.1));  c=mix(c*vec3(.96,.98,1.05),c*vec3(1.03,1.0,.95),smoothstep(.1,.75,l)); vec2 v=u-.5; float vg=dot(v,v); c*=1.-vg*.12; c=mix(c,vec3(.85,.08,.12),uDano*smoothstep(.08,.5,vg)); c=clamp(c,0.,1.); gl_FragColor=vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.); }', { t: null, b: null, uDano: 0, uTinta: 0, uSolT: new THREE.Vector3() });
  const tom = () => R.toneMapping = nivel.pos ? THREE.NoToneMapping : THREE.CustomToneMapping; tom();
  function medir() {
    const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, nivel.dpr) * escala; R.setPixelRatio(d); R.setSize(w, h, false); R.getDrawingBufferSize(tela); cam.aspect = w / h; cam.fov = w / h > 1.9 ? 48 : w / h < 1 ? 66 : 52; cam.updateProjectionMatrix();
    rt?.dispose(); b1?.dispose(); b2?.dispose(); rt = b1 = b2 = null; if (nivel.pos) { rt = new THREE.WebGLRenderTarget(tela.x, tela.y, { type: THREE.HalfFloatType, samples: nivel.aa }); const a = Math.max(8, tela.x >> 2), b = Math.max(8, tela.y >> 2); b1 = new THREE.WebGLRenderTarget(a, b, { type: THREE.HalfFloatType, depthBuffer: false }); b2 = b1.clone(); }
  }
  addEventListener('resize', medir); medir();
  const passo = (m, alvo) => { q.material = m; R.setRenderTarget(alvo); R.render(q, cq); };
  const foco = new THREE.Vector3(), so = new THREE.Vector3(), fr = new THREE.Vector3();
  return { R, cena, cam, sol, hemi, fim, medir, get nivel() { return nivel; },
    // troca na hora: o que muda é resolução, sombra, pós-processamento e o tom de cor
    trocar(n) { nivel = NIVEIS[n]; escala = 1; tom(); sol.shadow.mapSize.set(nivel.sombra, nivel.sombra); sol.shadow.map?.dispose(); sol.shadow.map = null; medir(); },
    // compila os materiais já para o destino certo (tela ou pós-processamento), sem travar
    preparar() { R.setRenderTarget(rt || null); const p = R.compileAsync(cena, cam); R.setRenderTarget(null); return p; },
    escalar(e) { escala = e; medir(); }, get escala() { return escala; },
    desenhar(alvo) {
      // a sombra anda aos saltos do tamanho de um ponto do mapa, para não tremer
      // no modo leve a sombra é refeita quadro sim, quadro não (a luz só anda junto com ela)
      const refaz = nivel.pos || (quadro = !quadro); R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = refaz;
      const p = 2 * A / nivel.sombra * 4; if (refaz) { foco.set(Math.round(alvo.x / p) * p, Math.round(alvo.y / p) * p, Math.round(alvo.z / p) * p); sol.target.position.copy(foco); sol.position.copy(foco).addScaledVector(U.sol.value, 60); }
      R.info.render.frame++; // sem isto o three pula a pose dos ossos nos quadros em que a sombra não é refeita
      R.info.reset(); if (!nivel.pos) { R.setRenderTarget(null); R.render(cena, cam); return; }
      R.setRenderTarget(rt); R.render(cena, cam); claro.uniforms.t.value = rt.texture; claro.uniforms.px.value.set(1.5 / tela.x, 1.5 / tela.y); passo(claro, b1);
      for (let i = 0; i < 2; i++) { const e = 1 + i * 1.6; borra.uniforms.t.value = b1.texture; borra.uniforms.d.value.set(e / b1.width, 0); passo(borra, b2); borra.uniforms.t.value = b2.texture; borra.uniforms.d.value.set(0, e / b1.height); passo(borra, b1); }
      fim.uniforms.t.value = rt.texture; fim.uniforms.b.value = b1.texture; fim.uniforms.uTinta.value = U.tinta.value;
      // raios de luz: só quando o sol está na frente da câmera
      so.copy(U.sol.value).multiplyScalar(400).add(cam.position); const de = cam.getWorldDirection(fr).dot(U.sol.value); so.project(cam); const bo = Math.max(Math.abs(so.x), Math.abs(so.y)); fim.uniforms.uSolT.value.set(so.x * .5 + .5, so.y * .5 + .5, de > .15 ? Math.max(0, Math.min(1, (2.1 - bo) * 1.2)) * (1 - U.noite.value * .75) * (1 - U.nublado.value * .6) : 0); passo(fim, null);
    } };
}
