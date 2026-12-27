// Texturas pintadas por ferramentas/estampas.py, em camadas: a mesma ordem do escultor (0 a 14), roupas (15 a 18),
// madeira viva, pedra e parede (19 a 25) e chão (26 a 31). cor: rgb + quanto cobre a cor do modelo;
// rel: relevo (normal xy) e claridade. Vêm num formato que a placa de vídeo lê comprimido (KTX2/UASTC),
// convertido aqui para o tipo que cada aparelho entende.
import * as THREE from 'three';
import BASIS from '../../vendor/basis/basis_transcoder.js';
export const CASCA = 19, ROCHA = 20, REBOCO = 21, CORAL = 22, TAIPA = 23, COURO = 24, CORDEL = 25;
const vazia = (r, g, b, a, srgb) => { const t = new THREE.DataArrayTexture(new Uint8Array([r, g, b, a]), 1, 1, 1); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
export const EST = { cor: { value: vazia(255, 255, 255, 0, true) }, rel: { value: vazia(128, 128, 160, 255) } };
let mod = null, formato = null;
function escolhe(R) { // número do formato no conversor e o nome dele no three
  const e = R.extensions; if (e.has('WEBGL_compressed_texture_astc')) return [10, THREE.RGBA_ASTC_4x4_Format]; if (e.has('EXT_texture_compression_bptc')) return [6 + 1, THREE.RGBA_BPTC_Format];
  if (e.has('WEBGL_compressed_texture_etc')) return [1, THREE.RGBA_ETC2_EAC_Format]; if (e.has('WEBGL_compressed_texture_s3tc') && e.has('WEBGL_compressed_texture_s3tc_srgb')) return [3, THREE.RGBA_S3TC_DXT5_Format]; return [13, THREE.RGBAFormat];
}
async function abre(buf, srgb, calma, aniso) {
  const [cod, fmt] = formato, f = new mod.KTX2File(new Uint8Array(buf)); if (!f.isValid() || !f.startTranscoding()) throw Error('textura ruim');
  const n = f.getLayers(), nv = f.getLevels(), T = f.getWidth(), mips = []; let t0 = performance.now();
  for (let m = 0; m < nv; m++) {
    const um = f.getImageTranscodedSizeInBytes(m, 0, 0, cod), d = new Uint8Array(um * n), w = Math.max(1, T >> m);
    for (let c = 0; c < n; c++) { if (!f.transcodeImage(d.subarray(um * c, um * (c + 1)), m, c, 0, cod, 0, -1, -1)) throw Error('textura ruim'); if (calma && performance.now() - t0 > 5) { await new Promise(r => setTimeout(r, 12)); t0 = performance.now(); } }
    mips.push({ data: d, width: w, height: w });
  }
  f.close(); f.delete(); let t;
  if (fmt === THREE.RGBAFormat) { t = new THREE.DataArrayTexture(mips[0].data, T, T, n); t.format = fmt; t.generateMipmaps = true; } else { t = new THREE.CompressedArrayTexture(mips, T, T, n, fmt, THREE.UnsignedByteType); t.generateMipmaps = false; }
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true;
  t.onUpdate = () => { t.onUpdate = null; t.mipmaps = []; if (t.image.data) t.image.data = null; }; return t; // já está na placa de vídeo: solta a cópia da memória
}
const ORDEM = ['leve/', '', 'alta/']; let feito = -1, vez = Promise.resolve();
// pasta: 'leve/' (256 pontos, abre rápido na internet), '' (512) ou 'alta/' (1024). Só troca para melhor.
// calma: converte aos pouquinhos, com o jogo rodando
export const carregarEstampas = (...a) => vez = vez.catch(() => { }).then(() => carrega(...a));
async function carrega(ler, R, pasta = '', calma = false) {
  const o = ORDEM.indexOf(pasta); if (o <= feito) return; const [a, b, w] = await Promise.all([ler(pasta + 'estampas-cor.ktx2', 'bin', calma), ler(pasta + 'estampas-rel.ktx2', 'bin', calma), mod ? 0 : ler('basis_transcoder.wasm', 'bin', calma)]);
  if (!mod) { mod = await BASIS({ wasmBinary: w }); mod.initializeBasis(); formato = escolhe(R); }
  const an = Math.min([2, 4, 8][o], R.capabilities.getMaxAnisotropy()), c = await abre(a, true, calma, an), r = await abre(b, false, calma, an);
  if (calma) { R.initTexture(c); await new Promise(q => setTimeout(q, 40)); R.initTexture(r); } const v = [EST.cor.value, EST.rel.value]; EST.cor.value = c; EST.rel.value = r; feito = o; for (const t of v) t.dispose();
}
