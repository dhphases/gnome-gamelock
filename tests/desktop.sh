#!/usr/bin/env bash
# SPDX-License-Identifier: GPL-3.0-or-later
set -euo pipefail
cd "$(dirname "$0")/.."
python3 tests/package.py "$1"
tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT
unset WAYLAND_DISPLAY DISPLAY XAUTHORITY DBUS_SESSION_BUS_ADDRESS SESSION_MANAGER
export HOME="$tmp" XDG_RUNTIME_DIR="$tmp/run" XDG_DATA_HOME="$tmp/data"
export XDG_CONFIG_HOME="$tmp/config" XDG_CACHE_HOME="$tmp/cache"
mkdir -m 700 "$XDG_RUNTIME_DIR"
export GSETTINGS_BACKEND=keyfile LIBGL_ALWAYS_SOFTWARE=1 GSK_RENDERER=cairo XDG_SESSION_TYPE=wayland
export GIO_USE_VFS=local GIO_USE_VOLUME_MONITOR=unix
gsettings set org.gnome.desktop.media-handling automount false
gsettings set org.gnome.desktop.media-handling automount-open false
gsettings set org.gnome.desktop.media-handling autorun-never true
gnome-extensions install "$1/gamelock@dhphases.github.io.shell-extension.zip"
gsettings set org.gnome.shell enabled-extensions "['gamelock@dhphases.github.io']"
gsettings set org.gnome.desktop.interface enable-animations false
gsettings set org.gnome.shell welcome-dialog-last-shown-version "'50.1'"
log="$tmp/session.log"
status=0
timeout -k 3s 35s dbus-run-session -- gnome-shell --mode=user --headless --wayland \
    --wayland-display=gamelock-test --virtual-monitor=800x600 --virtual-monitor=960x720 \
    --virtual-monitor=800x600 --automation-script "$PWD/tests/desktop.js" >"$log" 2>&1 || status=$?
if (( status )) || ! grep -q '^GAMELOCK PASS' "$log" ||
    grep -Eq 'Script failed|JS ERROR|GameLock: could not activate|extension.js:.*gamelock' "$log"; then
    grep -Ei 'GAMELOCK|Script failed|JS ERROR|TypeError|CRITICAL' "$log" | head -15 || true
    echo "Desktop check failed (shell exit $status)" >&2
    exit 1
fi
grep '^GAMELOCK PASS' "$log"
