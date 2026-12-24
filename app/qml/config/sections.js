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
//
// A section with kind "gallery" shows the theme gallery instead of controls.

var SECTIONS = [
    {
        // Gallery page (see VersionGallery.qml). It has no parameters of its own.
        id: "themes",
        kind: "gallery",
        title: qsTr("Themes"),
        description: qsTr("Pick a theme with one click, or save your own. Each theme keeps its own changes."),
        params: []
    },
    {
        id: "colors",
        title: qsTr("Colours"),
        description: qsTr("Colours of the text, the background and the frame, and how the picture is tuned."),
        params: [
            { key: "_fontColor", label: qsTr("Text colour"), type: "color", default: "#ff8100",
              hint: qsTr("The colour of the text.") },
            { key: "_backgroundColor", label: qsTr("Background"), type: "color", default: "#000000",
              hint: qsTr("The colour behind the text.") },
            { key: "_frameColor", label: qsTr("Frame colour"), type: "color", default: "#cfcfcf",
              hint: qsTr("The colour of the monitor frame.") },
            { key: "saturationColor", label: qsTr("Saturation"), type: "number", min: 0, max: 1, step: 0.01, default: 0.2,
              hint: qsTr("How strong the colour of the text is.") },
            { key: "contrast", label: qsTr("Contrast"), type: "number", min: 0, max: 1, step: 0.01, default: 0.8,
              hint: qsTr("Difference between text and background.") },
            { key: "chromaColor", label: qsTr("Chroma"), type: "number", min: 0, max: 1, step: 0.01, default: 0.2,
              hint: qsTr("How much the text follows the colour of the source pixels.") },
            { key: "rgbShift", label: qsTr("RGB shift"), type: "number", min: 0, max: 1, step: 0.01, default: 0,
              hint: qsTr("Splits red and blue sideways.") },
            { key: "brightness", label: qsTr("Brightness"), type: "number", min: 0, max: 1, step: 0.01, default: 0.5,
              hint: qsTr("Overall brightness; 0.5 is neutral.") }
        ]
    },
    {
        id: "screen",
        title: qsTr("Screen"),
        description: qsTr("The shape of the glass, the frame and the glow."),
        params: [
            { key: "screenCurvature", label: qsTr("Curvature"), type: "number", min: 0, max: 1, step: 0.01, default: 0.2,
              hint: qsTr("How much the glass bends. 0 is flat.") },
            { key: "_screenRadius", label: qsTr("Corner radius"), type: "number", min: 0, max: 1, step: 0.01, default: 0.1,
              hint: qsTr("Roundness of the screen corners.") },
            { key: "_margin", label: qsTr("Margin"), type: "number", min: 0, max: 1, step: 0.01, default: 0.3,
              hint: qsTr("Empty space between the frame and the text.") },
            { key: "windowOpacity", label: qsTr("Window opacity"), type: "number", min: 0, max: 1, step: 0.01, default: 1,
              hint: qsTr("1 is opaque.") },
            { key: "_frameSize", label: qsTr("Frame size"), type: "number", min: 0, max: 1, step: 0.01, default: 0.1,
              hint: qsTr("Thickness of the frame.") },
            { key: "_frameShininess", label: qsTr("Frame shine"), type: "number", min: 0, max: 1, step: 0.01, default: 0.3,
              hint: qsTr("Reflection on the frame.") },
            { key: "ambientLight", label: qsTr("Ambient light"), type: "number", min: 0, max: 1, step: 0.01, default: 0.3,
              hint: qsTr("Light from the room reflected on the glass.") },
            { key: "bloom", label: qsTr("Bloom"), type: "number", min: 0, max: 1, step: 0.01, default: 0.6,
              hint: qsTr("Soft glow around bright text.") }
        ]
    },
    {
        id: "lines",
        title: qsTr("Lines"),
        description: qsTr("Dark lines between text rows, and the band of light that moves down the screen."),
        params: [
            { key: "rasterization", label: qsTr("Line type"), type: "enum", default: 0,
              options: [qsTr("None"), qsTr("Scanlines"), qsTr("Pixels"), qsTr("Subpixels"), qsTr("Modern (font set)")],
              hint: qsTr("Modern only changes the font set; it draws no lines.") },
            { key: "scanlineIntensity", label: qsTr("Line strength"), type: "number", min: 0, max: 1, step: 0.01, default: 1,
              hint: qsTr("How dark the lines are.") },
            { key: "scanlineSpacing", label: qsTr("Line spacing"), type: "number", min: 0.5, max: 4, step: 0.05, default: 1,
              unit: "px", hint: qsTr("Distance between lines, in virtual pixels.") },
            { key: "glowingLine", label: qsTr("Sweep brightness"), type: "number", min: 0, max: 1, step: 0.01, default: 0.2,
              hint: qsTr("How bright the moving band is.") },
            { key: "sweepThickness", label: qsTr("Sweep width"), type: "number", min: 10, max: 400, step: 1, default: 120,
              unit: "px", hint: qsTr("Width of the moving band.") },
            { key: "sweepSpeed", label: qsTr("Sweep speed"), type: "number", min: 0, max: 2, step: 0.01, default: 0.15,
              unit: "/s", hint: qsTr("Sweeps per second. 0 stops the band.") },
            { key: "sweepUp", label: qsTr("Sweep upwards"), type: "bool", default: false,
              hint: qsTr("Moves the band up instead of down.") }
        ]
    },
    {
        id: "fade",
        title: qsTr("Fade"),
        description: qsTr("How long a letter leaves a ghost after it changes."),
        params: [
            { key: "burnIn", label: qsTr("Ghost amount"), type: "number", min: 0, max: 1, step: 0.01, default: 0.3,
              hint: qsTr("0 turns the ghost off.") },
            { key: "fadeDuration", label: qsTr("Fade duration"), type: "number", min: 0, max: 5, step: 0.05, default: 0,
              unit: "s", hint: qsTr("0 means automatic, from the ghost amount.") },
            { key: "fadeIntensity", label: qsTr("Ghost brightness"), type: "number", min: 0, max: 1, step: 0.01, default: 1,
              hint: qsTr("How bright the ghost is.") },
            { key: "fadeCurve", label: qsTr("Fade curve"), type: "number", min: 0.25, max: 4, step: 0.05, default: 1,
              hint: qsTr("1 is linear; above 1 the ghost lingers and then drops.") }
        ]
    },
    {
        id: "motion",
        title: qsTr("Noise and motion"),
        description: qsTr("Static, flicker, sync problems and jitter."),
        params: [
            { key: "staticNoise", label: qsTr("Static"), type: "number", min: 0, max: 1, step: 0.01, default: 0.1,
              hint: qsTr("Amount of static noise.") },
            { key: "flickering", label: qsTr("Flicker"), type: "number", min: 0, max: 1, step: 0.01, default: 0.1,
              hint: qsTr("Brightness flicker.") },
            { key: "horizontalSync", label: qsTr("Horizontal sync"), type: "number", min: 0, max: 1, step: 0.01, default: 0.1,
              hint: qsTr("Horizontal instability of the picture.") },
            { key: "jitter", label: qsTr("Jitter"), type: "number", min: 0, max: 1, step: 0.01, default: 0.2,
              hint: qsTr("Small random displacement of the text.") }
        ]
    },
    {
        id: "text",
        title: qsTr("Text"),
        description: qsTr("Spacing and the cursor."),
        params: [
            { key: "fontWidth", label: qsTr("Character width"), type: "number", min: 0.1, max: 4, step: 0.01, default: 1,
              hint: qsTr("Multiplier of the font's natural width.") },
            { key: "lineSpacing", label: qsTr("Line height"), type: "number", min: -4, max: 40, step: 0.05, default: 0.1,
              unit: "px", hint: qsTr("Extra space between text lines.") },
            { key: "blinkingCursor", label: qsTr("Blinking cursor"), type: "bool", default: false,
              hint: qsTr("Whether the cursor blinks.") }
        ]
    }
];

if (typeof module !== "undefined") {
    module.exports = { SECTIONS: SECTIONS };
}
