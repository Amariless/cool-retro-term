#!/usr/bin/env bash
# Builds every Linux package into dist/: AppImage, .tar.gz, .deb and .rpm.
# They all carry the same files, with Qt inside, so they work on distributions
# whose own Qt is missing or too old. The Arch package is made from the .tar.gz
# by build-arch.sh. Needs qmake from Qt 6 in PATH, dpkg-deb and rpmbuild.
#   VERSION=1.0.0 packaging/linux/build.sh
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
VERSION="${VERSION:?set VERSION, for example 1.0.0}"
ARCH="$(uname -m)"
NAME=cool-retro-term-custom
B="$ROOT/build/packages"
APPDIR="$B/AppDir"
DIST="$ROOT/dist"
export APPIMAGE_EXTRACT_AND_RUN=1 CRT_VERSION="custom-$VERSION"
mkdir -p "$B" "$DIST"
rm -rf "$APPDIR"

cd "$B"
qmake CONFIG+=release "$ROOT/cool-retro-term.pro"
make -j"$(nproc)"
for d in app qmltermwidget .; do make -C $d install INSTALL_ROOT="$APPDIR"; done

# QMLTermWidget goes to the QML folder that linuxdeploy uses.
QML="$APPDIR$(qmake -query QT_INSTALL_QML)"
mkdir -p "$APPDIR/usr/qml"
cp -a "$QML/." "$APPDIR/usr/qml/"
QTROOT="${QML#"$APPDIR"/}"
if [ "${QTROOT%%/*}" = usr ]; then rm -rf "$QML"; else rm -rf "${APPDIR:?}/${QTROOT%%/*}"; fi

for t in linuxdeploy linuxdeploy-plugin-qt; do
    [ -x "$B/$t-$ARCH.AppImage" ] || curl -fsSL -o "$B/$t-$ARCH.AppImage" \
        "https://github.com/linuxdeploy/$t/releases/download/continuous/$t-$ARCH.AppImage"
    chmod +x "$B/$t-$ARCH.AppImage"
done
export QML_SOURCES_PATHS="$ROOT/app/qml"
WAYLAND="$(cd "$(qmake -query QT_INSTALL_PLUGINS)/platforms" && ls libqwayland*.so | paste -sd';')"
export EXTRA_PLATFORM_PLUGINS="$WAYLAND" EXTRA_QT_MODULES="sql;waylandcompositor;waylandclient"
# Only SQLite is used; the other database plugins need libraries nobody has.
SQL="$(qmake -query QT_INSTALL_PLUGINS)/sqldrivers"
find "$SQL" -name 'libqsql*.so' ! -name libqsqlite.so -delete

"./linuxdeploy-$ARCH.AppImage" --appdir "$APPDIR" -e "$APPDIR/usr/bin/cool-retro-term" \
    -i "$ROOT/app/icons/256x256/cool-retro-term.png" -d "$ROOT/cool-retro-term.desktop" --plugin qt
mkdir -p "$APPDIR/usr/share/doc/$NAME"
cp "$ROOT/gpl-3.0.txt" "$APPDIR/usr/share/doc/$NAME/copyright"

