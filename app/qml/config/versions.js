/*******************************************************************************
* Copyright (c) 2013-2021 "Filippo Scognamiglio"
* https://github.com/Swordfish90/cool-retro-term
*
* This file is part of cool-retro-term.
*
* cool-retro-term is free software: you can redistribute it and/or modify
* it under the terms of the GNU General Public License as published by
* the Free Software Foundation, either version 3 of the License, or
* (at your option) any later version.
*
* This program is distributed in the hope that it will be useful,
* but WITHOUT ANY WARRANTY; without even the implied warranty of
* MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
* GNU General Public License for more details.
*
* You should have received a copy of the GNU General Public License
* along with this program.  If not, see <http://www.gnu.org/licenses/>.
*******************************************************************************/

// Versions: named looks the user can apply with one click. Built-in versions are
// crt-profile documents (docs/profile-format.md). User versions are stored as the same
// documents, so every version can be exported as a file and read by other applications.
//
// Pure JavaScript: no Qt dependency, tested with tests/versions_test.js.

var MAX_NAME_LENGTH = 48;

function version(id, name, description, parameters) {
    return {
        id: id,
        name: name,
        description: description,
        builtin: true,
        document: {
            format: "crt-profile",
            formatVersion: 2,
            name: name,
            description: description,
            parameters: parameters
        }
    };
}

