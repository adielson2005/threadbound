// Rastro, o poder do sertão: Nara risca o ar com a tinta da Zefa e, enquanto a tinta não seca, o risco
// segura o peso dela. Serve de ponte, salva de queda e gruda quem passar por cima.
import * as THREE from 'three';
import { U } from './materiais.js';
import { caixa, remover } from './fisica.js';
import { som } from './som.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V(), cl = (v, x = 0, y = 1) => Math.max(x, Math.min(y, v));
const COMP = 8.6, MEIA = .86, N = 8, SOBE = .7, DURA = 5.4, NASCE = .26, SECA = .9; // tamanho do risco e tempos em segundos
function tinta() { // aguada de caneta azul com o nome escrito dentro
  const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const pinta = () => { const f = g.createLinearGradient(0, 0, 0, 128); f.addColorStop(0, '#5f7fe6'); f.addColorStop(.5, '#3557cf'); f.addColorStop(1, '#5f7fe6'); g.fillStyle = f; g.fillRect(0, 0, 1024, 128); for (let i = 0; i < 90; i++) { g.globalAlpha = .05 + (i * 37 % 10) / 90; g.fillStyle = i % 3 ? '#8fb0ff' : '#1f3694'; g.beginPath(); g.ellipse(i * 379 % 1024, i * 53 % 128, 40 + i * 17 % 70, 5 + i % 8, 0, 0, 7); g.fill(); } g.globalAlpha = 1; g.fillStyle = '#fff3cf'; g.font = '104px Caneta, cursive'; g.textBaseline = 'middle'; g.textAlign = 'center'; for (let i = 0; i < 4; i++) g.fillText('Nara', 128 + i * 256, 66 + (i % 2 ? 5 : -3)); t.needsUpdate = true; };
  pinta(); document.fonts?.load('60px Caneta').then(pinta).catch(() => { }); return t; }
