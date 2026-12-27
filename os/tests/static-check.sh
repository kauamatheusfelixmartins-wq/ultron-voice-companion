#!/bin/sh
set -eu

sh -n os/overlay/etc/init.d/S99ultron
sh -n os/overlay/usr/bin/ultron-ui
sh -n os/overlay/usr/bin/orion-speak
python3 -m py_compile os/overlay/usr/bin/orion-listen
python3 os/tests/test_orion_voice.py
sh os/tests/test_orion_speak.sh
sh -n os/overlay/usr/sbin/orion-update
sh -n os/overlay/usr/sbin/orion-update-auto
bash -n os/build-qemu.sh
sh -n os/tests/qemu-preflight-check.sh
sh os/tests/qemu-preflight-check.sh
sh -n os/tools/create-update-release.sh
sh -n os/tools/install-update-public-key.sh
grep -q 'openssl dgst -sha256 -verify' os/overlay/usr/sbin/orion-update-auto
grep -q 'manifest.sig' os/overlay/usr/sbin/orion-update-auto
grep -q "SDL_CreateWindow" os/gui/ultron-gui.c
# Catch accidental duplicate color declarations before the SDL build.
for color in white muted cyan; do
  test "$(grep -Ec "^[[:space:]]*SDL_Color ${color}[[:space:]]*=" os/gui/ultron-gui.c)" -eq 1
done
grep -q "SDL_SetWindowMinimumSize(window, 360, 600)" os/gui/ultron-gui.c
grep -q "if (width < 700)" os/gui/ultron-gui.c
grep -q "SDL_MOUSEBUTTONDOWN" os/gui/ultron-gui.c
grep -q "SDL2_ttf" os/gui/Makefile
grep -q "VOZ: TECLA V" os/gui/ultron-gui.c
grep -q "espeak-ng" os/overlay/usr/bin/orion-speak
grep -q "KaldiRecognizer" os/overlay/usr/bin/orion-listen
grep -q "orion" os/overlay/usr/bin/orion-listen
python3 -m json.tool os/agents/registry.json >/dev/null
python3 -m py_compile os/agents/ultron-orchestrator.py os/agents/ultron-statusd.py
test "$(grep -c '"id":' os/agents/registry.json)" -eq 9
sh os/overlay/usr/bin/ultron-ui --check | grep -q "syntax OK"
grep -q "voice capture and agent execution are disabled" os/overlay/etc/init.d/S99ultron
grep -q '/tmp/orion/status.json' os/agents/ultron-statusd.py
grep -q 'def list_agents' os/agents/ultron-orchestrator.py
python3 os/agents/ultron-orchestrator.py agents | python3 -c 'import json,sys; d=json.load(sys.stdin); assert len(d["agents"]) == 9'
grep -q "not configured" os/overlay/usr/bin/ultron-ui
grep -q "qemu-system-aarch64" os/build-qemu.sh
grep -q "rootfs.ext2" os/build-qemu.sh
! grep -Eq "(fastboot[[:space:]]+flash|dd[[:space:]]+if=|parted[[:space:]]+)" os/build-qemu.sh
test -s docs/ORION_SECURITY_AND_COOKIES.md
grep -q "Secure" docs/ORION_SECURITY_AND_COOKIES.md
grep -q "HttpOnly" docs/ORION_SECURITY_AND_COOKIES.md
grep -q "SameSite" docs/ORION_SECURITY_AND_COOKIES.md
grep -q "CSRF" docs/ORION_SECURITY_AND_COOKIES.md
grep -q "Não usar cookies de publicidade" docs/ORION_SECURITY_AND_COOKIES.md || grep -q "cookies de publicidade" docs/ORION_SECURITY_AND_COOKIES.md
sh os/tests/update-check.sh
echo "ORION OS static checks passed."

grep -q "CENTRAL DE AGENTES" os/overlay/usr/bin/ultron-ui
grep -q "Modelo de IA:  nao configurado" os/overlay/usr/bin/ultron-ui
grep -q "Tarefas %d | Fila %d | Bloqueadas %d" os/gui/ultron-gui.c
grep -q "Concluidas %d | Falharam %d" os/gui/ultron-gui.c
