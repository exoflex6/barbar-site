(function () {
  "use strict";
  var B = window.Barbar, target = document.getElementById("changes");
  if (!B || !target) return;
  var list = (Array.isArray(B.content.changes) ? B.content.changes : []).filter(function (c) { return c && B.isSet(c.title); });
  list.sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); });
  if (document.body.dataset.page === "home") list = list.slice(0, 3);
  target.innerHTML = list.map(function (c) {
    var date = B.keyToDate(c.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    var url = c.link && B.safeUrl(c.link.url);
    return '<li class="change"><p class="change-date">' + B.esc(date) + '</p><h3>' + B.esc(c.title) + '</h3>' +
      (B.isSet(c.text) ? '<p>' + B.esc(c.text) + '</p>' : '') +
      (url ? '<p><a href="' + B.esc(url) + '">' + B.esc(c.link.label || 'More') + '</a></p>' : '') + '</li>';
  }).join("");
  document.getElementById("changes-panel").hidden = false;
})();
