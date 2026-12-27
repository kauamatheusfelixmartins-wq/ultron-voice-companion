#!/bin/sh
set -eu

SCRIPT=${1:-os/overlay/usr/bin/orion-speak}
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT HUP INT TERM
mkdir -p "$TMP/bin-ng" "$TMP/bin-espeak" "$TMP/empty"

cat > "$TMP/bin-ng/espeak-ng" <<'STUB'
#!/bin/sh
exit 0
STUB
cat > "$TMP/bin-espeak/espeak" <<'STUB'
#!/bin/sh
exit 0
STUB
chmod +x "$TMP/bin-ng/espeak-ng" "$TMP/bin-espeak/espeak"

output=$(PATH="$TMP/bin-ng" ORION_TTS_VOICE=pt-br ORION_TTS_SPEED=142 "$SCRIPT" --check)
printf '%s\\n' "$output" | grep -Fq "ORION voice engine: $TMP/bin-ng/espeak-ng"
printf '%s\\n' "$output" | grep -Fq 'Voice: pt-br | speed: 142 | pitch: 48 | volume: 165 | gap: 4'

output=$(PATH="$TMP/bin-espeak" "$SCRIPT" --check)
printf '%s\\n' "$output" | grep -Fq "ORION voice engine: $TMP/bin-espeak/espeak"

set +e
PATH="$TMP/empty" "$SCRIPT" --check >"$TMP/missing.out" 2>&1
status=$?
set -e
test "$status" -eq 127
grep -Fq 'ORION voice unavailable' "$TMP/missing.out"

set +e
PATH="$TMP/bin-ng" ORION_TTS_SPEED=fast "$SCRIPT" --check >"$TMP/invalid.out" 2>&1
status=$?
set -e
test "$status" -eq 2
grep -Fq 'settings must be numeric' "$TMP/invalid.out"

set +e
PATH="$TMP/bin-ng" "$SCRIPT" --check extra >"$TMP/args.out" 2>&1
status=$?
set -e
test "$status" -eq 2
grep -Fq 'Usage: orion-speak --check' "$TMP/args.out"

printf 'ORION speech diagnostic tests passed.\\n'
