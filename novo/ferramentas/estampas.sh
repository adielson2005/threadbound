#!/bin/sh
# Pinta e comprime as texturas -> ../dados/leve/ (256 pontos: abre rápido na internet), ../dados/ (512) e ../dados/alta/ (1024: gráficos altos).
# Precisa de KTX-Software (github.com/KhronosGroup/KTX-Software). Uso: KTX=<pasta do ktx> sh estampas.sh <pasta de trabalho>
set -e
A="$(cd "$(dirname "$0")" && pwd)"; O="$1"; mkdir -p "$O/m" "$O/p" "$A/../dados/alta"; export LD_LIBRARY_PATH="$KTX/lib:$LD_LIBRARY_PATH"
[ -n "$PRONTAS" ] || for g in "0 1 2 3 4 5 6 7" "8 9 10 11 12 13 14 15" "16 17 18 19 20 21 22 23" "24 25 26 27 28 29 30 31"; do python3 "$A/estampas.py" "$O" $g & done; wait
[ -n "$PRONTAS" ] || python3 - "$O" <<'P'
import sys,glob,os; from PIL import Image
for f in glob.glob(sys.argv[1] + '/*_??.png'): i = Image.open(f); [i.resize((t, t), Image.BOX).save(f'{sys.argv[1]}/{p}/{os.path.basename(f)}') for t, p in ((512, 'm'), (256, 'p'))]
P
junta() { # tipo, pasta, saída, opções de compressão
  t=$1; p=$2; s=$3; shift 3; [ "$t" = cor ] && F="R8G8B8A8_SRGB" || F="R8G8B8_UNORM"; [ "$t" = cor ] && O2="--assign-tf srgb" || O2="--assign-tf linear"
  "$KTX/bin/ktx" create --format $F $O2 --layers 32 --generate-mipmap --mipmap-wrap wrap "$@" $(ls "$p"/${t}_??.png | sort) "$s"
}
D="$A/../dados"; mkdir -p "$D/leve"
# cor aguenta mais compressão que relevo; as três medidas saem uma de cada vez para não ocupar o computador inteiro
par() { junta cor "$1" "$2estampas-cor.ktx2" --encode uastc --uastc-quality 1 --uastc-rdo --uastc-rdo-l $3 --zstd 20 & junta rel "$1" "$2estampas-rel.ktx2" --encode uastc --uastc-quality 1 --uastc-rdo --uastc-rdo-l $4 --zstd 20 & wait; }
par "$O/p" "$D/leve/" 3 2
par "$O/m" "$D/" 2 1.2
par "$O" "$D/alta/" .8 .5
ls -la "$D"/leve "$D"/estampas-* "$D"/alta