// Built-in themes. "default-amber" is the "Default Amber" preset of the profile list. The look
// the application has before any theme is chosen is its own defaults (see ApplicationSettings.qml).
var BUILTIN_VERSIONS = [
    version("default-amber", "Default Amber", "The original look of the application.", {
        background: "#000000", text: "#ff8100", frame: "#cfcfcf",
        curvature: 0.2, cornerRadius: 0.1, margin: 0.3, windowOpacity: 1,
        brightness: 0.5, contrast: 0.8, ambientLight: 0.3, bloom: 0.6,
        saturation: 0.2, chroma: 0.2, rgbShift: 0,
        staticNoise: 0.1, flicker: 0.1, horizontalSync: 0.1, jitter: 0.2, burnIn: 0.3,
        frameSize: 0.1, frameShine: 0.3,
        font: { source: "bundled", name: "TERMINESS_SCALED" }, fontWidth: 1, lineSpacing: 0.1,
        blinkingCursor: false,
        lines: { type: "none", intensity: 1, spacing: 1,
                 sweep: { intensity: 0.2, thickness: 120, speed: 0.15, direction: "down" } },
        fade: { duration: 0, intensity: 1, curve: 1 }
    }),
    version("amber-monitor", "Amber Monitor", "A sharp monochrome amber monitor: fine scanlines, flat glass, a short ghost.", {
        background: "#0a0500", text: "#ffb000", frame: "#2a2a2a",
        curvature: 0.05, cornerRadius: 0.05, margin: 0.2, windowOpacity: 1,
        brightness: 0.5, contrast: 0.9, ambientLight: 0.1, bloom: 0.4,
        saturation: 0.1, chroma: 0, rgbShift: 0,
        staticNoise: 0.02, flicker: 0.03, horizontalSync: 0, jitter: 0, burnIn: 0.5,
        frameSize: 0.05, frameShine: 0.1,
        font: { source: "bundled", name: "TERMINESS_SCALED" }, fontWidth: 1, lineSpacing: 0,
        blinkingCursor: true,
        lines: { type: "scanline", intensity: 0.8, spacing: 1,
                 sweep: { intensity: 0.05, thickness: 80, speed: 0.1, direction: "down" } },
        fade: { duration: 0.8, intensity: 0.8, curve: 1.4 }
    }),
    version("green-phosphor", "Green Phosphor Monitor", "A green terminal monitor with a pixel grid and a slow band of light.", {
        background: "#021407", text: "#39ff7a", frame: "#1c1c1c",
        curvature: 0.1, cornerRadius: 0.2, margin: 0.4, windowOpacity: 1,
        brightness: 0.5, contrast: 0.85, ambientLight: 0.2, bloom: 0.5,
        saturation: 0.15, chroma: 0, rgbShift: 0,
        staticNoise: 0.02, flicker: 0.02, horizontalSync: 0, jitter: 0, burnIn: 0.4,
        frameSize: 0.1, frameShine: 0.2,
        font: { source: "bundled", name: "TERMINESS_SCALED" }, fontWidth: 1, lineSpacing: 0.1,
        blinkingCursor: false,
        lines: { type: "pixel", intensity: 0.5, spacing: 1,
                 sweep: { intensity: 0.1, thickness: 150, speed: 0.08, direction: "down" } },
        fade: { duration: 1.5, intensity: 0.7, curve: 1.2 }
    }),
    version("colour-television", "Colour Television", "A colour television: strong curve and frame, RGB shift, soft bloom and a little sync trouble.", {
        background: "#050505", text: "#f2f2f2", frame: "#1a1a1a",
        curvature: 0.45, cornerRadius: 0.5, margin: 0.6, windowOpacity: 1,
        brightness: 0.55, contrast: 0.85, ambientLight: 0.4, bloom: 0.9,
        saturation: 0.5, chroma: 0.6, rgbShift: 0.25,
        staticNoise: 0.08, flicker: 0.15, horizontalSync: 0.15, jitter: 0.1, burnIn: 0.2,
        frameSize: 0.4, frameShine: 0.5,
        font: { source: "bundled", name: "TERMINESS_SCALED" }, fontWidth: 1, lineSpacing: 0.1,
        blinkingCursor: false,
        lines: { type: "subpixel", intensity: 0.5, spacing: 2,
                 sweep: { intensity: 0.15, thickness: 260, speed: 0.3, direction: "down" } },
        fade: { duration: 0.6, intensity: 0.8, curve: 1 }
    }),
    version("worn-television", "Worn Television", "An old set: heavy static, flicker, sync trouble and a bright sweep upwards.", {
        background: "#0d0a08", text: "#ffd27a", frame: "#3a2e22",
        curvature: 0.55, cornerRadius: 0.6, margin: 0.6, windowOpacity: 1,
        brightness: 0.5, contrast: 0.75, ambientLight: 0.3, bloom: 0.8,
        saturation: 0.3, chroma: 0.1, rgbShift: 0.1,
        staticNoise: 0.35, flicker: 0.3, horizontalSync: 0.4, jitter: 0.45, burnIn: 0.8,
        frameSize: 0.5, frameShine: 0.4,
        font: { source: "bundled", name: "TERMINESS_SCALED" }, fontWidth: 1, lineSpacing: 0.1,
        blinkingCursor: false,
        lines: { type: "scanline", intensity: 0.6, spacing: 2.5,
                 sweep: { intensity: 0.3, thickness: 300, speed: 0.4, direction: "up" } },
        fade: { duration: 3, intensity: 1, curve: 2.5 }
    }),
    version("long-persistence", "Long Persistence", "A display where letters linger for seconds, without lines or noise.", {
        background: "#05070a", text: "#7dd3fc", frame: "#22272e",
        curvature: 0, cornerRadius: 0.1, margin: 0.3, windowOpacity: 1,
        brightness: 0.5, contrast: 0.8, ambientLight: 0.1, bloom: 0.2,
        saturation: 0.2, chroma: 0, rgbShift: 0,
        staticNoise: 0, flicker: 0, horizontalSync: 0, jitter: 0, burnIn: 1,
        frameSize: 0.05, frameShine: 0,
        font: { source: "bundled", name: "TERMINESS_SCALED" }, fontWidth: 1, lineSpacing: 0.1,
        blinkingCursor: false,
        lines: { type: "none", intensity: 1, spacing: 1,
                 sweep: { intensity: 0.05, thickness: 60, speed: 0.05, direction: "down" } },
        fade: { duration: 4, intensity: 0.9, curve: 3 }
    }),
    version("clean-lcd", "Clean LCD", "A flat, sharp screen with no curve, noise, lines or ghosts.", {
        background: "#101418", text: "#d8dee9", frame: "#3b4252",
        curvature: 0, cornerRadius: 0.1, margin: 0.3, windowOpacity: 0.95,
        brightness: 0.5, contrast: 0.7, ambientLight: 0, bloom: 0,
        saturation: 0.1, chroma: 0, rgbShift: 0,
        staticNoise: 0, flicker: 0, horizontalSync: 0, jitter: 0, burnIn: 0,
        frameSize: 0, frameShine: 0,
        font: { source: "bundled", name: "TERMINESS_SCALED" }, fontWidth: 1, lineSpacing: 0.1,
        blinkingCursor: false,
        lines: { type: "none", intensity: 1, spacing: 1,
                 sweep: { intensity: 0, thickness: 120, speed: 0, direction: "down" } },
        fade: { duration: 0, intensity: 1, curve: 1 }
    }),
    version("monochrome-green", "Monochrome Green", "An original profile of the application.", {
        background: "#000000",
        text: "#0ccc68",
        frame: "#d4d4d4",
        curvature: 0.3,
        cornerRadius: 0.2,
        margin: 0.3,
        windowOpacity: 1,
        brightness: 0.5,
        contrast: 0.8,
        ambientLight: 0.3,
        bloom: 0.5,
        saturation: 0,
        chroma: 0,
        rgbShift: 0,
        staticNoise: 0.1,
        flicker: 0.1,
        horizontalSync: 0.1,
        jitter: 0.2,
        burnIn: 0.3,
        frameSize: 0.1,
        frameShine: 0.1,
        font: {
            source: "bundled",
            name: "DEPARTURE_MONO_SCALED"
        },
        fontWidth: 1,
        lineSpacing: 0.1,
        blinkingCursor: false,
        lines: {
            type: "none",
            intensity: 1,
            spacing: 1,
            sweep: {
                intensity: 0.2,
                thickness: 120,
                speed: 0.15,
                direction: "down"
            }
        },
        fade: {
            duration: 0,
            intensity: 1,
            curve: 1
        }
    }),
    version("deep-blue", "Deep Blue", "An original profile of the application.", {
        background: "#000000",
        text: "#7fb4ff",
        frame: "#ffffff",
        curvature: 0.4,
        cornerRadius: 0.1,
        margin: 0.3,
        windowOpacity: 1,
        brightness: 0.5,
        contrast: 0.8,
        ambientLight: 0,
        bloom: 0.6,
        saturation: 0.2,
        chroma: 1,
        rgbShift: 0,
        staticNoise: 0.1,
        flicker: 0.1,
        horizontalSync: 0.1,
        jitter: 0.2,
        burnIn: 0.3,
        frameSize: 0.1,
        frameShine: 0.9,
        font: {
            source: "bundled",
            name: "BIGBLUE_TERMINAL_SCALED"
        },
        fontWidth: 1,
        lineSpacing: 0.1,
        blinkingCursor: false,
        lines: {
            type: "none",
            intensity: 1,
            spacing: 1,
            sweep: {
                intensity: 0.2,
                thickness: 120,
                speed: 0.15,
                direction: "down"
            }
        },
        fade: {
            duration: 0,
            intensity: 1,
            curve: 1
        }
    }),
    version("commodore-64", "Commodore 64", "An original profile of the application.", {
        background: "#3b3b8f",
        text: "#a9a7ff",
        frame: "#999999",
        curvature: 0.5,
        cornerRadius: 0.1,
        margin: 0.3,
        windowOpacity: 1,
        brightness: 0.6,
        contrast: 0.7,
        ambientLight: 0.4,
        bloom: 0.4,
        saturation: 0,
        chroma: 0,
        rgbShift: 0,
        staticNoise: 0.1,
        flicker: 0.1,
        horizontalSync: 0,
        jitter: 0,
        burnIn: 0.1,
        frameSize: 0.5,
        frameShine: 0,
        font: {
            source: "bundled",
            name: "COMMODORE_64_SCALED"
        },
        fontWidth: 1,
        lineSpacing: 0.1,
        blinkingCursor: false,
        lines: {
            type: "scanline",
            intensity: 1,
            spacing: 1,
            sweep: {
                intensity: 0.1,
                thickness: 120,
                speed: 0.15,
                direction: "down"
            }
        },
        fade: {
            duration: 0,
            intensity: 1,
            curve: 1
        }
    }),
    version("commodore-pet", "Commodore PET", "An original profile of the application.", {
        background: "#000000",
        text: "#ffffff",
        frame: "#000000",
        curvature: 0.7,
        cornerRadius: 0.3,
        margin: 0.2,
        windowOpacity: 1,
        brightness: 0.5,
        contrast: 0.8,
        ambientLight: 0,
        bloom: 0.4,
        saturation: 0,
        chroma: 0,
        rgbShift: 0,
        staticNoise: 0.2,
        flicker: 0.2,
        horizontalSync: 0.2,
        jitter: 0.15,
        burnIn: 0.4,
        frameSize: 0.5,
        frameShine: 0.6,
        font: {
            source: "bundled",
            name: "COMMODORE_PET_SCALED"
        },
        fontWidth: 1.25,
        lineSpacing: 0.1,
        blinkingCursor: false,
        lines: {
            type: "scanline",
            intensity: 1,
            spacing: 1,
            sweep: {
                intensity: 0.3,
                thickness: 120,
                speed: 0.15,
                direction: "down"
            }
        },
        fade: {
            duration: 0,
            intensity: 1,
            curve: 1
        }
    }),
    version("apple-ii", "Apple ][", "An original profile of the application.", {
        background: "#001100",
        text: "#4dff6b",
        frame: "#ffffff",
        curvature: 0.5,
        cornerRadius: 0.3,
        margin: 0,
        windowOpacity: 1,
        brightness: 0.5,
        contrast: 0.8,
        ambientLight: 1,
        bloom: 0.3,
        saturation: 0,
        chroma: 0,
        rgbShift: 0,
        staticNoise: 0.2,
        flicker: 0.2,
        horizontalSync: 0.2,
        jitter: 0.2,
        burnIn: 0.3,
        frameSize: 0.2,
        frameShine: 0.8,
        font: {
            source: "bundled",
            name: "APPLE_II_SCALED"
        },
        fontWidth: 1.25,
        lineSpacing: 0.1,
        blinkingCursor: false,
        lines: {
            type: "scanline",
            intensity: 1,
            spacing: 1,
            sweep: {
                intensity: 0.3,
                thickness: 120,
                speed: 0.15,
                direction: "down"
            }
        },
        fade: {
            duration: 0,
            intensity: 1,
            curve: 1
        }
    }),
    version("atari-400", "Atari 400", "An original profile of the application.", {
        background: "#0f1f5a",
        text: "#8ed6ff",
        frame: "#cccccc",
        curvature: 0.4,
        cornerRadius: 0.2,
        margin: 0.2,
        windowOpacity: 1,
        brightness: 0.6,
        contrast: 0.9,
        ambientLight: 0.1,
        bloom: 0.1,
        saturation: 0,
        chroma: 0,
        rgbShift: 0,
        staticNoise: 0.1,
        flicker: 0.1,
        horizontalSync: 0,
        jitter: 0,
        burnIn: 0.2,
        frameSize: 0.4,
        frameShine: 0.3,
        font: {
            source: "bundled",
            name: "ATARI_400_SCALED"
        },
        fontWidth: 1,
        lineSpacing: 0.1,
        blinkingCursor: false,
        lines: {
            type: "scanline",
            intensity: 1,
            spacing: 1,
            sweep: {
                intensity: 0.1,
                thickness: 120,
                speed: 0.15,
                direction: "down"
            }
        },
        fade: {
            duration: 0,
            intensity: 1,
            curve: 1
        }
    }),
    version("ibm-vga-8x16", "IBM VGA 8x16", "An original profile of the application.", {
        background: "#000000",
        text: "#c0c0c0",
        frame: "#ffffff",
        curvature: 0.3,
        cornerRadius: 0.1,
        margin: 0.2,
        windowOpacity: 1,
        brightness: 0.6,
        contrast: 1,
        ambientLight: 0.2,
        bloom: 0.2,
        saturation: 0,
        chroma: 0.5,
        rgbShift: 0.1,
        staticNoise: 0,
        flicker: 0.1,
        horizontalSync: 0,
        jitter: 0,
        burnIn: 0.1,
        frameSize: 0.1,
        frameShine: 0.3,
        font: {
            source: "bundled",
            name: "IBM_VGA_8x16"
        },
        fontWidth: 1,
        lineSpacing: 0.1,
        blinkingCursor: false,
        lines: {
            type: "scanline",
            intensity: 1,
            spacing: 1,
            sweep: {
                intensity: 0.1,
                thickness: 120,
                speed: 0.15,
                direction: "down"
            }
        },
        fade: {
            duration: 0,
            intensity: 1,
            curve: 1
        }
    }),
    version("ibm-3278-reborn", "IBM 3278 Reborn", "An original profile of the application.", {
        background: "#000000",
        text: "#3cff7a",
        frame: "#ffffff",
        curvature: 0,
        cornerRadius: 0,
        margin: 0.1,
        windowOpacity: 1,
        brightness: 0.5,
        contrast: 0.8,
        ambientLight: 0.2,
        bloom: 0.2,
        saturation: 0,
        chroma: 0,
        rgbShift: 0,
        staticNoise: 0,
        flicker: 0,
        horizontalSync: 0,
        jitter: 0,
        burnIn: 0.5,
        frameSize: 0,
        frameShine: 0.2,
        font: {
            source: "bundled",
            name: "IBM_3278"
        },
        fontWidth: 1,
        lineSpacing: 0.1,
        blinkingCursor: false,
        lines: {
            type: "modern",
            intensity: 1,
            spacing: 1,
            sweep: {
                intensity: 0,
                thickness: 120,
                speed: 0.15,
                direction: "down"
            }
        },
        fade: {
            duration: 0,
            intensity: 1,
            curve: 1
        }
    }),
    version("neon-cyan", "Neon Cyan", "An original profile of the application.", {
        background: "#001018",
        text: "#52f7ff",
        frame: "#c3c3c3",
        curvature: 0,
        cornerRadius: 0,
        margin: 0.1,
        windowOpacity: 0.8,
        brightness: 0.6,
        contrast: 0.9,
        ambientLight: 0.1,
        bloom: 0.6,
        saturation: 0.6,
        chroma: 1,
        rgbShift: 0,
        staticNoise: 0.1,
        flicker: 0.1,
        horizontalSync: 0,
        jitter: 0.1,
        burnIn: 0.1,
        frameSize: 0,
        frameShine: 0.2,
        font: {
            source: "bundled",
            name: "IOSEVKA"
        },
        fontWidth: 1,
        lineSpacing: 0.1,
        blinkingCursor: false,
        lines: {
            type: "modern",
            intensity: 1,
            spacing: 1,
            sweep: {
                intensity: 0.2,
                thickness: 120,
                speed: 0.15,
                direction: "down"
            }
        },
        fade: {
            duration: 0,
            intensity: 1,
            curve: 1
        }
    }),
    version("ghost-terminal", "Ghost Terminal", "An original profile of the application.", {
        background: "#0b1014",
        text: "#a6b3c0",
        frame: "#a7a7a7",
        curvature: 0,
        cornerRadius: 0,
        margin: 0.1,
        windowOpacity: 0.7,
        brightness: 0.6,
        contrast: 0.5,
        ambientLight: 0.3,
        bloom: 0.3,
        saturation: 0,
        chroma: 0,
        rgbShift: 0,
        staticNoise: 0.1,
        flicker: 0,
        horizontalSync: 0,
        jitter: 0,
        burnIn: 0.2,
        frameSize: 0,
        frameShine: 0.2,
        font: {
            source: "bundled",
            name: "JETBRAINS_MONO"
        },
        fontWidth: 1,
        lineSpacing: 0.1,
        blinkingCursor: false,
        lines: {
            type: "modern",
            intensity: 1,
            spacing: 1,
            sweep: {
                intensity: 0.1,
                thickness: 120,
                speed: 0.15,
                direction: "down"
            }
        },
        fade: {
            duration: 0,
            intensity: 1,
            curve: 1
        }
    }),
    version("plasma", "Plasma", "An original profile of the application.", {
        background: "#070014",
        text: "#ff9bd6",
        frame: "#d0d0d0",
        curvature: 0,
        cornerRadius: 0,
        margin: 0.1,
        windowOpacity: 1,
        brightness: 0.6,
        contrast: 0.8,
        ambientLight: 0.1,
        bloom: 0.7,
        saturation: 0.8,
        chroma: 1,
        rgbShift: 0.1,
        staticNoise: 0.1,
        flicker: 0.1,
        horizontalSync: 0,
        jitter: 0.1,
        burnIn: 0.1,
        frameSize: 0,
        frameShine: 0.2,
        font: {
            source: "bundled",
            name: "FIRA_CODE"
        },
        fontWidth: 1,
        lineSpacing: 0.1,
        blinkingCursor: false,
        lines: {
            type: "modern",
            intensity: 1,
            spacing: 1,
            sweep: {
                intensity: 0.2,
                thickness: 120,
                speed: 0.15,
                direction: "down"
            }
        },
        fade: {
            duration: 0,
            intensity: 1,
            curve: 1
        }
    }),
    version("boring", "Boring", "An original profile of the application.", {
        background: "#000000",
        text: "#ffffff",
        frame: "#c0c0c0",
        curvature: 0,
        cornerRadius: 0,
        margin: 0,
        windowOpacity: 1,
        brightness: 0.5,
        contrast: 0.8,
        ambientLight: 0.1,
        bloom: 0.5,
        saturation: 0,
        chroma: 1,
        rgbShift: 0,
        staticNoise: 0,
        flicker: 0,
        horizontalSync: 0,
        jitter: 0,
        burnIn: 0.05,
        frameSize: 0,
        frameShine: 0.2,
        font: {
            source: "bundled",
            name: "JETBRAINS_MONO"
        },
        fontWidth: 1,
        lineSpacing: 0.1,
        blinkingCursor: false,
        lines: {
            type: "modern",
            intensity: 1,
            spacing: 1,
            sweep: {
                intensity: 0.1,
                thickness: 120,
                speed: 0.15,
                direction: "down"
            }
        },
        fade: {
            duration: 0,
            intensity: 1,
            curve: 1
        }
    }),
    version("e-ink", "E-Ink", "An original profile of the application.", {
        background: "#f2f2ec",
        text: "#101010",
        frame: "#cdcdcd",
        curvature: 0,
        cornerRadius: 0,
        margin: 0.1,
        windowOpacity: 1,
        brightness: 1,
        contrast: 0.5,
        ambientLight: 0.6,
        bloom: 0,
        saturation: 0,
        chroma: 0,
        rgbShift: 0,
        staticNoise: 0,
        flicker: 0,
        horizontalSync: 0,
        jitter: 0,
        burnIn: 0.6,
        frameSize: 0,
        frameShine: 0.2,
        font: {
            source: "bundled",
            name: "HACK"
        },
        fontWidth: 1,
        lineSpacing: 0.1,
        blinkingCursor: false,
        lines: {
            type: "modern",
            intensity: 1,
            spacing: 1,
            sweep: {
                intensity: 0,
                thickness: 120,
                speed: 0.15,
                direction: "down"
            }
        },
        fade: {
            duration: 0,
            intensity: 1,
            curve: 1
        }
    })
];

