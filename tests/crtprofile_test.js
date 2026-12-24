// Tests for app/qml/crtprofile.js. Run with: node tests/crtprofile_test.js
"use strict";
var assert = require("assert");
var fs = require("fs");
var path = require("path");
var root = path.join(__dirname, "..");
var lib = require(path.join(root, "app", "qml", "crtprofile.js"));

function load(name) {
    return JSON.parse(fs.readFileSync(path.join(root, "profiles", name), "utf8"));
}

var tests = [];
function test(name, fn) { tests.push([name, fn]); }

test("version 1 examples parse without warnings", function () {
    ["amber-monitor.json", "green-television.json", "clean-monitor.json"].forEach(function (f) {
        var r = lib.parseProfile(load(f));
        assert.strictEqual(r.ok, true, f + ": " + r.error);
        assert.deepStrictEqual(r.warnings, [], f + " warnings");
        assert.strictEqual(r.formatVersion, 1);
    });
});

test("version 1 keys map to application settings", function () {
    var s = lib.parseProfile(load("amber-monitor.json")).settings;
    assert.strictEqual(s._fontColor, "#ff8100");
    assert.strictEqual(s.screenCurvature, 0.3);
    assert.strictEqual(s.rasterization, 1);      // "scanline"
    assert.strictEqual(s.glowingLine, 0.2);      // v1 "glow"
    assert.strictEqual(s.flickering, 0.1);       // v1 "flicker"
    assert.strictEqual(s.saturationColor, 0.25);
    assert.strictEqual(s.fontSource, 0);
    assert.strictEqual(s.sweepUp, false);
    assert.strictEqual(s.fadeCurve, 1.0);        // default when absent
});

test("version 1 green television uses modern scanlines and blinking cursor", function () {
    var s = lib.parseProfile(load("green-television.json")).settings;
    assert.strictEqual(s.rasterization, 4);
    assert.strictEqual(s.blinkingCursor, true);
    assert.strictEqual(s.lineSpacing, 1);
});

test("round trip: v1 -> settings -> v2 -> settings keeps every value", function () {
    var first = lib.parseProfile(load("green-television.json")).settings;
    var file = lib.buildProfile("x", "y", first);
    assert.strictEqual(file.formatVersion, 2);
    var again = lib.parseProfile(JSON.parse(JSON.stringify(file)));
    assert.strictEqual(again.ok, true, again.error);
    assert.deepStrictEqual(again.warnings, []);
    assert.deepStrictEqual(again.settings, first);
});

test("version 2 line and fade values are read", function () {
    var file = {
        format: "crt-profile", formatVersion: 2, name: "v2",
        parameters: {
            lines: { type: "pixel", intensity: 0.5, spacing: 2,
                     sweep: { intensity: 0.4, thickness: 200, speed: 0.5, direction: "up" } },
            fade: { duration: 1.2, intensity: 0.8, curve: 2 }
        }
    };
    var s = lib.parseProfile(file).settings;
    assert.strictEqual(s.rasterization, 2);
    assert.strictEqual(s.scanlineIntensity, 0.5);
    assert.strictEqual(s.scanlineSpacing, 2);
    assert.strictEqual(s.glowingLine, 0.4);
    assert.strictEqual(s.sweepThickness, 200);
    assert.strictEqual(s.sweepSpeed, 0.5);
    assert.strictEqual(s.sweepUp, true);
    assert.strictEqual(s.fadeDuration, 1.2);
    assert.strictEqual(s.fadeIntensity, 0.8);
    assert.strictEqual(s.fadeCurve, 2);
});

test("version 2 sweep intensity takes precedence over version 1 glow", function () {
    var file = { format: "crt-profile", formatVersion: 2,
                 parameters: { glow: 0.9, lines: { sweep: { intensity: 0.1 } } } };
    assert.strictEqual(lib.parseProfile(file).settings.glowingLine, 0.1);
});

test("future format version is refused", function () {
    var r = lib.parseProfile({ format: "crt-profile", formatVersion: 3, parameters: {} });
    assert.strictEqual(r.ok, false);
    assert.ok(/format version 3/.test(r.error));
});

test("wrong format name and non-objects are refused", function () {
    assert.strictEqual(lib.parseProfile({ format: "other", formatVersion: 1 }).ok, false);
    assert.strictEqual(lib.parseProfile([]).ok, false);
    assert.strictEqual(lib.parseProfile(null).ok, false);
    assert.strictEqual(lib.parseProfile({ format: "crt-profile" }).ok, false);
});

test("out-of-range values are clamped and reported", function () {
    var r = lib.parseProfile({ format: "crt-profile", formatVersion: 2,
        parameters: { curvature: 7, lines: { sweep: { speed: -1 } } } });
    assert.strictEqual(r.settings.screenCurvature, 1);
    assert.strictEqual(r.settings.sweepSpeed, 0);
    assert.strictEqual(r.warnings.length, 2);
});

test("unknown enums and bad colours fall back to defaults with a warning", function () {
    var r = lib.parseProfile({ format: "crt-profile", formatVersion: 2,
        parameters: { text: "amber", lines: { type: "hologram", sweep: { direction: "left" } } } });
    assert.strictEqual(r.settings._fontColor, lib.DEFAULTS.text);
    assert.strictEqual(r.settings.rasterization, 0);   // "none", the default
    assert.strictEqual(r.settings.sweepUp, false);
    assert.strictEqual(r.warnings.length, 3);
});

test("an empty parameters object gives the defaults", function () {
    var s = lib.parseProfile({ format: "crt-profile", formatVersion: 1 }).settings;
    assert.strictEqual(s.screenCurvature, 0.2);
    assert.strictEqual(s.scanlineSpacing, 1);
    assert.strictEqual(s.sweepThickness, 120);
});

var failed = 0;
tests.forEach(function (t) {
    try { t[1](); console.log("ok   " + t[0]); }
    catch (e) { failed++; console.log("FAIL " + t[0] + "\n     " + e.message); }
});
console.log(failed === 0 ? "All " + tests.length + " tests passed." : failed + " test(s) failed.");
process.exit(failed === 0 ? 0 : 1);
