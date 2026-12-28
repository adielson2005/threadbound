// Último passo dos modelos: esculturas/*.bin (como saíram das ferramentas) -> dados/*.bin (o que o jogo baixa).
// Para cada peça: cria versões com menos triângulos para ver de longe, arruma a ordem dos vértices para a
// placa de vídeo e compacta com o meshoptimizer (github.com/zeux/meshoptimizer, licença MIT).
// uso: node compacta.mjs <pasta do meshoptimizer/js> [modelos recife sertao museu bonecos pecas]
import fs from 'fs'; import path from 'path'; import { pathToFileURL, fileURLToPath } from 'url';
const lib = n => import(pathToFileURL(path.join(path.resolve(process.argv[2]), n))), [{ MeshoptEncoder: E }, { MeshoptSimplifier: S }] = await Promise.all([lib('meshopt_encoder.js'), lib('meshopt_simplifier.js')]); await Promise.all([E.ready, S.ready]);
const AQUI = path.dirname(fileURLToPath(import.meta.url)), DE = path.join(AQUI, '../esculturas/'), PARA = path.join(AQUI, '../dados/'), BITS = 13; // 13 bits por eixo: menos de um milímetro
// põe os triângulos numa ordem boa para a placa sem mudar o número dos vértices
const ordena = I => { const q = Uint32Array.from(I), [mapa] = E.reorderMesh(q, true, false), volta = new Uint32Array(mapa.length); mapa.forEach((n, v) => { if (n !== 0xffffffff) volta[n] = v; }); return q.map(i => volta[i]); };
function compacta(arq, passo, longe) {
  const ix = JSON.parse(fs.readFileSync(DE + arq + '.json')), bin = fs.readFileSync(DE + arq + '.bin'), partes = [], novo = {}; let tam = 0, T = [0, 0, 0]; const poe = b => { partes.push(Buffer.from(b)); tam += b.length; return [tam - b.length, b.length]; };
  const peca = p => {
    const V = new Uint8Array(bin.subarray(p.o, p.o + p.v * passo)), v16 = new Int16Array(V.buffer), le = (o, n) => Uint32Array.from({ length: n }, (_, i) => bin.readUInt16LE(o + i * 2)), cheio = le(p.i, p.f), e = p.e || ix._.e, faixas = [];
    if (longe) { // cenário: até três versões mais simples, cada uma com o erro (em metros) que ela causa
      const pos = new Float32Array(p.v * 3), at = new Float32Array(p.v * 6), i8 = new Int8Array(V.buffer); for (let i = 0; i < p.v; i++) for (let j = 0; j < 3; j++) { pos[i * 3 + j] = v16[i * passo / 2 + j] / 32767 * e; at[i * 6 + j] = i8[i * passo + 8 + j] / 127; at[i * 6 + 3 + j] = V[i * passo + 12 + j] / 255; }
      const K = S.getScale(pos, 3); faixas.push([cheio]); let ant = cheio.length; p.erros = [];
      for (const [k, lim] of [[.45, .02], [.18, .06], [.06, .15]]) { const [I, erro] = S.simplifyWithAttributes(cheio, pos, 3, at, 6, [.1, .1, .1, .25, .25, .25], null, Math.max(12, Math.floor(cheio.length * k / 3) * 3), lim, ['Permissive', 'Prune']); if (I.length < 12 || I.length > ant * .75) continue; faixas.push([I]); p.erros.push(+Math.max(erro * K, .002).toPrecision(3)); ant = I.length; }
    } else { faixas.push([cheio.subarray(0, p.cab), cheio.subarray(p.cab)]); if (p.f2) { const l = le(p.i2, p.f2); faixas.push([l.subarray(0, p.cab2), l.subarray(p.cab2)]); }
      const pos = new Float32Array(p.v * 3), at = new Float32Array(p.v * 6), i8 = new Int8Array(V.buffer); for (let i = 0; i < p.v; i++) for (let j = 0; j < 3; j++) { pos[i * 3 + j] = v16[i * passo / 2 + j] / 32767 * e; at[i * 6 + j] = i8[i * passo + 8 + j] / 127; at[i * 6 + 3 + j] = V[i * passo + 12 + j] / 255; }
      const [I, erro] = S.simplifyWithAttributes(cheio, pos, 3, at, 6, [.05, .05, .05, .2, .2, .2], null, Math.max(36, Math.floor(cheio.length * .085 / 3) * 3), .05, ['Permissive', 'Prune']); faixas.push([I]); p.erroL = +Math.max(erro * S.getScale(pos, 3), .004).toPrecision(3); // e uma bem simples, para longe e para a sombra
    } // personagens: cabeça primeiro, e a versão leve que leves.mjs já fez
    faixas.forEach((f, k) => { T[Math.min(k, 2)] += f.reduce((s, q) => s + q.length, 0) / 3; }); if (faixas.length === 1) T[1] += cheio.length / 3;
    const pedacos = faixas.flatMap(f => f.map(q => q.length ? ordena(q) : q)), I = new Uint32Array(pedacos.reduce((s, q) => s + q.length, 0)); let o = 0; for (const q of pedacos) { I.set(q, o); o += q.length; }
    const mapa = new Uint32Array(p.v).fill(0xffffffff); let n = 0; for (let i = 0; i < I.length; i++) { if (mapa[I[i]] === 0xffffffff) mapa[I[i]] = n++; I[i] = mapa[I[i]]; } // vértices na ordem em que aparecem
    const N = new Uint8Array(n * passo), m16 = new Int16Array(N.buffer), corte = 1 << 16 - BITS; for (let i = 0; i < p.v; i++) if (mapa[i] !== 0xffffffff) { N.set(V.subarray(i * passo, (i + 1) * passo), mapa[i] * passo); for (let j = 0; j < 3; j++) m16[mapa[i] * passo / 2 + j] = Math.max(-32768 + corte, Math.min(32768 - corte, Math.round(v16[i * passo / 2 + j] / corte) * corte)); }
    const { o: _o, i: _i, i2, f2, cab2, v, f, ...resto } = p; return { ...resto, v: n, o: poe(E.encodeVertexBuffer(N, n, passo)), i: poe(E.encodeIndexBuffer(new Uint8Array(Uint16Array.from(I).buffer), I.length, 2)), f: faixas.map(q => q.reduce((s, r) => s + r.length, 0)), ...(cab2 && { cab2 }) };
  };
  for (const n in ix) novo[n] = n === '_' ? ix[n] : Array.isArray(ix[n]) ? ix[n].map(peca) : peca(ix[n]);
  fs.writeFileSync(PARA + arq + '.bin', Buffer.concat(partes)); fs.writeFileSync(PARA + arq + '.json', JSON.stringify(novo)); console.log(arq.padEnd(8), (bin.length / 1e6).toFixed(2), '->', (tam / 1e6).toFixed(2) + ' MB, triângulos', T.map(t => t | 0).join(' / '));
}
const TUDO = [["modelos", 20, true], ["recife", 20, true], ["sertao", 20, true], ["museu", 20, true], ["bonecos", 28, false], ["pecas", 28, false]], so = process.argv.slice(3); for (const q of TUDO) if (!so.length || so.includes(q[0])) compacta(...q); // depois da pasta, os nomes de quem refazer
