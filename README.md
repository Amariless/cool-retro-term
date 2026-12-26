<h1 align="center">cool-retro-term, custom fork</h1>

<p align="center">The terminal that looks like an old CRT screen, with a theme gallery, a configuration window and tabs inside the glass.</p>

<p align="center">
  <a href="https://github.com/Amariless/cool-retro-term/releases/download/custom-1.0.0/cool-retro-term-custom_1.0.0_amd64.deb"><img src="https://img.shields.io/badge/Ubuntu_·_Debian_·_Mint-.deb-1c1206?style=for-the-badge&labelColor=c9731a&logo=debian&logoColor=white" alt="Download .deb for Ubuntu · Debian · Mint"></a>
  <a href="https://github.com/Amariless/cool-retro-term/releases/download/custom-1.0.0/cool-retro-term-custom-1.0.0-1.x86_64.rpm"><img src="https://img.shields.io/badge/Fedora_·_openSUSE-.rpm-1c1206?style=for-the-badge&labelColor=c9731a&logo=fedora&logoColor=white" alt="Download .rpm for Fedora · openSUSE"></a>
  <a href="https://github.com/Amariless/cool-retro-term/releases/download/custom-1.0.0/cool-retro-term-custom-1.0.0-1-x86_64.pkg.tar.zst"><img src="https://img.shields.io/badge/Arch_·_Manjaro_·_CachyOS-.pkg.tar.zst-1c1206?style=for-the-badge&labelColor=c9731a&logo=archlinux&logoColor=white" alt="Download .pkg.tar.zst for Arch · Manjaro · CachyOS"></a>
  <br>
  <a href="https://github.com/Amariless/cool-retro-term/releases/download/custom-1.0.0/cool-retro-term-custom-1.0.0-x86_64.AppImage"><img src="https://img.shields.io/badge/Any_Linux-AppImage-1c1206?style=for-the-badge&labelColor=c9731a&logo=linux&logoColor=white" alt="Download AppImage for Any Linux"></a>
  <a href="https://github.com/Amariless/cool-retro-term/releases/download/custom-1.0.0/cool-retro-term-custom-1.0.0-linux-x86_64.tar.gz"><img src="https://img.shields.io/badge/Any_Linux-.tar.gz-1c1206?style=for-the-badge&labelColor=c9731a&logo=linux&logoColor=white" alt="Download .tar.gz for Any Linux"></a>
  <a href="https://github.com/Amariless/cool-retro-term/releases/download/custom-1.0.0/cool-retro-term-custom-1.0.0-macos.dmg"><img src="https://img.shields.io/badge/macOS_13_or_newer-.dmg-1c1206?style=for-the-badge&labelColor=c9731a&logo=apple&logoColor=white" alt="Download .dmg for macOS 13 or newer"></a>
</p>

<p align="center">
  <a href="https://github.com/Amariless/cool-retro-term/releases/latest"><img src="https://img.shields.io/github/v/release/Amariless/cool-retro-term?label=version&color=c9731a" alt="Latest version"></a>
  <a href="https://github.com/Amariless/cool-retro-term/releases"><img src="https://img.shields.io/github/downloads/Amariless/cool-retro-term/total?label=downloads&color=c9731a" alt="Downloads"></a>
</p>

![The 20 themes](docs/images/themes-montage.jpg)

