#!/bin/sh
# Install only a public update-verification key into a prepared ORION rootfs.
set -eu
if [ "$#" -ne 2 ]; then
    echo "Usage: $0 PUBLIC_KEY.pem ROOTFS_DIRECTORY" >&2
    exit 2
fi
KEY="$1"
ROOTFS="$2"
[ -f "$KEY" ] || { echo "Public key file not found." >&2; exit 2; }
[ -d "$ROOTFS" ] || { echo "Root filesystem directory not found." >&2; exit 2; }
command -v openssl >/dev/null 2>&1 || { echo "OpenSSL is required." >&2; exit 2; }
openssl pkey -pubin -in "$KEY" -noout >/dev/null 2>&1 || {
    echo "Invalid public key; expected a PEM public key." >&2
    exit 3
}
DEST="$ROOTFS/etc/orion"
mkdir -p "$DEST"
TMP="$DEST/.update-signing.pub.$$"
trap 'rm -f "$TMP"' EXIT HUP INT TERM
umask 077
cp "$KEY" "$TMP"
chmod 0644 "$TMP"
mv -f "$TMP" "$DEST/update-signing.pub"
trap - EXIT HUP INT TERM
echo "Trusted update public key installed at $DEST/update-signing.pub"
