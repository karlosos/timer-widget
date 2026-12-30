#!/bin/sh
# Builds the desktop app, its downloads, and the WebAssembly module and sounds the landing page's preview uses.
set -eu
cd "$(dirname "$0")"
blood build -o timer_widget
out=../site/static/timer
mkdir -p "$out"
blood build timer_widget.web --target wasm32-unknown-unknown --emit cdylib -o "$out/timer.wasm"
cp ../app/assets/sounds/push-down.ogg ../app/assets/sounds/release.ogg ../app/assets/sounds/alarm.ogg "$out/"
./package.sh
(cd ../site && blood run)
# Blood writes private files; a web server has to read these.
chmod -R a+rX ../site/dist
