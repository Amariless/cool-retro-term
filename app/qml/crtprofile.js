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

// Reader and writer for the public CRT profile format (crt-profile, versions 1 and 2).
// The specification is in docs/profile-format.md. This file has no Qt dependencies, so
// it can be tested with plain node (see tests/crtprofile_test.js).
//
// Flat settings use the property names of ApplicationSettings, so they can be applied
// directly. Files use the names from the specification.

var FORMAT_NAME = "crt-profile";
var MAX_FORMAT_VERSION = 2;

var SCANLINE_TYPES = ["none", "scanline", "pixel", "subpixel", "modern"];
var FONT_SOURCES = ["bundled", "system"];

// Defaults, in the units of the specification. They are the values of the built-in
// "Default Amber" profile, which is the look the application starts with.
var DEFAULTS = {
    background: "#000000",
    text: "#ff8100",
    frame: "#cfcfcf",
    curvature: 0.2,
    cornerRadius: 0.1,
    margin: 0.3,
    windowOpacity: 1.0,
    brightness: 0.5,
    contrast: 0.8,
    ambientLight: 0.3,
    bloom: 0.6,
    saturation: 0.2,
    chroma: 0.2,
    rgbShift: 0.0,
    staticNoise: 0.1,
    flicker: 0.1,
    horizontalSync: 0.1,
    jitter: 0.2,
    burnIn: 0.3,
    frameSize: 0.1,
    frameShine: 0.3,
    font: { source: "bundled", name: "TERMINESS_SCALED" },
    fontWidth: 1.0,
    lineSpacing: 0.1,
    blinkingCursor: false,
    // Version 1 wrote the scanline type as "scanlines" and the sweep as "glow".
    scanlines: "none",
    glow: 0.2,
    // Version 2 groups lines and fade.
    lines: {
        type: "none",
        intensity: 1.0,
        spacing: 1.0,
        sweep: { intensity: 0.2, thickness: 120, speed: 0.15, direction: "down" }
    },
    fade: { duration: 0, intensity: 1.0, curve: 1.0 }
};

// Allowed ranges. Values outside them are clamped and reported as warnings.
var RANGES = {
    unit: [0, 1],
    fontWidth: [0.1, 4],
    lineSpacing: [-4, 40],
    linesSpacing: [0.5, 4],
    sweepThickness: [10, 400],
    sweepSpeed: [0, 2],
    fadeDuration: [0, 5],
    fadeCurve: [0.25, 4]
};

function clamp(value, range) {
    return Math.min(range[1], Math.max(range[0], value));
}

function isNumber(value) {
    return typeof value === "number" && isFinite(value);
}

function isColor(value) {
    return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
}

// Reads a number. Returns the default when missing, and records a warning when invalid.
function readNumber(value, fallback, range, path, warnings) {
    if (value === undefined)
        return fallback;
    if (!isNumber(value)) {
        warnings.push(path + " is not a number; default used");
        return fallback;
    }
    var clamped = clamp(value, range);
    if (clamped !== value)
        warnings.push(path + " clamped to " + clamped);
    return clamped;
}

function readColor(value, fallback, path, warnings) {
    if (value === undefined)
        return fallback;
    if (!isColor(value)) {
        warnings.push(path + " is not a #rrggbb colour; default used");
        return fallback;
    }
    return value;
}

function readBoolean(value, fallback) {
    return (typeof value === "boolean") ? value : fallback;
}

function readEnum(value, allowed, fallback, path, warnings) {
    if (value === undefined)
        return fallback;
    if (allowed.indexOf(value) < 0) {
        warnings.push(path + " has an unknown value; default used");
        return fallback;
    }
    return value;
}

function readObject(value) {
    return (value !== null && typeof value === "object" && !Array.isArray(value)) ? value : {};
}

