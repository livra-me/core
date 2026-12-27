#!/usr/bin/env bash
# Livra.me · MPL-2.0 · FT-025 A17. ABI Android 21 ARM com Bionic original em QEMU user.
set -euo pipefail
abi=$1
lib=$2
case "$abi" in
  armeabi-v7a) cpu=arm; triple=armv7a-linux-androideabi; bits= ;;
  arm64-v8a) cpu=aarch64; triple=aarch64-linux-android; bits=64 ;;
  *) exit 2 ;;
esac
p=$(mktemp -d)
cat > "$p/pedidos"
exec 3>&1 1>&2
img="$ANDROID_HOME/system-images/android-21/default/$abi/system.img"
ndk=${ANDROID_NDK_HOME:-${ANDROID_NDK_LATEST_HOME:?}}
cc="$ndk/toolchains/llvm/prebuilt/linux-x86_64/bin/${triple}21-clang"
"$cc" -fPIE -pie -O2 tests/cliente.c -ldl -o "$p/cliente"
file "$img" "$lib" "$p/cliente"
if file "$img" | grep -qi sparse; then
  simg2img "$img" "$p/normal.img"
  img="$p/normal.img"
fi
mkdir -p "$p/system/bin"
debugfs -R "dump /build.prop $p/build.prop" "$img"
grep -E '^ro.build.version.sdk=21$' "$p/build.prop"
debugfs -R "dump /bin/linker$bits $p/system/bin/linker$bits" "$img"
chmod 755 "$p/system/bin/linker$bits"
mkdir -p "$p/system/lib$bits"
for n in libc.so libdl.so libm.so libstdc++.so; do
  debugfs -R "dump /lib$bits/$n $p/system/lib$bits/$n" "$img"
  test -s "$p/system/lib$bits/$n"
done
sha256sum "$p/system/bin/linker$bits" "$p/system/lib$bits/libc.so"
"qemu-$cpu" -L "$p" -E "LD_LIBRARY_PATH=$p/system/lib$bits" "$p/cliente" "$lib" < "$p/pedidos" >&3