export function criarRastro(J) {
  const h = J.heroi, R = J.cenaRaiz, S = J.rastro = { tem: false, max: 1, n: 1, espera: 0, usos: 0, L: [] }, mapa = tinta();
  const gF = new THREE.PlaneGeometry(MEIA * 2, COMP, 6, 48).rotateX(-Math.PI / 2).translate(0, 0, COMP / 2);
  const novo = () => { const m = new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { t: U.tempo, luz: U.luz, m: { value: mapa }, k: { value: 0 }, s: { value: 0 } },
    vertexShader: `varying vec2 u; varying float al; uniform float t; void main(){ u=vec2(position.x/${(MEIA * 2).toFixed(2)}+.5,position.z/${COMP.toFixed(2)}); vec3 p=position; float b=abs(u.x-.5)*2.; p.y+=u.y*${SOBE.toFixed(2)}+b*b*b*.16+sin(u.y*11.-t*4.)*.035; al=b; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: `varying vec2 u; varying float al; uniform float t,k,s; uniform vec3 luz; uniform sampler2D m; void main(){ float on=sin(u.x*19.+3.)*.012+sin(u.x*7.)*.02, y=u.y+on; if(y>k||y<s) discard; float beira=.92+.035*sin(u.y*46.+sin(u.y*13.)*3.); if(al>beira) discard;
      vec3 c=texture2D(m,vec2(1.-u.y*1.0,u.x)).rgb*luz; float traco=max(smoothstep(beira-.11,beira-.07,al),max(smoothstep(.022,.012,y-s)*step(.001,s),0.)); c=mix(c,vec3(.075,.07,.16),traco); float ponta=smoothstep(.09,0.,k-y)*step(k,.995)+smoothstep(.06,0.,y-s)*step(.02,s); c+=vec3(1.,.78,.3)*ponta*1.6; float br=pow(max(0.,sin(u.y*24.-t*7.)),24.); c+=vec3(1.,.9,.6)*br*.35; gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` }), o = new THREE.Mesh(gF, m); o.frustumCulled = false; o.visible = false; R.add(o); return { o, u: m.uniforms, f: [], vivo: false }; };
  const L = S.L; const some = q => { q.vivo = false; q.o.visible = false; q.f.forEach(remover); q.f = []; };
  S.riscar = () => {
    if (!S.tem || h.morta || h.laco || h.nada || h.montada || h.trilho) return false; if (S.espera > 0) return false; if (S.n < 1) { som('errou'); J.hud.dica('A tinta volta quando você pisa no chão.'); return false; }
    let q = L.find(q => !q.vivo); if (!q) L.push(q = novo()); S.n--; S.usos++; S.espera = .34; const w = h.yaw = h.alvoYaw, s = Math.sin(w), c = Math.cos(w), y = h.p.y - (h.noChao ? -.03 : .06);
    Object.assign(q, { vivo: true, t: 0, x: h.p.x - s * .7, y, z: h.p.z - c * .7, w, s, c, pegos: new Set() }); q.o.position.set(q.x, q.y, q.z); q.o.rotation.y = w; q.o.visible = true;
    for (let i = 0; i < N; i++) { const d = (i + .5) / N * COMP, yy = q.y + (i + .5) / N * SOBE, f = caixa(q.x + s * d, q.z + c * d, MEIA + .12, COMP / N / 2 + .02, w, yy - .3, yy, { plataforma: true, move: true, rastro: true, vaza: true }); f.ativa = i < 2; q.f.push(f); }
    if (!h.noChao) { h.v.y = Math.max(0, h.v.y); h.pulos = Math.min(h.pulos, 1); h.planando = h.mergulho = false; } h.golpe = null; J.nara.tocar('golpeArma', { t0: .6, t1: 1.2, v: 2.2, entra: .04 }); som('risco'); J.vibra(14); J.contar?.('rastro'); return true; };
  // risco que passa por perto do ponto p: serve para grudar inimigo
  S.cruza = (p, r = 1, alto = 1.8) => { for (const q of L) { if (!q.vivo || q.t > DURA) continue; const dx = p.x - q.x, dz = p.z - q.z, d = dx * q.s + dz * q.c, l = Math.abs(dx * q.c - dz * q.s); if (d > .3 && d < COMP * cl(q.t / NASCE) && l < MEIA + r && p.y - q.y < alto && q.y - p.y < alto) return q; } return null; };
  S.passo = dt => {
    S.espera = Math.max(0, S.espera - dt); const pisa = h.formaChao?.rastro; if (h.noChao && !pisa && !h.morta && S.n < S.max && S.espera <= 0) S.n = S.max;
    for (const q of L) { if (!q.vivo) continue; q.t += dt; const k = cl(q.t / NASCE), s = cl((q.t - DURA) / SECA); q.u.k.value = k * 1.06; q.u.s.value = s * 1.06; q.f.forEach((f, i) => { f.ativa = (i < 2 || k > i / N) && s < (i + .7) / N; }); if (s >= 1) { some(q); continue; }
      const brilha = (d, n) => { const l = (Math.random() - .5) * 1.6; J.E.solta(a.set(q.x + q.s * d + q.c * l, q.y + d / COMP * SOBE + .1, q.z + q.c * d - q.s * l), n, { cor: ['#ffd23f', '#fff3b0', '#7f9cf5'], v: .9, up: 1.2, e: .26, f: 1, br: 1.8, T: .7, r: .2 }); }; if (k < 1) brilha(k * COMP, 3); else if (s > 0) { if (Math.random() < dt * 40) brilha(s * COMP, 1); } else if (Math.random() < dt * 5) brilha(Math.random() * COMP, 1);
      for (const e of J.inimigos.L) { if (e.est === 'morto' || q.pegos.has(e) || S.cruza(e.p, .3) !== q) continue; q.pegos.add(e); e.est = 'tonto'; e.t = -1.9; e.v.set(0, 0, 0); J.hud.balao(e, '~'); som('risca'); } } };
  S.zerar = () => { for (const q of L) if (q.vivo) some(q); S.n = S.max; }; return S;
}