export LDAI_OUTPUT="$DIST/$NAME-$VERSION-$ARCH.AppImage" OUTPUT="$DIST/$NAME-$VERSION-$ARCH.AppImage"
export LDAI_UPDATE_INFORMATION="gh-releases-zsync|Amariless|cool-retro-term|latest|$NAME-*-$ARCH.AppImage.zsync"
"./linuxdeploy-$ARCH.AppImage" --appdir "$APPDIR" --output appimage
mv -f "$B"/*.zsync "$DIST/" 2>/dev/null || true

# Installed layout: everything in /opt, plus a command, the menu entry and icons.
PKG="$B/root"; rm -rf "$PKG"
mkdir -p "$PKG/opt/$NAME" "$PKG/usr/bin" "$PKG/usr/share/applications" "$PKG/usr/share/doc/$NAME"
cp -a "$APPDIR/usr/." "$PKG/opt/$NAME/"
mv "$PKG/opt/$NAME/share/icons" "$PKG/usr/share/icons"
rm -rf "$PKG/opt/$NAME/share"
ln -s "/opt/$NAME/bin/cool-retro-term" "$PKG/usr/bin/cool-retro-term"
cp "$ROOT/cool-retro-term.desktop" "$PKG/usr/share/applications/"
cp "$ROOT/gpl-3.0.txt" "$PKG/usr/share/doc/$NAME/copyright"
find "$PKG" -type d -exec chmod 755 {} +

# Libraries that must come from the system: whatever the bundle asks for and does not carry.
cd "$PKG/opt/$NAME"
find . -name '*.so*' -type f -printf '%f\n' | sort -u > "$B/have"
find . -name '*.so*' -type l -printf '%f\n' | sort -u >> "$B/have"
find . -type f \( -name '*.so*' -o -perm -u+x \) -exec sh -c 'readelf -d "$1" 2>/dev/null' _ {} \; \
    | grep -oP 'NEEDED.*\[\K[^\]]+' | sort -u > "$B/need"
grep -vxFf "$B/have" "$B/need" > "$B/system-libs"
echo "Libraries expected from the system:"; cat "$B/system-libs"
echo "Newest glibc symbol: $(find . -type f \( -name '*.so*' -o -perm -u+x \) -exec sh -c 'objdump -T "$1" 2>/dev/null' _ {} \; \
    | grep -oE 'GLIBC_2\.[0-9]+' | sort -Vu | tail -1)"

SUMMARY="Terminal that looks like an old CRT screen (custom fork)"
LONG="Fork of cool-retro-term with a theme gallery, a configuration window, tabs
 inside the CRT screen and a Spanish interface. Qt is included."

# Portable folder.
T="$B/$NAME-$VERSION-$ARCH"; rm -rf "$T"; cp -a "$APPDIR/usr" "$T"
cp "$ROOT/gpl-3.0.txt" "$T/LICENSE"
ln -s bin/cool-retro-term "$T/cool-retro-term"
tar -C "$B" --owner=0 --group=0 -czf "$DIST/$NAME-$VERSION-linux-$ARCH.tar.gz" "$NAME-$VERSION-$ARCH"

# .deb
declare -A DEB=( [libc.so.6]="libc6 (>= 2.35)" [libm.so.6]="" [libdl.so.2]="" [libpthread.so.0]="" [librt.so.1]=""
    [ld-linux-x86-64.so.2]="" [ld-linux-aarch64.so.1]="" [libresolv.so.2]=""
    [libstdc++.so.6]="libstdc++6" [libgcc_s.so.1]="libgcc-s1" [libz.so.1]="zlib1g" [libexpat.so.1]="libexpat1"
    [libGL.so.1]="libgl1" [libEGL.so.1]="libegl1" [libGLX.so.0]="libglx0" [libOpenGL.so.0]="libopengl0" [libgbm.so.1]="libgbm1"
    [libGLdispatch.so.0]="libglvnd0" [libdrm.so.2]="libdrm2" [libcom_err.so.2]="libcom-err2" [libgpg-error.so.0]="libgpg-error0"
    [libfontconfig.so.1]="libfontconfig1" [libfreetype.so.6]="libfreetype6" [libharfbuzz.so.0]="libharfbuzz0b"
    [libfribidi.so.0]="libfribidi0" [libX11.so.6]="libx11-6" [libX11-xcb.so.1]="libx11-xcb1" [libxcb.so.1]="libxcb1"
    [libSM.so.6]="libsm6" [libICE.so.6]="libice6" [libasound.so.2]="libasound2 | libasound2t64"
    [libwayland-client.so.0]="libwayland-client0" [libwayland-cursor.so.0]="libwayland-cursor0"
    [libwayland-egl.so.1]="libwayland-egl1" [libwayland-server.so.0]="libwayland-server0" )
DEPS=""
while read -r l; do
    [ -n "${DEB[$l]+x}" ] || { echo "No Debian package known for $l" >&2; exit 1; }
    [ -z "${DEB[$l]}" ] || DEPS+="${DEPS:+, }${DEB[$l]}"
done < "$B/system-libs"
DARCH=$(dpkg --print-architecture)
D="$B/deb"; rm -rf "$D"; cp -a "$PKG" "$D"; mkdir "$D/DEBIAN"
cat > "$D/DEBIAN/control" <<C
Package: $NAME
Version: $VERSION
Architecture: $DARCH
Maintainer: Amariless <179225926+Amariless@users.noreply.github.com>
Section: x11
Priority: optional
Installed-Size: $(du -sk "$PKG" | cut -f1)
Depends: $DEPS
Conflicts: cool-retro-term
Replaces: cool-retro-term
Provides: cool-retro-term, x-terminal-emulator
Homepage: https://github.com/Amariless/cool-retro-term
Description: $SUMMARY
 $LONG
C
dpkg-deb --root-owner-group -Zxz -b "$D" "$DIST/${NAME}_${VERSION}_$DARCH.deb"

# .rpm: library names, because Fedora and openSUSE name their packages differently.
case $ARCH in x86_64) SKIP=ld-linux-x86-64;; *) SKIP=ld-linux-aarch64;; esac
REQ="$(grep -v "$SKIP" "$B/system-libs" | sed 's/$/()(64bit)/' | paste -sd, | sed 's/,/, /g')"
R="$B/rpm"; rm -rf "$R"; mkdir -p "$R"
cat > "$R/$NAME.spec" <<S
Name: $NAME
Version: $VERSION
Release: 1
Summary: $SUMMARY
License: GPL-3.0-or-later
URL: https://github.com/Amariless/cool-retro-term
AutoReqProv: no
Requires: $REQ
Provides: cool-retro-term = 2.0.0
Obsoletes: cool-retro-term < 3
%define _build_id_links none
%define __os_install_post %{nil}
%define debug_package %{nil}
%define _binary_payload w19.zstdio
%description
$LONG
%install
cp -a $PKG/. %{buildroot}/
%files
/opt/$NAME
/usr/bin/cool-retro-term
/usr/share/applications/cool-retro-term.desktop
/usr/share/icons/hicolor/*/apps/cool-retro-term.png
/usr/share/doc/$NAME
S
rpmbuild -bb --quiet --define "_topdir $R" --define "_rpmdir $R/out" "$R/$NAME.spec"
cp "$R/out/$ARCH/"*.rpm "$DIST/$NAME-$VERSION-1.$ARCH.rpm"
ls -l "$DIST"
