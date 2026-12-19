/* Home page: launch countdown or featured event, status cards, server info and later events. */
(function () {
  "use strict";
  var B = window.Barbar, C = B.content, esc = B.esc;
  var server = C.server || {}, setup = C.setup || {}, rules = C.rules || {};
  var companion = setup.companion || {};

  var events = B.getEvents();
  var now = new Date();
  var upcoming = events.filter(function (e) { return B.eventEndMoment(e) > now; });
  var confirmed = Array.isArray(rules.confirmed) ? rules.confirmed : [];

  function status(id, html) { document.getElementById(id).innerHTML = html; }

  status("status-calendar", upcoming.length
    ? "Next: " + esc(upcoming[0].title)
    : '<span class="muted">' + (events.length ? "No upcoming dates" : "No dates announced yet") + "</span>");

  status("status-rules", confirmed.length
    ? "The rules of the server"
    : '<span class="muted">Rules coming soon</span>');

  status("status-setup", (Array.isArray(companion.versions) && companion.versions.some(function (v) { return v && v.url; })) || companion.downloadUrl
    ? "Download available"
    : '<span class="muted">Download coming soon</span>');


  /* Server info */
  function row(label, valueHtml) { return "<div><dt>" + esc(label) + "</dt><dd>" + valueHtml + "</dd></div>"; }
  var info = "";
  if (B.isSet(server.minecraftVersion)) {
    info += row("Minecraft", '<span class="value">' + esc(server.minecraftVersion) + "</span>" +
      (B.isSet(server.clientNote) ? '<span class="fact-note">' + esc(server.clientNote) + "</span>" : ""));
  }
  if (B.isSet(server.connectNote)) {
    info += row("Connecting", esc(server.connectNote) +
      (B.isSet(server.connectImage) ? '<img class="connect-shot" src="' + esc(server.connectImage) + '" alt="' + esc(server.connectImageAlt || "") + '" width="294" height="60" loading="lazy">' : "") +
      (B.isSet(server.connectFirstJoin) ? '<span class="fact-note">' + esc(server.connectFirstJoin) + "</span>" : "") +
      '<span class="fact-note"><a href="setup/">Install Barbar Companion</a></span>');
  }
  var staff = C.staff || {};
  if (B.isSet(staff.contact) || B.isSet(staff.important)) {
    info += row("Contacting staff",
      (B.isSet(staff.contact) ? esc(staff.contact) : "") +
      (B.isSet(staff.important) ? '<span class="staff-important"><strong>Important:</strong> ' + esc(staff.important) + "</span>" : ""));
  }
  if (B.isSet(server.voiceChatMod) || B.isSet(server.voiceChatNote)) {
    var vc = "";
    if (B.isSet(server.voiceChatMod)) {
      vc += '<span class="vc-mod">' +
        (B.isSet(server.voiceChatIcon) ? '<img class="vc-icon" src="' + esc(server.voiceChatIcon) + '" alt="" width="32" height="32">' : "") +
        "<span>Barbar uses <strong>" + esc(server.voiceChatMod) + "</strong>.</span></span>";
    }
    if (B.isSet(server.voiceChatNote)) vc += '<span class="fact-note">' + esc(server.voiceChatNote) + "</span>";
    if (B.isSet(server.voiceChatHelp)) vc += '<span class="fact-note">' + esc(server.voiceChatHelp) + "</span>";
    info += row("Voice chat", vc);
  }
  document.getElementById("glance").innerHTML = info;

  /* Main box: a countdown to the server launch, then (from launch) the current or next event. */
  var hero = document.getElementById("hero-event");
  var launchId = (C.calendar && C.calendar.launchEvent) || "server-start";
  var launch = events.filter(function (e) { return e.id === launchId && e.timed; })[0] || null;
  var timer = null;

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function renderCountdown() {
    hero.style.setProperty("--ev", launch.color);
    hero.classList.add("is-countdown");
    hero.innerHTML = '<p class="hero-event-label" id="hero-event-label">' + esc(launch.title) + " in</p>" +
      '<div class="countdown" role="timer" aria-live="off">' +
      [["days", "days"], ["hours", "hrs"], ["minutes", "min"], ["seconds", "sec"]].map(function (u) {
        return '<div class="cd-unit"><span class="cd-num" data-cd="' + u[0] + '">00</span><span class="cd-label"><span class="cd-long">' + u[0] +
          '</span><span class="cd-short" aria-hidden="true">' + u[1] + "</span></span></div>";
      }).join("") + "</div>" +
      '<p class="hero-event-when">' + esc(B.formatWhen(launch)) + "</p>" +
      '<a class="hero-event-link" href="calendar/?event=' + encodeURIComponent(launch.id) + '">View on the calendar →</a>';
    var cells = {};
    hero.querySelectorAll("[data-cd]").forEach(function (el) { cells[el.getAttribute("data-cd")] = el; });
    function tick() {
      var ms = launch.start - new Date();
      if (ms <= 0) { clearInterval(timer); timer = null; render(); return; }
      var t = Math.floor(ms / 1000);
      cells.days.textContent = Math.floor(t / 86400);
      cells.hours.textContent = pad(Math.floor(t / 3600) % 24);
      cells.minutes.textContent = pad(Math.floor(t / 60) % 60);
      cells.seconds.textContent = pad(t % 60);
    }
    tick();
    timer = setInterval(tick, 1000);
  }

  function renderFeatured(now, upcoming) {
    var today = B.todayKey();
    function isLive(e) { return (e.timed ? e.start <= now : e.dateKey <= today) && B.eventEndMoment(e) > now; }
    function daysUntil(e) { return Math.round((B.keyToDate(e.dateKey) - B.keyToDate(today)) / 864e5); }
    var featured = null, label = "";
    if (upcoming.length) {
      featured = upcoming[0];
      label = isLive(featured) ? "Happening now" : "Next event";
    } else if (events.length) {
      featured = events[events.length - 1];
      label = "Latest event";
    }
    hero.classList.remove("is-countdown");
    if (!featured) {
      hero.innerHTML = '<p class="hero-event-label" id="hero-event-label">Next event</p><p class="hero-event-title">Dates coming soon</p>';
      return;
    }
    var when = "";
    if (label === "Next event") {
      var d = daysUntil(featured);
      when = d <= 0 ? "Today" : d === 1 ? "Tomorrow" : "In " + d + " days";
    }
    hero.style.setProperty("--ev", featured.color);
    hero.innerHTML = '<p class="hero-event-label" id="hero-event-label">' + esc(label) +
      (when ? ' <span class="hero-event-count">· ' + esc(when) + "</span>" : "") + "</p>" +
      '<p class="hero-event-title">' + esc(featured.title) + "</p>" +
      '<p class="hero-event-when">' + esc(B.formatWhen(featured)) + "</p>" +
      (B.isSet(featured.description) ? '<p class="hero-event-desc">' + esc(featured.description) + "</p>" : "") +
      (featured.guide ? '<p class="hero-event-desc">' + B.guideButton(featured) + "</p>" : "") +
      '<a class="hero-event-link" href="calendar/?event=' + encodeURIComponent(featured.id) + '">View on the calendar →</a>';
  }

  /* Lower panel: before launch, the next three events; afterwards, the three after the featured one. */
  function renderList(list, title) {
    var panel = document.getElementById("next-panel"), next = document.getElementById("next-events");
    document.getElementById("next-title").textContent = title;
    panel.hidden = !list.length;
    document.querySelector(".home-lower").classList.toggle("is-single", !list.length);
    next.innerHTML = list.length ? '<ul class="event-list">' + list.map(function (e) {
      return '<li class="event cat-' + esc(e.category) + '" style="--ev:' + esc(e.color) + '"><h3><a href="calendar/?event=' + encodeURIComponent(e.id) + '">' +
        esc(e.title) + "</a>" + (e.timed ? "" : ' <span class="badge badge-pending">' + esc(B.tbaLabel(e)) + "</span>") + '</h3><p class="event-when">' + esc(B.formatWhen(e)) + "</p>" +
        (B.isSet(e.description) ? '<p class="event-meta">' + esc(e.description) + "</p>" : "") +
        (e.guide ? '<p class="event-meta">' + B.guideButton(e) + "</p>" : "") + "</li>";
    }).join("") + '</ul><p style="margin-top:1rem"><a href="calendar/">Full calendar →</a></p>' : "";
  }

  function render() {
    var now = new Date();
    var upcoming = events.filter(function (e) { return B.eventEndMoment(e) > now; });
    if (launch && launch.start > now) {
      renderCountdown();
      renderList(upcoming.slice(0, 3), "Coming up next");
    } else {
      renderFeatured(now, upcoming);
      renderList(upcoming.slice(1, 4), "After that");
    }
  }
  render();

  /* ---- Server changes ---- */
  (function () {
    var list = Array.isArray(C.changes) ? C.changes.filter(function (c) { return c && B.isSet(c.title); }) : [];
    if (!list.length) return;
    var fmt = function (key) {
      var d = B.keyToDate(key);
      return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    };
    document.getElementById("changes").innerHTML = list.map(function (c) {
      return '<li class="change"><p class="change-date">' + esc(fmt(c.date)) + "</p><h3>" + esc(c.title) + "</h3>" +
        (B.isSet(c.text) ? "<p>" + esc(c.text) + "</p>" : "") +
        (c.link && c.link.url ? '<p><a href="' + esc(c.link.url) + '">' + esc(c.link.label || "More") + "</a></p>" : "") + "</li>";
    }).join("");
    document.getElementById("changes-panel").hidden = false;
  })();
})();
