/*
 * Setup page: install Barbar Companion with Fabric.
 * Direct links: /setup/#download  /setup/#install
 *
 * The download shows a version picker built from setup.companion.versions in
 * content.js (one { minecraft, url } per supported Minecraft version). Each url
 * must be a GitHub release asset (.jar); anything else is ignored. With no valid
 * version the page says the download is coming soon. No link is ever guessed.
 */
(function () {
  "use strict";
  var B = window.Barbar, esc = B.esc;
  var CO = (B.content.setup && B.content.setup.companion) || {};
  var name = B.isSet(CO.name) ? CO.name : "Barbar Setup";
  var GH_ASSET = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/releases\/(?:latest\/download|download\/[^/?#]+)\/[^/?#]+\.jar$/i;

  // Supported versions: each { minecraft, url } whose url is a GitHub release asset.
  var versions = (Array.isArray(CO.versions) ? CO.versions : [])
    .filter(function (v) { return v && typeof v.url === "string" && GH_ASSET.test(v.url.trim()); })
    .map(function (v) { return { minecraft: String(v.minecraft), url: v.url.trim() }; });

  var body = document.getElementById("download-body");
  var titleEl = document.getElementById("download-title");

  if (!versions.length) {
    body.innerHTML = "<p>The download for " + esc(name) + " is coming soon. Check back here later.</p>";
    B.focusHashTarget();
    return;
  }

  // "Beta" badge next to the heading.
  if (CO.beta && titleEl && !titleEl.querySelector(".badge")) {
    titleEl.insertAdjacentHTML("beforeend", ' <span class="badge badge-beta">Beta</span>');
  }

  function fileName(url) { return decodeURIComponent(url.split("/").pop()); }

  var intro = CO.beta
    ? "<p>" + esc(name) + " is in beta. Choose your Minecraft version, then download the matching file.</p>"
    : "<p>Choose your Minecraft version, then download the matching " + esc(name) + " file.</p>";

  var options = versions.map(function (v, i) {
    return '<option value="' + i + '">Minecraft ' + esc(v.minecraft) + "</option>";
  }).join("");

  body.innerHTML = intro +
    '<p class="field version-field">' +
      '<label for="setup-version">Minecraft version</label>' +
      '<select id="setup-version" class="version-select">' + options + "</select>" +
    "</p>" +
    '<p class="btn-row" id="setup-download"></p>' +
    '<p class="small muted" id="setup-file"></p>' +
    (B.isSet(CO.otherVersionsNote)
      ? '<p class="small muted other-versions">' + esc(CO.otherVersionsNote) + "</p>"
      : "");

  var select = document.getElementById("setup-version");
  var dlRow = document.getElementById("setup-download");
  var fileRow = document.getElementById("setup-file");

  function render(i) {
    var v = versions[i] || versions[0];
    dlRow.innerHTML = '<a class="btn btn-primary" href="' + esc(v.url) + '" rel="noopener noreferrer">' +
      "Download " + esc(name) + " for Minecraft " + esc(v.minecraft) + "</a>";
    fileRow.innerHTML = "File: <code>" + esc(fileName(v.url)) + "</code>";
  }

  select.addEventListener("change", function () { render(select.selectedIndex); });
  render(0);

  B.focusHashTarget();
})();
