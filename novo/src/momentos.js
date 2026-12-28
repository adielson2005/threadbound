// Amanhecer, dia, anoitecer e noite: o aviso de cada virada, os sons dela e os bancos, onde Nara se senta para ver a hora passar.
import * as THREE from 'three';
import { altura, beira, CAP } from './mapa.js';
import { U } from './materiais.js';
import { paredes } from './fisica.js';
import { som } from './som.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), q = V(), cl = (v, a, b) => Math.max(a, Math.min(b, v));
// nome, hora em que começa, hora em que se levanta do banco
export const PARTES_DIA = [['Amanhecer', 4.9, 6.1], ['Dia', 7.4, 10], ['Anoitecer', 17, 18.1], ['Noite', 19.4, 21.5]];
export const parteDe = h => { let i = 3; PARTES_DIA.forEach((p, k) => { if (h >= p[1]) i = k; }); return i; };
export function criarMomentos(J) {
  const h = J.heroi, T = J.T, H = J.H, W = J.momentos = { giro: null }; let antes = parteDe(T.hora), tG = 0;
  const DIZ = [() => ['Amanhecendo', CAP === 1 ? 'O sol sobe pela beira do céu.' : CAP === 2 ? 'O mar acorda antes de todo mundo.' : CAP === 4 ? 'As flores de coral abriram.' : 'A poeira fica dourada.'], null, () => ['Anoitecendo', CAP === 1 ? 'As lanternas estão acendendo.' : CAP === 2 ? 'A água vai ficando cor de laranja.' : 'O chão ainda está quente do sol.'], () => ['Noite', T.ceuAceso ? 'O céu está cheio.' : 'Nenhuma estrela lá em cima.']];
  // --- bancos ---
  const levanta = () => { h.montada = null; const b = W.banco; if (b) h.ir(b.x + Math.sin(b.ry) * .95, b.z + Math.cos(b.ry) * .95, b.ry, b.y + .1); W.banco = null; };
  const passar = (b, i) => {
    const ate = PARTES_DIA[i][2], de = T.hora; W.giro = { t: 0, de, ate: ate <= de ? ate + 24 : ate, dura: 4.6 }; if (ate <= de) T.dia++; T.mudar('sol', 90); som('vira');
    // a câmera olha para o lado do céu em que o sol (ou a lua) vai aparecer, com o banco embaixo
    const leste = i !== 2; let w = 0, melhor = -1e9; for (const g of [0, .35, -.35, .7, -.7, 1.05]) { const a = (leste ? 1.75 : 4.5) + g; let v = -Math.abs(g); for (let d = 1; d < 5; d += 1) { q.set(b.x - Math.sin(a) * d, b.y + .9, b.z - Math.cos(a) * d); if (altura(q.x, q.z) > b.y + .8) v -= 2; if (d > 2 && paredes(q, .35, .9)) v -= 1; } for (const d of [5, 9]) { q.set(b.x + Math.sin(a) * d, b.y + 2, b.z + Math.cos(a) * d); if (altura(q.x, q.z) > q.y || paredes(q, .5, .6)) v -= .5; } if (v > melhor) { melhor = v; w = a; } }
    const s = Math.sin(w), c = Math.cos(w);
    J.cena([{ p: V(b.x - s * 4.4 + c * .9, b.y + .95, b.z - c * 4.4 - s * .9), o: V(b.x + s * 8, b.y + 4.3, b.z + c * 8), t: 5.2, corta: true }], () => { if (W.giro) { T.hora = W.giro.ate % 24; W.giro = null; } antes = parteDe(T.hora); levanta(); h.vida = h.max; J.hud.vida(); J.salvar(); const d = DIZ[i]?.(); if (d) J.hud.momento(i, ...d); else J.hud.momento(1, 'Dia', 'Descansou bem. Vida cheia.'); if (i === 0) som('galo'); });
  };
  const sentar = b => { if (J.desastre?.ativo) return J.hud.dica('Agora não é hora de sentar!'); som('botao'); W.banco = b; h.v.set(0, 0, 0); h.montada = { position: V(b.x + Math.sin(b.ry) * .12, b.y - .02, b.z + Math.cos(b.ry) * .12), rotation: new THREE.Euler(0, b.ry, 0), senta: true, banco: true }; J.camFala({ g: b.g, x: b.x + Math.sin(b.ry) * 1.5, z: b.z + Math.cos(b.ry) * 1.5 });
    const ja = parteDe(T.hora); J.hud.escolha(['Nara', 'Vou sentar um pouquinho. Até que horas eu fico?'], [...PARTES_DIA.map(([n], i) => [n, () => passar(b, i), i]).filter(q => q[2] !== ja), ['Levantar', levanta]]); };
  W.usar = (J.M.bancos || []).map((q, i) => { const b = { ...q, g: { position: V(q.x, q.y, q.z) }, nome: 'banco' + i, r: 1.7, rot: 'Sentar' }; b.se = () => !J.emLuta && !T.parado && H.etapa !== 7 && !J.C2?.naMao && !h.montada; b.fazer = () => sentar(b); return b; }); H.maisUsos(W.usar);
  W.passo = dt => {
    if (CAP === 1 && J.estado === 'jogo' && h.p.y < -2.6 && beira(h.p.x, h.p.z) < 0) { som('nuvem'); J.E.solta(q.copy(h.p), 26, { cor: ['#fff', '#e6eeff'], v: 4, up: 5, e: .7, g: 2, T: 1 }); J.renascer(); J.hud.dica('Caiu da beira do céu! Uma nuvem trouxe você de volta.'); }
    if (T.parado) { antes = parteDe(T.hora); return; } if (W.giro) { const g = W.giro; g.t += dt; const k = cl(g.t / g.dura, 0, 1), s = k * k * (3 - 2 * k); T.hora = (g.de + (g.ate - g.de) * s) % 24; if (k >= 1) W.giro = null; return; }
    const i = parteDe(T.hora); if (i === antes) return; const veio = i === (antes + 1) % 4; antes = i; if (!veio || J.estado !== 'jogo' || J.emLuta || J.chefe.ativo || J.desastre?.ativo || !H.etapa) return;
    const d = DIZ[i]?.(); if (d) J.hud.momento(i, ...d); if (i === 0) som('galo'); if (i === 2) som('cigarra'); if (i === 3) som('coruja'); };
  return W;
}
