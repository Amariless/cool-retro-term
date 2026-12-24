# Customising the configuration window

The configuration window is built from data, so you can change what it shows without
touching the rest of the application. This guide explains where each part lives, how
to remove or add a control, and how to reuse the same code in another project.

## The pieces

| File | What it does | Change it to |
|---|---|---|
| `app/qml/config/sections.js` | The list of pages and controls. | Add, remove or reorder pages and controls. |
| `app/qml/config/ConfigWindow.qml` | The window: page list, footer buttons, profile import and export. | Change the layout or the buttons. |
| `app/qml/config/ConfigParam.qml` | One control row: label, control by type, reset button. | Add a control type. |
| `app/qml/ApplicationSettings.qml` | Named access to every setting (`settingAccessors`), and profile import and export. | Add a setting. |
| `app/qml/crtprofile.js` | Reads and writes the profile file format. No Qt dependency. | Change the file format. |
| `docs/profile-format.md` | The file format specification. | Document a format change. |

## Removing a page

Delete its entry from `SECTIONS` in `sections.js`. The page disappears from the window.
Nothing else needs to change: the rest of the application does not depend on the pages.

## Removing one control

Delete its line from the section's `params` in `sections.js`. The setting itself stays in
the application, so profiles and the terminal keep working.

## Adding a control

1. Add an entry to a section's `params` in `sections.js`:

   ```js
   { key: "scanlineIntensity", label: "Line strength", type: "number",
     min: 0, max: 1, step: 0.01, default: 1, hint: "How dark the lines are." }
   ```

2. If the setting is new, add the property to `ApplicationSettings.qml`, and an entry in
   `settingAccessors`:

   ```qml
   "myKey": { get: function () { return myKey }, set: function (v) { myKey = v } }
   ```

3. If the setting should be saved in profile files, add it to `crtprofile.js` (its
   `parseProfile` and `buildProfile`), and to `applyCrtProfile` and
   `exportCrtProfileString` in `ApplicationSettings.qml`.

4. Run the tests:

   ```bash
   node tests/sections_test.js
   node tests/crtprofile_test.js
   ```

   The section test fails if a control has no accessor, cannot be exported, or has a
   default that does not match the file format.

## Control types

| `type` | Fields | Notes |
|---|---|---|
| `number` | `min`, `max`, `step`, optional `unit` | A slider with a value label. |
| `bool` | none | A switch. |
| `enum` | `options` (labels); the value is the index | A combo box. |
| `color` | none | A `#rrggbb` text field with a swatch. |

Every control has a reset button that restores `default`, and a tooltip from `hint`.

## Using profiles in another application

Profiles are plain JSON files described in `docs/profile-format.md`. Another application
does not need to copy any QML. It needs to:

1. Read the file, check `format` is `"crt-profile"`, and refuse a `formatVersion`
   higher than it supports.
2. Map the values to its own renderer, using the meanings in the specification.

`crtprofile.js` is a reference reader. It has no Qt dependency and can be used from
node or any JavaScript engine.

## Taking the module into your own project

The configuration code can be used by itself:

- Copy `config/` and `crtprofile.js`.
- The components read a context property called `appSettings`, with `getSetting(key)`,
  `setSetting(key, value)`, `importCrtProfileString(text)` and
  `exportCrtProfileString(name, description)`. Import and export also use a context
  property `fileIO` with `read(url)` and `write(url, text)`. `ApplicationSettings.qml`
  provides `appSettings`, and its `settingAccessors` table is one way to implement the
  get and set functions for your own properties.
- Add `ConfigWindow` to your window tree and show it from a menu or a shortcut.

The profile code and the window are separate, so you can use one without the other.

## Themes

The first page of the configuration window is the theme gallery. The files involved:

| File | Role |
|---|---|
| `app/qml/config/versions.js` | Built-in themes, the rules for user themes (save, duplicate, rename, delete) and the storage of each theme's changes. Pure JavaScript, no Qt. |
| `app/qml/config/VersionGallery.qml` | The gallery page: cards, buttons, name and delete dialogs. |
| `tests/versions_test.js` | Checks the built-in themes and the rules (`node tests/versions_test.js`). |

A theme is a crt-profile document (see `docs/profile-format.md`). Built-in themes live in
`BUILTIN_VERSIONS`; to add one, add a `version(...)` entry with a unique id. The 13 original
profiles of the application are among them, converted to the same format. User themes are
stored as a JSON list under the storage key `_USER_VERSIONS`.

Each theme keeps its own changes. The theme in use is stored under `_CURRENT_THEME`, and the
changes of each theme as a crt-profile document under `_THEME_OVERRIDES`. Changes are kept when
the user switches theme, when the settings are stored on exit, and when the gallery is shown.
A theme without changes has no entry. "Reset theme" removes the changes of the selected theme and
applies its document. Applying a theme goes through `appSettings.applyTheme(id, document)`, which
reads the document with `crtprofile.js`.

To remove the gallery, delete its entry (`kind: "gallery"`) from `sections.js`.

## Translations

The interface is in English, with a Spanish translation in `app/translations/cool-retro-term_es.ts`.
The compiled file `cool-retro-term_es.qm` is built into the resources, and `main.cpp` loads it
when the system language starts with `es`. `--lang=es` or `--lang=en` overrides it.

Strings are marked with `qsTr("...")`, also inside `sections.js`. After changing them, regenerate the
translation file and compile it (run from `app/`):

```bash
lupdate -no-obsolete qml/config/*.qml qml/config/sections.js qml/TerminalWindow.qml -ts translations/cool-retro-term_es.ts -source-language en -target-language es
lrelease translations/cool-retro-term_es.ts -qm translations/cool-retro-term_es.qm
```

Then fill the new entries in the `.ts` file (or with Qt Linguist) and run `lrelease` again.

## Licence

This directory is part of cool-retro-term and is licensed under GPL-3.0, like the rest
of the application. Copy it under the same licence, and keep the copyright notices.
