# CRT profile format, version 1

A CRT profile is a JSON file that describes how a terminal screen looks: colours,
curvature, scanlines, noise and the other effects. The format does not depend on Qt
or on any shader language, so any application can read a profile and draw it with
its own renderer.

This document is the specification. It does not copy code from the cool-retro-term
shaders. Implementations are free to draw the effects however they like, as long as
they respect the names, units and ranges here.

## File layout

```json
{
  "format": "crt-profile",
  "formatVersion": 1,
  "name": "Amber Monitor",
  "description": "Amber phosphor on a 1980s monochrome monitor.",
  "parameters": {
    "...": "..."
  }
}
```

| Field | Type | Required | Meaning |
|---|---|---|---|
| `format` | string | yes | Always `"crt-profile"`. |
| `formatVersion` | integer | yes | `1` for this specification. |
| `name` | string | yes | Human-readable name. Keep it under 64 characters. |
| `description` | string | no | Short free text. |
| `parameters` | object | yes | The settings listed below. Missing keys take the default value. |

Readers must ignore unknown keys in `parameters` and unknown top-level keys, so
future versions can add settings without breaking old readers.

## Conventions

- **Colours** are strings in `#rrggbb` form (six hex digits, lower or upper case).
- **Unit ranges** are floats from `0.0` to `1.0` unless the table says otherwise.
  Values outside the range are clamped by the reader.
- **Booleans** are JSON `true` or `false`.
- **Enumerations** are lowercase strings, listed in the table.

## Parameters

### Colours

| Key | Type | Default | Meaning |
|---|---|---|---|
| `background` | colour | `#000000` | Screen background. |
| `text` | colour | `#ff8100` | Main text colour. |
| `frame` | colour | `#ffffff` | Colour of the monitor or TV frame. |

### Screen geometry

| Key | Type | Default | Meaning |
|---|---|---|---|
| `curvature` | 0–1 | 0.3 | How much the glass bends. 0 is flat. |
| `cornerRadius` | 0–1 | 0.2 | Roundness of the screen corners. |
| `margin` | 0–1 | 0.5 | Empty space between the frame and the text. |
| `windowOpacity` | 0–1 | 1.0 | Window opacity. 1 is opaque. |

### Light and colour response

| Key | Type | Default | Meaning |
|---|---|---|---|
| `brightness` | 0–1 | 0.5 | Overall brightness. |
| `contrast` | 0–1 | 0.8 | Contrast between text and background. |
| `ambientLight` | 0–1 | 0.2 | Light reflected from the room onto the glass. |
| `bloom` | 0–1 | 0.55 | Soft glow around bright areas. |
| `glow` | 0–1 | 0.2 | Glow of the brightest line. |
| `saturation` | 0–1 | 0.25 | Colour saturation of the text. |
| `chroma` | 0–1 | 0.25 | Colour fringing (chromatic aberration). |
| `rgbShift` | 0–1 | 0.0 | Horizontal separation of the red, green and blue channels. |

### Scanlines

| Key | Type | Default | Meaning |
|---|---|---|---|
| `scanlines` | enum | `"scanline"` | One of `"none"`, `"scanline"`, `"pixel"`, `"subpixel"`, `"modern"`. |

### Motion and noise

| Key | Type | Default | Meaning |
|---|---|---|---|
| `staticNoise` | 0–1 | 0.12 | Amount of static noise. |
| `flicker` | 0–1 | 0.1 | Brightness flicker. |
| `horizontalSync` | 0–1 | 0.08 | Horizontal instability of the picture. |
| `jitter` | 0–1 | 0.2 | Small random displacement of the text. |
| `burnIn` | 0–1 | 0.25 | Ghost image left by static content. |

### Frame

| Key | Type | Default | Meaning |
|---|---|---|---|
| `frameSize` | 0–1 | 0.2 | Thickness of the frame. |
| `frameShine` | 0–1 | 0.2 | Reflection on the frame. |

### Text

