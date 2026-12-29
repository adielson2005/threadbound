// Renderizador: luz, sombras que acompanham a heroína, brilho (bloom) e acabamento de cor.
import * as THREE from 'three';
import { U, TOM } from './materiais.js';
import { L as LV, olhar, fatiasDeLonge, umaFatia } from './leveza.js';
import { MEIO } from './mapa.js';
// tol, gente e fio: quanto detalhe some com a distância (ver leveza.js)
// curto: guarda a imagem em 4 bytes por ponto em vez de 8 (metade da memória para ler e gravar)
// longe: tamanho do mapa de sombra do resto da ilha e de quantos em quantos segundos ele é refeito (0 desliga)
// canto: quantas amostras usa a sombra de contato (o escurinho onde as coisas encostam); 0 ou nada desliga
export const NIVEIS = {
  leve: { tol: 1.1, gente: 1.6, fio: .6, dpr: 1, sombra: 1024, grama: 4500, raioGrama: 17, pos: false, aa: 0, longe: 0, cada: 9, suave: 1, relevo: 16 },
  medio: { tol: 1, gente: 1.6, fio: .5, dpr: 1.35, sombra: 1536, grama: 13000, raioGrama: 23, pos: true, aa: 2, curto: true, longe: 1024, cada: 7, suave: 1, relevo: 40 },
  lindo: { tol: .6, gente: 1.3, fio: .3, dpr: 1.8, sombra: 2048, grama: 26000, raioGrama: 30, pos: true, aa: 4, canto: 8, longe: 2048, cada: 4, suave: .5, relevo: 90 },
  maximo: { tol: .35, gente: 1, fio: .2, dpr: 2.5, sombra: 4096, grama: 46000, raioGrama: 40, pos: true, aa: 4, canto: 12, longe: 3072, cada: 2.5, suave: .5, relevo: 1000 },
};
// a placa aceita desenhar em 4 bytes por ponto, com o serrilhado suavizado? (alguns celulares só aceitam 8)
let sabe11; function da11(g) {
  if (sabe11 !== undefined) return sabe11; if (!g.getExtension('EXT_color_buffer_float')) return sabe11 = false; const f = g.createFramebuffer(), t = g.createTexture(), r = g.createRenderbuffer(), ok = () => g.checkFramebufferStatus(g.FRAMEBUFFER) === g.FRAMEBUFFER_COMPLETE;
  g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, 1, g.R11F_G11F_B10F, 4, 4); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); sabe11 = ok();
  if (sabe11) { g.bindRenderbuffer(g.RENDERBUFFER, r); const n = g.getInternalformatParameter(g.RENDERBUFFER, g.R11F_G11F_B10F, g.SAMPLES); sabe11 = !!n?.length && n[0] >= 2; if (sabe11) { g.renderbufferStorageMultisample(g.RENDERBUFFER, 2, g.R11F_G11F_B10F, 4, 4); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, r); sabe11 = ok(); } g.bindRenderbuffer(g.RENDERBUFFER, null); }
  g.bindFramebuffer(g.FRAMEBUFFER, null); g.bindTexture(g.TEXTURE_2D, null); g.deleteFramebuffer(f); g.deleteTexture(t); g.deleteRenderbuffer(r); return sabe11;
}
export function criarCena(canvas, nome) {
  let quadro = false, nivel = NIVEIS[nome]; const R = new THREE.WebGLRenderer({ canvas, antialias: nome === 'leve', powerPreference: 'high-performance' }); da11(R.getContext()); /* já, antes de o three guardar o que está ligado na placa */
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.info.autoReset = false;
  const cena = new THREE.Scene(); cena.fog = new THREE.FogExp2(0xbfe3f2, U.densidade.value); U.corNevoa.value = cena.fog.color; cena.fog.color.set('#b4e4f6');
  const sol = new THREE.DirectionalLight('#ffe0ae', 3.45), hemi = new THREE.HemisphereLight('#a4d2ff', '#d9a878', 1.42); cena.add(sol, sol.target, hemi);
  sol.castShadow = true; const A = 27; Object.assign(sol.shadow.camera, { left: -A, right: A, top: A, bottom: -A, near: 1, far: 130 }); sol.shadow.normalBias = .035; sol.shadow.bias = -.0002; sol.shadow.radius = 3;
  // mapa de sombra: só a profundidade, comparada pela própria placa de vídeo
  const mapaS = n => { const m = new THREE.WebGLRenderTarget(n, n, { format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), z = m.depthTexture = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); z.compareFunction = THREE.LessEqualCompare; z.minFilter = z.magFilter = THREE.LinearFilter; const al = R.getRenderTarget(); R.setRenderTarget(m); R.clear(); R.setRenderTarget(al); return m; }, fora = m => { m?.depthTexture.dispose(); m?.dispose(); };
  const acertaPerto = () => { fora(sol.shadow.map); sol.shadow.mapSize.set(nivel.sombra, nivel.sombra); sol.shadow.map = mapaS(nivel.sombra); sol.shadow.camera.updateProjectionMatrix(); U.sombT.value = sol.shadow.map.depthTexture; }; acertaPerto();
  // o segundo mapa de sombra: a ilha inteira de uma vez. Não soma luz nenhuma; o material só lê a sombra dele.
  // Ele é refeito aos pedaços (sol3), num mapa reserva, e só troca de lugar com o que está em uso quando fica pronto.
  const AL = MEIO[2], FAT = 10, luzL = () => { const l = new THREE.DirectionalLight('#000000', 0); Object.assign(l.shadow.camera, { left: -AL, right: AL, top: AL, bottom: -AL, near: 1, far: 420 }); l.shadow.camera.updateProjectionMatrix(); l.shadow.normalBias = .22; l.shadow.bias = -.0006; l.shadow.autoUpdate = false; l.target.position.set(MEIO[0], 0, MEIO[1]); l.target.updateMatrixWorld(); return l; }, sol2 = luzL(), sol3 = luzL(); cena.add(sol2, sol2.target); sol3.castShadow = true; let usoL = null;
  const deCima = new THREE.OrthographicCamera(-AL, AL, AL, -AL, 1, 260), chao = new THREE.WebGLRenderTarget(256, 256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }), nada = new THREE.WebGLRenderTarget(4, 4), refez = { t: -1e9, sol: new THREE.Vector3(), nu: -1, i: -1 };
  deCima.position.set(MEIO[0], 130, MEIO[1]); deCima.up.set(0, 0, -1); deCima.lookAt(MEIO[0], 0, MEIO[1]); deCima.updateMatrixWorld(); deCima.layers.set(5); chao.texture.flipY = false; U.chao.value = chao.texture; for (const l of [sol, sol2, hemi]) l.layers.enable(5);
  const acertaLonge = () => { sol2.castShadow = sol2.visible = nivel.longe > 0; U.somb.value.set(nivel.suave, nivel.longe > 0 ? 1 : 0, nivel.relevo, nivel.pos && !nivel.curto ? 1 : 0); fora(usoL); fora(sol3.shadow.map); usoL = sol3.shadow.map = null; { sol3.shadow.mapSize.set(nivel.longe, nivel.longe); sol2.shadow.mapSize.copy(sol3.shadow.mapSize); usoL = mapaS(nivel.longe || 4); if (nivel.longe) sol3.shadow.map = mapaS(nivel.longe); U.sombL.value = usoL.depthTexture; } refez.t = -1e9; refez.i = -1; }; acertaLonge();
  // refaz a sombra de longe e a foto do chão visto de cima (a cor da luz que volta dele); de vez em quando, porque o sol anda devagar
  function refazLonge() {
    if (refez.i < 0) { const g = performance.now() / 1000, giro = refez.sol.dot(U.sol.value), nu = U.neve.value + U.verde.value + U.noite.value * .5; if (g - refez.t < nivel.cada && giro > .97 && Math.abs(nu - refez.nu) < .25 || giro > .99995 && Math.abs(nu - refez.nu) < .02) return;
      refez.ja = refez.t < 0 || giro < .8; refez.t = g; refez.sol.copy(U.sol.value); refez.nu = nu; refez.i = nivel.longe ? 0 : FAT; if (nivel.longe) { sol3.position.copy(sol3.target.position).addScaledVector(U.sol.value, 210); sol3.updateMatrixWorld(); fatiasDeLonge(cena, FAT); } }
    do { if (refez.i < FAT) fatia(refez.i++); else { refez.i = -1; fotoChao(); } } while (refez.ja && refez.i >= 0); // na primeira vez, ou quando a hora dá um salto, tudo de uma vez
  }
  const limpa = R.clear, semLimpar = () => { };
  function fatia(i) {
    R.shadowMap.needsUpdate = sol3.shadow.needsUpdate = true; if (i) R.clear = semLimpar; umaFatia(i, sol3, 2 * AL / nivel.longe, c => { R.setRenderTarget(nada); R.render(c, cam); }); R.clear = limpa;
    if (i === FAT - 1) { const m = usoL; usoL = sol3.shadow.map; sol3.shadow.map = m; sol2.shadow.matrix.copy(sol3.shadow.matrix); U.sombL.value = usoL.depthTexture; }
  }
  function fotoChao() { const f = cena.fog.density, nz = U.nv.value.z; cena.fog.density = U.densidade.value = 0; U.nv.value.z = 0; U.chaoM.value.w = 0; R.shadowMap.needsUpdate = false; R.setRenderTarget(chao); R.clear(); R.render(cena, deCima); cena.fog.density = U.densidade.value = f; U.nv.value.z = nz; U.chaoM.value.set(MEIO[0], MEIO[1], AL, 1.15); }
  const cam = new THREE.PerspectiveCamera(52, 1, .15, 900); let escala = 1, rt, b1, b2, o1, o2, f1, f2; const tela = new THREE.Vector2();
  const q = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))), cq = new THREE.OrthographicCamera(); q.frustumCulled = false;
  const pas = (f, u) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), vertexShader: 'varying vec2 u; void main(){ u=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: f });
  const claro = pas('varying vec2 u; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 o=vec2(float(i%2)*2.-1.,float(i/2)*2.-1.); c+=min(texture2D(t,u+o*px).rgb,vec3(6.)); } c*=.25; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.85,1.7,l),1.); }', { t: null, px: new THREE.Vector2() });
  const borra = pas('varying vec2 u; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=texture2D(t,u).rgb*.227; c+=(texture2D(t,u+d*1.38).rgb+texture2D(t,u-d*1.38).rgb)*.316; c+=(texture2D(t,u+d*3.23).rgb+texture2D(t,u-d*3.23).rgb)*.07; gl_FragColor=vec4(c,1.); }', { t: null, d: new THREE.Vector2() });
  // sombra de contato: em meia resolução, olha em volta de cada ponto e escurece onde há parede, chão ou folha por perto
  const FUNDO = 'uniform sampler2D z; uniform vec4 L; float longe(vec2 p){ return L.x*L.y/(L.y-textureLod(z,p,0.).r*(L.y-L.x)); } ';
  const canto = pas(FUNDO + `varying vec2 u; uniform vec2 px; uniform float N; vec3 ponto(vec2 p){ float d=longe(p); return vec3((p*2.-1.)*L.zw*d,d); }
  void main(){ vec3 p=ponto(u); if(p.z>70.){ gl_FragColor=vec4(1.,p.z,0.,1.); return; } vec3 dx=ponto(u+vec2(px.x,0.))-p, ex=p-ponto(u-vec2(px.x,0.)), dy=ponto(u+vec2(0.,px.y))-p, ey=p-ponto(u-vec2(0.,px.y)); if(abs(ex.z)<abs(dx.z)) dx=ex; if(abs(ey.z)<abs(dy.z)) dy=ey; vec3 n=normalize(cross(dy,dx));
    float R=.75, g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), a=g*6.2832, s=0.; vec2 e=R/(p.z*2.*L.zw); e*=min(1.,.16/max(e.x,e.y));
    for(float i=0.;i<N;i++){ float k=(i+.5+g*.5)/N; a+=2.39996; vec3 v=ponto(u+vec2(cos(a),sin(a))*e*k)-p; float q=dot(v,v); s+=max(0.,dot(v,n)-.012*p.z*.12-.02)/(q+.045)*smoothstep(R*R*1.6,0.,q); }
    gl_FragColor=vec4(clamp(1.-s*1.15/N,0.,1.),p.z,0.,1.); }`, { z: null, L: new THREE.Vector4(), px: new THREE.Vector2(), N: 8 });
  const alisa = pas('varying vec2 u; uniform sampler2D t; uniform vec2 px; void main(){ vec2 c=texture2D(t,u).rg; float s=0.,w=0.; for(int i=0;i<16;i++){ vec2 q=texture2D(t,u+(vec2(float(i%4),float(i/4))-1.5)*px).rg; float k=max(.001,1.-abs(q.g-c.g)/(c.g*.04+.05)); s+=q.r*k; w+=k; } gl_FragColor=vec4(s/w,c.g,0.,1.); }', { t: null, px: new THREE.Vector2() });
  // desfoque do fundo nas conversas e fotos: só entra na conta o que está atrás do foco, para a gente não borrar as bordas de quem fala
  const recorta = pas(FUNDO + 'varying vec2 u; uniform sampler2D t; uniform vec2 px; uniform float f; void main(){ vec4 s=vec4(0.); for(int i=0;i<4;i++){ vec2 p=u+(vec2(float(i%2),float(i/2))-.5)*px*2.; float k=smoothstep(f*1.25,f*2.6+2.,longe(p))+.0005; s+=vec4(min(texture2D(t,p).rgb,vec3(4.)),1.)*k; } gl_FragColor=s*.25; }', { z: null, L: new THREE.Vector4(), t: null, px: new THREE.Vector2(), f: 5 });
  const borra4 = pas('varying vec2 u; uniform sampler2D t; uniform vec2 d; void main(){ vec4 c=texture2D(t,u)*.227; c+=(texture2D(t,u+d*1.38)+texture2D(t,u-d*1.38))*.316; c+=(texture2D(t,u+d*3.23)+texture2D(t,u-d*3.23))*.07; gl_FragColor=c; }', { t: null, d: new THREE.Vector2() });
  const fim = pas(TOM + FUNDO + 'uniform sampler2D oc,df; uniform float uCanto,uFoco,f; varying vec2 u; uniform sampler2D t,b; uniform float uDano,uTinta; uniform vec3 uSolT; void main(){ vec3 c=texture2D(t,u).rgb; if(uCanto>0.){ vec2 o=texture2D(oc,u).rg; c*=mix(vec3(1.),mix(vec3(.30,.24,.46),vec3(1.),smoothstep(.0,1.,o.r)),uCanto*smoothstep(70.,30.,o.g)); } if(uFoco>0.){ vec4 q=texture2D(df,u); c=mix(c,q.rgb/max(q.a,.0005),uFoco*smoothstep(f*1.25,f*2.6+2.,longe(u))); } c+=texture2D(b,u).rgb*.2; if(uSolT.z>.01){ vec3 r=vec3(0.); float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5); for(int i=0;i<10;i++){ float k=(float(i)+g)*.1; r+=texture2D(b,mix(u,uSolT.xy,k*.85)).rgb*(1.-k); } c+=r*vec3(1.,.86,.6)*.05*uSolT.z; } c=tomJogo(c); float l=dot(c,vec3(.3,.6,.1)); { vec3 k=pow(max(c,vec3(0.)),vec3(1./2.2)); k=mix(k,k*k*(3.-2.*k),.34); c=pow(k,vec3(2.2)); }   c=mix(c*vec3(.96,.98,1.05),c*vec3(1.03,1.0,.95),smoothstep(.1,.75,l)); vec2 v=u-.5; float vg=dot(v,v); c*=1.-vg*.12; c=mix(c,vec3(.85,.08,.12),uDano*smoothstep(.08,.5,vg)); c=clamp(c,0.,1.); gl_FragColor=vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.); }', { t: null, b: null, z: null, oc: null, df: null, L: new THREE.Vector4(), uCanto: 0, uFoco: 0, f: 5, uDano: 0, uTinta: 0, uSolT: new THREE.Vector3() });
  const tom = () => R.toneMapping = nivel.pos ? THREE.NoToneMapping : THREE.CustomToneMapping; tom();
  function medir() {
    const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, nivel.dpr) * escala; R.setPixelRatio(d); R.setSize(w, h, false); R.getDrawingBufferSize(tela); cam.aspect = w / h; cam.fov = cam.userData.fov = w / h > 1.9 ? 48 : w / h < 1 ? 66 : 52; cam.updateProjectionMatrix();
    for (const a of [rt, b1, b2, o1, o2, f1, f2]) { a?.depthTexture?.dispose(); a?.dispose(); } rt = b1 = b2 = o1 = o2 = f1 = f2 = null; if (nivel.pos) { const F = { type: THREE.HalfFloatType, ...(nivel.curto && da11(R.getContext()) && { format: THREE.RGBFormat, internalFormat: 'R11F_G11F_B10F' }) }; rt = new THREE.WebGLRenderTarget(tela.x, tela.y, { ...F, samples: nivel.aa }); const a = Math.max(8, tela.x >> 2), b = Math.max(8, tela.y >> 2); b1 = new THREE.WebGLRenderTarget(a, b, { ...F, depthBuffer: false }); b2 = b1.clone();
      if (nivel.canto) { rt.depthTexture = new THREE.DepthTexture(tela.x, tela.y, THREE.UnsignedIntType); o1 = new THREE.WebGLRenderTarget(Math.max(8, tela.x >> 1), Math.max(8, tela.y >> 1), { type: THREE.HalfFloatType, format: THREE.RGFormat, depthBuffer: false }); o2 = o1.clone(); f1 = b1.clone(); f2 = b1.clone(); } }
  }
  addEventListener('resize', medir); medir();
  const passo = (m, alvo) => { q.material = m; R.setRenderTarget(alvo); R.render(q, cq); };
  const foco = new THREE.Vector3(), so = new THREE.Vector3(), fr = new THREE.Vector3();
  return { foco: 0, distFoco: 6, R, cena, cam, sol, hemi, fim, chao, medir, get nivel() { return nivel; },
    // troca na hora: o que muda é resolução, sombra, pós-processamento e o tom de cor
    trocar(n) { nivel = NIVEIS[n]; escala = 1; tom(); acertaPerto(); acertaLonge(); medir(); },
    // compila os materiais já para o destino certo (tela ou pós-processamento), sem travar
    preparar() { R.setRenderTarget(rt || null); const p = R.compileAsync(cena, cam); R.setRenderTarget(null); return p; },
    escalar(e) { escala = e; medir(); }, get escala() { return escala; },
    // desenha cada coisa do jogo uma vez, num cantinho, ainda na tela de carregamento: no Windows a placa só termina de
    // preparar um material no primeiro desenho dele, e era isso que travava quando algo novo aparecia no meio do jogo
    async aquecer(passa) {
      const t0 = performance.now(), some = [], C = cena.children.filter(o => !o.isLight), cantinho = () => { if (rt) { rt.viewport.set(0, 0, 16, 16); R.setRenderTarget(rt); } else { R.setRenderTarget(null); R.setViewport(0, 0, 16 / R.getPixelRatio(), 16 / R.getPixelRatio()); } };
      const corta = []; cena.traverse(o => { if (!o.visible && !o.isLight) { some.push(o); o.visible = true; } if (o.frustumCulled) { corta.push(o); o.frustumCulled = false; } }); LV.aquece = true; const era = C.map(o => o.visible), N = 24;
      try { for (let i = 0; i < C.length; i += N) { C.forEach((o, k) => o.visible = k >= i && k < i + N); olhar(cam, tela.y, nivel, sol, A); R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true; cantinho(); R.render(cena, cam); passa?.(Math.min(1, (i + N) / C.length)); await new Promise(r => setTimeout(r)); } }
      finally { C.forEach((o, k) => o.visible = era[k]); for (const o of some) o.visible = false; for (const o of corta) o.frustumCulled = true; LV.aquece = false; R.setRenderTarget(null); if (rt) rt.viewport.set(0, 0, tela.x, tela.y); R.setViewport(0, 0, innerWidth, innerHeight); this.aqueceu = performance.now() - t0; }
    },
    // quanto tempo (ms) um quadro de verdade leva: desenha e espera a placa terminar
    cronometrar(alvo, n = 5) { const g = R.getContext(), b = new Uint8Array(4), T = []; for (let i = -2; i < n; i++) { const a = performance.now(); this.desenhar(alvo); R.setRenderTarget(null); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, b); if (i >= 0) T.push(performance.now() - a); } return T.sort((a, b) => a - b)[n >> 1]; },
    desenhar(alvo) {
      // a sombra anda aos saltos do tamanho de um ponto do mapa, para não tremer
      // no modo leve a sombra é refeita quadro sim, quadro não (a luz só anda junto com ela)
      const refaz = nivel.pos || (quadro = !quadro); R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = refaz;
      const p = 2 * A / nivel.sombra * 4; if (refaz) { foco.set(Math.round(alvo.x / p) * p, Math.round(alvo.y / p) * p, Math.round(alvo.z / p) * p); sol.target.position.copy(foco); sol.position.copy(foco).addScaledVector(U.sol.value, 60); }
      cam.updateMatrixWorld(); refazLonge(); R.shadowMap.needsUpdate = refaz; olhar(cam, tela.y, nivel, sol, A);
      R.info.render.frame++; // sem isto o three pula a pose dos ossos nos quadros em que a sombra não é refeita
      R.info.reset(); if (!nivel.pos) { R.setRenderTarget(null); R.render(cena, cam); return; }
      R.setRenderTarget(rt); R.render(cena, cam); claro.uniforms.t.value = rt.texture; claro.uniforms.px.value.set(1.5 / tela.x, 1.5 / tela.y); passo(claro, b1);
      for (let i = 0; i < 2; i++) { const e = 1 + i * 1.6; borra.uniforms.t.value = b1.texture; borra.uniforms.d.value.set(e / b1.width, 0); passo(borra, b2); borra.uniforms.t.value = b2.texture; borra.uniforms.d.value.set(0, e / b1.height); passo(borra, b1); }
      const u = fim.uniforms, fo = o1 ? this.foco : 0; u.uCanto.value = o1 ? 1 : 0; u.uFoco.value = fo;
      if (o1) {
        const L = u.L.value, th = Math.tan(cam.fov * Math.PI / 360) / cam.zoom; L.set(cam.near, cam.far, th * cam.aspect, th); u.z.value = rt.depthTexture;
        const c = canto.uniforms; c.z.value = rt.depthTexture; c.L.value = L; c.px.value.set(1 / tela.x, 1 / tela.y); c.N.value = nivel.canto; passo(canto, o1); alisa.uniforms.t.value = o1.texture; alisa.uniforms.px.value.set(1 / o1.width, 1 / o1.height); passo(alisa, o2); u.oc.value = o2.texture;
        if (fo > 0) { const r = recorta.uniforms; r.z.value = rt.depthTexture; r.L.value = L; r.t.value = rt.texture; r.px.value.set(1 / tela.x, 1 / tela.y); r.f.value = u.f.value = this.distFoco; passo(recorta, f1); for (let i = 0; i < 2; i++) { const e = 1 + i; borra4.uniforms.t.value = f1.texture; borra4.uniforms.d.value.set(e / f1.width, 0); passo(borra4, f2); borra4.uniforms.t.value = f2.texture; borra4.uniforms.d.value.set(0, e / f1.height); passo(borra4, f1); } u.df.value = f1.texture; }
      }
      fim.uniforms.t.value = rt.texture; fim.uniforms.b.value = b1.texture; fim.uniforms.uTinta.value = U.tinta.value;
      // raios de luz: só quando o sol está na frente da câmera
      so.copy(U.sol.value).multiplyScalar(400).add(cam.position); const de = cam.getWorldDirection(fr).dot(U.sol.value); so.project(cam); const bo = Math.max(Math.abs(so.x), Math.abs(so.y)); fim.uniforms.uSolT.value.set(so.x * .5 + .5, so.y * .5 + .5, de > .15 ? Math.max(0, Math.min(1, (2.1 - bo) * 1.2)) * (1 - U.noite.value * .75) * (1 - U.nublado.value * .6) : 0); passo(fim, null);
    } };
}
