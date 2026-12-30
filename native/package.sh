#!/bin/sh
# Packs the built app as the landing page's downloads: a .deb and a plain archive.
set -eu
cd "$(dirname "$0")"
umask 022
version=$(sed -n 's/^ *version: "\(.*\)"/\1/p' package.blood)
out=../site/static/downloads
deb=packages/deb
dir=timer-widget-$version
mkdir -p "$out" "packages/$dir" "$deb/DEBIAN" "$deb/usr/bin" \
    "$deb/usr/share/applications" "$deb/usr/share/icons/hicolor/256x256/apps"

install -m 755 timer_widget "$deb/usr/bin/timer-widget"
install -m 644 timer-widget.desktop "$deb/usr/share/applications/timer-widget.desktop"
install -m 644 ../site/static/icon-256.png "$deb/usr/share/icons/hicolor/256x256/apps/timer-widget.png"
cat > "$deb/DEBIAN/control" <<EOF
Package: timer-widget
Version: $version
Architecture: amd64
Maintainer: karlosos <https://github.com/karlosos/timer-widget>
Depends: libc6 (>= 2.34), libx11-6
Recommends: pipewire-bin | pulseaudio-utils | ffmpeg
Section: utils
Priority: optional
Installed-Size: $(du -sk "$deb/usr" | cut -f1)
Description: Pocket timer for your desktop
 A small countdown, stopwatch and clock that looks like a kitchen timer.
EOF
dpkg-deb --root-owner-group -Zxz --build "$deb" "$out/timer-widget_${version}_amd64.deb"

install -m 755 timer_widget "packages/$dir/timer-widget"
tar -C packages --owner=0 --group=0 -czf "$out/$dir-linux-x86_64.tar.gz" "$dir"

cd "$out"
sha256sum "timer-widget_${version}_amd64.deb" "$dir-linux-x86_64.tar.gz" > SHA256SUMS