// The name shown in the interface. Built-in names are translated here, so the stored
// names and the ids stay the same in every language. The " (copy)" suffix is translated
// too; a user's own name is shown as it was written.
function displayName(version) {
    if (version.builtin) {
        var names = {
            "default-amber": qsTr("Default Amber"),
            "amber-monitor": qsTr("Amber Monitor"),
            "green-phosphor": qsTr("Green Phosphor Monitor"),
            "colour-television": qsTr("Colour Television"),
            "worn-television": qsTr("Worn Television"),
            "long-persistence": qsTr("Long Persistence"),
            "clean-lcd": qsTr("Clean LCD")
        }
        return names[version.id] || version.name
    }
    var suffix = " (copy)"
    if (version.name.length > suffix.length && version.name.slice(-suffix.length) === suffix)
        return version.name.slice(0, -suffix.length) + qsTr(" (copy)")
    return version.name
}

function trimmedName(name) {
    var text = (typeof name === "string") ? name.trim() : ""
    if (text.length === 0)
        text = "Untitled"
    return text.length > MAX_NAME_LENGTH ? text.slice(0, MAX_NAME_LENGTH) : text
}

// A new id that does not collide with the existing ones.
function newUserId(existing) {
    var n = existing.length + 1
    var id
    do {
        id = "user-" + n
        n++
    } while (existing.some(function (v) { return v.id === id }))
    return id
}

