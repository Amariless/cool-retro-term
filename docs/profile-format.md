# CRT profile format

A CRT profile is a JSON file that describes how a terminal screen looks: colours,
curvature, lines, noise, fade and the other effects. The format does not depend on Qt
or on any shader language, so any application can read a profile and draw it with
its own renderer.

Current version: **2**. Version 2 reads version 1 files, and version 1 readers can
read version 2 files that do not use the new keys (see Compatibility).

This document describes behaviour and units. It does not copy shader code. The shader
source lives in `app/shaders/` and is licensed under GPL-3.0.

## File layout

```json
{
  "format": "crt-profile",
  "formatVersion": 2,
  "name": "Amber Monitor",
  "description": "Amber phosphor on a monochrome monitor.",
  "parameters": {
    "...": "..."
  }
}
```

| Field | Type | Required | Meaning |
|---|---|---|---|
| `format` | string | yes | Always `"crt-profile"`. |
| `formatVersion` | integer | yes | `1` or `2`. |
| `name` | string | yes | Human-readable name. Keep it under 64 characters. |
| `description` | string | no | Short free text. |
| `parameters` | object | yes | The settings below. Missing keys take the default value. |

Readers must ignore unknown keys, so future versions can add settings without breaking
old readers. A reader must refuse a file whose `formatVersion` is higher than the
highest version it supports, and say so.

## Conventions

- **Colours** are strings in `#rrggbb` form.
- **Unit ranges** are floats from `0.0` to `1.0` unless the table says otherwise.
  Values outside the range are clamped by the reader, which should report them.
- **Booleans** are JSON `true` or `false`.
- **Enumerations** are lowercase strings, listed in the tables.
- **Time** is in seconds. **Lengths** in the screen are in virtual pixels, the grid of the
  terminal's text, not physical pixels.

## Parameters

### Colours

| Key | Type | Default | Meaning |
|---|---|---|---|
| `background` | colour | `#000000` | Screen background. |
| `text` | colour | `#ff8100` | Main text colour. |
| `frame` | colour | `#cfcfcf` | Colour of the monitor or TV frame. |
| `saturation` | 0–1 | 0.2 | Saturation of the text colour. |
| `contrast` | 0–1 | 0.8 | Contrast between text and background. |
| `chroma` | 0–1 | 0.2 | How much the text colour follows the colour of the source pixels. |
| `rgbShift` | 0–1 | 0.0 | Horizontal separation of red and blue, as a fraction of the screen width. |
| `brightness` | 0–1 | 0.5 | Overall brightness. 0.5 is neutral. |

### Screen geometry

| Key | Type | Default | Meaning |
|---|---|---|---|
| `curvature` | 0–1 | 0.2 | How much the glass bends. 0 is flat. |
| `cornerRadius` | 0–1 | 0.1 | Roundness of the screen corners. |
| `margin` | 0–1 | 0.3 | Empty space between the frame and the text. |
| `windowOpacity` | 0–1 | 1.0 | Window opacity. |
| `frameSize` | 0–1 | 0.1 | Thickness of the frame. |
| `frameShine` | 0–1 | 0.3 | Reflection on the frame. |
| `ambientLight` | 0–1 | 0.3 | Light from the room reflected on the glass. |
| `bloom` | 0–1 | 0.6 | Soft glow around bright areas. |

### Noise and motion

| Key | Type | Default | Meaning |
|---|---|---|---|
| `staticNoise` | 0–1 | 0.1 | Amount of static noise. |
| `flicker` | 0–1 | 0.1 | Brightness flicker. |
| `horizontalSync` | 0–1 | 0.1 | Horizontal instability of the picture. |
| `jitter` | 0–1 | 0.2 | Small random displacement of the text. |
| `burnIn` | 0–1 | 0.3 | Ghost image left by static content. Its fade time is set by `fade` (version 2). |

### Text

| Key | Type | Default | Meaning |
|---|---|---|---|
| `font` | object | see below | Font selection. |
| `fontWidth` | number 0.1–4 | 1.0 | Multiplier of the font's natural advance width. |
| `lineSpacing` | number −4–40 | 0.1 | Extra space between text lines, in pixels. |
| `blinkingCursor` | boolean | false | Whether the cursor blinks. |

```json
"font": { "source": "bundled", "name": "Monospace" }
```

- `source`: `"bundled"` (fonts shipped with the application) or `"system"`.
- `name`: font family name. The default is `"TERMINESS_SCALED"`, the bundled font of the built-in Default Amber profile.

## Lines (version 2)

Lines are the dark scanlines between text rows, and the moving band of light.

```json
"lines": {
  "type": "scanline",
  "intensity": 1.0,
  "spacing": 1.0,
  "sweep": { "intensity": 0.2, "thickness": 120, "speed": 0.15, "direction": "down" }
}
```

