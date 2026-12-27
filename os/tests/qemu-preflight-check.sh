#!/bin/sh
set -eu

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT HUP INT TERM
BUILDROOT="$TMP/buildroot"
mkdir -p "$BUILDROOT/output/images" "$TMP/bin"
: > "$BUILDROOT/Makefile"
: > "$BUILDROOT/output/images/Image"
: > "$BUILDROOT/output/images/rootfs.ext2"
printf 'BR2_ROOTFS_OVERLAY="%s"\nBR2_PACKAGE_OPENSSL=y\n' "$ROOT/os/overlay" > "$BUILDROOT/.config"
printf '#!/bin/sh\nexit 0\n' > "$TMP/bin/qemu-system-aarch64"
chmod +x "$TMP/bin/qemu-system-aarch64"

BUILDROOT_DIR="$BUILDROOT" PATH="$TMP/bin:$PATH" bash "$ROOT/os/build-qemu.sh" check | grep -q 'QEMU preflight passed'

rm "$BUILDROOT/output/images/rootfs.ext2"
if BUILDROOT_DIR="$BUILDROOT" PATH="$TMP/bin:$PATH" bash "$ROOT/os/build-qemu.sh" check >/dev/null 2>&1; then
  echo "QEMU preflight accepted a missing root filesystem." >&2
  exit 1
fi

: > "$BUILDROOT/output/images/rootfs.ext4"
sed -i '/^BR2_PACKAGE_OPENSSL=y$/d' "$BUILDROOT/.config"
if BUILDROOT_DIR="$BUILDROOT" PATH="$TMP/bin:$PATH" bash "$ROOT/os/build-qemu.sh" check >/dev/null 2>&1; then
  echo "QEMU preflight accepted a config without OpenSSL." >&2
  exit 1
fi

echo "ORION QEMU preflight tests passed."