// Parses a parsed JSON object. Returns { ok, error, warnings, settings }.
// settings holds flat ApplicationSettings names; unknown keys are ignored.
function parseProfile(data) {
    var warnings = [];
    if (data === null || typeof data !== "object" || Array.isArray(data))
        return { ok: false, error: "The file is not a JSON object.", warnings: warnings, settings: null };
    if (data.format !== FORMAT_NAME)
        return { ok: false, error: "The file is not a " + FORMAT_NAME + " profile.", warnings: warnings, settings: null };
    if (!isNumber(data.formatVersion) || data.formatVersion < 1)
        return { ok: false, error: "The formatVersion is missing or invalid.", warnings: warnings, settings: null };
    if (data.formatVersion > MAX_FORMAT_VERSION)
        return { ok: false, error: "The profile needs format version " + data.formatVersion + ", but this application reads up to " + MAX_FORMAT_VERSION + ".", warnings: warnings, settings: null };

    var p = readObject(data.parameters);
    var d = DEFAULTS;
    var font = readObject(p.font);
    var lines = readObject(p.lines);
    var sweep = readObject(lines.sweep);
    var fade = readObject(p.fade);

    // Version 1 has "scanlines" and "glow"; version 2 has "lines" and its sweep.
    var scanlineType = (lines.type !== undefined) ? lines.type : p.scanlines;
    var sweepIntensity = (sweep.intensity !== undefined) ? sweep.intensity : p.glow;

    var settings = {
        _backgroundColor: readColor(p.background, d.background, "background", warnings),
        _fontColor: readColor(p.text, d.text, "text", warnings),
        _frameColor: readColor(p.frame, d.frame, "frame", warnings),
        screenCurvature: readNumber(p.curvature, d.curvature, RANGES.unit, "curvature", warnings),
        _screenRadius: readNumber(p.cornerRadius, d.cornerRadius, RANGES.unit, "cornerRadius", warnings),
        _margin: readNumber(p.margin, d.margin, RANGES.unit, "margin", warnings),
        windowOpacity: readNumber(p.windowOpacity, d.windowOpacity, RANGES.unit, "windowOpacity", warnings),
        brightness: readNumber(p.brightness, d.brightness, RANGES.unit, "brightness", warnings),
        contrast: readNumber(p.contrast, d.contrast, RANGES.unit, "contrast", warnings),
        ambientLight: readNumber(p.ambientLight, d.ambientLight, RANGES.unit, "ambientLight", warnings),
        bloom: readNumber(p.bloom, d.bloom, RANGES.unit, "bloom", warnings),
        saturationColor: readNumber(p.saturation, d.saturation, RANGES.unit, "saturation", warnings),
        chromaColor: readNumber(p.chroma, d.chroma, RANGES.unit, "chroma", warnings),
        rgbShift: readNumber(p.rgbShift, d.rgbShift, RANGES.unit, "rgbShift", warnings),
        staticNoise: readNumber(p.staticNoise, d.staticNoise, RANGES.unit, "staticNoise", warnings),
        flickering: readNumber(p.flicker, d.flicker, RANGES.unit, "flicker", warnings),
        horizontalSync: readNumber(p.horizontalSync, d.horizontalSync, RANGES.unit, "horizontalSync", warnings),
        jitter: readNumber(p.jitter, d.jitter, RANGES.unit, "jitter", warnings),
        burnIn: readNumber(p.burnIn, d.burnIn, RANGES.unit, "burnIn", warnings),
        _frameSize: readNumber(p.frameSize, d.frameSize, RANGES.unit, "frameSize", warnings),
        _frameShininess: readNumber(p.frameShine, d.frameShine, RANGES.unit, "frameShine", warnings),
        fontName: (typeof font.name === "string") ? font.name : d.font.name,
        fontSource: FONT_SOURCES.indexOf(readEnum(font.source, FONT_SOURCES, d.font.source, "font.source", warnings)),
        fontWidth: readNumber(p.fontWidth, d.fontWidth, RANGES.fontWidth, "fontWidth", warnings),
        lineSpacing: readNumber(p.lineSpacing, d.lineSpacing, RANGES.lineSpacing, "lineSpacing", warnings),
        blinkingCursor: readBoolean(p.blinkingCursor, d.blinkingCursor),
        rasterization: SCANLINE_TYPES.indexOf(readEnum(scanlineType, SCANLINE_TYPES, d.lines.type, "lines.type", warnings)),
        glowingLine: readNumber(sweepIntensity, d.lines.sweep.intensity, RANGES.unit, "lines.sweep.intensity", warnings),
        scanlineIntensity: readNumber(lines.intensity, d.lines.intensity, RANGES.unit, "lines.intensity", warnings),
        scanlineSpacing: readNumber(lines.spacing, d.lines.spacing, RANGES.linesSpacing, "lines.spacing", warnings),
        sweepThickness: readNumber(sweep.thickness, d.lines.sweep.thickness, RANGES.sweepThickness, "lines.sweep.thickness", warnings),
        sweepSpeed: readNumber(sweep.speed, d.lines.sweep.speed, RANGES.sweepSpeed, "lines.sweep.speed", warnings),
        sweepUp: readEnum(sweep.direction, ["down", "up"], d.lines.sweep.direction, "lines.sweep.direction", warnings) === "up",
        fadeDuration: readNumber(fade.duration, d.fade.duration, RANGES.fadeDuration, "fade.duration", warnings),
        fadeIntensity: readNumber(fade.intensity, d.fade.intensity, RANGES.unit, "fade.intensity", warnings),
        fadeCurve: readNumber(fade.curve, d.fade.curve, RANGES.fadeCurve, "fade.curve", warnings)
    };

    return { ok: true, error: "", warnings: warnings, settings: settings, formatVersion: data.formatVersion };
}