| Key | Type | Default | Meaning |
|---|---|---|---|
| `font` | object | see below | Font selection. |
| `fontWidth` | number > 0 | 1.0 | Multiplier of the font's natural advance width. 1.0 keeps it. |
| `lineSpacing` | number | 0 | Extra space between lines, in pixels. |
| `blinkingCursor` | boolean | false | Whether the cursor blinks. |

The `font` object:

```json
"font": { "source": "bundled", "name": "Monospace" }
```

- `source`: `"bundled"` (fonts shipped with the application) or `"system"` (fonts installed on the computer).
- `name`: font family name.

## How the shaders use each value

This section describes what each value does in the cool-retro-term renderer, so a
second application can reproduce the same look. It describes behaviour, not code.
The shader source lives in `app/shaders/` and is licensed under GPL-3.0.

### Rendering pipeline

The screen is drawn in four stages:

1. **Text texture.** The terminal is drawn into a texture. Colours are computed from
   `text`, `background`, `saturation` and `contrast` before the shader runs.
2. **Dynamic pass** (`terminal_dynamic`). Adds noise, glow, jitter, burn-in,
   scanlines, chroma and flicker to the text texture.
3. **Static pass** (`terminal_static`). Applies the screen curvature, RGB shift,
   bloom, glass shine and the final brightness.
4. **Frame pass** (`terminal_frame`). Draws the monitor or TV frame and the rounded
   screen mask.

The shader is compiled in several variants, chosen by the enabled features. For
example, the dynamic pass has variants for each scanline mode, and it leaves out
burn-in or chroma when those values are 0.

### Colours

- `saturation` and `contrast` change the colours before the shader. The text colour is
  first mixed with white by `saturation × 0.5`. The final text and background colours
  are then mixed with `0.7 + contrast × 0.3` as the weight.
- `chroma` (dynamic pass). Sets how much the text colour follows the original colour of
  each pixel. At 0 the text is a single colour; at 1 the colour of the source is kept.
- `rgbShift` (static pass). Moves the red and blue channels sideways by this amount, as a
  fraction of the screen width. The static pass is only compiled when it is above 0.
- `brightness` (static pass). Multiplies the final colour by a factor from 0.5 to 1.5:
  `0.5 + brightness`. The default 0.5 gives 1.0.
- `bloom` (static and dynamic passes). Multiplies the bright areas before the blur is
  added. The renderer uses `bloom × 2.5`, and only when the blur texture exists.
  Otherwise the value is 0.

### Geometry

- `curvature` (static pass). The renderer uses `curvature × 0.6` and then scales it by
  the window size, so the same profile looks equally curved in a small and in a large
  window. The 0.6 factor is part of the reference behaviour.
- `frameSize`. The renderer uses `frameSize × 0.05` and scales it by the window size.
  It also pads the text texture, so the frame does not cover the text.
- `cornerRadius`. Stored as 0–1 and converted to pixels between 4 and 120 with a linear
  scale. Used by the frame pass for the rounded corners.
- `margin`. Stored as 0–1 and converted to pixels between 1 and 40, plus a fixed part
  that follows the corner radius. This is layout only; no shader uses it.
- `windowOpacity`. The renderer maps the value to `0.7 + 0.3 × windowOpacity`, so the
  window is never fully transparent. Value 0.95 becomes 0.985.

### Noise, motion and sync

- `staticNoise` (dynamic pass). Adds noise to the text, weaker toward the edges of the
  screen.
- `glow` (dynamic pass). A bright band that moves down the screen. The renderer uses
  `glow × 0.2`. **The band's speed is fixed** at about 0.15 cycles per second (a full
  pass every 6.7 s), so it is not configurable in version 1.
- `jitter` (dynamic pass). Shifts each texel by a random amount taken from the noise
  texture. The maximum shift is `jitter × (0.007, 0.002)` in texture coordinates.
- `horizontalSync` (vertex stage). Makes random horizontal displacement bands. The
  renderer uses a strength from 0.05 to 0.35 (linear in `horizontalSync`), and bands
  with a frequency between 4 and 40.
