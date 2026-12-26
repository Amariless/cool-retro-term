#!/usr/bin/env bash
# Builds the Arch package into dist/ from the finished .tar.gz (run it on Arch,
# not as root, after build.sh). It carries its own Qt, so an Arch update cannot break it.
set -euo pipefail
cd "$(dirname "$0")/../.."
VERSION="${VERSION:?set VERSION, for example 1.0.0}"
NAME=cool-retro-term-custom
TAR="$PWD/dist/$NAME-$VERSION-linux-x86_64.tar.gz"
[ -f "$TAR" ] || { echo "Missing $TAR: run build.sh first." >&2; exit 1; }
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
cat > "$T/PKGBUILD" <<P
# Maintainer: Amariless <179225926+Amariless@users.noreply.github.com>
pkgname=$NAME
pkgver=$VERSION
pkgrel=1
pkgdesc="Terminal that looks like an old CRT screen (custom fork)"
arch=('x86_64')
url="https://github.com/Amariless/cool-retro-term"
license=('GPL-3.0-or-later')
depends=('glibc' 'gcc-libs' 'libglvnd' 'mesa' 'fontconfig' 'freetype2' 'harfbuzz' 'fribidi' 'libx11' 'libxcb' 'wayland' 'zlib' 'expat' 'hicolor-icon-theme')
provides=('cool-retro-term')
conflicts=('cool-retro-term')
options=('!debug' '!strip')
package() {
    install -d "\$pkgdir/opt" "\$pkgdir/usr/bin" "\$pkgdir/usr/share/licenses/$NAME"
    bsdtar -xf "$TAR" -C "\$pkgdir/opt"
    mv "\$pkgdir/opt/$NAME-$VERSION-x86_64" "\$pkgdir/opt/$NAME"
    cd "\$pkgdir/opt/$NAME"
    mv LICENSE "\$pkgdir/usr/share/licenses/$NAME/"
    mv share/icons "\$pkgdir/usr/share/icons"
    rm -r share cool-retro-term
    install -Dm644 "$PWD/cool-retro-term.desktop" "\$pkgdir/usr/share/applications/cool-retro-term.desktop"
    ln -s /opt/$NAME/bin/cool-retro-term "\$pkgdir/usr/bin/cool-retro-term"
}
P
(cd "$T" && PKGDEST="$T" PACKAGER="Amariless <179225926+Amariless@users.noreply.github.com>" makepkg -f --nodeps)
cp "$T/$NAME-$VERSION-1-x86_64.pkg.tar.zst" dist/
