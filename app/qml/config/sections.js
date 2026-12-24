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

// The configuration window is built from this list. Each section is one page of the
// window, and each parameter is one control on that page.
//
// To remove a section, delete its entry. To remove one control, delete its line in
// "params". To add a control, add a parameter here and a matching accessor in
// ApplicationSettings.qml (settingAccessors). The test in tests/sections_test.js
// checks that every key here has an accessor and is part of the profile format.
//
// Parameter fields:
//   key      name of the ApplicationSettings property (must match settingAccessors)
//   label    text shown next to the control
//   type     "number", "bool", "enum" or "color"
//   min, max, step   for "number" (min and max also limit the slider)
//   options  for "enum": array of labels; the value is the index
//   unit     shown after the value, e.g. "px" or "/s"
//   default  value restored by the reset button (the built-in Default Amber profile)
//   hint     one short sentence shown under the label

var SECTIONS = [
    {
        id: "colors",
        title: "Colours",
        description: "Colours of the text, the background and the frame, and how the picture is tuned.",
        params: [
            { key: "_fontColor", label: "Text colour", type: "color", default: "#ff8100",
              hint: "The colour of the text." },
            { key: "_backgroundColor", label: "Background", type: "color", default: "#000000",
              hint: "The colour behind the text." },
            { key: "_frameColor", label: "Frame colour", type: "color", default: "#cfcfcf",
              hint: "The colour of the monitor frame." },
            { key: "saturationColor", label: "Saturation", type: "number", min: 0, max: 1, step: 0.01, default: 0.2,
              hint: "How strong the colour of the text is." },
            { key: "contrast", label: "Contrast", type: "number", min: 0, max: 1, step: 0.01, default: 0.8,
              hint: "Difference between text and background." },
            { key: "chromaColor", label: "Chroma", type: "number", min: 0, max: 1, step: 0.01, default: 0.2,
              hint: "How much the text follows the colour of the source pixels." },
            { key: "rgbShift", label: "RGB shift", type: "number", min: 0, max: 1, step: 0.01, default: 0,
              hint: "Splits red and blue sideways." },
            { key: "brightness", label: "Brightness", type: "number", min: 0, max: 1, step: 0.01, default: 0.5,
              hint: "Overall brightness; 0.5 is neutral." }
        ]
    },
    {
        id: "screen",
        title: "Screen",
        description: "The shape of the glass, the frame and the glow.",
        params: [
            { key: "screenCurvature", label: "Curvature", type: "number", min: 0, max: 1, step: 0.01, default: 0.2,
              hint: "How much the glass bends. 0 is flat." },
            { key: "_screenRadius", label: "Corner radius", type: "number", min: 0, max: 1, step: 0.01, default: 0.1,
              hint: "Roundness of the screen corners." },
            { key: "_margin", label: "Margin", type: "number", min: 0, max: 1, step: 0.01, default: 0.3,
              hint: "Empty space between the frame and the text." },
            { key: "windowOpacity", label: "Window opacity", type: "number", min: 0, max: 1, step: 0.01, default: 1,
              hint: "1 is opaque." },
            { key: "_frameSize", label: "Frame size", type: "number", min: 0, max: 1, step: 0.01, default: 0.1,
              hint: "Thickness of the frame." },
            { key: "_frameShininess", label: "Frame shine", type: "number", min: 0, max: 1, step: 0.01, default: 0.3,
              hint: "Reflection on the frame." },
            { key: "ambientLight", label: "Ambient light", type: "number", min: 0, max: 1, step: 0.01, default: 0.3,
              hint: "Light from the room reflected on the glass." },
            { key: "bloom", label: "Bloom", type: "number", min: 0, max: 1, step: 0.01, default: 0.6,
              hint: "Soft glow around bright text." }
        ]
    },
    {
        id: "lines",
        title: "Lines",
        description: "Dark lines between text rows, and the band of light that moves down the screen.",
        params: [
            { key: "rasterization", label: "Line type", type: "enum", default: 0,
              options: ["None", "Scanlines", "Pixels", "Subpixels", "Modern (font set)"],
              hint: "Modern only changes the font set; it draws no lines." },
            { key: "scanlineIntensity", label: "Line strength", type: "number", min: 0, max: 1, step: 0.01, default: 1,
              hint: "How dark the lines are." },
            { key: "scanlineSpacing", label: "Line spacing", type: "number", min: 0.5, max: 4, step: 0.05, default: 1,
              unit: "px", hint: "Distance between lines, in virtual pixels." },
            { key: "glowingLine", label: "Sweep brightness", type: "number", min: 0, max: 1, step: 0.01, default: 0.2,
              hint: "How bright the moving band is." },
            { key: "sweepThickness", label: "Sweep width", type: "number", min: 10, max: 400, step: 1, default: 120,
              unit: "px", hint: "Width of the moving band." },
            { key: "sweepSpeed", label: "Sweep speed", type: "number", min: 0, max: 2, step: 0.01, default: 0.15,
              unit: "/s", hint: "Sweeps per second. 0 stops the band." },
            { key: "sweepUp", label: "Sweep upwards", type: "bool", default: false,
              hint: "Moves the band up instead of down." }
        ]
    },
    {
        id: "fade",
        title: "Fade",
        description: "How long a letter leaves a ghost after it changes.",
        params: [
            { key: "burnIn", label: "Ghost amount", type: "number", min: 0, max: 1, step: 0.01, default: 0.3,
              hint: "0 turns the ghost off." },
            { key: "fadeDuration", label: "Fade duration", type: "number", min: 0, max: 5, step: 0.05, default: 0,
              unit: "s", hint: "0 means automatic, from the ghost amount." },
            { key: "fadeIntensity", label: "Ghost brightness", type: "number", min: 0, max: 1, step: 0.01, default: 1,
              hint: "How bright the ghost is." },
            { key: "fadeCurve", label: "Fade curve", type: "number", min: 0.25, max: 4, step: 0.05, default: 1,
              hint: "1 is linear; above 1 the ghost lingers and then drops." }
        ]
    },
    {
        id: "motion",
        title: "Noise and motion",
        description: "Static, flicker, sync problems and jitter.",
        params: [
            { key: "staticNoise", label: "Static", type: "number", min: 0, max: 1, step: 0.01, default: 0.1,
              hint: "Amount of static noise." },
            { key: "flickering", label: "Flicker", type: "number", min: 0, max: 1, step: 0.01, default: 0.1,
              hint: "Brightness flicker." },
            { key: "horizontalSync", label: "Horizontal sync", type: "number", min: 0, max: 1, step: 0.01, default: 0.1,
              hint: "Horizontal instability of the picture." },
            { key: "jitter", label: "Jitter", type: "number", min: 0, max: 1, step: 0.01, default: 0.2,
              hint: "Small random displacement of the text." }
        ]
    },
    {
        id: "text",
        title: "Text",
        description: "Spacing and the cursor.",
        params: [
            { key: "fontWidth", label: "Character width", type: "number", min: 0.1, max: 4, step: 0.01, default: 1,
              hint: "Multiplier of the font's natural width." },
            { key: "lineSpacing", label: "Line height", type: "number", min: -4, max: 40, step: 0.05, default: 0.1,
              unit: "px", hint: "Extra space between text lines." },
            { key: "blinkingCursor", label: "Blinking cursor", type: "bool", default: false,
              hint: "Whether the cursor blinks." }
        ]
    }
];

if (typeof module !== "undefined") {
    module.exports = { SECTIONS: SECTIONS };
}