- `flicker` (vertex stage, applied in the dynamic pass). Brightness varies per line by
  `1 + (noise − 0.5) × flicker`.
- `burnIn` (dynamic pass). Leaves a ghost of static content. The fade time in seconds
  is linear from 0.16 (`burnIn` = 0) to 1.6 (`burnIn` = 1). Burn-in is not compiled when
  `burnIn` is 0.

### Scanlines

- `scanlines` (dynamic pass). The values map to renderer modes:
  `none` = 0, `scanline` = 1, `pixel` = 2, `subpixel` = 3, `modern` = 4.
- Modes 1 to 3 darken the lines between pixels. Their strength is `smoothstep(2, 4, d)`,
  where `d` is the ratio of physical to virtual screen density. On very high-density
  screens the lines fade out by themselves.
- Mode 4 (`modern`) does not draw lines in the shader. It only selects the modern font
  set, which is rendered at higher resolution.

### Frame and glass

- `frameShine` (static pass). Blends a reflection of the bright areas over the screen.
  The renderer uses `frameShine × 0.5`.
- `ambientLight` (frame pass). Controls the reflection of the room light on the glass. The
  glass is only visible when this value is above 0.
- `frame` colour (frame pass). The drawn colour is a mix of the frame colour (lifted by
  0.1 grey) and a darkened tone of the text and background colours. The weight of the
  frame colour is `0.125 + 0.75 × ambientLight`. The frame therefore follows the
  profile's text colour a little, not only the frame value.

### Values that no shader uses

- `font` (source and name), `fontWidth`, `lineSpacing` and `blinkingCursor` act on the
  terminal widget, before any shader runs.

## Changes to the shaders

Whenever a shader or a uniform changes, add an entry here, so readers of other
applications know what to update.

| Date | Change | Affected values |
|---|---|---|
| 2026-12-24 | Specification written from the shaders at commit `2144912` of the fork. No shader changes. | none |

## Mapping from version 2 of the application's own format

The cool-retro-term application stores profiles with `profileVersion` 2. Those keys
map to version 1 like this:

| Version 2 key | Version 1 key | Notes |
|---|---|---|
| `backgroundColor` | `background` | |
| `fontColor` | `text` | |
| `frameColor` | `frame` | |
| `screenCurvature` | `curvature` | |
| `screenRadius` | `cornerRadius` | |
| `margin` | `margin` | The application stores the raw value, which is the same 0–1 scale. |
| `flickering` | `flicker` | |
| `staticNoise` | `staticNoise` | |
| `horizontalSync` | `horizontalSync` | |
| `jitter` | `jitter` | |
| `rgbShift` | `rgbShift` | |
| `chromaColor` | `chroma` | |
| `saturationColor` | `saturation` | |
| `glowingLine` | `glow` | |
| `burnIn` | `burnIn` | |
| `bloom` | `bloom` | |
| `brightness` | `brightness` | |
| `contrast` | `contrast` | |
| `ambientLight` | `ambientLight` | |
| `windowOpacity` | `windowOpacity` | |
| `frameSize` | `frameSize` | |
| `frameShininess` | `frameShine` | |
| `rasterization` (integer) | `scanlines` (string) | 0 → `none`, 1 → `scanline`, 2 → `pixel`, 3 → `subpixel`, 4 → `modern`. |
| `fontSource` (integer) | `font.source` (string) | 0 → `bundled`, 1 → `system`. |
| `fontName` | `font.name` | |
| `fontWidth` | `fontWidth` | |
| `lineSpacing` | `lineSpacing` | |
| `blinkingCursor` | `blinkingCursor` | |

## Planned for version 2

These settings are not in version 1 yet. They will be added in a new
`formatVersion` so version 1 files keep working:

- Line appearance: type, thickness, intensity, spacing, sweep speed and direction.
- Letter persistence: fade duration, intensity and curve.

## Compatibility

- A reader that supports version 1 must accept any version 1 file.
- A reader that sees `formatVersion` greater than it supports should refuse the file and say so.
- Writers must always write `format` and `formatVersion`.