A fork of [cool-retro-term](https://github.com/Swordfish90/cool-retro-term), the retro terminal
emulator by Filippo Scognamiglio and contributors. It is distributed under the same license, GNU GPL
v3.0 (see [gpl-3.0.txt](gpl-3.0.txt)), and the original copyright notices are kept in every file.

## Download

<div align="center">

| System | PC (x86_64) | ARM (aarch64) | How to install |
|:---:|:---:|:---:|:---:|
| **Ubuntu 22.04+, Debian 12+, Linux Mint 21+, Pop!_OS, Zorin** | <a href="https://github.com/Amariless/cool-retro-term/releases/download/custom-1.0.0/cool-retro-term-custom_1.0.0_amd64.deb"><img src="https://img.shields.io/badge/.deb-c9731a?style=flat-square" alt="Download .deb"></a> | <a href="https://github.com/Amariless/cool-retro-term/releases/download/custom-1.0.0/cool-retro-term-custom_1.0.0_arm64.deb"><img src="https://img.shields.io/badge/.deb_arm64-c9731a?style=flat-square" alt="Download .deb arm64"></a> | `sudo apt install ./cool-retro-term-custom_*.deb` |
| **Fedora, Nobara** | <a href="https://github.com/Amariless/cool-retro-term/releases/download/custom-1.0.0/cool-retro-term-custom-1.0.0-1.x86_64.rpm"><img src="https://img.shields.io/badge/.rpm-c9731a?style=flat-square" alt="Download .rpm"></a> | <a href="https://github.com/Amariless/cool-retro-term/releases/download/custom-1.0.0/cool-retro-term-custom-1.0.0-1.aarch64.rpm"><img src="https://img.shields.io/badge/.rpm_aarch64-c9731a?style=flat-square" alt="Download .rpm aarch64"></a> | `sudo dnf install ./cool-retro-term-custom-*.rpm` |
| **openSUSE Tumbleweed, Leap 16** | <a href="https://github.com/Amariless/cool-retro-term/releases/download/custom-1.0.0/cool-retro-term-custom-1.0.0-1.x86_64.rpm"><img src="https://img.shields.io/badge/.rpm-c9731a?style=flat-square" alt="Download .rpm"></a> | <a href="https://github.com/Amariless/cool-retro-term/releases/download/custom-1.0.0/cool-retro-term-custom-1.0.0-1.aarch64.rpm"><img src="https://img.shields.io/badge/.rpm_aarch64-c9731a?style=flat-square" alt="Download .rpm aarch64"></a> | `sudo zypper install --allow-unsigned-rpm ./cool-retro-term-custom-*.rpm` |
| **Arch, Manjaro, EndeavourOS, CachyOS** | <a href="https://github.com/Amariless/cool-retro-term/releases/download/custom-1.0.0/cool-retro-term-custom-1.0.0-1-x86_64.pkg.tar.zst"><img src="https://img.shields.io/badge/.pkg.tar.zst-c9731a?style=flat-square" alt="Download .pkg.tar.zst"></a> | | `sudo pacman -U cool-retro-term-custom-*.pkg.tar.zst` |
| **Any other Linux, nothing to install** | <a href="https://github.com/Amariless/cool-retro-term/releases/download/custom-1.0.0/cool-retro-term-custom-1.0.0-x86_64.AppImage"><img src="https://img.shields.io/badge/AppImage-c9731a?style=flat-square" alt="Download AppImage"></a> | <a href="https://github.com/Amariless/cool-retro-term/releases/download/custom-1.0.0/cool-retro-term-custom-1.0.0-aarch64.AppImage"><img src="https://img.shields.io/badge/AppImage_aarch64-c9731a?style=flat-square" alt="Download AppImage aarch64"></a> | `chmod +x` the file and open it |
| **Any other Linux, plain folder** | <a href="https://github.com/Amariless/cool-retro-term/releases/download/custom-1.0.0/cool-retro-term-custom-1.0.0-linux-x86_64.tar.gz"><img src="https://img.shields.io/badge/.tar.gz-c9731a?style=flat-square" alt="Download .tar.gz"></a> | <a href="https://github.com/Amariless/cool-retro-term/releases/download/custom-1.0.0/cool-retro-term-custom-1.0.0-linux-aarch64.tar.gz"><img src="https://img.shields.io/badge/.tar.gz_aarch64-c9731a?style=flat-square" alt="Download .tar.gz aarch64"></a> | Unpack it and run `cool-retro-term` |
| **macOS 13+** | <a href="https://github.com/Amariless/cool-retro-term/releases/download/custom-1.0.0/cool-retro-term-custom-1.0.0-macos.dmg"><img src="https://img.shields.io/badge/.dmg-c9731a?style=flat-square" alt="Download .dmg"></a> | <a href="https://github.com/Amariless/cool-retro-term/releases/download/custom-1.0.0/cool-retro-term-custom-1.0.0-macos.dmg"><img src="https://img.shields.io/badge/.dmg-c9731a?style=flat-square" alt="Download .dmg"></a> | Drag it to Applications, then see the note below |

</div>

- Every package carries its own Qt, so it does not matter which version your distribution has.
- The packages take the place of the distribution's `cool-retro-term`, and both use the same settings folder.
- The ARM packages need Ubuntu 24.04, Debian 13 or newer.
- On macOS the app is not signed by Apple. The first time, open *System Settings*, *Privacy & Security* and choose *Open Anyway*.

## What this fork adds

Compared with the original application, this fork adds:

- **Theme gallery.** The first page of the configuration window lists 20 themes: the 13 original
  profiles and 7 new ones. One click applies a theme. The theme in use is marked *In use*.
- **Changes kept per theme.** Each theme remembers the changes you make while it is in use. Change
  the contrast of *Colour Television*, switch to *Amber Monitor*, and *Colour Television* keeps its
  change. It is marked *Changed* until you reset it.
- **Your own themes.** Save the current look as a theme, duplicate any theme, rename or delete your
  own, or reset a theme to its original settings.
- **Configuration window with its own title bar.** Drag it, double-click to maximize, close it, or
  resize it from the bottom-right corner. Every change applies at once, and each control has a reset.
- **Spanish interface** next to English, chosen from the system language or with `--lang=es`.
- **Resize that behaves like a normal terminal.** Text that no longer fits wraps to the next row and
  comes back when the window grows. The shell prompt does not drift while resizing.
- **Tabs inside the CRT screen.** The tab bar is drawn in the terminal's own texture, so the screen
  effects apply to it. Use `+` to add a tab, `×` to close one, and drag any tab to reorder them. A tab
  shows the first two words of the command and fades out the rest, so a long command never fills the bar.
- **Frameless window** with rounded corners, a title bar with its own buttons, and edge handles.
- **Configuration button** at the left of the title bar. It fades in with the other buttons when you
  move the pointer over the bar. Ctrl+, and the right-click menu open the same window.
- **Login shell.** With no command given, the terminal starts your login shell as a login shell.
- **A public profile format.** Themes and exported profiles are plain JSON documents described in
  [docs/profile-format.md](docs/profile-format.md), with examples in [profiles/](profiles/). Other
  applications can read them.

![Tabs with short titles](docs/images/tabs.jpg)

## The themes

The seven new themes are:

| Theme | Look |
|---|---|
| Default Amber | The original amber preset. |
| Amber Monitor | A sharp monochrome amber monitor, with fine scanlines, flat glass and a short ghost. |
| Green Phosphor Monitor | A green monitor with a pixel grid and a slow band of light. |
| Colour Television | A colour set with a strong curve and frame, RGB shift, soft bloom and a little sync trouble. |
| Worn Television | An old set with heavy static, flicker and a bright sweep moving upwards. |
| Long Persistence | Letters that linger for seconds, without lines or noise. |
| Clean LCD | A flat, sharp screen with no curve, noise, lines or ghosts. |

The 13 original profiles are also themes: Monochrome Green, Deep Blue, Commodore 64, Commodore PET,
Apple ][, Atari 400, IBM VGA 8x16, IBM 3278 Reborn, Neon Cyan, Ghost Terminal, Plasma, Boring and
E-Ink.

| Colour Television | Worn Television |
|---|---|
| ![Colour Television](docs/images/theme-colour-television.jpg) | ![Worn Television](docs/images/theme-worn-television.jpg) |

![The theme gallery, with Amber Monitor in use](docs/images/config-themes.png)

Each configuration page is defined in [app/qml/config/sections.js](app/qml/config/sections.js), so
pages are easy to change.

![The Lines page of the configuration window](docs/images/config-lines.png)

*Every value is saved with the theme in use.*

## Known limits

- The macOS app is opened on an Intel Mac on every build. The Apple silicon half is in the same file, but nobody has tried it yet.
- Changing the width of the window clears the selected text.

## Where it is tested

Every release is installed and opened on Ubuntu 22.04 and 24.04, Debian 12 and 13, Fedora 43 and 44,
openSUSE Tumbleweed and Leap 16, AlmaLinux 9 and Arch, and on ARM on Ubuntu 24.04, Debian 13 and Fedora 44.
The macOS app is opened on macOS 15.

## Building

Clone with the submodules, then build with Qt 6:

```bash
git clone --recurse-submodules -b custom https://github.com/Amariless/cool-retro-term.git
cd cool-retro-term
mkdir build && cd build
qmake6 ../cool-retro-term.pro
make -j"$(nproc)"
./cool-retro-term
```

If you already cloned without submodules, run `git submodule update --init --recursive`.

The rest of the build instructions are the same as upstream. See the upstream wiki, for
[Linux](https://github.com/Swordfish90/cool-retro-term/wiki/Build-Instructions-(Linux)) and
[macOS](https://github.com/Swordfish90/cool-retro-term/wiki/Build-Instructions-(macOS)).

The packages are made by [packaging/linux/build.sh](packaging/linux/build.sh) and
[scripts/build-dmg.sh](scripts/build-dmg.sh), which also run in GitHub Actions.

Tests run with node, from the repository root:

```bash
node tests/crtprofile_test.js
node tests/sections_test.js
node tests/versions_test.js
node tests/tabtitle_test.js
```

## Documentation

- [docs/customizing.md](docs/customizing.md): how to change or add a configuration page, a theme, or
  a translation, and how to reuse the configuration code in another project.
- [docs/profile-format.md](docs/profile-format.md): the profile file format.

## License

GNU General Public License v3.0, the same as the original project. See [gpl-3.0.txt](gpl-3.0.txt).

---

## Upstream README

The original README follows.

---

# cool-retro-term

|> Default Amber|C:\ IBM DOS|$ Default Green|
|---|---|---|
|![Default Amber Cool Retro Term](https://user-images.githubusercontent.com/121322/32070717-16708784-ba42-11e7-8572-a8fcc10d7f7d.gif)|![IBM DOS](https://user-images.githubusercontent.com/121322/32070716-16567e5c-ba42-11e7-9e64-ba96dfe9b64d.gif)|![Default Green Cool Retro Term](https://user-images.githubusercontent.com/121322/32070715-163a1c94-ba42-11e7-80bb-41fbf10fc634.gif)|

## Description
cool-retro-term is a terminal emulator which mimics the look and feel of the old cathode tube screens.
It has been designed to be eye-candy, customizable, and reasonably lightweight.

It uses the QML port of qtermwidget (Konsole): https://github.com/Swordfish90/qmltermwidget.

This terminal emulator works under Linux and macOS and requires Qt6.

Settings such as colors, fonts, and effects can be accessed via context menu.

## Screenshots
![Image](<https://i.imgur.com/TNumkDn.png>)
![Image](<https://i.imgur.com/hfjWOM4.png>)
![Image](<https://i.imgur.com/GYRDPzJ.jpg>)

## Install

If you want to get a hold of the latest version, just go to the Releases page and grab the latest AppImage (Linux) or dmg (macOS).

Alternatively, most distributions such as Ubuntu, Fedora or Arch already package cool-retro-term in their official repositories.

## Building

Check out the wiki and follow the instructions on how to build it on [Linux](https://github.com/Swordfish90/cool-retro-term/wiki/Build-Instructions-(Linux)) and [macOS](https://github.com/Swordfish90/cool-retro-term/wiki/Build-Instructions-(macOS)).