// A user version made from a document (for example the current look).
function makeUserVersion(name, description, document, existing) {
    var cleanName = trimmedName(name)
    var doc = JSON.parse(JSON.stringify(document))
    doc.name = cleanName
    doc.description = description || ""
    return {
        id: newUserId(existing),
        name: cleanName,
        description: description || "",
        builtin: false,
        document: doc
    }
}

// Every version the gallery shows: built-in first, then the user's own, in order.
function allVersions(userVersions) {
    return BUILTIN_VERSIONS.concat(userVersions || [])
}

function findVersion(versions, id) {
    for (var i = 0; i < versions.length; i++) {
        if (versions[i].id === id)
            return versions[i]
    }
    return null
}

// Returns a copy of the user versions list with the entry renamed. Built-in versions
// cannot be renamed, and the function returns the list unchanged for them.
function renameUserVersion(userVersions, id, name) {
    return userVersions.map(function (v) {
        if (v.id !== id)
            return v
        var copy = JSON.parse(JSON.stringify(v))
        copy.name = trimmedName(name)
        copy.document.name = copy.name
        return copy
    })
}

function removeUserVersion(userVersions, id) {
    return userVersions.filter(function (v) { return v.id !== id })
}

// Makes a user copy of any version, named "<name> (copy)". "versions" is the full list
// from allVersions(), so the new id does not collide with built-in or user ids.
// "document" is what to copy; by default the version's own document. The caller passes
// the look the theme has now when it has changes of its own.
function duplicateVersion(versions, id, document) {
    var source = findVersion(versions, id)
    if (!source)
        return null
    var copyName = trimmedName(source.name + " (copy)")
    return makeUserVersion(copyName, source.description, document || source.document, versions)
}

