/*
 * Resources page: the Events section, one card per event that has a `guide` in content.js, styled like
 * the event cards on the calendar. Each card is at /resources/#<event id>; the calendar and home page
 * link to it with a "How <event> works" button.
 *
 * A guide is { lines: [...], commands: [{ command, text }] }, both optional. With no `lines` the card
 * uses the event's `intro` (the text Barbar Companion shows before joining); the first of those lines
 * is a one-line summary, the rest are listed under "How it works".
 */
(function () {
  "use strict";
  var B = window.Barbar, esc = B.esc;
  var raw = (B.content.calendar || {}).events || [];
  var list = document.getElementById("event-guides");
  if (!list) return;

  var cards = B.getEvents().filter(function (e) { return e.guide; }).map(function (ev) {
    var src = raw.filter(function (r) { return r && String(r.id || "").replace(/[^a-z0-9_-]/gi, "-") === ev.id; })[0] || {};
    var g = src.guide || {};
    var lines = (Array.isArray(g.lines) ? g.lines : Array.isArray(src.intro) ? src.intro : []).filter(B.isSet);
    var summary = !Array.isArray(g.lines) && lines.length > 1 ? lines.shift() : "";
    var commands = (Array.isArray(g.commands) ? g.commands : []).filter(function (c) { return c && B.isSet(c.command); });
    return '<li class="event guide-card cat-' + esc(ev.category) + '" style="--ev:' + esc(ev.color) + '" id="' + esc(ev.id) + '">' +
      "<h3>" + esc(ev.title) + "</h3>" +
      '<p class="event-when">' + esc(B.formatWhen(ev)) + (ev.timed ? " (Pacific time)" : "") + "</p>" +
      (summary ? '<p class="event-desc">' + esc(summary) + "</p>" : "") +
      (lines.length ? "<h4>How it works</h4><ul class=\"guide-list\">" + lines.map(function (l) { return "<li>" + esc(l) + "</li>"; }).join("") + "</ul>" : "") +
      (commands.length ? "<h4>Commands</h4><ul class=\"guide-list\">" + commands.map(function (c) {
        return "<li><code>" + esc(c.command) + "</code>" + (B.isSet(c.text) ? ": " + esc(c.text) : "") + "</li>";
      }).join("") + "</ul>" : "") +
      '<div class="btn-row"><a class="btn btn-small" href="../calendar/?event=' + encodeURIComponent(ev.id) + '">See it on the calendar</a></div></li>';
  });
  list.innerHTML = cards.length ? cards.join("") : '<li class="muted">No event guides yet.</li>';

  // The cards are added after load, so jump to a linked one (/resources/#soulhunt) now that it exists.
  if (location.hash) {
    var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) target.scrollIntoView();
  }
})();
