/*
 * Calendar page. One grid shows every day of the act (content.calendar.activeDays,
 * inside content.calendar.months), week by week, across month boundaries. Each
 * month is marked with its name on its first day and its own tint. Buttons,
 * keyboard and URLs are all clamped to that range.
 *
 * Direct links (handy for the Minecraft mod):
 *   /calendar/                     the whole act, first event day selected
 *   /calendar/?month=2027-01       a month's first event day selected (clamped)
 *   /calendar/?day=2026-12-20      a specific day selected (clamped)
 *   /calendar/?event=<event-id>    jump to an event and highlight it
 */
(function () {
  "use strict";
  var B = window.Barbar, C = B.content, esc = B.esc;
  var CAL = C.calendar || {};
  var events = B.getEvents();
  var todayK = B.todayKey();

  /* ---- Allowed months ---- */
  var MONTH_RE = /^(\d{4})-(0[1-9]|1[0-2])$/;
  var months = (Array.isArray(CAL.months) ? CAL.months : []).filter(function (m) { return MONTH_RE.test(m); }).sort();
  if (!months.length) { // fall back to the months that have events, else the current month
    events.forEach(function (e) { var m = e.dateKey.slice(0, 7); if (months.indexOf(m) < 0) months.push(m); });
    if (!months.length) months.push(todayK.slice(0, 7));
    months.sort();
  }
  function monthStart(m) { var p = m.split("-").map(Number); return new Date(p[0], p[1] - 1, 1); }
  function monthEnd(m) { var p = m.split("-").map(Number); return new Date(p[0], p[1], 0); }
  function monthOf(d) { return B.ymd(d).slice(0, 7); }
  var minDate = monthStart(months[0]);
  var maxDate = monthEnd(months[months.length - 1]);
  // Optional narrower window of selectable days inside those months.
  var DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
  var active = CAL.activeDays || {};
  if (DAY_RE.test(active.start || "") && B.keyToDate(active.start) > minDate) minDate = B.keyToDate(active.start);
  if (DAY_RE.test(active.end || "") && B.keyToDate(active.end) < maxDate) maxDate = B.keyToDate(active.end);
  function inRange(d) { return months.indexOf(monthOf(d)) >= 0 && d >= minDate && d <= maxDate; }
  function clampDate(d) {
    if (inRange(d)) return d;
    if (d < minDate) return minDate;
    if (d > maxDate) return maxDate;
    // Gap between non-consecutive months: snap to the nearest allowed month start.
    var m = monthOf(d);
    for (var i = 0; i < months.length; i++) if (months[i] > m) return monthStart(months[i]);
    return maxDate;
  }
  var defaultMonth = months.indexOf(CAL.defaultMonth) >= 0 ? CAL.defaultMonth : months[0];

  /* ---- Index events by home-zone day ---- */
  // byDay: every event on a day (the day panel, screen readers). In the grid, one-day events fill the
  // cell (cellByDay) and multi-day events get a block at the bottom of each of their days (spanByDay).
  var byDay = {}, cellByDay = {}, spanByDay = {};
  function isSpan(ev) { return ev.endKey !== ev.dateKey; }
  events.forEach(function (ev) {
    var d = B.keyToDate(ev.dateKey), stop = B.keyToDate(ev.endKey);
    for (var i = 0; d <= stop && i < 366; i++) {
      var k = B.ymd(d);
      (byDay[k] = byDay[k] || []).push(ev);
      if (isSpan(ev)) (spanByDay[k] = spanByDay[k] || []).push(ev);
      else (cellByDay[k] = cellByDay[k] || []).push(ev);
      d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
    }
  });
  var MAX_BARS = 2;
  // Dark text on light event colors, light text on dark ones.
  function inkFor(hex) {
    var h = hex.replace("#", ""); if (h.length === 3) h = h.replace(/./g, "$&$&");
    var n = parseInt(h, 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
    return (0.299 * r + 0.587 * g + 0.114 * b) > 140 ? "#14130E" : "#FFFFFF";
  }
  /** Spoken description of a multi-day event on one of its days. */
  function spanSpoken(ev, k) {
    if (k === ev.dateKey) return ev.title + (ev.timed ? " starts at " + B.clock(ev.start) : " starts");
    if (k === ev.endKey) return ev.title + (ev.timed && ev.end ? " ends at " + B.clock(ev.end) : " ends");
    return ev.title + " continues";
  }
  /** Bar times are short: whole hours drop ":00" ("12 AM"), so "Starts 12 AM" fits a cell. */
  function barClock(d, short) { return B.clock(d, short).replace(/:00(?=\s?[AaPp])/, ""); }
  /** The block for one multi-day event in one cell: its start time on the first day, its end time on the last. */
  function spanBar(ev, k, i) {
    var first = k === ev.dateKey, last = k === ev.endKey;
    var full, short;
    if (first) { full = ev.timed ? "Starts " + barClock(ev.start) : ev.title; short = ev.timed ? barClock(ev.start, true) : ""; }
    else if (last) { full = ev.timed && ev.end ? "Ends " + barClock(ev.end) : ""; short = ev.timed && ev.end ? "–" + barClock(ev.end, true) : ""; }
    else { full = ev.title; short = ""; }
    var cls = "cal-span";
    return '<span class="' + cls + '" aria-hidden="true" style="--ev:' + esc(ev.color) + ";--ink:" + inkFor(ev.color) + ";--i:" + i + '">' +
      '<span class="t-full">' + esc(full) + '</span><span class="t-short">' + esc(short) + "</span></span>";
  }

  /* ---- Locale-aware week start ---- */
  var weekStart = 0; // 0 = Sunday
  try {
    var loc = new Intl.Locale(navigator.language || "en-US");
    var info = loc.getWeekInfo ? loc.getWeekInfo() : loc.weekInfo;
    if (info && info.firstDay) weekStart = info.firstDay % 7;
  } catch (e) { /* default Sunday */ }

  var fmtMonth = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" });
  var fmtMonShort = new Intl.DateTimeFormat(undefined, { month: "short" });
  var fmtMonLong = new Intl.DateTimeFormat(undefined, { month: "long" });
  var fmtWdShort = new Intl.DateTimeFormat(undefined, { weekday: "short" });
  var fmtWdLong = new Intl.DateTimeFormat(undefined, { weekday: "long" });

  var el = {
    month: document.getElementById("cal-month"),
    body: document.getElementById("cal-body"),
    weekdays: document.getElementById("cal-weekdays"),
    todayBtn: document.getElementById("cal-today"),
    acts: document.getElementById("cal-acts"),
    monthLegend: document.getElementById("cal-month-legend"),
    dayTitle: document.getElementById("day-title"),
    dayEvents: document.getElementById("day-events"),
    upcoming: document.getElementById("upcoming"),
    past: document.getElementById("past"),
    togglePast: document.getElementById("toggle-past"),
    notice: document.getElementById("cal-notice"),
    adjust: document.getElementById("cal-adjust"),
    range: document.getElementById("cal-range")
  };

  /* ---- Initial state from URL (clamped) ---- */
  var params = new URLSearchParams(location.search);
  var highlightId = null;
  var adjustMsg = "";
  function parseYmd(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || "");
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    return d.getMonth() === +m[2] - 1 ? d : null;
  }
  function defaultSelection(m) {
    var t = B.keyToDate(todayK);
    if (monthOf(t) === m && inRange(t)) return t;
    var first = events.filter(function (e) { return e.dateKey.slice(0, 7) === m; })[0];
    return clampDate(first ? B.keyToDate(first.dateKey) : monthStart(m));
  }
  var fmtRangeDay = new Intl.DateTimeFormat(undefined, { month: "long", day: "numeric", year: "numeric" });
  var rangeText = fmtRangeDay.format(minDate) + " – " + fmtRangeDay.format(maxDate);
  var selected = defaultSelection(defaultMonth);

  if (params.has("event")) {
    var evMatch = events.filter(function (e) { return e.id === params.get("event"); })[0];
    if (evMatch) { selected = clampDate(B.keyToDate(evMatch.dateKey)); highlightId = evMatch.id; }
    else adjustMsg = "That event couldn't be found, so the calendar opened at its default month.";
  } else if (params.has("day")) {
    var d = parseYmd(params.get("day"));
    if (!d) adjustMsg = "That date wasn't recognized, so the calendar opened at its default month.";
    else if (!inRange(d)) { selected = clampDate(d); adjustMsg = "The calendar only covers " + rangeText + ", so it's showing the nearest available date."; }
    else selected = d;
  } else if (params.has("month")) {
    var mp = params.get("month");
    if (!MONTH_RE.test(mp)) adjustMsg = "That month wasn't recognized, so the calendar opened at its default month.";
    else if (months.indexOf(mp) < 0) { var c = clampDate(monthStart(mp)); selected = defaultSelection(monthOf(c)); adjustMsg = "The calendar only covers " + rangeText + ", so it's showing the nearest available month."; }
    else selected = defaultSelection(mp);
  }

  /* ---- Notices ---- */
  el.range.textContent = rangeText;
  var tbaNote = "Events marked <strong>Time TBA</strong> have a confirmed date but not time; the time will be announced once it is known." +
    (events.some(function (e) { return e.tentative; }) ? " <strong>Time TBD</strong> means the time hasn't been decided yet." : "");
  el.notice.innerHTML = events.length
    ? '<div class="notice notice-info"><p>' + tbaNote + "</p></div>"
    : B.emptyState("clock", "No schedule configured yet",
        "Staff haven't added any events to the calendar. Events will appear here as soon as they're announced.",
        "calendar.events", 2) + '<div style="height:1.5rem"></div>';
  if (adjustMsg) el.adjust.innerHTML = '<div class="notice">' + B.icon("warn") + "<p>" + esc(adjustMsg) + "</p></div>";

  /* ---- Legend: only categories actually used (hidden if there's just one) ---- */
  var usedCats = [];
  events.forEach(function (e) { if (usedCats.indexOf(e.category) < 0) usedCats.push(e.category); });
  var multiCat = usedCats.length > 1;
  var legend = document.getElementById("cal-legend");
  if (multiCat) {
    legend.hidden = false;
    legend.innerHTML = usedCats.map(function (c) {
      return '<li><span class="cal-dot cat-' + esc(c) + '" aria-hidden="true"></span>' + esc(c.charAt(0).toUpperCase() + c.slice(1)) + "</li>";
    }).join("");
  }

  /* ---- Rendering helpers ---- */
  // withId: only the day panel carries ids (deep-link target); lists don't, to keep ids unique.
  function eventHtml(ev, headingTag, withId) {
    var meta = multiCat ? [ev.category.charAt(0).toUpperCase() + ev.category.slice(1)] : [];
    if (B.isSet(ev.location)) meta.push(ev.location);
    var h = headingTag || "h3";
    return '<li class="event cat-' + esc(ev.category) + (ev.id === highlightId ? " is-highlighted" : "") + '" style="--ev:' + esc(ev.color) + '"' + (withId ? ' id="event-' + esc(ev.id) + '"' : "") + ">" +
      "<" + h + ">" + esc(ev.title) + (ev.timed ? "" : ' <span class="badge badge-pending">' + esc(B.tbaLabel(ev)) + "</span>") + "</" + h + ">" +
      '<p class="event-when">' + esc(B.formatWhen(ev)) + "</p>" +
      (meta.length ? '<p class="event-meta">' + esc(meta.join(" · ")) + "</p>" : "") +
      (B.isSet(ev.description) ? '<p class="event-desc">' + esc(ev.description) + "</p>" : "") +
      (B.isSet(ev.note) ? '<p class="event-meta small">' + esc(ev.note) + "</p>" : "") +
      B.signupLines(ev).map(function (l) { return '<p class="event-desc">' + esc(l) + "</p>"; }).join("") +
      '<div class="btn-row">' + B.signupButton(ev, "btn-small") + B.guideButton(ev) +
      '<button type="button" class="btn btn-small" data-ics="' + esc(ev.id) + '">Add to my calendar<span class="visually-hidden">: ' + esc(ev.title) + " (.ics file)</span></button>" +
      '<button type="button" class="btn btn-small" data-copy="' + esc(ev.id) + '">Copy link<span class="visually-hidden"> to ' + esc(ev.title) + "</span></button>" +
      "</div></li>";
  }

  function groupedList(list, emptyHtml) {
    if (!list.length) return emptyHtml;
    var groups = [], last = null;
    list.forEach(function (ev) {
      if (ev.dateKey !== last) { groups.push({ key: ev.dateKey, items: [] }); last = ev.dateKey; }
      groups[groups.length - 1].items.push(ev);
    });
    return groups.map(function (g) {
      return '<div class="event-date-group"><h3 class="group-date">' + esc(B.fmtDay.format(B.keyToDate(g.key))) + '</h3><ul class="event-list">' +
        g.items.map(function (ev) { return eventHtml(ev, "h4"); }).join("") + "</ul></div>";
    }).join("");
  }

  /* ---- Title, act buttons and month key ---- */
  if (B.isSet(CAL.title)) el.month.textContent = CAL.title;
  var acts = Array.isArray(CAL.acts) && CAL.acts.length ? CAL.acts : [{ name: "Act I" }];
  el.acts.innerHTML = acts.map(function (a) {
    var off = !!a.comingSoon;
    return '<button type="button" class="btn btn-small cal-month-btn cal-act' + (off ? " is-unavailable" : "") + '"' +
      (off ? ' disabled aria-pressed="false"' : ' aria-pressed="true"') + ">" + esc(a.name) +
      (off ? '<span class="visually-hidden"> (not available yet)</span>' : "") + "</button>";
  }).join("");
  // Months shown, in order; each gets its own tint (m0, m1, ...).
  var shownMonths = months.filter(function (m) { return monthEnd(m) >= minDate && monthStart(m) <= maxDate; });
  function monthClass(d) { var i = shownMonths.indexOf(monthOf(d)); return " m" + (i < 0 ? 0 : i % 2); }
  el.monthLegend.innerHTML = shownMonths.length > 1 ? shownMonths.map(function (m, i) {
    return '<li><span class="cal-swatch m' + (i % 2) + '" aria-hidden="true"></span>' + esc(fmtMonth.format(monthStart(m))) + "</li>";
  }).join("") : "";

  /* ---- Month grid ---- */
  var wd = "";
  for (var i = 0; i < 7; i++) {
    var ref = new Date(2023, 0, 1 + ((weekStart + i) % 7)); // 2023-01-01 was a Sunday
    wd += '<th scope="col"><abbr title="' + esc(fmtWdLong.format(ref)) + '" style="text-decoration:none">' + esc(fmtWdShort.format(ref)) + "</abbr></th>";
  }
  el.weekdays.innerHTML = wd;

  function renderGrid() {
    var t = B.keyToDate(todayK);
    el.todayBtn.hidden = !inRange(t);

    // Whole weeks from the week holding the first day to the week holding the last.
    var lead = (minDate.getDay() - weekStart + 7) % 7;
    var cur = new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate() - lead);
    var totalDays = Math.round((maxDate - cur) / 864e5) + 1;
    var rows = Math.ceil(totalDays / 7);
    var html = "";
    for (var w = 0; w < rows; w++) {
      html += "<tr>";
      for (var d = 0; d < 7; d++) {
        var k = B.ymd(cur);
        if (!inRange(cur)) {
          html += '<td><span class="cal-day is-disabled" aria-hidden="true"></span></td>';
        } else {
          var all = byDay[k] || [], evs = cellByDay[k] || [], spans = (spanByDay[k] || []).slice(0, MAX_BARS);
          var isSel = k === B.ymd(selected);
          var isPast = k < todayK; // passed days are drawn darker
          var tdCls = [spans.length ? "has-span" : "", isPast ? "is-past" : ""].filter(Boolean).join(" ");
          var monthStartCell = cur.getDate() === 1 || cur.getTime() === minDate.getTime();
          var cls = "cal-day" + monthClass(cur) + (monthStartCell ? " is-month-start" : "") + (k === todayK ? " is-today" : "") + (evs.length ? " has-events" : "") + (spans.length ? " has-span" : "");
          var label = B.fmtDay.format(cur) + (k === todayK ? ", today" : isPast ? ", passed" : "") + ", " +
            (all.length ? all.map(function (e) { return isSpan(e) ? spanSpoken(e, k) : e.title + (e.timed ? " at " + B.formatTime(e) : " (" + B.tbaLabel(e).toLowerCase() + ")"); }).join(", ") : "no events");
          var title = evs.length ? '<span class="cal-ev-title' + (/\S{11}/.test(evs[0].title) ? " is-long" : "") + '">' + esc(evs[0].title) + (evs.length > 1 ? " +" + (evs.length - 1) : "") + "</span>" +
            '<span class="cal-ev-time"><span class="t-full">' + esc(B.formatTime(evs[0])) + '</span><span class="t-short">' + esc(B.formatTimeShort(evs[0])) + "</span></span>" : "";
          // Accessible name comes from visually hidden text (not aria-label), so it always
          // contains what sighted users see.
          var style = (evs.length ? "--ev:" + esc(evs[0].color) + ";" : "") + (spans.length ? "--spans:" + spans.length : "");
          html += '<td' + (tdCls ? ' class="' + tdCls + '"' : "") + '><button type="button" class="' + cls + '"' + (style ? ' style="' + style + '"' : "") + ' data-date="' + k + '" aria-pressed="' + isSel + '" tabindex="' + (isSel ? 0 : -1) +
            '"><span class="visually-hidden">' + esc(label) + '</span><span class="cal-num" aria-hidden="true">' + (monthStartCell ? '<span class="cal-mon">' + esc(fmtMonShort.format(cur)) + "</span> " : "") + cur.getDate() + "</span>" +
            (evs.length ? '<span class="cal-ev" aria-hidden="true">' + title + "</span>" : "") +
            "</button>" + spans.map(function (ev, i) { return spanBar(ev, k, i); }).join("") + "</td>";
        }
        cur = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + 1);
      }
      html += "</tr>";
    }
    el.body.innerHTML = html;
    if (!el.body.querySelector('[tabindex="0"]')) {
      var fallback = el.body.querySelector(".cal-day:not(.is-disabled)");
      if (fallback) fallback.tabIndex = 0;
    }
  }

  function renderDay() {
    el.dayTitle.textContent = B.fmtDay.format(selected);
    var evs = byDay[B.ymd(selected)] || [];
    el.dayEvents.innerHTML = evs.length
      ? '<ul class="event-list">' + evs.map(function (e) { return eventHtml(e, "h3", true); }).join("") + "</ul>"
      : '<p class="muted">No events on this day.</p>';
  }

  function renderLists() {
    var now = new Date();
    var up = events.filter(function (e) { return B.eventEndMoment(e) > now; });
    var past = events.filter(function (e) { return B.eventEndMoment(e) <= now; }).reverse();
    el.upcoming.innerHTML = groupedList(up, events.length
      ? '<p class="muted">No upcoming events right now.</p>'
      : '<p class="muted">No events scheduled yet.</p>');
    el.past.innerHTML = '<h3 style="margin-top:1.5rem">Past events</h3>' + groupedList(past, '<p class="muted">No past events.</p>');
    el.togglePast.hidden = !past.length;
  }

  function syncUrl() {
    var q = new URLSearchParams();
    if (highlightId) q.set("event", highlightId);
    else q.set("day", B.ymd(selected));
    try { history.replaceState(null, "", location.pathname + "?" + q.toString() + location.hash); } catch (e) { /* file:// */ }
  }

  var live = document.createElement("div");
  live.className = "visually-hidden";
  live.setAttribute("role", "status");
  document.body.appendChild(live);
  function announce(msg) { live.textContent = ""; setTimeout(function () { live.textContent = msg; }, 50); }

  function select(date, opts) {
    opts = opts || {};
    var clamped = clampDate(B.startOfDay(date));
    if (clamped.getTime() !== B.startOfDay(date).getTime()) announce("The calendar only covers " + rangeText + ".");
    highlightId = null;
    if (el.adjust.firstChild) el.adjust.innerHTML = "";
    selected = clamped;
    renderGrid();
    renderDay();
    syncUrl();
    if (opts.focus) {
      var btn = el.body.querySelector('[data-date="' + B.ymd(selected) + '"]');
      if (btn) btn.focus();
    }
  }

  /* ---- Events ---- */
  el.todayBtn.addEventListener("click", function () { select(B.keyToDate(todayK), { focus: true }); });

  el.body.addEventListener("click", function (e) {
    var btn = e.target.closest("button.cal-day");
    if (btn) select(parseYmd(btn.getAttribute("data-date")), { focus: true });
  });

  el.body.addEventListener("keydown", function (e) {
    var btn = e.target.closest("button.cal-day");
    if (!btn) return;
    var d = parseYmd(btn.getAttribute("data-date"));
    var next = null;
    switch (e.key) {
      case "ArrowLeft": next = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1); break;
      case "ArrowRight": next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1); break;
      case "ArrowUp": next = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 7); break;
      case "ArrowDown": next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7); break;
      case "Home": next = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() - weekStart + 7) % 7)); break;
      case "End": next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (6 - ((d.getDay() - weekStart + 7) % 7))); break;
      default: return;
    }
    e.preventDefault();
    select(next, { focus: true });
  });

  el.togglePast.addEventListener("click", function () {
    var show = el.past.hidden;
    el.past.hidden = !show;
    el.togglePast.setAttribute("aria-pressed", String(show));
    el.togglePast.textContent = show ? "Hide past events" : "Show past events";
  });

  document.addEventListener("click", function (e) {
    var ics = e.target.closest("[data-ics]");
    var copy = e.target.closest("[data-copy]");
    var find = function (id) { return events.filter(function (x) { return x.id === id; })[0]; };
    if (ics) { var ev = find(ics.getAttribute("data-ics")); if (ev) B.downloadIcs(ev); }
    if (copy) {
      var url = location.origin + location.pathname + "?event=" + encodeURIComponent(copy.getAttribute("data-copy"));
      var done = function () { var old = copy.firstChild.textContent; copy.firstChild.textContent = "Link copied"; announce("Link copied"); setTimeout(function () { copy.firstChild.textContent = old; }, 1800); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(done, function () { window.prompt("Copy this link:", url); });
      else window.prompt("Copy this link:", url);
    }
  });

  /* ---- Go ---- */
  renderGrid();
  renderDay();
  renderLists();
  if (highlightId) {
    syncUrl();
    var target = el.dayEvents.querySelector("#event-" + CSS.escape(highlightId));
    if (target) { target.tabIndex = -1; target.scrollIntoView({ block: "center" }); target.focus({ preventScroll: true }); }
  } else if (params.has("day") || params.has("month") || params.has("event")) {
    syncUrl();
  }
})();
