// A névoa do recife sobe e desce como maré. Dentro dela Nara vai esquecendo: o objetivo perde letras
// e, se demorar, ela se machuca. Lugar alto, concha acordada e o Canto seguram a névoa do lado de fora.
import * as THREE from 'three';
import { U } from './materiais.js';
import { som } from './som.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V(), cl = (v, x = 0, y = 1) => Math.max(x, Math.min(y, v)), suave = (p, q, v) => { v = cl((v - p) / (q - p)); return v * v * (3 - 2 * v); };
export const CICLO = { baixa: 24, sobe: 29, alta: 41, fim: 46 }; // segundos
export const NOTAS = ['#ffd23f', '#ff8fc0', '#7fe0d0', '#b9a2ff'];
// bolha de sabão: só a borda aparece, com as cores correndo
export const pelica = (cor = '#fff', forca = 1) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: U.tempo, k: { value: 1 }, c: { value: new THREE.Color(cor) }, f: { value: forca } },
  vertexShader: 'varying vec3 n,v,p; void main(){ p=position; n=normalize(normalMatrix*normal); vec4 q=modelViewMatrix*vec4(position,1.); v=normalize(-q.xyz); gl_Position=projectionMatrix*q; }',
  fragmentShader: 'varying vec3 n,v,p; uniform float t,k,f; uniform vec3 c; void main(){ float e=1.-abs(dot(normalize(n),normalize(v))), b=pow(e,2.6); vec3 a=.5+.5*cos(6.283*(e*1.2+p.y*.35+sin(p.x*2.+t*.6)*.15+vec3(0.,.33,.67))); float br=smoothstep(.93,.99,dot(normalize(n),normalize(vec3(-.45,.7,.55)))); gl_FragColor=vec4(mix(c,a,.45)*(1.+b)+br,(b*.62+.035+br*.5)*k*f);\n#include <colorspace_fragment>\n}' });
