// Moradores: corpo inteiro animado, rotina própria (Juca joga bola, Filó arruma a barraca, Anselmo
// vigia o mar), reagem quando Nara chega e gesticulam quando falam.
import * as THREE from 'three';
import { altura } from './mapa.js';
import { cilindro, paredes } from './fisica.js';
import { boneco } from './modelos.js';
import { mirar } from './personagens.js';
import { giraPara } from './heroi.js';
import { aceno } from './vozes.js';
const V = () => new THREE.Vector3(), b = V();
const TIPO = { bento: { e: .76, abre: .1 }, celeste: { e: .97, abre: .22 }, jatoba: { e: 1.08, abre: .2 }, noel: { e: 1.12, abre: .34 }, nonato: { e: 1.04, abre: .2 }, marilu: { e: .8, abre: .14 }, socorro: { e: .98, abre: .24 }, dico: { e: .74, abre: .1 }, damiao: { e: 1.12, abre: .2 }, anaflor: { e: 1, abre: .22 }, nina: { e: .7, abre: .12 }, zefa: { e: .95, abre: .2 }, tonho: { e: 1.08, abre: .2 }, ilma: { e: .98, abre: .16 }, quiteria: { e: 1.02, abre: .26 }, biu: { e: .74, abre: .1 } };
export function criarMorador(J, id, nome, x, z, olha, r = 2.7, piso = null) { // piso: altura do convés, para quem mora em cima d'água
  const P = J.gente[id], T = TIPO[id], g = P.raiz, chaoDele = (x, z) => piso ?? altura(x, z), y0 = chaoDele(x, z); g.position.set(x, y0, z); g.rotation.y = olha; g.scale.setScalar(T.e); J.cenaRaiz.add(g); const f = cilindro(x, z, .42, y0 - 1, y0 + 1.6, { vaza: true });
  const n = { g, P, nome, x, z, yaw: olha, base: olha, r, fase: x, casa: { x, z }, rot: 0, vel: 0, pulo: 0, viu: false }; let bola = null, item = null, w = 0, tChute = 0;
  if (id === 'bento') { bola = boneco('bola'); bola.scale.setScalar(.24); J.cenaRaiz.add(bola); n.bp = new THREE.Vector3(x + 1.4, 0, z + 1); n.bv = V(); }
  P.corpo.position.y = -.04; P.aposClipe = () => { const t = J.tempo + n.fase, fala = J.hud.quem === n.nome; P.somar('Spine1', Math.sin(t * 2.2) * .03, Math.sin(t * .7) * .06, Math.sin(t * 1.1) * .04); P.somar('Head', (fala ? aceno(t) : Math.sin(t * 1.3) * .03) - (n.cima || 0), (n.gira || 0) + Math.sin(t * .8) * .08, Math.sin(t * 1.6) * (fala ? .1 : .05)); };
  n.mudar = (X, Z, o, p = null) => { piso = p; n.x = n.casa.x = X; n.z = n.casa.z = Z; n.base = n.yaw = o; n.y = undefined; const y = chaoDele(X, Z); f.x = X; f.z = Z; f.y0 = y - 1; f.y1 = y + 1.5; g.position.set(X, y, Z); };
  n.passo = (dt, t) => {
    const h = J.heroi, O = P.ossos, dx = h.p.x - n.x, dz = h.p.z - n.z, d = Math.hypot(dx, dz), fala = J.hud.quem === n.nome, perto = d < 8 && Math.abs(h.p.y - g.position.y) < 4, alvo = {}; g.visible = d < 75; P.malha.castShadow = J.S.nivel.pos || d < 12; if (bola) bola.visible = g.visible; if (!g.visible) return; let vai = n.base, ritmo = 1; n.vel = 0;
    // rotina
    if (bola && !n.parado && J.H.etapa > 0 && !perto && J.estado !== 'fala') { b.copy(n.bp).sub(n.g.position).setY(0); const D = b.length(); vai = Math.atan2(b.x, b.z); if (D > .55) { n.vel = Math.min(3.6, 1.2 + D * 1.6); n.x += Math.sin(n.yaw) * n.vel * dt; n.z += Math.cos(n.yaw) * n.vel * dt; b.set(n.x, g.position.y, n.z); f.ativa = false; paredes(b, .34, 1.1); f.ativa = true; n.x = b.x; n.z = b.z; } else if ((tChute -= dt) < 0) { tChute = .8; P.tocar('chute', { t0: .5, t1: 1.5, v: 2.4 }); const c = Math.atan2(n.casa.x + (Math.random() - .5) * 4 - n.x, n.casa.z + (Math.random() - .5) * 4 - n.z); n.bv.set(Math.sin(c) * 4.6, 3.4, Math.cos(c) * 4.6); } }
    else if (perto || fala) vai = Math.atan2(dx, dz); else if (id === 'celeste') vai = n.base + (Math.sin(t * .35) > .2 ? 1.5 : 0); else if (id === 'jatoba') vai = n.base + Math.sin(t * .25) * .9; if (n.fixa !== undefined) vai = n.fixa;
    if (bola) { n.bv.y -= 14 * dt; n.bp.addScaledVector(n.bv, dt); const y = altura(n.bp.x, n.bp.z) + .24; if (n.bp.y < y) { n.bp.y = y; n.bv.y *= -.5; n.bv.x *= Math.exp(-1.6 * dt * 8); n.bv.z *= Math.exp(-1.6 * dt * 8); } const q = Math.hypot(h.p.x - n.bp.x, h.p.z - n.bp.z); if (q < .6 && q > .01) { n.bv.set((n.bp.x - h.p.x) / q * 6, 3.5, (n.bp.z - h.p.z) / q * 6); } if (Math.hypot(n.bp.x - n.casa.x, n.bp.z - n.casa.z) > 6 && n.bv.lengthSq() < 1) n.bv.set((n.casa.x - n.bp.x) * .6, 3, (n.casa.z - n.bp.z) * .6); bola.position.copy(n.bp); bola.rotation.x += n.bv.z * dt * 4; bola.rotation.z -= n.bv.x * dt * 4; f.x = n.x; f.z = n.z; }
    let q = (vai - n.yaw) % 6.283; if (q > 3.14) q -= 6.283; if (q < -3.14) q += 6.283; n.gira = (n.gira || 0) + (Math.max(-.6, Math.min(.6, q * .7)) - (n.gira || 0)) * Math.min(1, 9 * dt); n.yaw = giraPara(n.yaw, vai, Math.min(1, (n.vel ? 9 : 4) * dt)); 
    if (perto && !n.viu && d > 2.5) { n.viu = true; n.pulo = id === 'bento' ? 1.6 : .5; P.rosto.sentir('feliz', 2.4); } if (d > 13) n.viu = false; n.pulo = Math.max(0, n.pulo - dt);
    const salto = n.pulo > 0 ? Math.abs(Math.sin(n.pulo * (id === 'bento' ? 8.5 : 6.3))) * (id === 'bento' ? .38 : .08) : 0; if (n.vel > 2.2) { alvo.correr = 1; ritmo = 1.15; } else if (n.vel > .2) { alvo.andar = 1; ritmo = 1.1; } else alvo.parada = 1; const ang = Math.sin(t * 2.2 + n.fase), sq = salto > .02 ? .06 : ang * .008;
    n.y = (n.y ??= chaoDele(n.x, n.z)) + (chaoDele(n.x, n.z) - n.y) * Math.min(1, 14 * dt); g.position.set(n.x, n.y + salto, n.z); g.rotation.set(n.vel > 2 ? .1 : 0, n.yaw, 0); g.scale.set(T.e * (1 - sq * .5), T.e * (1 + sq), T.e * (1 - sq * .5)); P.animar(dt, alvo, ritmo);
    const sn = Math.sin(n.yaw), cs = Math.cos(n.yaw), dir = (x, y, z) => b.set(x * cs + z * sn, y, -x * sn + z * cs); const mao = (l, a, c, k) => { const L = l > 0 ? 'Left' : 'Right'; mirar(O[L + 'Arm'], O[L + 'ForeArm'], dir(l * a[0], a[1], a[2]), k); mirar(O[L + 'ForeArm'], O[L + 'Hand'], dir(l * c[0], c[1], c[2]), k); };
    // braços: abertos o bastante para a roupa; fala gesticula; acena; rotina
    if (!P.camada && n.vel < 2) for (const l of [-1, 1]) mao(l, [.42 + T.abre, -1, .08], [.3, -1, .28], .75);
    if (n.senta) { P.corpo.position.y = -.42; for (const l of [-1, 1]) { const L = l > 0 ? 'Left' : 'Right'; mirar(O[L + 'UpLeg'], O[L + 'Leg'], dir(l * .22, -.06, 1), 1); mirar(O[L + 'Leg'], O[L + 'Foot'], dir(l * .06, -1, .12), 1); } if (!fala) { for (const l of [-1, 1]) mao(l, [.35, -.8, .5], [-.1, -.35, .9], .9); return void P.rosto.animar(dt, t, perto ? 'feliz' : 'calmo', perto ? [n.gira, 0] : null, false); } }
    if (n.gesto && !fala) { n.gesto(mao, t, perto); if (n.gestou !== false) return void P.rosto.animar(dt, t, n.cara || (perto ? 'feliz' : 'calmo'), perto ? [n.gira, 0] : null, false); }
    w += ((fala ? 1 : 0) - w) * Math.min(1, 7 * dt); if (w > .02) { const m = t * 2.7, u = Math.sin(m) * .5 + .5, v = Math.sin(m * .8 + 2) * .5 + .5; mao(-1, [.65, -.75 + u * .5, .45], [.15 + u * .5, .1 + u * .9, .8], w); mao(1, [.65, -.8 + v * .45, .4], [.2 + v * .5, -.1 + v * .8, .8], w * .9); }
    else if (perto && d > 3 && (n.pulo > 0 || id === 'bento' || Math.sin(t * .9) > .1) && J.estado === 'jogo' && !J.emLuta) mao(-1, [.6, .75, .15], [.25 + Math.sin(t * 9) * .55, 1, .1], .95);
    else if (id === 'celeste' && !perto) { const m = Math.sin(t * 5); mao(-1, [.45, -.75, .7], [-.35, -.05 + m * .25, .9], .95); mao(1, [.45, -.75, .7], [-.35, -.05 - m * .25, .9], .95); }
    else if (id === 'jatoba' && !perto) { const m = Math.sin(t * .5) > 0; m ? mao(-1, [.7, .1, .6], [-.7, .8, .15], .95) : mao(1, [.4, -.7, .55], [-.45, .75, .25], .9); }
    P.rosto.animar(dt, t, fala ? 'calmo' : J.emLuta && perto ? 'susto' : perto ? 'feliz' : 'calmo', perto ? [n.gira, (h.p.y + 1.4 - n.y - 1.4 * T.e) * .25] : null, fala);
  };
  return n;
}