| Key | Type | Default | Meaning |
|---|---|---|---|
| `lines.type` | enum | `"none"` | `"none"`, `"scanline"`, `"pixel"`, `"subpixel"` or `"modern"`. See below. |
| `lines.intensity` | 0–1 | 1.0 | Strength of the dark lines. 0 removes their darkening. |
| `lines.spacing` | number 0.5–4 | 1.0 | Distance between lines, in virtual pixels. 1 means one line per pixel row. Larger values spread the lines apart. |
| `lines.sweep.intensity` | 0–1 | 0.2 | Brightness of the moving band. |
| `lines.sweep.thickness` | number 10–400 | 120 | Width of the moving band, in virtual pixels. |
| `lines.sweep.speed` | number 0–2 | 0.15 | Sweeps per second. 0.15 is one sweep every 6.7 s. 0 stops the band. |
| `lines.sweep.direction` | enum | `"down"` | `"down"` or `"up"`. |

`lines.type` values:

- `none`: no dark lines.
- `scanline`: a dark line between rows.
- `pixel`: a dark grid around each pixel.
- `subpixel`: a dark pattern that follows the red, green and blue sub-pixels.
- `modern`: no lines drawn by the shader. It selects the high-resolution font set.

## Fade (version 2)

Fade is how long a letter keeps a ghost after it has been replaced (also called
burn-in or persistence).

```json
"fade": { "duration": 0, "intensity": 1.0, "curve": 1.0 }
```

| Key | Type | Default | Meaning |
|---|---|---|---|
| `fade.duration` | number 0–5 | 0 | Seconds for a ghost to disappear. 0 means automatic: it is derived from `burnIn`, from 0.16 s (`burnIn` 0) to 1.6 s (`burnIn` 1). |
| `fade.intensity` | 0–1 | 1.0 | Brightness of the ghost. 1 is the original brightness. |
| `fade.curve` | number 0.25–4 | 1.0 | Shape of the fade. 1 is linear; above 1 the ghost stays longer and then drops quickly; below 1 it drops quickly and then lingers. |

`fade.curve` changes the ghost as it is drawn. The buffer that stores the ghost still
fades linearly, so very large curves may not match other implementations exactly.

## How the shaders use each value

This describes what each value does in the cool-retro-term renderer, so another
application can reproduce the look. It describes behaviour, not code.

### Rendering pipeline

1. **Text texture.** The terminal is drawn into a texture. Colours are computed from
   `text`, `background`, `saturation` and `contrast` before the shader runs.
2. **Dynamic pass** (`terminal_dynamic`). Adds noise, the sweep band, jitter, burn-in,
   lines, chroma and flicker to the text texture.
3. **Static pass** (`terminal_static`). Applies the screen curvature, RGB shift, bloom,
   glass shine and the final brightness.
4. **Frame pass** (`terminal_frame`). Draws the frame and the rounded screen mask.

The dynamic pass is compiled in variants for each `lines.type`, and it leaves out
burn-in or chroma when those are 0.

### Colours

- `saturation` and `contrast` change the colours before the shader. The text colour is
  first mixed with white by `saturation × 0.5`. The final colours are then mixed with
  `0.7 + contrast × 0.3` as the weight.
- `chroma` (dynamic pass). At 0 the text is one colour; at 1 the colour of the source
  is kept.
- `rgbShift` (static pass). Moves red and blue sideways by this amount. Only compiled
  when it is above 0.
- `brightness` (static pass). Multiplies the final colour by `0.5 + brightness`.
- `bloom` (static and dynamic passes). The renderer uses `bloom × 2.5`, only when the
  blur texture exists.

### Geometry

- `curvature`. The renderer uses `curvature × 0.6` and then scales it by the window size,
  so the same profile looks equally curved in any window size. The 0.6 is part of the
  reference behaviour.
- `frameSize`. The renderer uses `frameSize × 0.05` and scales it by the window size. It
  also pads the text, so the frame does not cover it.
- `cornerRadius`. Converted to pixels between 4 and 120, linearly.
- `margin`. Converted to pixels between 1 and 40, plus a fixed part that follows the
  corner radius. Layout only.
- `windowOpacity`. The renderer uses `0.7 + 0.3 × windowOpacity`, so the window is never
  fully transparent.

### Noise, motion and sync

- `staticNoise` (dynamic pass). Noise over the text, weaker toward the edges.
- `jitter` (dynamic pass). Shifts each texel by a random amount. The maximum shift is
  `jitter × (0.007, 0.002)` in texture coordinates.
- `horizontalSync` (vertex stage). Random horizontal displacement bands. The strength
  goes linearly from 0.05 to 0.35 with the value.
- `flicker` (vertex stage). Brightness varies per line by `1 + (noise − 0.5) × flicker`.
- `burnIn` and `fade` (dynamic pass and burn-in buffer). The ghost fades over
  `fade.duration` seconds, or the automatic time. Its brightness is `0.65 × fade.intensity`
  and its shape follows `fade.curve`.

### Lines and sweep

