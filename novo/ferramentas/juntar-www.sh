#!/bin/sh
# Copia só o que o jogo usa para uma pasta: APK, PC e iPhone levam exatamente os mesmos arquivos.
# Uso: juntar-www.sh <pasta>
set -e
W="$1"; [ -n "$W" ] || { echo "falta a pasta"; exit 1; }
mkdir -p "$W"; W="$(cd "$W" && pwd)"; cd "$(dirname "$0")/../.."; T=vendor/three
node novo/ferramentas/modulos.js --confere
mkdir -p "$W/novo" "$W/vendor/jolt" "$W/vendor/meshopt" "$W/vendor/basis" "$W/$T/build" "$W/$T/examples/jsm/loaders" "$W/$T/examples/jsm/utils"
cp -r novo/index.html novo/src novo/dados novo/fontes "$W/novo/"
cp vendor/jolt/* "$W/vendor/jolt/"; cp vendor/meshopt/* "$W/vendor/meshopt/"; cp vendor/basis/* "$W/vendor/basis/"; cp $T/LICENSE "$W/$T/"; cp $T/build/three.module.min.js "$W/$T/build/"
cp $T/examples/jsm/loaders/GLTFLoader.js "$W/$T/examples/jsm/loaders/"; cp $T/examples/jsm/utils/BufferGeometryUtils.js "$W/$T/examples/jsm/utils/"
rm -f "$W/novo/dados/leve/"*; rmdir "$W/novo/dados/leve"; [ ! -f "$W/novo/dados/alta/historia.mp4" ] || rm "$W/novo/dados/historia.mp4" # versões pequenas: só a internet usa
