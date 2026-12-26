.pragma library

// What a tab shows for a title: the first two words, at most MAX_CHARS characters.
// When the title goes on, a few more characters are kept so the tab can fade them out.
var MAX_WORDS = 2;
var MAX_CHARS = 20;
var FADE_CHARS = 3;

function shorten(title) {
    var words = String(title === undefined || title === null ? "" : title).trim().split(/\s+/);
    var full = Array.from(words.join(" "));
    var kept = Math.min(Array.from(words.slice(0, MAX_WORDS).join(" ")).length, MAX_CHARS);
    if (full.length <= kept)
        return { text: full.join(""), faded: false };
    return { text: full.slice(0, kept + FADE_CHARS).join(""), faded: true };
}

if (typeof module !== "undefined")
    module.exports = { shorten: shorten };
