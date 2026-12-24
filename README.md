# cool-retro-term (custom fork)

A fork of [cool-retro-term](https://github.com/Swordfish90/cool-retro-term), the retro terminal
emulator by Filippo Scognamiglio and contributors. It keeps the original CRT look and adds a theme
gallery, a configuration window with its own title bar, and several terminal improvements.
The fork is distributed under the same license, GNU GPL v3.0 (see [gpl-3.0.txt](gpl-3.0.txt)), and
the original copyright notices are kept in every file.

![Themes in the gallery](docs/images/themes-montage.png)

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
  effects apply to it. Use `+` to add a tab and `×` to close one.
- **Frameless window** with rounded corners, a title bar with its own buttons, and edge handles.
- **Configuration button** at the left of the title bar. It fades in with the other buttons when you
  move the pointer over the bar. Ctrl+, and the right-click menu open the same window.
- **Login shell.** With no command given, the terminal starts your login shell as a login shell.
- **A public profile format.** Themes and exported profiles are plain JSON documents described in
  [docs/profile-format.md](docs/profile-format.md), with examples in [profiles/](profiles/). Other
  applications can read them.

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
E-Ink. They appear in the gallery as miniatures drawn from their settings, so they show colour and
lines without a screenshot.

![Configuration window with the theme in use and a changed theme](docs/images/config-theme-changed.png)

*Spanish interface. Amber Monitor is in use; Colour Television is marked Changed, so its own settings stay.*

![The original profiles in the gallery](docs/images/config-original-profiles.png)

*Spanish interface. The original profiles, such as Commodore 64 and Atari 400, are themes too.*

Each configuration page is defined in [app/qml/config/sections.js](app/qml/config/sections.js), so
pages are easy to change.

![Screen settings page](docs/images/config-screen-section.png)

*Spanish interface. The Screen page: every value in it is saved with the theme in use.*

## Known limits

- Only the active tab can be dragged to reorder it. Inactive tabs cannot be dragged yet.
- Running `exec` inside the shell crashes the terminal with `free(): invalid pointer`. The
  cool-retro-term package installed on the same system crashes the same way, so this is not caused
  by the fork.
- The Spanish translation covers the configuration window and the theme gallery. Some menus and the
  About dialog are still in English.
- The fork is tested on Linux with KDE Plasma. The macOS build has not been tested with these changes.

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

Tests run with node, from the repository root:

```bash
node tests/crtprofile_test.js
node tests/sections_test.js
node tests/versions_test.js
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
