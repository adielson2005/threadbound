#!/bin/sh
# Só no Mac, com Xcode. gerar-ipa.sh ipa -> build/QuemLembraDeNara.ipa (sem assinatura: quem instala assina com a própria conta Apple)
#                       gerar-ipa.sh sim -> build/ios/sim/Nara.app (para o simulador)
set -e
cd "$(dirname "$0")/../.."; M=${1:-ipa}
if [ "$M" = sim ]; then SDK=iphonesimulator; ALVO=arm64-apple-ios16.4-simulator; NOME=iPhoneSimulator; else SDK=iphoneos; ALVO=arm64-apple-ios16.4; NOME=iPhoneOS; fi
D="build/ios/$M"; A="$D/Payload/Nara.app"; [ "$M" = sim ] && A="$D/Nara.app"; rm -rf "$D"; mkdir -p "$A" "$D/Icones.xcassets/AppIcon.appiconset"
sh novo/ferramentas/juntar-www.sh "$A/www"
cp novo/ios/icone.png "$D/Icones.xcassets/AppIcon.appiconset/icone.png"
echo '{"images":[{"filename":"icone.png","idiom":"universal","platform":"ios","size":"1024x1024"}],"info":{"author":"xcode","version":1}}' > "$D/Icones.xcassets/AppIcon.appiconset/Contents.json"
echo '{"info":{"author":"xcode","version":1}}' > "$D/Icones.xcassets/Contents.json"
xcrun actool "$D/Icones.xcassets" --compile "$A" --platform $SDK --minimum-deployment-target 16.4 --target-device iphone --target-device ipad --app-icon AppIcon --output-partial-info-plist "$D/icones.plist" >/dev/null
cp novo/ios/Info.plist "$A/Info.plist"; P=/usr/libexec/PlistBuddy; $P -c "Merge $D/icones.plist" "$A/Info.plist"
V=$(xcrun --sdk $SDK --show-sdk-version); for k in "CFBundleSupportedPlatforms array" "CFBundleSupportedPlatforms:0 string $NOME" "DTPlatformName string $SDK" "DTPlatformVersion string $V" "DTSDKName string $SDK$V" "DTXcode string $(xcodebuild -version | awk 'NR==1{split($2,a,".");printf "%02d%d%d",a[1],a[2],a[3]}')" "DTXcodeBuild string $(xcodebuild -version | awk 'NR==2{print $3}')"; do $P -c "Add :$k" "$A/Info.plist"; done
xcrun --sdk $SDK clang -target $ALVO -isysroot "$(xcrun --sdk $SDK --show-sdk-path)" -fobjc-arc -Os -Wall -Werror -framework UIKit -framework WebKit -framework AVFoundation -framework Foundation -framework CoreGraphics novo/ios/main.m -o "$A/Nara"
plutil -convert binary1 "$A/Info.plist"; printf 'APPL????' > "$A/PkgInfo"
if [ "$M" = sim ]; then codesign -s - "$A"; echo "$A"; else xcrun strip -x "$A/Nara"; rm -f build/QuemLembraDeNara.ipa; (cd "$D" && zip -qr9 ../../QuemLembraDeNara.ipa Payload); ls -la build/QuemLembraDeNara.ipa; fi
