#!/usr/bin/env bash
set -Eeuo pipefail

# Build ORION OS ARM64 for QEMU only. This script never flashes physical devices.
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OVERLAY_DIR="$ROOT_DIR/os/overlay"
BUILDROOT_DIR="${BUILDROOT_DIR:-}"

require_buildroot() {
  if [[ -z "$BUILDROOT_DIR" || ! -f "$BUILDROOT_DIR/Makefile" ]]; then
    echo "Set BUILDROOT_DIR to the extracted Buildroot source directory." >&2
    echo "Example: BUILDROOT_DIR=$HOME/src/buildroot $0 check" >&2
    exit 2
  fi
}

find_rootfs() {
  local candidate
  for candidate in rootfs.ext4 rootfs.ext2 rootfs.ext3; do
    if [[ -f "$BUILDROOT_DIR/output/images/$candidate" ]]; then
      printf '%s\n' "$BUILDROOT_DIR/output/images/$candidate"
      return 0
    fi
  done
  return 1
}

check_image() {
  local kernel="$BUILDROOT_DIR/output/images/Image"
  local rootfs
  [[ -f "$kernel" ]] || {
    echo "Missing kernel image: $kernel" >&2
    return 1
  }
  rootfs="$(find_rootfs)" || {
    echo "Missing root filesystem (expected rootfs.ext4, rootfs.ext2 or rootfs.ext3)." >&2
    return 1
  }
  printf 'Kernel: %s\nRoot filesystem: %s\n' "$kernel" "$rootfs"
}

case "${1:-build}" in
  build)
    require_buildroot
    chmod +x "$OVERLAY_DIR/etc/init.d/S99ultron" "$OVERLAY_DIR/usr/bin/ultron-ui" "$OVERLAY_DIR/usr/bin/orion-speak" "$OVERLAY_DIR/usr/bin/orion-listen" "$OVERLAY_DIR/usr/sbin/orion-update" "$OVERLAY_DIR/usr/sbin/orion-update-auto"
    make -C "$BUILDROOT_DIR" qemu_aarch64_virt_defconfig
    # Use host-installed QEMU; avoid compiling another QEMU on a 4 GB notebook.
    sed -i '/^BR2_PACKAGE_HOST_QEMU=y$/d' "$BUILDROOT_DIR/.config"
    printf '# BR2_PACKAGE_HOST_QEMU is not set\n' >> "$BUILDROOT_DIR/.config"
    printf '\nBR2_ROOTFS_OVERLAY="%s"\n' "$OVERLAY_DIR" >> "$BUILDROOT_DIR/.config"
    # Signed update verification needs OpenSSL in the target image.
    printf 'BR2_PACKAGE_OPENSSL=y\n' >> "$BUILDROOT_DIR/.config"
    make -C "$BUILDROOT_DIR" olddefconfig
    grep -Fqx "BR2_ROOTFS_OVERLAY=\"$OVERLAY_DIR\"" "$BUILDROOT_DIR/.config" || {
      echo "Buildroot did not retain the ORION rootfs overlay setting." >&2
      exit 3
    }
    grep -q '^BR2_PACKAGE_OPENSSL=y$' "$BUILDROOT_DIR/.config" || {
      echo "OpenSSL package is required for signed update verification." >&2
      exit 3
    }
    ! grep -q '^BR2_PACKAGE_HOST_QEMU=y$' "$BUILDROOT_DIR/.config" || {
      echo "Host QEMU build is still enabled; refusing the expensive build." >&2
      exit 3
    }
    make -C "$BUILDROOT_DIR" -j1
    echo "Build command completed. Checking expected artifacts..."
    check_image
    echo "Image artifacts found. Run '$0 check' before starting QEMU."
    ;;
  check)
    require_buildroot
    command -v qemu-system-aarch64 >/dev/null || {
      echo "qemu-system-aarch64 is not installed." >&2
      exit 2
    }
    [[ -f "$BUILDROOT_DIR/.config" ]] || {
      echo "Buildroot .config is missing; run '$0 build' first." >&2
      exit 2
    }
    grep -Fqx "BR2_ROOTFS_OVERLAY=\"$OVERLAY_DIR\"" "$BUILDROOT_DIR/.config" || {
      echo "Buildroot config does not point to the ORION overlay." >&2
      exit 3
    }
    grep -q '^BR2_PACKAGE_OPENSSL=y$' "$BUILDROOT_DIR/.config" || {
      echo "OpenSSL is not enabled in the target config." >&2
      exit 3
    }
    check_image
    echo "QEMU preflight passed. No image was modified or launched."
    ;;
  run)
    require_buildroot
    command -v qemu-system-aarch64 >/dev/null || {
      echo "qemu-system-aarch64 is not installed." >&2
      exit 2
    }
    BUILDROOT_DIR="$BUILDROOT_DIR" "$0" check
    ROOTFS="$(find_rootfs)"
    exec qemu-system-aarch64 \
      -M virt -cpu cortex-a53 -m 1024 -smp 1 -nographic \
      -kernel "$BUILDROOT_DIR/output/images/Image" \
      -append "rootwait root=/dev/vda console=ttyAMA0" \
      -netdev user,id=eth0 -device virtio-net-device,netdev=eth0 \
      -drive "file=$ROOTFS,if=none,format=raw,id=hd0" \
      -device virtio-blk-device,drive=hd0
    ;;
  *)
    echo "Usage: BUILDROOT_DIR=/path/to/buildroot $0 {build|check|run}" >&2
    exit 2
    ;;
esac
