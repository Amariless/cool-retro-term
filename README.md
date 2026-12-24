# cool-retro-term (custom fork)

This is a fork of [cool-retro-term](https://github.com/Swordfish90/cool-retro-term), the
retro terminal emulator by Filippo Scognamiglio and contributors. It is licensed under the
GNU General Public License v3.0, see [LICENSE](gpl-3.0.txt). The original copyright notices
are kept in every file, and this fork is distributed under the same license.

## What this fork changes

- **Theme gallery.** The first page of the configuration window lists the 20 built-in themes (the
  original profiles and the new ones) and your own. One click applies a theme. Each theme keeps the
  changes you make while it is in use, so the same theme can be tuned without changing the others.
  Save the current look, duplicate, rename, delete your own, or reset a theme. See
  [docs/customizing.md](docs/customizing.md#themes).
- **Configuration window with its own title bar** (drag, double-click to maximize, close, resize).
- **Configuration button** at the left of the terminal's title bar (also Ctrl+, and the right-click menu).
- **Spanish interface** next to English, chosen from the system language or with `--lang=es`.

- **Resize behaves like a normal terminal.** Text that no longer fits wraps to the next row,
  and it is restored when the window grows again. The shell prompt no longer drifts down
  while resizing, and no blank rows appear between the output and the prompt.
- **Tabs inside the CRT screen.** The tab bar is drawn in the terminal's own texture, so the
  screen effects apply to it. Use `+` to add a tab, `×` to close one, and drag the active tab to
  reorder it (inactive tabs cannot be dragged yet).
- **Cursor feedback.** The pointer changes shape over tabs, the close and add buttons, the
  empty tab strip, and the text area.
- **Frameless window** with rounded corners, a custom title bar, and edge resize handles.
- **Configuration window** (`Ctrl+,`, or the three-line button in the title bar). Pages for
  colours, screen, lines, fade, noise and text. Every change applies at once, and each
  control has a reset button. The pages are defined in
  [app/qml/config/sections.js](app/qml/config/sections.js), so they are easy to change.
- **Login shell.** With no command given, the terminal starts your login shell as a login
  shell, so your profile and greeting are the ones you already have.
- **Profiles described in a public format.** See [docs/profile-format.md](docs/profile-format.md)
  and the examples in [profiles/](profiles/). Import and export profiles from the
  configuration window. The format does not depend on Qt or on any shader language, so
  other applications can read the same profile files.
- **Reusable configuration code.** See [docs/customizing.md](docs/customizing.md) for how to
  remove, add or change a page or a control, and how to use the code in another project.

## Building

The build steps are the same as upstream. See the upstream instructions below.

Tests for the profile format and the configuration pages run with node:

```
node tests/crtprofile_test.js
node tests/sections_test.js
node tests/versions_test.js
```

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
