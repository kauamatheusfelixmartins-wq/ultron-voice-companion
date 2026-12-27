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
ORION_VERSION_FILE="$TMP/current-version" ORION_UPDATE_ROOT="$TMP/staged" "$SCRIPT" check "$TMP/manifest" "$TMP/update.tar.gz" | grep -q 'Checksum: verified'
ORION_VERSION_FILE="$TMP/current-version" ORION_UPDATE_ROOT="$TMP/staged" "$SCRIPT" stage "$TMP/manifest" "$TMP/update.tar.gz" | grep -q 'Not installed'
test -f "$TMP/staged/0.2.0/readme.txt"
printf 'wrong checksum\n' >> "$TMP/manifest"
if ORION_VERSION_FILE="$TMP/current-version" ORION_UPDATE_ROOT="$TMP/staged2" "$SCRIPT" check "$TMP/manifest" "$TMP/update.tar.gz" >/dev/null 2>&1; then
    echo "Updater accepted a malformed manifest." >&2
    exit 1
fi
echo "ORION updater tests passed."