// Builds a version 2 file object from flat settings (ApplicationSettings names).
function buildProfile(name, description, s) {
    var typeIndex = s.rasterization;
    return {
        format: FORMAT_NAME,
        formatVersion: MAX_FORMAT_VERSION,
        name: name,
        description: description || "",
        parameters: {
            background: s._backgroundColor,
            text: s._fontColor,
            frame: s._frameColor,
            curvature: s.screenCurvature,
            cornerRadius: s._screenRadius,
            margin: s._margin,
            windowOpacity: s.windowOpacity,
            brightness: s.brightness,
            contrast: s.contrast,
            ambientLight: s.ambientLight,
            bloom: s.bloom,
            saturation: s.saturationColor,
            chroma: s.chromaColor,
            rgbShift: s.rgbShift,
            staticNoise: s.staticNoise,
            flicker: s.flickering,
            horizontalSync: s.horizontalSync,
            jitter: s.jitter,
            burnIn: s.burnIn,
            frameSize: s._frameSize,
            frameShine: s._frameShininess,
            font: { source: FONT_SOURCES[s.fontSource] || "bundled", name: s.fontName },
            fontWidth: s.fontWidth,
            lineSpacing: s.lineSpacing,
            blinkingCursor: s.blinkingCursor,
            lines: {
                type: SCANLINE_TYPES[typeIndex] || "scanline",
                intensity: s.scanlineIntensity,
                spacing: s.scanlineSpacing,
                sweep: {
                    intensity: s.glowingLine,
                    thickness: s.sweepThickness,
                    speed: s.sweepSpeed,
                    direction: s.sweepUp ? "up" : "down"
                }
            },
            fade: {
                duration: s.fadeDuration,
                intensity: s.fadeIntensity,
                curve: s.fadeCurve
            }
        }
    };
}

if (typeof module !== "undefined") {
    module.exports = {
        FORMAT_NAME: FORMAT_NAME,
        MAX_FORMAT_VERSION: MAX_FORMAT_VERSION,
        DEFAULTS: DEFAULTS,
        parseProfile: parseProfile,
        buildProfile: buildProfile
    };
}
