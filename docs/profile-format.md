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
