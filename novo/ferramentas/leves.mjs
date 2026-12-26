// Versões leves dos personagens com o meshoptimizer (github.com/zeux/meshoptimizer): a mesma lista de
// vértices com menos triângulos, escolhidos para não perder silhueta nem borda de cor.
// uso: node leves.mjs <pasta do meshoptimizer/js>   (rode depois de bonecos.py e pecas.py)
import fs from 'fs'; import path from 'path'; import { pathToFileURL, fileURLToPath } from 'url';
const { MeshoptSimplifier: S } = await import(pathToFileURL(path.join(path.resolve(process.argv[2]), 'meshopt_simplifier.js'))); await S.ready;
const D = path.join(path.dirname(fileURLToPath(import.meta.url)), '../esculturas/'), ALVO = .34;
for (const arq of ['pecas', 'bonecos']) {
  const ix = JSON.parse(fs.readFileSync(D + arq + '.json')), bin = fs.readFileSync(D + arq + '.bin'), partes = []; let tam = 0, a = 0, d = 0; const poe = b => { while (tam % 4) { partes.push(Buffer.alloc(1)); tam++; } const o = tam; partes.push(b); tam += b.length; return o; };
  for (const n of Object.keys(ix)) { if (n === '_') continue; if (n === 'nara' || n === 'naranoel') { delete ix[n]; continue; } // a Nara agora é montada com as peças
    const p = ix[n], e = p.e || ix._.e, v = Buffer.from(bin.subarray(p.o, p.o + p.v * 28)), f = Buffer.from(bin.subarray(p.i, p.i + p.f * 2)), I = new Uint32Array(p.f), pos = new Float32Array(p.v * 3), at = new Float32Array(p.v * 7);
    for (let i = 0; i < p.f; i++) I[i] = f.readUInt16LE(i * 2); for (let i = 0; i < p.v; i++) { for (let j = 0; j < 3; j++) { pos[i * 3 + j] = v.readInt16LE(i * 28 + j * 2) / 32767 * e; at[i * 7 + j] = v.readInt8(i * 28 + 8 + j) / 127; at[i * 7 + 3 + j] = v[i * 28 + 12 + j] / 255; } at[i * 7 + 6] = v[i * 28 + 16] / 20; }
    const corta = (de, ate) => { const q = I.slice(de, ate); if (!q.length) return []; const [r] = S.simplifyWithAttributes(q, pos, 3, at, 7, [.02, .02, .02, .05, .05, .05, .06], null, Math.floor(q.length * ALVO / 3) * 3, .02, []); return r; };
    const c = corta(0, p.cab), r = p.cab < p.f ? corta(p.cab, p.f) : [], L = new Uint16Array(c.length + r.length); L.set(c); L.set(r, c.length); a += p.f; d += L.length;
    p.o = poe(v); p.i = poe(f); p.i2 = poe(Buffer.from(L.buffer)); p.f2 = L.length; p.cab2 = c.length; }
  fs.writeFileSync(D + arq + '.bin', Buffer.concat(partes)); fs.writeFileSync(D + arq + '.json', JSON.stringify(ix)); console.log(arq, (tam / 1e6).toFixed(2) + ' MB, triângulos', a / 3, '->', d / 3, (d / a * 100).toFixed(0) + '%');
}
