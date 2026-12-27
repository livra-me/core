#!/usr/bin/env bash
# Livra.me · JeanCarloEM.com · https://github.com/livra-me/core · MPL-2.0 · FT-025 N15
# Cliente de homologação em emulador descartável do CI. Recebe JSONL na entrada padrão.
set -euo pipefail
abi=$1
lib=$2
dir=$(mktemp -d)
cat > "$dir/pedidos"
exec 3>&1 1>&2
case "$abi" in
  x86) triple=i686-linux-android ;;
  x86_64) triple=x86_64-linux-android ;;
  armeabi-v7a) triple=armv7a-linux-androideabi ;;
  arm64-v8a) triple=aarch64-linux-android ;;
  *) exit 2 ;;
esac
sdk=${ANDROID_HOME:?}
ndk=${ANDROID_NDK_HOME:-${ANDROID_NDK_LATEST_HOME:?}}
build=$(find "$sdk/build-tools" -mindepth 1 -maxdepth 1 -type d | sort -V | tail -1)
jar=$sdk/platforms/android-35/android.jar
base=$PWD/tests/android
mkdir -p "$dir/lib/$abi" "$dir/assets" "$dir/classes"
cp "$lib" "$dir/lib/$abi/liblivra.so"
cp "$dir/pedidos" "$dir/assets/"
"$ndk/toolchains/llvm/prebuilt/linux-x86_64/bin/${triple}21-clang" -shared -fPIC -O2 "$base/ponte.c" -o "$dir/lib/$abi/libcliente.so" -ldl
cd "$dir"
javac --release 8 -cp "$jar" -d classes "$base/Prova.java"
"$build/d8" --min-api 21 --lib "$jar" --output . classes/me/livra/teste/*.class
"$build/aapt" package -f -M "$base/AndroidManifest.xml" -I "$jar" -A assets -F base.apk
zip -q base.apk classes.dex lib/"$abi"/*.so
"$build/zipalign" 4 base.apk app.apk
keytool -genkeypair -alias teste -keystore teste.jks -storepass android -keypass android -dname CN=Teste -keyalg RSA -validity 1
"$build/apksigner" sign --ks teste.jks --ks-pass pass:android app.apk
adb install --abi "$abi" app.apk
adb shell dumpsys package me.livra.teste | grep -F "primaryCpuAbi=$abi"
adb shell am start -W -n me.livra.teste/.Prova
for i in {1..120}; do
  if adb shell run-as me.livra.teste test -f files/fim; then
    adb exec-out run-as me.livra.teste cat files/respostas >&3
    exit 0
  fi
  if ! adb shell pidof me.livra.teste >/dev/null; then break; fi
  sleep 1
done
adb logcat -d | grep -E "AndroidRuntime|linker|livra|FATAL" | tail -100
exit 1
