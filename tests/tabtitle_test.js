// Tests for app/qml/tabtitle.js. Run with: node tests/tabtitle_test.js
"use strict";
var assert = require("assert");
var fs = require("fs");
var path = require("path");
// ".pragma library" is QML syntax, so it is removed before node reads the file.
var source = fs.readFileSync(path.join(__dirname, "..", "app", "qml", "tabtitle.js"), "utf8").replace(".pragma library", "");
var m = { exports: {} };
new Function("module", source)(m);
var shorten = m.exports.shorten;

var cases = [
    ["", "", false],
    [undefined, "", false],
    ["fish", "fish", false],
    ["fish ~/Linux", "fish ~/Linux", false],
    ["  git   status  ", "git status", false],
    ["sudo pacman -Syu --noconfirm ~/Linux", "sudo pacman -S", true],
    // Two short words, then one more character: it still fades.
    ["ls -l a", "ls -l a", true],
    // Exactly 20 characters is not cut; 21 is.
    ["12345678901234567890", "12345678901234567890", false],
    ["123456789012345678901", "123456789012345678901", true],
    ["averyveryverylongprogramname --with --flags", "averyveryverylongprogra", true],
    // Characters outside the basic plane are never split.
    ["🎵🎵🎵🎵🎵🎵🎵🎵🎵🎵🎵🎵🎵🎵🎵🎵🎵🎵🎵🎵🎵🎵🎵🎵🎵", "🎵".repeat(23), true]
];
cases.forEach(function (c) {
    assert.deepStrictEqual(shorten(c[0]), { text: c[1], faded: c[2] }, String(c[0]));
});
console.log("ok - " + cases.length + " tab titles");
