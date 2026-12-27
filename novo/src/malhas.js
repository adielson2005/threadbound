// Abre as peças compactadas por ferramentas/compacta.mjs. Cada uma vem com os vértices e várias listas de
// triângulos em fila: a completa e as mais simples, que o jogo usa de longe e na sombra (ver leveza.js).
import { MeshoptDecoder as M } from '../../vendor/meshopt/meshopt_decoder.js';
export const pronto = M.ready;
export function abre(p, buf, passo) {
  const v = new Uint8Array(p.v * passo), n = p.f.reduce((s, q) => s + q, 0), i = new Uint16Array(n);
  M.decodeVertexBuffer(v, p.v, passo, new Uint8Array(buf, p.o[0], p.o[1])); M.decodeIndexBuffer(new Uint8Array(i.buffer), n, 2, new Uint8Array(buf, p.i[0], p.i[1])); return { v, i, v16: new Int16Array(v.buffer), i8: new Int8Array(v.buffer) };
}
// guarda na geometria onde começa cada versão; erros em metros
export function versoes(g, n, erros) { let o = 0; const ini = n.map(q => (o += q) - q); g.userData.lod = { ini, n, erros: [0, ...erros] }; g.userData.cheio = n[0]; g.setDrawRange(0, n[0]); return g; }
