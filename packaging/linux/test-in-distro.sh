#!/bin/bash
# Runs inside a container: installs the package, opens it on an invisible screen and checks
# that the window stays open and that the shell inside really runs. Then the same for the
# AppImage and the portable folder.
#   docker run -v dist:/dist:ro -v out:/out -v this:/t.sh:ro IMAGE bash /t.sh
set -u
export DEBIAN_FRONTEND=noninteractive
A=$(uname -m)
install_all() {
    if command -v apt-get >/dev/null; then
        apt-get update -q && apt-get install -yq --no-install-recommends xvfb /dist/*_"$(dpkg --print-architecture)".deb
    elif command -v dnf >/dev/null; then
        dnf install -yq xorg-x11-server-Xvfb /dist/*."$A".rpm
    elif command -v zypper >/dev/null; then
        zypper -n install tar gzip
        zypper -n install xorg-x11-server-Xvfb || zypper -n install xvfb-run
        zypper -n install --allow-unsigned-rpm /dist/*."$A".rpm
    else
        pacman -Syu --noconfirm --needed xorg-server-xvfb && pacman -U --noconfirm /dist/*.pkg.tar.zst
    fi
}
if ! install_all > /out/install.log 2>&1; then
    tail -30 /out/install.log
    echo "FAILED: install"
    exit 1
fi
export DISPLAY=:9 HOME=/tmp/h XDG_RUNTIME_DIR=/tmp/r LIBGL_ALWAYS_SOFTWARE=1 LANG=C.UTF-8 APPIMAGE_EXTRACT_AND_RUN=1
mkdir -p -m700 $HOME $XDG_RUNTIME_DIR /tmp/fb
Xvfb :9 -screen 0 1100x820x24 -fbdir /tmp/fb >/dev/null 2>&1 &
sleep 2
bad=0
try() { # name, command...
    local n=$1
    shift
    "$@" -e /bin/sh -c "printf '\\033]0;ls --color=always /usr/share\\007'; ls /usr; echo ok > /tmp/ok-$n; sleep 100" > /out/$n.log 2>&1 &
    local p=$!
    sleep 14
    cp /tmp/fb/Xvfb_screen0 /out/$n.xwd
    if kill -0 $p 2>/dev/null && [ -f /tmp/ok-$n ]; then
        echo "$n: OK"
    else
        echo "$n: FAILED"
        tail -20 /out/$n.log
        bad=1
    fi
    kill $p 2>/dev/null
    # The next one must not hand its window over to this instance.
    for q in /proc/[0-9]*; do
        case "$(readlink "$q/exe" 2>/dev/null)" in */cool-retro-term*) kill "${q#/proc/}";; esac
    done
    sleep 1
}
cool-retro-term --version
try package cool-retro-term
cp /dist/*-"$A".AppImage /tmp/a.AppImage
chmod +x /tmp/a.AppImage
try appimage /tmp/a.AppImage
mkdir /tmp/tar
tar xzf /dist/*-linux-"$A".tar.gz -C /tmp/tar
try tar /tmp/tar/*/cool-retro-term
chmod -R a+rwX /out
exit $bad