- `lines.type` (dynamic pass). Chooses the variant. For `scanline`, `pixel` and
  `subpixel`, the dark lines are strongest at `lines.intensity` times the screen-density
  factor. That factor is `smoothstep(2, 4, d)`, where `d` is the ratio of physical to
  virtual pixel density, so very dense screens lose the lines by themselves.
- `lines.spacing` (dynamic pass). Divides the pixel grid used for the lines. Lines repeat
  every `lines.spacing` virtual pixels.
- `lines.sweep.intensity` (dynamic pass). Multiplied by 0.2 by the renderer before it is
  used as the band brightness.
- `lines.sweep.thickness`, `speed` and `direction` (dynamic pass). The band is a soft edge
  `thickness` virtual pixels wide. It moves at `speed` cycles per second, downward for
  `"down"` and upward for `"up"`.

### Frame and glass

- `frameShine` (static pass). Blends a reflection of the bright areas over the screen. The
  renderer uses `frameShine × 0.5`.
- `ambientLight` (frame pass). Controls the reflection of the room light on the glass.
  The renderer uses `ambientLight × 0.2` in the terminal shader, and the value itself in
  the frame shader.
- `frame` colour (frame pass). The drawn colour mixes the frame colour (lifted by 0.1
  grey) with a darkened tone of the text and background colours. The weight of the frame
  colour is `0.125 + 0.75 × ambientLight`.

### Values that no shader uses

- `font`, `fontWidth`, `lineSpacing` and `blinkingCursor` act on the terminal widget, before
  any shader runs.

## Defaults

Defaults are the values of the built-in **Default Amber** profile, which is the look the
application starts with. When a file leaves a key out, the reader uses these values.
The configuration window's reset buttons restore the same values.

## Compatibility

### Reading

- A version 2 reader accepts any version 1 file.
- In a version 1 file, `scanlines` is the same as `lines.type`, and `glow` is the same as
  `lines.sweep.intensity`. When a file has both, the version 2 key wins.
- Version 1 files have no `lines` or `fade` objects; the defaults in this document apply.
- A reader must refuse `formatVersion` 3 or higher.

### Writing

- Writers produce `formatVersion` 2 and write `lines` and `fade`. They do not write the
  version 1 keys `scanlines` and `glow`.

### Mapping from the application's own keys

The cool-retro-term application stores its settings with its own key names. These map to
the file format:

| Application key | File key | Notes |
|---|---|---|
| `_backgroundColor` | `background` | |
| `_fontColor` | `text` | |
| `_frameColor` | `frame` | |
| `saturationColor` | `saturation` | |
| `chromaColor` | `chroma` | |
| `screenCurvature` | `curvature` | |
| `_screenRadius` | `cornerRadius` | |
| `_margin` | `margin` | |
| `_frameSize` | `frameSize` | |
| `_frameShininess` | `frameShine` | |
| `flickering` | `flicker` | |
| `glowingLine` | `lines.sweep.intensity` | |
| `rasterization` (integer 0–4) | `lines.type` | 0 `none`, 1 `scanline`, 2 `pixel`, 3 `subpixel`, 4 `modern`. |
| `scanlineIntensity` | `lines.intensity` | |
| `scanlineSpacing` | `lines.spacing` | |
| `sweepThickness` | `lines.sweep.thickness` | |
| `sweepSpeed` | `lines.sweep.speed` | |
| `sweepUp` (boolean) | `lines.sweep.direction` | `true` is `"up"`. |
| `fadeDuration` | `fade.duration` | |
| `fadeIntensity` | `fade.intensity` | |
| `fadeCurve` | `fade.curve` | |
| `fontSource` (integer) | `font.source` | 0 `bundled`, 1 `system`. |
| `fontName` | `font.name` | |

The other keys (`windowOpacity`, `brightness`, `contrast`, `ambientLight`, `bloom`,
`rgbShift`, `staticNoise`, `horizontalSync`, `jitter`, `burnIn`, `fontWidth`,
`lineSpacing`, `blinkingCursor`) have the same name in the file.

## Changes to the shaders

Whenever a shader or a uniform changes, add a line here, so readers of other applications
know what to update.

| Date | Change | Affected values |
|---|---|---|
| 2026-12-24 | Specification written from the shaders at commit `2144912`. No shader changes. | none |
| 2026-12-24 | Version 2: uniforms `scanlineIntensity`, `scanlineSpacing`, `sweepThickness`, `sweepSpeed`, `sweepDirection`, `fadeIntensity` and `fadeCurve` added to `terminal_dynamic.frag`. Defaults reproduce the previous look. Burn-in fade time can now be overridden. | `lines.*`, `fade.*` |
| 2026-12-24 | Lines are drawn at a physical period of at least 3.5 px (times `scanlineSpacing`), because with the default font a virtual pixel is about one physical pixel and the lines vanished. The `scanlineSpacing` uniform is now computed in `ShaderTerminal.qml` from that minimum, and the lines fade only below 2 px. The shader code is unchanged. | `lines.type`, `lines.intensity`, `lines.spacing` |
