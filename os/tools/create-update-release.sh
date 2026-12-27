#!/bin/sh
# Create a signed ORION update release on a trusted build machine.
# The private signing key is read only; it is never copied into the release.
set -eu
if [ "$#" -ne 4 ]; then
    echo "Usage: $0 VERSION PACKAGE.tar.gz SIGNING_PRIVATE_KEY OUTPUT_DIR" >&2
    exit 2
fi
VERSION="$1"
PACKAGE="$2"
PRIVATE_KEY="$3"
OUT="$4"
case "$VERSION" in ""|.*|*..*|*[!A-Za-z0-9._+-]*) echo "Invalid version string." >&2; exit 2;; esac
[ -f "$PACKAGE" ] || { echo "Package not found: $PACKAGE" >&2; exit 2; }
[ -f "$PRIVATE_KEY" ] || { echo "Signing private key not found." >&2; exit 2; }
command -v openssl >/dev/null 2>&1 || { echo "OpenSSL is required." >&2; exit 2; }
command -v sha256sum >/dev/null 2>&1 || { echo "sha256sum is required." >&2; exit 2; }
ARCHIVE="$(basename "$PACKAGE")"
case "$ARCHIVE" in ""|.*|*..*|*[!A-Za-z0-9._+-]*) echo "Unsafe package filename." >&2; exit 2;; esac
mkdir -p "$OUT"
[ ! -e "$OUT/manifest" ] && [ ! -e "$OUT/manifest.sig" ] || {
    echo "Output already contains a manifest; use a new release directory." >&2
    exit 4
}
HASH="$(sha256sum "$PACKAGE" | awk '{print $1}')"
cp "$PACKAGE" "$OUT/$ARCHIVE"
printf 'version=%s\narchive=%s\nsha256=%s\n' "$VERSION" "$ARCHIVE" "$HASH" > "$OUT/manifest"
openssl dgst -sha256 -sign "$PRIVATE_KEY" -out "$OUT/manifest.sig" "$OUT/manifest"
echo "Signed ORION release created in: $OUT"
echo "Publish manifest, manifest.sig and $ARCHIVE over HTTPS."
echo "Keep the private signing key offline; install only its public key on ORION."
