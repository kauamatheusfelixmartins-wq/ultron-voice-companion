#!/usr/bin/env bash
set -Eeuo pipefail

# Build ULTRON's first ARM64 image using an already downloaded Buildroot tree.
# This script never flashes or writes to a physical phone/device.
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OVERLAY_DIR="$ROOT_DIR/os/overlay"
BUILDROOT_DIR="${BUILDROOT_DIR:-}"

if [[ -z "$BUILDROOT_DIR" || ! -f "$BUILDROOT_DIR/Makefile" ]]; then
  echo "Set BUILDROOT_DIR to the extracted Buildroot source directory." >&2
  echo "Example: BUILDROOT_DIR=$HOME/src/buildroot $0 build" >&2
  exit 2
fi

case "${1:-build}" in
  build)
    chmod +x "$OVERLAY_DIR/etc/init.d/S99ultron" "$OVERLAY_DIR/usr/bin/ultron-ui" "$OVERLAY_DIR/usr/bin/orion-speak" "$OVERLAY_DIR/usr/bin/orion-listen" "$OVERLAY_DIR/usr/sbin/orion-update" "$OVERLAY_DIR/usr/sbin/orion-update-auto"
    make -C "$BUILDROOT_DIR" qemu_aarch64_virt_defconfig
    # Use the host-installed QEMU binary; avoid compiling a second QEMU on a 4 GB notebook.
    sed -i '/^BR2_PACKAGE_HOST_QEMU=y$/d' "$BUILDROOT_DIR/.config"
    printf '# BR2_PACKAGE_HOST_QEMU is not set\n' >> "$BUILDROOT_DIR/.config"
    printf '\nBR2_ROOTFS_OVERLAY="%s"\n' "$OVERLAY_DIR" >> "$BUILDROOT_DIR/.config"
    # The automatic updater verifies a detached signature before trusting a manifest.
    printf 'BR2_PACKAGE_OPENSSL=y\n' >> "$BUILDROOT_DIR/.config"
    make -C "$BUILDROOT_DIR" olddefconfig
    if ! grep -Fqx "BR2_ROOTFS_OVERLAY=\"$OVERLAY_DIR\"" "$BUILDROOT_DIR/.config"; then
      echo "Buildroot did not retain the ULTRON rootfs overlay setting." >&2
      exit 3
    fi
    if ! grep -q "^BR2_PACKAGE_OPENSSL=y$" "$BUILDROOT_DIR/.config"; then
      echo "OpenSSL package is required for signed update verification." >&2
      exit 3
    fi
    if grep -q "^BR2_PACKAGE_HOST_QEMU=y$" "$BUILDROOT_DIR/.config"; then
      echo "Host QEMU build is still enabled; refusing the expensive build." >&2
      exit 3
    fi
    make -C "$BUILDROOT_DIR" -j1
    echo "Build complete. Inspect $BUILDROOT_DIR/output/images before running QEMU."
    ;;
  run)
    command -v qemu-system-aarch64 >/dev/null || {
      echo "qemu-system-aarch64 is not installed." >&2
      exit 2
    }
    KERNEL="$BUILDROOT_DIR/output/images/Image"
    ROOTFS="$BUILDROOT_DIR/output/images/rootfs.ext4"
    if [[ ! -f "$ROOTFS" && -f "$BUILDROOT_DIR/output/images/rootfs.ext2" ]]; then
      ROOTFS="$BUILDROOT_DIR/output/images/rootfs.ext2"
    fi
    [[ -f "$KERNEL" && -f "$ROOTFS" ]] || {
      echo "Missing kernel Image or root filesystem (rootfs.ext4/rootfs.ext2). Run '$0 build' first." >&2
      exit 2
    }
    exec qemu-system-aarch64 \
      -M virt -cpu cortex-a53 -m 1024 -smp 1 -nographic \
      -kernel "$KERNEL" \
      -append "rootwait root=/dev/vda console=ttyAMA0" \
      -netdev user,id=eth0 -device virtio-net-device,netdev=eth0 \
      -drive "file=$ROOTFS,if=none,format=raw,id=hd0" \
      -device virtio-blk-device,drive=hd0
    ;;
  *)
    echo "Usage: BUILDROOT_DIR=/path/to/buildroot $0 {build|run}" >&2
    exit 2
    ;;
esac
