// Tests for app/qml/config/versions.js. Run with: node tests/versions_test.js
"use strict";
var assert = require("assert");
var path = require("path");
var root = path.join(__dirname, "..");
var versions = require(path.join(root, "app", "qml", "config", "versions.js"));
var crt = require(path.join(root, "app", "qml", "crtprofile.js"));
// Strings pass through unchanged outside the application.
global.qsTr = function (text) { return text; };

var tests = [];
function test(name, fn) { tests.push([name, fn]); }

test("built-in ids are unique and named", function () {
    var ids = versions.BUILTIN_VERSIONS.map(function (v) { return v.id; });
    assert.strictEqual(new Set(ids).size, ids.length);
    versions.BUILTIN_VERSIONS.forEach(function (v) {
        assert.ok(v.name.length > 0, v.id);
        assert.strictEqual(v.builtin, true);
    });
});

test("every built-in version reads without warnings", function () {
    versions.BUILTIN_VERSIONS.forEach(function (v) {
        var r = crt.parseProfile(v.document);
        assert.strictEqual(r.ok, true, v.id + ": " + r.error);
        assert.deepStrictEqual(r.warnings, [], v.id + " warnings");
    });
});

test("Default Amber is the original preset", function () {
    var s = crt.parseProfile(versions.findVersion(versions.BUILTIN_VERSIONS, "default-amber").document).settings;
    assert.strictEqual(s._fontColor, "#ff8100");
    assert.strictEqual(s.rasterization, 0);
    assert.strictEqual(s.screenCurvature, 0.2);
    assert.strictEqual(s.fadeDuration, 0);
});

test("built-in versions differ in more than colour", function () {
    var seen = {};
    versions.BUILTIN_VERSIONS.forEach(function (v) {
        var p = v.document.parameters;
        seen["lines:" + p.lines.type] = true;
        seen["curve:" + p.curvature] = true;
        seen["fade:" + p.fade.duration] = true;
        seen["noise:" + p.staticNoise] = true;
        seen["frame:" + p.frameSize] = true;
    });
    // At least one distinct value per family across the set.
    assert.ok(Object.keys(seen).length >= 20, "only " + Object.keys(seen).length + " distinct values");
    var types = new Set(versions.BUILTIN_VERSIONS.map(function (v) { return v.document.parameters.lines.type; }));
    assert.ok(types.size >= 4, "line types: " + types.size);
});

test("built-in versions do not share the same parameters", function () {
    var texts = versions.BUILTIN_VERSIONS.map(function (v) { return JSON.stringify(v.document.parameters); });
    assert.strictEqual(new Set(texts).size, texts.length);
});

test("make, rename, remove keep user versions apart from built-ins", function () {
    var all = versions.allVersions([]);
    var u = versions.makeUserVersion("  My look  ", "note", versions.BUILTIN_VERSIONS[1].document, all);
    assert.strictEqual(u.name, "My look");
    assert.strictEqual(u.builtin, false);
    assert.strictEqual(u.document.name, "My look");
    var list = [u];
    list = versions.renameUserVersion(list, u.id, "Renamed");
    assert.strictEqual(list[0].name, "Renamed");
    assert.strictEqual(list[0].document.name, "Renamed");
    list = versions.removeUserVersion(list, u.id);
    assert.strictEqual(list.length, 0);
});

test("rename cannot change a built-in version", function () {
    var list = versions.renameUserVersion([], "default-amber", "Other");
    assert.strictEqual(list.length, 0);
    assert.strictEqual(versions.BUILTIN_VERSIONS[0].name, "Default Amber");
});

test("duplicate works from a built-in and gets a fresh id", function () {
    var all = versions.allVersions([]);
    var copy = versions.duplicateVersion(all, "colour-television");
    assert.strictEqual(copy.name, "Colour Television (copy)");
    assert.strictEqual(copy.builtin, false);
    assert.ok(all.every(function (v) { return v.id !== copy.id; }));
    var again = versions.duplicateVersion(all.concat([copy]), copy.id);
    assert.notStrictEqual(again.id, copy.id);
    assert.strictEqual(versions.duplicateVersion(all, "missing"), null);
});

