// Borrão (bate de perto, avisa antes) e Mariposa do Breu (voa e mergulha).
import * as THREE from 'three';
import { altura } from './mapa.js';
import { chao, paredes } from './fisica.js';
import { boneco, bonecoTinta } from './modelos.js';
import { materialPano } from './materiais.js';
import { giraPara } from './heroi.js';
import { som } from './som.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), a = V(), b = V();
export function criarInimigos(J) {
  const L = []; let atacando = 0;
  const I = { L };
  I.novo = (tipo, x, z, o = {}) => { const m = materialPano({ cel: true }), g = bonecoTinta(tipo, m), forte = o.forte; if (forte) m.userData.uTinge.value.set('#ff9a6a'); const e = { tipo, g, m, p: V(x, chao(x, (o.y ?? 60), z).y + (tipo === 'mariposa' ? 2.4 : 0), z), v: V(), casa: V(x, 0, z), yaw: Math.random() * 6, vida: forte ? 7 : tipo === 'mariposa' ? 2 : 3, r: forte ? .75 : .5, esc: forte ? 1.55 : 1, est: 'patrulha', t: Math.random() * 2, fase: Math.random() * 6, flash: 0, alcance: o.alcance || 11, grupo: o.grupo, surge: 1, forte, alvo: true, alt: forte ? 2 : 1.3 }; e.max = e.vida; J.cenaRaiz.add(g); L.push(e); if (o.surgir) { J.E.solta(a.copy(e.p).setY(e.p.y + .6), 14, { cor: ['#7a4fa3', '#e0653a', '#fff'], v: 3, up: 3, e: .4 }); som('morre'); e.surge = 0; e.est = 'alerta'; e.t = 0; } else e.surge = 1; return e; };
  I.vivos = g => L.filter(e => e.est !== 'morto' && (!g || e.grupo === g)).length;
  I.limpar = f => { for (let i = L.length - 1; i >= 0; i--) if (!f || f(L[i])) { L[i].aviso = null; J.cenaRaiz.remove(L[i].g); L.splice(i, 1); } };
  I.ferir = (e, d, de, emp) => { if (e.est === 'morto' || e.surge < .7) return false; e.vida -= d; e.flash = 1; b.copy(e.p).sub(de).setY(0).normalize(); e.v.x = b.x * emp * (e.forte ? .4 : 1); e.v.z = b.z * emp * (e.forte ? .4 : 1); if (e.tipo !== 'mariposa') e.v.y = 2.5; som('acerto'); a.copy(e.p); a.y += e.tipo === 'mariposa' ? 0 : .8 * e.esc; J.E.solta(a, 9, { cor: ['#ffd23f', '#fff'], v: 5, up: 2, e: .22, f: 1, br: 1.8, T: .35 }); J.E.solta(a, 6, { cor: ['#4a2f8f', '#7b5bd6', '#ffd85a'], v: 4, up: 3, e: .13, f: 3, g: 9 });
    if (e.vida <= 0) { e.est = 'morto'; e.t = 0; e.alvo = false; som('morre'); J.contar?.('borrao', e.tipo); J.pausaGolpe(.08); J.aoMatar?.(e); J.soltarConchas(e.p, e.forte ? 6 : 2 + (Math.random() * 2 | 0)); if (Math.random() < .3 && J.heroi.vida < J.heroi.max) J.soltarCoracao(e.p); } else if (!(e.forte && e.est === 'bate')) { e.est = 'tonto'; e.t = 0; } return true; };
  I.passo = (dt, t) => {
    const h = J.heroi; atacando = L.filter(e => e.est === 'prepara' || e.est === 'bate').length; J.emLuta = L.some(e => e.est !== 'patrulha' && e.est !== 'morto' && e.p.distanceToSquared(h.p) < 200) || !!J.chefe?.ativo;
    for (let i = L.length - 1; i >= 0; i--) {
      const e = L[i], g = e.g, longe = e.p.distanceToSquared(h.p); g.visible = longe < 5200; if (longe > 3600 && e.est === 'patrulha') continue; e.t += dt; e.surge = Math.min(1, e.surge + dt * 2.2); e.flash = Math.max(0, e.flash - dt * 7); e.m.userData.uDano.value = e.flash * .55;
      const dx = h.p.x - e.p.x, dz = h.p.z - e.p.z, d = Math.hypot(dx, dz), rumo = Math.atan2(dx, dz), ve = d < e.alcance && Math.abs(h.p.y - e.p.y) < 5 && !h.morta && J.estado === 'jogo'; let vx = 0, vz = 0, vel = 0, esq = 0;
      const voa = e.tipo === 'mariposa', anda = (y, s) => { e.yaw = giraPara(e.yaw, y, Math.min(1, 7 * dt)); vx = Math.sin(e.yaw) * s; vz = Math.cos(e.yaw) * s; vel = s; };
      switch (e.est) {
        case 'patrulha': { if (ve) { e.est = 'alerta'; e.t = 0; som('alerta'); J.hud.balao(e, '!'); break; } const q = Math.hypot(e.p.x - e.casa.x, e.p.z - e.casa.z); if (e.t > 3) { e.t = 0; e.dir = q > 3 ? Math.atan2(e.casa.x - e.p.x, e.casa.z - e.p.z) : Math.random() * 6.28; } if (e.t < 1.8) anda(e.dir ?? 0, 1); break; }
        case 'alerta': e.yaw = giraPara(e.yaw, rumo, Math.min(1, 9 * dt)); esq = -Math.sin(Math.min(1, e.t / .4) * 3.14) * .25; if (e.t > .45) { e.est = 'persegue'; e.t = 0; } break;
        case 'persegue': { const quer = voa ? 4.2 : e.forte ? 2.6 : 2.1; if (d > e.alcance * 2.2 || h.morta) { e.est = 'patrulha'; e.t = 0; break; } if (d > quer) anda(rumo + Math.sin(t * .8 + e.fase) * .35, voa ? 4.4 : 3.7); else { e.yaw = giraPara(e.yaw, rumo, Math.min(1, 8 * dt)); const l = rumo + 1.57 * (e.fase > 3 ? 1 : -1); vx = Math.sin(l) * 1.1; vz = Math.cos(l) * 1.1; vel = 1.1; if (atacando < J.D.juntos && e.t > .5 && J.estado === 'jogo') { e.est = 'prepara'; e.t = 0; atacando++; J.hud.balao(e, '!!'); if (e.forte) J.E.aviso({ x: e.p.x, y: altura(e.p.x, e.p.z), z: e.p.z, r: 3, T: .85 }); } } break; }
        case 'prepara': { const T = (e.forte ? .85 : voa ? .6 : .52) * J.D.aviso; e.yaw = giraPara(e.yaw, rumo, Math.min(1, 6 * dt)); esq = .22 * Math.min(1, e.t / T); e.m.userData.uDano.value = Math.max(e.flash, Math.sin(e.t * 26) > .3 ? .35 : 0); if (e.t > T) { e.est = 'bate'; e.t = 0; e.bateu = false; const s = voa ? 10 : e.forte ? 0 : 8; e.v.x = Math.sin(e.yaw) * s; e.v.z = Math.cos(e.yaw) * s; if (!voa) e.v.y = e.forte ? 0 : 3.4; som('corte'); if (e.forte) { J.E.anel(e.p, { r1: 3.4, cor: '#ff8a5a' }); som('estrondo'); J.tremer(.25); } } break; }
        case 'bate': { esq = -.2; const al = e.forte ? 3 : 1.15; if (!e.bateu && e.t < .4 && d < al && Math.abs(h.p.y - (voa ? e.p.y - .7 : e.p.y)) < (e.forte ? .7 : 1.35)) { e.bateu = h.ferir(1, e.p); } if (e.t > .5) { e.est = 'cansado'; e.t = 0; } break; }
        case 'cansado': if (e.t > (e.forte ? 1.2 : .8)) { e.est = 'persegue'; e.t = 0; } break;
        case 'tonto': esq = Math.sin(e.t * 26) * .12 * Math.exp(-e.t * 6); if (e.t > .42) { e.est = 'persegue'; e.t = .2; } break;
        case 'morto': { for (const r of g.riscos) r.visible = false; const k = e.t / .55; e.m.userData.uSome.value = k; g.scale.setScalar(e.esc * (1 + k * .25)); g.rotation.y += dt * 9; g.position.y += dt * 1.5; if (k > 1) { J.cenaRaiz.remove(g); e.m.dispose(); L.splice(i, 1); } continue; }
      }
      // física: empurrão com atrito, gravidade, paredes e distância entre eles
      const at = Math.exp(-(e.est === 'bate' ? 1.6 : 6) * dt); e.v.x *= at; e.v.z *= at; e.p.x += (vx + e.v.x) * dt; e.p.z += (vz + e.v.z) * dt;
      for (const o of L) if (o !== e && o.est !== 'morto') { const X = e.p.x - o.p.x, Z = e.p.z - o.p.z, D = Math.hypot(X, Z), R = e.r + o.r + .25; if (D < R && D > .01) { e.p.x += X / D * (R - D) * .4; e.p.z += Z / D * (R - D) * .4; } }
      if (d < .55 + e.r * .6 && !h.dash && e.est !== 'bate') { e.p.x -= dx / (d || 1) * (.55 + e.r * .6 - d); e.p.z -= dz / (d || 1) * (.55 + e.r * .6 - d); }
      if (altura(e.p.x, e.p.z) < .8) { const k = Math.atan2(e.casa.x - e.p.x, e.casa.z - e.p.z); e.p.x += Math.sin(k) * 6 * dt; e.p.z += Math.cos(k) * 6 * dt; }
      paredes(e.p, e.r, 1.2, e.v); const G = chao(e.p.x, e.p.y, e.p.z).y;
      if (voa) { const y = e.est === 'bate' ? Math.max(G + .7, h.p.y + .9) : Math.max(G, 0) + 2.1 + Math.sin(t * 2 + e.fase) * .25; e.p.y += (y - e.p.y) * Math.min(1, (e.est === 'bate' ? 9 : 3) * dt); } else { e.v.y -= 26 * dt; e.p.y += e.v.y * dt; if (e.p.y < G || (e.v.y <= 0 && e.p.y < G + .3)) { e.p.y = G; e.v.y = 0; } }
      // pose
      const an = t * (vel > 2 ? 11 : 5) + e.fase, m = Math.min(1, vel / 2), q = g.pecas, s = e.esc * (.2 + .8 * e.surge); g.position.copy(e.p); if (!voa) g.position.y += Math.abs(Math.sin(an)) * .13 * m; g.rotation.set(0, e.yaw, Math.sin(an) * .12 * m); esq += Math.sin(an * 2) * .05 * m + Math.sin(t * 3 + e.fase) * .02; g.scale.set(s * (1 + esq * .5), s * (1 - esq), s * (1 + esq * .5));
      if (voa) { const w = Math.sin(t * 26 + e.fase) * .75; q.asaE.rotation.z = w; q.asaD.rotation.z = -w; g.rotation.x = e.est === 'bate' ? .5 : e.est === 'prepara' ? -.5 : .1; } else { const p = e.est; q.bracoE.rotation.set(p === 'prepara' ? -2.4 * Math.min(1, e.t * 3) : p === 'bate' ? .7 : Math.sin(an) * .6 * m, 0, p === 'cansado' ? .5 : 0); q.bracoD.rotation.set(p === 'prepara' ? -2.4 * Math.min(1, e.t * 3) : p === 'bate' ? .7 : -Math.sin(an) * .6 * m, 0, p === 'cansado' ? -.5 : 0); g.rotation.x = p === 'bate' ? .35 : p === 'prepara' ? -.2 : 0; }
    }
  };
  return I;
}
