#!/bin/sh
# Copia só o que o jogo usa para uma pasta: APK, PC e iPhone levam exatamente os mesmos arquivos.
# Uso: juntar-www.sh <pasta>
set -e
W="$1"; [ -n "$W" ] || { echo "falta a pasta"; exit 1; }
mkdir -p "$W"; W="$(cd "$W" && pwd)"; cd "$(dirname "$0")/../.."; T=vendor/three
mkdir -p "$W/novo" "$W/vendor/jolt" "$W/$T/build" "$W/$T/examples/jsm/loaders" "$W/$T/examples/jsm/utils"
cp -r novo/index.html novo/src novo/dados novo/fontes "$W/novo/"
cp vendor/jolt/* "$W/vendor/jolt/"; cp $T/build/three.module.js "$W/$T/build/"
cp $T/examples/jsm/loaders/GLTFLoader.js "$W/$T/examples/jsm/loaders/"; cp $T/examples/jsm/utils/BufferGeometryUtils.js "$W/$T/examples/jsm/utils/"