// Each theme keeps its own changes. They are stored as a crt-profile document per theme id,
// under the storage key _THEME_OVERRIDES. A theme without changes has no entry.
function parseThemeOverrides(text) {
    var data
    try {
        data = JSON.parse(text || "{}")
    } catch (e) {
        return {}
    }
    if (data === null || typeof data !== "object" || Array.isArray(data))
        return {}
    var result = {}
    Object.keys(data).forEach(function (id) {
        var doc = data[id]
        if (doc && typeof doc === "object" && doc.format === "crt-profile")
            result[id] = doc
    })
    return result
}

function serializeThemeOverrides(overrides) {
    return JSON.stringify(overrides || {})
}

// True when two parsed settings objects (crtprofile.parseProfile(...).settings) are equal.
function sameSettings(a, b) {
    if (!a || !b)
        return false
    var keys = Object.keys(a)
    if (keys.length !== Object.keys(b).length)
        return false
    return keys.every(function (k) { return a[k] === b[k] })
}

// Reads the stored user versions. Invalid entries are dropped, so one bad entry cannot
// hide the rest.
function parseUserVersions(text) {
    var data
    try {
        data = JSON.parse(text || "[]")
    } catch (e) {
        return []
    }
    if (!Array.isArray(data))
        return []
    return data.filter(function (v) {
        return v && typeof v.id === "string" && typeof v.name === "string"
            && v.document && v.document.format === "crt-profile"
    }).map(function (v) {
        return { id: v.id, name: trimmedName(v.name), description: v.description || "",
                 builtin: false, document: v.document }
    })
}

function serializeUserVersions(userVersions) {
    return JSON.stringify(userVersions.map(function (v) {
        return { id: v.id, name: v.name, description: v.description, document: v.document }
    }))
}

if (typeof module !== "undefined") {
    module.exports = {
        BUILTIN_VERSIONS: BUILTIN_VERSIONS,
        MAX_NAME_LENGTH: MAX_NAME_LENGTH,
        allVersions: allVersions,
        findVersion: findVersion,
        makeUserVersion: makeUserVersion,
        renameUserVersion: renameUserVersion,
        removeUserVersion: removeUserVersion,
        duplicateVersion: duplicateVersion,
        parseUserVersions: parseUserVersions,
        serializeUserVersions: serializeUserVersions,
        parseThemeOverrides: parseThemeOverrides,
        serializeThemeOverrides: serializeThemeOverrides,
        sameSettings: sameSettings,
        trimmedName: trimmedName,
        displayName: displayName
    };
}