export function criarNevoa(J) {
  const h = J.heroi, R = J.cenaRaiz, N = J.nevoa = { nivel: -1.4, forca: 0, alto: 2.4, t: 0, livre: false, fixo: null, ar: 1, dentro: false, zonas: [], ouvintes: [], avisos: 0, cor: new THREE.Color('#d6d3f2'), canto: { tem: false, t: 0, rec: 0, n: 0, r: 6.6, dura: 4.2, espera: 6.4 } }, C = N.canto;
  const alvoCor = new THREE.Color(), CLARA = new THREE.Color('#d6d3f2'); let tMal = 0;
  const gB = new THREE.SphereGeometry(1, 40, 26), bolhas = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(gB, pelica()); m.visible = false; m.renderOrder = 4; R.add(m); return m; });
  // lugar limpo: { x, y, z, r }. `k` vai de 0 a 1 enquanto ele está aceso
  N.zona = (x, y, z, r) => { const q = { x, y, z, r, k: 0, ativa: false }; N.zonas.push(q); return q; };
  N.ouvir = (p, r, canto) => { const o = { p, r, canto, n: 0 }; N.ouvintes.push(o); return o; };
  const limpo = (x, y, z) => { for (const q of U.nvL.value) if (q.w > .3 && (x - q.x) ** 2 + (y - q.y) ** 2 + (z - q.z) ** 2 < (q.w - .15) ** 2) return true; return false; };
  N.cobre = (x, y, z) => N.forca > .35 && y < N.nivel - .1 && !limpo(x, y, z);
  N.notas = (p, n = 8, o = {}) => J.E.solta(p, n, { cor: NOTAS, v: 2.6, up: 2.2, e: .42, f: 4, br: 1.3, T: 1.3, g: -.6, r: .5, ...o });
  N.cantar = () => {
    if (!C.tem || C.rec > 0 || h.morta || h.laco || h.nada) return false; C.t = C.dura; C.rec = C.espera; C.n++; som('canto'); J.contar?.('canto'); h.cantar?.(); J.contar?.('canto'); J.vibra(18);
    a.copy(h.p).setY(h.p.y + 1.5); N.notas(a, 12); for (let i = 0; i < 3; i++) J.depois(i * .2, () => J.E.anel(a.copy(h.p).setY(h.p.y + .1), { r1: 7 + i * 1.6, T: .9, cor: NOTAS[i], a: .7 })); return true; };
  N.passo = (dt, t) => {
    const joga = J.estado === 'jogo';
    // maré da névoa
    let n = -1.4, f = 0; if (N.fixo) { n = N.fixo.n; f = N.fixo.f ?? 1; } else if (N.livre) { if (joga && !J.chefe.ativo) { const antes = N.t; N.t = (N.t + dt) % CICLO.fim; if (antes < CICLO.baixa && N.t >= CICLO.baixa) { som('buzina'); N.avisos++; if (N.avisos < 4) { J.hud.alerta('A névoa vem aí!', C.tem ? 'Suba num lugar alto ou assobie.' : 'Suba num lugar alto.'); J.depois(4.5, () => J.hud.alerta(null)); } } } const k = suave(CICLO.baixa, CICLO.sobe, N.t) * (1 - suave(CICLO.alta, CICLO.fim, N.t)); n = -1.4 + (N.alto + 1.4) * k; f = suave(.02, .4, k); }
    const v = N.fixo?.v ?? 1.6; N.nivel += cl(n - N.nivel, -v * dt, v * dt); N.forca += cl(f - N.forca, -dt * .6, dt * .6); U.nv.value.set(N.nivel, .34, N.forca, 0); N.cor.lerp(N.fixo?.cor ? alvoCor.set(N.fixo.cor) : CLARA, Math.min(1, dt)); U.nvC.value.copy(N.cor).multiply(U.luz.value);
    // Canto: a bolha anda com ela; o que dorme por perto acorda
    C.t = Math.max(0, C.t - dt); C.rec = Math.max(0, C.rec - dt); const kc = C.t > 0 ? suave(0, .35, C.dura - C.t) * suave(0, .5, C.t) : 0; if (C.t > 0) { for (const o of N.ouvintes) if (o.n !== C.n && (o.p.x - h.p.x) ** 2 + (o.p.z - h.p.z) ** 2 + (o.p.y - h.p.y) ** 2 < o.r * o.r) { o.n = C.n; o.canto(); } if (Math.random() < dt * 7) N.notas(a.copy(h.p).setY(h.p.y + 1.4), 1); }
    for (const q of N.zonas) q.k += cl((q.ativa ? 1 : 0) - q.k, -dt * 1.4, dt * 2.6);
    const L = U.nvL.value; L[0].set(h.p.x, h.p.y + .9, h.p.z, C.r * kc); const p = N.zonas.filter(q => q.k > .02).sort((q, w) => (q.x - h.p.x) ** 2 + (q.z - h.p.z) ** 2 - (w.x - h.p.x) ** 2 - (w.z - h.p.z) ** 2); for (let i = 1; i < 5; i++) { const q = p[i - 1]; q ? L[i].set(q.x, q.y, q.z, q.r * q.k) : L[i].setW(0); }
    bolhas.forEach((m, i) => { const q = L[i], ve = q.w > .2 && (i === 0 || N.forca > .1); m.visible = ve; if (ve) { m.position.set(q.x, q.y, q.z); m.scale.setScalar(q.w * (1 + Math.sin(t * 5 + i) * .012)); m.material.uniforms.k.value = i ? Math.min(1, N.forca * 1.2) : 1; } });
    // o que a névoa faz com quem fica dentro
    N.dentro = joga && !h.montada && N.cobre(h.p.x, h.p.y + 1.15, h.p.z); const antes = N.ar;
    if (N.dentro) { N.ar = Math.max(0, N.ar - dt / (4.8 * (J.dif === 'facil' ? 1.6 : J.dif === 'dificil' ? .75 : 1))); if (antes > .6 && N.ar <= .6) som('vozes'); if (N.ar <= 0 && (tMal -= dt) <= 0) { tMal = 2.6; h.ferir(1, a.set(h.p.x + Math.sin(h.yaw), h.p.y, h.p.z + Math.cos(h.yaw)), 1.5); } } else { N.ar = Math.min(1, N.ar + dt * .9); tMal = Math.min(tMal, .4); }
    if (N.ar < .995 || antes < .995) J.hud.esquece(1 - N.ar);
    if (N.dentro && Math.random() < dt * 5) J.E.solta(a.copy(h.p).setY(h.p.y + 1.3), 1, { cor: '#efeaff', v: 1, up: .7, e: .7, T: 1.4, r: 1 });
  };
  N.zerar = () => { N.ar = 1; tMal = 0; }; return N;
}
