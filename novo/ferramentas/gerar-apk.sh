#!/bin/sh
# APK da demonstração do jogo novo -> build/QuemLembraDeNara.apk. Usa o mesmo projeto android/ do jogo
# antigo com outro nome de pacote, para os dois ficarem instalados lado a lado.
# Precisa de: aapt zipalign apksigner dalvik-exchange android-sdk-platform-23 default-jdk
set -e
ANDROID_JAR=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}
DX=${DX:-/usr/lib/android-sdk/build-tools/debian/dx}
cd "$(dirname "$0")/../.."
B=build/apk-demo; W="$B/assets/www"; rm -rf "$B"; mkdir -p "$W/novo" "$W/vendor/three/build" "$W/vendor/three/examples/jsm/loaders" "$W/vendor/three/examples/jsm/utils" "$W/vendor/jolt" "$B/classes" "$B/java"
cp -r novo/index.html novo/src novo/dados novo/fontes "$W/novo/"; T=vendor/three
cp vendor/jolt/* "$W/vendor/jolt/"; cp $T/build/three.module.js "$W/$T/build/"; cp $T/examples/jsm/loaders/GLTFLoader.js "$W/$T/examples/jsm/loaders/"; cp $T/examples/jsm/utils/BufferGeometryUtils.js "$W/$T/examples/jsm/utils/"
cp -r android/res "$B/res"; cp -r novo/android/res/. "$B/res/"
sed -i 's/#2e231b/#000000/' "$B/res/values/estilos.xml" # preto, como o primeiro quadro da abertura
sed "s/android:label=\"Fiapo\"/android:label=\"Quem Lembra de Nara?\"/; s/versionCode=\"1\"/versionCode=\"$(date +%y%m%d%H)\"/; s/versionName=\"1.0\"/versionName=\"2.0\"/" android/AndroidManifest.xml > "$B/AndroidManifest.xml"
sed 's#HOST + "/index.html"#HOST + "/novo/index.html"#; s/0xff2e231b/0xff000000/' android/src/com/adielson/threadbound/MainActivity.java > "$B/java/MainActivity.java"
aapt package -f -M "$B/AndroidManifest.xml" --rename-manifest-package com.adielson.fiapo.demo -S "$B/res" -I "$ANDROID_JAR" -A "$B/assets" -F "$B/base.apk"
javac -encoding UTF-8 -source 8 -target 8 -nowarn -Xlint:-options -bootclasspath "$ANDROID_JAR" -d "$B/classes" "$B/java/MainActivity.java"
"$DX" --dex --min-sdk-version=24 --output="$B/classes.dex" "$B/classes"; (cd "$B" && aapt add base.apk classes.dex >/dev/null)
zipalign -f -p 4 "$B/base.apk" "$B/alinhado.apk"
if [ ! -f build/assinatura.keystore ]; then
  head -c 18 /dev/urandom | base64 | tr -d '/+=' > build/assinatura.senha
  keytool -genkeypair -noprompt -keystore build/assinatura.keystore -alias threadbound -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$(cat build/assinatura.senha)" -keypass "$(cat build/assinatura.senha)" -dname "CN=Fiapo, C=BR" 2>/dev/null
fi
SENHA_APK="$(cat build/assinatura.senha)"; export SENHA_APK
apksigner sign --ks build/assinatura.keystore --ks-key-alias threadbound --ks-pass env:SENHA_APK --key-pass env:SENHA_APK --out build/QuemLembraDeNara.apk "$B/alinhado.apk"
apksigner verify build/QuemLembraDeNara.apk && ls -la build/QuemLembraDeNara.apk
