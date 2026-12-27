#!/bin/sh
set -eu
SCRIPT="os/overlay/usr/sbin/orion-update"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT HUP INT TERM
mkdir -p "$TMP/package"
printf 'sample update payload\n' > "$TMP/package/readme.txt"
tar -czf "$TMP/update.tar.gz" -C "$TMP/package" .
HASH="$(sha256sum "$TMP/update.tar.gz" | awk '{print $1}')"
printf 'version=0.2.0\narchive=update.tar.gz\nsha256=%s\n' "$HASH" > "$TMP/manifest"
printf '0.1.0\n' > "$TMP/current-version"
ORION_VERSION_FILE="$TMP/current-version" ORION_UPDATE_ROOT="$TMP/staged" sh "$SCRIPT" check "$TMP/manifest" "$TMP/update.tar.gz" | grep -q 'Checksum: verified'
ORION_VERSION_FILE="$TMP/current-version" ORION_UPDATE_ROOT="$TMP/staged" sh "$SCRIPT" stage "$TMP/manifest" "$TMP/update.tar.gz" | grep -q 'Not installed'
test -f "$TMP/staged/0.2.0/readme.txt"
ORION_VERSION_FILE="$TMP/current-version" ORION_UPDATE_ROOT="$TMP/staged" sh "$SCRIPT" stage "$TMP/manifest" "$TMP/update.tar.gz" | grep -q "already staged"
printf 'version=0.3.0\narchive=update.tar.gz\nsha256=%064d\n' 0 > "$TMP/bad-manifest"
if ORION_VERSION_FILE="$TMP/current-version" sh "$SCRIPT" check "$TMP/bad-manifest" "$TMP/update.tar.gz" >/dev/null 2>&1; then
    echo "Updater accepted an invalid checksum." >&2
    exit 1
fi
python3 - "$TMP/unsafe.tar.gz" <<'PY'
import sys, tarfile, io
with tarfile.open(sys.argv[1], "w:gz") as archive:
    item = tarfile.TarInfo("../escape.txt")
    payload = b"unsafe"
    item.size = len(payload)
    archive.addfile(item, io.BytesIO(payload))
PY
UH="$(sha256sum "$TMP/unsafe.tar.gz" | awk '{print $1}')"
printf 'version=0.4.0\narchive=unsafe.tar.gz\nsha256=%s\n' "$UH" > "$TMP/unsafe-manifest"
if ORION_VERSION_FILE="$TMP/current-version" sh "$SCRIPT" stage "$TMP/unsafe-manifest" "$TMP/unsafe.tar.gz" >/dev/null 2>&1; then
    echo "Updater accepted an unsafe archive." >&2
    exit 1
fi
echo "ORION updater tests passed."

# Auto-check stays off without a configured server.
ORION_UPDATE_CONFIG="$TMP/no-config" ORION_UPDATE_LOCK="$TMP/lock" sh os/overlay/usr/sbin/orion-update-auto
# Plain HTTP must be rejected before attempting any download.
if ORION_UPDATE_BASE_URL="http://updates.invalid" ORION_UPDATE_LOCK="$TMP/http-lock" sh os/overlay/usr/sbin/orion-update-auto >/dev/null 2>&1; then
    echo "Updater accepted an insecure HTTP source." >&2
    exit 1
fi
# Reject a manifest that tries to name an archive outside the download directory.
printf 'version=0.5.0\narchive=../escape.tar.gz\nsha256=%064d\n' 0 > "$TMP/path-manifest"
if ORION_VERSION_FILE="$TMP/current-version" sh "$SCRIPT" check "$TMP/path-manifest" "$TMP/update.tar.gz" >/dev/null 2>&1; then
    echo "Updater accepted a path-traversal archive name." >&2
    exit 1
fi

# Automatic downloads require an explicitly installed trusted public key.
if ORION_UPDATE_BASE_URL="https://updates.invalid" ORION_UPDATE_PUBLIC_KEY="$TMP/missing-key.pem" ORION_UPDATE_LOCK="$TMP/signature-lock" sh os/overlay/usr/sbin/orion-update-auto >/dev/null 2>&1; then
    echo "Updater ran without a trusted signing key." >&2
    exit 1
fi

# Generate a disposable test key and verify a complete signed release.
openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out "$TMP/test-private.pem" >/dev/null 2>&1
openssl pkey -in "$TMP/test-private.pem" -pubout -out "$TMP/test-public.pem" >/dev/null 2>&1
sh os/tools/create-update-release.sh 9.9.9 "$TMP/update.tar.gz" "$TMP/test-private.pem" "$TMP/release"
openssl dgst -sha256 -verify "$TMP/test-public.pem" -signature "$TMP/release/manifest.sig" "$TMP/release/manifest" | grep -q "Verified OK"
test -f "$TMP/release/update.tar.gz"
test ! -e "$TMP/release/test-private.pem"

# Reject symbolic links inside update archives.
python3 - "$TMP/link.tar.gz" <<'PY'
import sys, tarfile
with tarfile.open(sys.argv[1], "w:gz") as archive:
    item = tarfile.TarInfo("unsafe-link")
    item.type = tarfile.SYMTYPE
    item.linkname = "/etc/passwd"
    archive.addfile(item)
PY
LH="$(sha256sum "$TMP/link.tar.gz" | awk '{print $1}')"
printf 'version=0.6.0\narchive=link.tar.gz\nsha256=%s\n' "$LH" > "$TMP/link-manifest"
if ORION_VERSION_FILE="$TMP/current-version" ORION_UPDATE_ROOT="$TMP/link-stage" sh "$SCRIPT" stage "$TMP/link-manifest" "$TMP/link.tar.gz" >/dev/null 2>&1; then
    echo "Updater accepted an archive containing a symbolic link." >&2
    exit 1
fi

# Install only a valid public key into a prepared root filesystem.
mkdir -p "$TMP/rootfs"
sh os/tools/install-update-public-key.sh "$TMP/test-public.pem" "$TMP/rootfs"
test -s "$TMP/rootfs/etc/orion/update-signing.pub"
test "$(stat -c '%a' "$TMP/rootfs/etc/orion/update-signing.pub")" = "644"
if sh os/tools/install-update-public-key.sh "$TMP/test-private.pem" "$TMP/rootfs" >/dev/null 2>&1; then
    echo "Public-key installer accepted a private key as a public key." >&2
    exit 1
fi
