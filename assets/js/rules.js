/*
 * Rules page. Direct links:
 *   /rules/#rule-<id>       a rule
 *   /rules/#penalties       penalties section
 *   /rules/#penalty-<id>    penalty for one rule
 *   /rules/#contact-staff   contacting staff (its own section)
 *   /rules/#banned          banned section
 *   /rules/#banned-<id>     one banned item
 *   /rules/#allowed         explicitly allowed section
 *   /rules/#allowed-<id>    one explicitly allowed item
 */
(function () {
  "use strict";
  var B = window.Barbar, esc = B.esc;
  var R = B.content.rules || {};
  var rules = Array.isArray(R.confirmed) ? R.confirmed : [];
  var P = R.penalties || null;

  function slug(rule, i) {
    return B.isSet(rule.id) ? String(rule.id).replace(/[^a-z0-9_-]/gi, "-").toLowerCase() : String(i + 1);
  }
  function penaltyFor(id) { return P && P.byRule ? P.byRule[id] : null; }

  /* ---- Meta line ---- */
  var meta = [];
  // Shown without the "-website" suffix; the stored value stays as the server uses it.
  if (B.isSet(R.version)) meta.push("Rules version " + String(R.version).replace(/-website$/i, ""));
  if (B.isSet(R.lastUpdated)) meta.push("last updated " + R.lastUpdated);
  document.getElementById("rules-meta").textContent = meta.join(" · ");

  /* ---- Intro ---- */
  document.getElementById("rules-status").innerHTML = rules.length
    ? '<div class="notice notice-info"><p>' + "By playing on Barbar - Act I you agree to follow the <strong>" +
      "rules</strong> below. Breaking a rule usually leads to the penalty listed for it.</p></div>"
    : "";

  /* ---- Rules ---- */
  document.getElementById("confirmed-rules").innerHTML = rules.length
    ? '<ol class="rule-list">' + rules.map(function (r, i) {
        var id = slug(r, i);
        return '<li class="rule" id="rule-' + esc(id) + '">' +
          "<h3>" + esc(r.title || "Untitled rule") +
          ' <a class="rule-anchor" href="#rule-' + esc(id) + '">#<span class="visually-hidden">Link to rule: ' + esc(r.title || "") + "</span></a></h3>" +
          "<p>" + esc(r.details || "") + (r.nonExhaustive ? " This list is not exhaustive." : "") + "</p>" +
          (B.isSet(r.allowed) ? '<p class="rule-allowed"><strong>Allowed:</strong> ' + esc(r.allowed) + "</p>" : "") +
          (penaltyFor(id) ? '<p class="rule-extra"><a href="#penalty-' + esc(id) + '">Penalty for this rule</a></p>' : "") +
          "</li>";
      }).join("") + "</ol>"
    : B.emptyState("book", "No rules yet", "The server rules will appear here.");

  /* ---- Penalties ---- */
  var pen = document.getElementById("penalties-body");
  if (!P) {
    document.getElementById("penalties").hidden = true;
  } else {
    var html = "";
    if (Array.isArray(P.principles) && P.principles.length) {
      html += "<h3>How penalties work</h3>" +
        '<ul class="principles">' + P.principles.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
      html += '<h3 style="margin-top:1.25rem">Penalties by rule</h3>';
    }
    html += '<ol class="penalty-list">' + rules.map(function (r, i) {
      var id = slug(r, i), p = penaltyFor(id);
      if (!p) return "";
      return '<li class="penalty" id="penalty-' + esc(id) + '"><h3><a href="#rule-' + esc(id) + '">Rule ' + (i + 1) + ": " + esc(r.title) + "</a></h3>" +
        (B.isSet(p.severity) ? '<p class="severity">Severity: ' + esc(p.severity) + "</p>" : "") +
        "<ol>" + (p.steps || []).map(function (st) { return "<li>" + esc(st) + "</li>"; }).join("") + "</ol>" +
        (B.isSet(p.note) ? '<p class="penalty-note">' + esc(p.note) + "</p>" : "") + "</li>";
    }).join("") + "</ol>";
    pen.innerHTML = html;
  }

  /* ---- Contacting staff ---- */
  var ST = B.content.staff || {};
  if (B.isSet(ST.contact) || B.isSet(ST.important)) {
    document.getElementById("contact-staff-body").innerHTML =
      (B.isSet(ST.contact) ? "<p>" + esc(ST.contact) + "</p>" : "") +
      (B.isSet(ST.important) ? '<div class="notice notice-important"><p><strong>Important:</strong> ' + esc(ST.important) + "</p></div>" : "");
  } else {
    document.getElementById("contact-staff").hidden = true;
  }

  /* ---- Banned / Explicitly allowed ---- */
  function itemList(sectionId, prefix, items, intro, note) {
    var list = Array.isArray(items) ? items.filter(function (x) { return x && B.isSet(x.title); }) : [];
    var section = document.getElementById(sectionId);
    if (!list.length) { section.hidden = true; return; }
    document.getElementById(sectionId + "-body").innerHTML =
      (intro ? "<p>" + intro + "</p>" : "") +
      '<ul class="ba-list ba-' + sectionId + '">' + list.map(function (x, i) {
        var id = prefix + "-" + slug(x, i);
        return '<li class="ba-item" id="' + esc(id) + '" tabindex="-1"><h3>' + esc(x.title) + "</h3>" +
          (B.isSet(x.text) ? "<p>" + esc(x.text) + "</p>" : "") +
          (Array.isArray(x.except) && x.except.length
            ? '<ul class="ba-except">' + x.except.map(function (e) { return "<li>" + esc(e) + "</li>"; }).join("") + "</ul>"
            : "") + "</li>";
      }).join("") + "</ul>" +
      (B.isSet(note) ? '<div class="notice notice-info ba-note"><p>' + esc(note) + "</p></div>" : "");
  }
  itemList("banned", "banned", R.banned, "These have been removed from Barbar - Act I, so you won't find them on the server.", R.bannedNote);
  itemList("allowed", "allowed", R.allowed, "Some things can be confusing. Everything listed here is explicitly allowed on the server.");

  B.focusHashTarget();
})();
