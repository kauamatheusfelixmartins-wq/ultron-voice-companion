#!/bin/sh
set -eu

sh -n os/overlay/etc/init.d/S99ultron
sh -n os/overlay/usr/bin/ultron-ui
bash -n os/build-qemu.sh
sh os/overlay/usr/bin/ultron-ui --check | grep -q "syntax OK"
grep -q "voice capture and agent execution are disabled" os/overlay/etc/init.d/S99ultron
grep -q "not configured" os/overlay/usr/bin/ultron-ui
echo "ULTRON OS static checks passed."
