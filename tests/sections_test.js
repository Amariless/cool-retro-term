// Checks that config/sections.js is consistent with the rest of the application.
// Run with: node tests/sections_test.js
"use strict";
var assert = require("assert");
// In the application qsTr comes from Qt; here strings pass through unchanged.
global.qsTr = function (text) { return text; };
var fs = require("fs");
var path = require("path");
var root = path.join(__dirname, "..");
var sections = require(path.join(root, "app", "qml", "config", "sections.js")).SECTIONS;
var crt = require(path.join(root, "app", "qml", "crtprofile.js"));
var appSettingsQml = fs.readFileSync(path.join(root, "app", "qml", "ApplicationSettings.qml"), "utf8");

// Flat defaults of the profile format, keyed by ApplicationSettings names.
var flatDefaults = crt.parseProfile({ format: "crt-profile", formatVersion: 2, parameters: {} }).settings;

// Accessors declared in ApplicationSettings.qml: lines like  "key": { get: ...
var accessorKeys = [];
var re = /"([A-Za-z_][A-Za-z0-9_]*)": \{ get: function/g;
var m;
while ((m = re.exec(appSettingsQml)) !== null)
    accessorKeys.push(m[1]);

var tests = [];
function test(name, fn) { tests.push([name, fn]); }

var allParams = [];
sections.forEach(function (s) { s.params.forEach(function (p) { allParams.push(p); }); });

test("sections have unique ids and at least one parameter each", function () {
    var ids = sections.map(function (s) { return s.id; });
    assert.strictEqual(new Set(ids).size, ids.length, "duplicate section id");
    sections.forEach(function (s) {
        assert.ok(s.title && s.description, s.id + " needs a title and description");
        assert.ok(s.kind === "gallery" || s.params.length > 0, s.id + " has no parameters");
    });
});

test("parameter keys are unique", function () {
    var keys = allParams.map(function (p) { return p.key; });
    assert.strictEqual(new Set(keys).size, keys.length, "duplicate key");
});

test("every parameter is well formed", function () {
    allParams.forEach(function (p) {
        assert.ok(p.label, p.key + " needs a label");
        assert.ok(["number", "bool", "enum", "color"].indexOf(p.type) >= 0, p.key + " has an unknown type");
        if (p.type === "number") {
            assert.ok(p.min < p.max, p.key + ": min must be below max");
            assert.ok(p.step > 0, p.key + ": step must be positive");
            assert.ok(p.default >= p.min && p.default <= p.max, p.key + ": default outside range");
        }
        if (p.type === "enum") {
            assert.ok(p.options.length >= 2, p.key + ": needs at least two options");
            assert.ok(p.default >= 0 && p.default < p.options.length, p.key + ": default index outside options");
        }
        if (p.type === "color")
            assert.ok(/^#[0-9a-fA-F]{6}$/.test(p.default), p.key + ": default must be #rrggbb");
    });
});

test("every parameter can be exported in the profile format", function () {
    allParams.forEach(function (p) {
        assert.ok(p.key in flatDefaults, p.key + " is not part of the profile format");
    });
});

test("every parameter has an accessor in ApplicationSettings.qml", function () {
    allParams.forEach(function (p) {
        assert.ok(accessorKeys.indexOf(p.key) >= 0, p.key + " has no accessor in settingAccessors");
    });
});

test("parameter defaults match the profile format defaults", function () {
    allParams.forEach(function (p) {
        var expected = flatDefaults[p.key];
        if (typeof expected === "number")
            assert.ok(Math.abs(p.default - expected) < 1e-9, p.key + ": " + p.default + " != " + expected);
        else
            assert.strictEqual(p.default, expected, p.key);
    });
});

var failed = 0;
tests.forEach(function (t) {
    try { t[1](); console.log("ok   " + t[0]); }
    catch (e) { failed++; console.log("FAIL " + t[0] + "\n     " + e.message); }
});
console.log(failed === 0 ? "All " + tests.length + " section tests passed." : failed + " section test(s) failed.");
process.exit(failed === 0 ? 0 : 1);