test("display names translate built-ins and copies only", function () {
    var all = versions.allVersions([]);
    var copy = versions.duplicateVersion(all, "colour-television");
    assert.strictEqual(versions.displayName(copy), "Colour Television (copy)");
    assert.strictEqual(versions.displayName(versions.findVersion(all, "clean-lcd")), "Clean LCD");
    var mine = versions.makeUserVersion("My (copy) look", "", all[0].document, all);
    assert.strictEqual(versions.displayName(mine), "My (copy) look");
});

test("names are trimmed, limited and never empty", function () {
    assert.strictEqual(versions.trimmedName("   "), "Untitled");
    assert.strictEqual(versions.trimmedName(undefined), "Untitled");
    assert.strictEqual(versions.trimmedName("x".repeat(100)).length, versions.MAX_NAME_LENGTH);
});

test("stored user versions round-trip and bad entries are dropped", function () {
    var u = versions.makeUserVersion("Keep", "", versions.BUILTIN_VERSIONS[2].document, versions.allVersions([]));
    var text = versions.serializeUserVersions([u]);
    var back = versions.parseUserVersions(text);
    assert.strictEqual(back.length, 1);
    assert.strictEqual(back[0].name, "Keep");
    assert.deepStrictEqual(back[0].document, u.document);

    var mixed = JSON.stringify([
        { id: "a", name: "Good", document: { format: "crt-profile", formatVersion: 2, parameters: {} } },
        { id: "b", name: "Bad format", document: { format: "other" } },
        "not an object",
        null
    ]);
    var parsed = versions.parseUserVersions(mixed);
    assert.deepStrictEqual(parsed.map(function (v) { return v.id; }), ["a"]);
});

test("corrupt storage gives an empty list", function () {
    assert.deepStrictEqual(versions.parseUserVersions("{not json"), []);
    assert.deepStrictEqual(versions.parseUserVersions(""), []);
    assert.deepStrictEqual(versions.parseUserVersions("{\"a\":1}"), []);
});

test("the original profiles are built-in themes, once each", function () {
    var ids = versions.BUILTIN_VERSIONS.map(function (v) { return v.id; });
    ["commodore-64", "deep-blue", "monochrome-green", "apple-ii", "e-ink"].forEach(function (id) {
        assert.ok(ids.indexOf(id) >= 0, id + " is missing");
    });
    var names = versions.BUILTIN_VERSIONS.map(function (v) { return v.name; });
    assert.strictEqual(new Set(names).size, names.length, "two built-in themes share a name");
    assert.strictEqual(versions.BUILTIN_VERSIONS.length, 20);
});

test("duplicate copies the document it is given", function () {
    var all = versions.allVersions([]);
    var look = JSON.parse(JSON.stringify(all[0].document));
    look.parameters.text = "#123456";
    var copy = versions.duplicateVersion(all, "default-amber", look);
    assert.strictEqual(copy.document.parameters.text, "#123456");
    assert.strictEqual(versions.findVersion(all, "default-amber").document.parameters.text, "#ff8100");
});

test("theme overrides round-trip and bad entries are dropped", function () {
    var doc = versions.BUILTIN_VERSIONS[1].document;
    var text = versions.serializeThemeOverrides({ "amber-monitor": doc, broken: { format: "other" }, list: [1] });
    var back = versions.parseThemeOverrides(text);
    assert.deepStrictEqual(Object.keys(back), ["amber-monitor"]);
    assert.deepStrictEqual(back["amber-monitor"], doc);
    assert.deepStrictEqual(versions.parseThemeOverrides("{not json"), {});
    assert.deepStrictEqual(versions.parseThemeOverrides(""), {});
    assert.deepStrictEqual(versions.parseThemeOverrides("[]"), {});
});

test("two looks are the same when every setting is the same", function () {
    var a = crt.parseProfile(versions.BUILTIN_VERSIONS[0].document).settings;
    var b = crt.parseProfile(versions.BUILTIN_VERSIONS[0].document).settings;
    assert.ok(versions.sameSettings(a, b));
    b.contrast = 0.81;
    assert.ok(!versions.sameSettings(a, b));
    assert.ok(!versions.sameSettings(a, null));
});

var failed = 0;
tests.forEach(function (t) {
    try {
        t[1]();
        console.log("ok   " + t[0]);
    } catch (e) {
        failed++;
        console.log("FAIL " + t[0] + "\n     " + e.message);
    }
});
console.log(failed === 0 ? "All " + tests.length + " tests passed" : failed + " of " + tests.length + " failed");
process.exit(failed === 0 ? 0 : 1);
