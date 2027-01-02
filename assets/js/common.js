/* Shared helpers for the Barbar member hub. Content lives in content.js. */
(function () {
  "use strict";

  var C = window.BARBAR_CONTENT || {};

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function isSet(v) {
    if (v == null) return false;
    if (typeof v === "string") return v.trim() !== "";
    if (Array.isArray(v)) return v.length > 0;
    return true;
  }

  /** Only allow http(s) links from content; anything else is dropped. */
  function safeUrl(url) {
    if (typeof url !== "string") return null;
    var u = url.trim();
    return /^https?:\/\//i.test(u) ? u : null;
  }

  function editorHint(field) {
    if (!C.site || !C.site.showEditorHints || !field) return "";
    return '<span class="editor-hint">Editor: set <code>' + esc(field) +
      "</code> in <code>assets/js/content.js</code></span>";
  }

  /** Inline "Pending" marker for a single missing fact. */
  function pending(field, label) {
    return '<span class="pending"><span class="badge badge-pending">Pending</span> ' +
      esc(label || "Not confirmed yet") + "</span>" + editorHint(field);
  }

  /** Show a confirmed value, or a pending marker when missing. */
  function factOrPending(value, field, label) {
    return isSet(value) ? '<span class="value">' + esc(value) + "</span>" : pending(field, label);
  }

  /* ---- Pixel icons (8x8, inline SVG, no external files) ---- */
  var PAL = {
    G: "#6aaa3a", g: "#8fd14f", h: "#3f7a24", D: "#8a5d3b", d: "#5e3d26",
    S: "#8b8f99", s: "#5b5f69", W: "#ecedf0", K: "#1b1d22", Y: "#f5c542",
    y: "#b88a14", R: "#ff6b5e", r: "#a8382e", B: "#5fe3e0", b: "#2a9d9a",
    P: "#c9a8ff", O: "#ffb547", w: "#c49a6c"
  };
  var ICONS = {
    grass: ["GgGGhGgG", "GGhGGGGg", "DGDdGDGD", "DDdDDdDD", "dDDDwDDd", "DDwDDDdD", "DdDDDdDD", "DDDdDDDw"],
    clock: ["..KKKK..", ".KYYYYK.", "KYYKYYYK", "KYYKYYYK", "KYYKKKYK", "KYYYYYYK", ".KYYYYK.", "..KKKK.."],
    book: [".KKKKKK.", "KrRRRRWK", "KrRYRRWK", "KrRRRRWK", "KrRYRRWK", "KrRRRRWK", "KrRRRRWK", ".KKKKKK."],
    pickaxe: [".BBBBB..", "B.bbb.B.", "....wd..", "...wd...", "..wd....", ".wd.....", "wd......", "d......."],
    chest: [".KKKKKK.", "KwDwwDwK", "KDDDDDDK", "KKKYYKKK", "KwDYyDwK", "KDDDDDDK", "KwDwwDwK", ".KKKKKK."],
    sign: ["wwwwwwww", "wKKKKKdw", "wwwwwwww", "wKKKdwww", "wwwwwwww", "...dd...", "...dd...", "...dd..."],
    warn: ["...KK...", "..KOOK..", "..KOOK..", ".KOKKOK.", ".KOKKOK.", "KOOOOOOK", "KOOKKOOK", "KKKKKKKK"],
    scroll: [".wwwwww.", "wdWWWWdw", ".WKKKKW.", ".WWWWWW.", ".WKKKWW.", ".WWWWWW.", "wdWWWWdw", ".wwwwww."]
  };
  function icon(name, extraClass) {
    var rows = ICONS[name];
    if (!rows) return "";
    var rects = "";
    for (var y = 0; y < rows.length; y++) {
      for (var x = 0; x < rows[y].length; x++) {
        var col = PAL[rows[y][x]];
        if (col) rects += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + col + '"/>';
      }
    }
    return '<svg class="' + esc(extraClass || "") + '" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true" focusable="false">' + rects + "</svg>";
  }

  function emptyState(iconName, title, body, field, headingLevel) {
    var h = "h" + (headingLevel || 3);
    return '<div class="empty-state">' + icon(iconName) + "<" + h + ">" + esc(title) + "</" + h + "><p>" + esc(body) + "</p>" +
      (field ? editorHint(field) : "") + "</div>";
  }

  /* ---- Dates ----
   * Events are defined in the calendar's home time zone (calendar.timezone).
   * Each event gets a `dateKey` (YYYY-MM-DD in that zone) that decides which
   * day it appears on. Date-only events are "Time TBA": they are calendar
   * dates, never converted to a midnight time.
   */
  var CAL = C.calendar || {};
  var TZ = isSet(CAL.timezone) ? CAL.timezone : undefined;
  var DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
  var EVENT_COLORS = ["#5fe3e0", "#8fd14f", "#ff6b5e", "#c9a8ff", "#b3b8c3", "#F8D64A", "#ffb547"];

  function ymd(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  /** "YYYY-MM-DD" -> local Date used purely as a calendar date (no time meaning). */
  function keyToDate(k) { var p = k.split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]); }

  /** Calendar date (YYYY-MM-DD) of an instant in the home time zone. */
  function zonedKey(instant) {
    var parts = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(instant);
    var o = {};
    parts.forEach(function (x) { o[x.type] = x.value; });
    return o.year + "-" + o.month + "-" + o.day;
  }
  /** Today's date in the home time zone. */
  function todayKey() { return zonedKey(new Date()); }

  /** Offset (ms) of the home zone from UTC at a given instant. */
  function zoneOffset(instant) {
    var parts = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" }).formatToParts(instant);
    var o = {};
    parts.forEach(function (x) { o[x.type] = +x.value; });
    return Date.UTC(o.year, o.month - 1, o.day, o.hour % 24, o.minute, o.second) - (instant.getTime() - instant.getMilliseconds());
  }
  /** Instant at which a home-zone calendar date ends (start of the next day). */
  function endOfZonedDay(key) {
    var p = key.split("-").map(Number);
    var guess = Date.UTC(p[0], p[1] - 1, p[2] + 1);
    var off = zoneOffset(new Date(guess));
    var t = guess - off;
    var off2 = zoneOffset(new Date(t)); // handle DST changes
    return new Date(guess - off2);
  }

  /**
   * Normalise content events: drop invalid ones (logged to console for
   * editors) and sort chronologically by home-zone date, timed before TBA.
   */
  function getEvents() {
    var raw = Array.isArray(CAL.events) ? CAL.events : [];
    var out = [];
    raw.forEach(function (e, i) {
      if (!e || !isSet(e.title)) { console.warn("[content] calendar.events[" + i + "] needs a title"); return; }
      var ev = {
        id: isSet(e.id) ? String(e.id).replace(/[^a-z0-9_-]/gi, "-") : "event-" + (i + 1),
        title: e.title, location: e.location, description: e.description, note: e.note,
        // An event with a `guide` has an explanation card on the Resources page (/resources/#<id>).
        guide: e.guide && typeof e.guide === "object" ? "/resources/#" + (isSet(e.id) ? String(e.id).replace(/[^a-z0-9_-]/gi, "-") : "event-" + (i + 1)) : null,
        // An event with a `signup` ({ url, lines }) has a sign-up button, and a panel on Home, until it starts.
        signup: e.signup && /^https:\/\//.test(e.signup.url || "") ? { url: e.signup.url, opens: e.signup.opens ? new Date(e.signup.opens) : null, lines: Array.isArray(e.signup.lines) ? e.signup.lines.filter(isSet) : [] } : null,
        tentative: e.tentative === true,
        color: /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(e.color || "") ? e.color : null,
        category: ["event", "build", "maintenance", "meeting", "other"].indexOf(e.category) >= 0 ? e.category : "event"
      };
      if (typeof e.start === "string" && DATE_ONLY.test(e.start)) {
        ev.timed = false;
        ev.dateKey = e.start;
        ev.endKey = (typeof e.end === "string" && DATE_ONLY.test(e.end) && e.end > e.start) ? e.end : e.start;
      } else {
        var s = new Date(e.start);
        if (typeof e.start !== "string" || isNaN(s.getTime())) { console.warn("[content] calendar.events[" + i + "] has an invalid start: " + e.start); return; }
        var en = e.end ? new Date(e.end) : null;
        if (en && (isNaN(en.getTime()) || en < s)) { console.warn("[content] calendar.events[" + i + "] has an invalid end: " + e.end); en = null; }
        ev.timed = true;
        ev.start = s;
        ev.end = en;
        ev.dateKey = zonedKey(s);
        ev.endKey = en ? zonedKey(new Date(en.getTime() - 1)) : ev.dateKey;
        if (ev.endKey < ev.dateKey) ev.endKey = ev.dateKey;
      }
      out.push(ev);
    });
    out.sort(function (a, b) {
      if (a.dateKey !== b.dateKey) return a.dateKey < b.dateKey ? -1 : 1;
      if (a.timed !== b.timed) return a.timed ? -1 : 1;
      return a.timed ? a.start - b.start : 0;
    });
    // Each event gets its own colour: its `color` from content.js, else the next one here.
    out.forEach(function (ev, i) { if (!ev.color) ev.color = EVENT_COLORS[i % EVENT_COLORS.length]; });
    return out;
  }

  /** An event stays "upcoming" until the end of its last home-zone day. */
  function eventEndMoment(ev) { return endOfZonedDay(ev.endKey); }

  var fmtDay = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  var fmtZDay = new Intl.DateTimeFormat(undefined, { timeZone: TZ, weekday: "long", month: "long", day: "numeric", year: "numeric" });
  var fmtZTime = new Intl.DateTimeFormat(undefined, { timeZone: TZ, hour: "numeric", minute: "2-digit" });

  /**
   * Main "when" line. Times are always shown in the calendar's home zone
   * (Pacific), whatever the viewer's own zone, and without a zone label.
   */
  function formatWhen(ev) {
    if (!ev.timed) {
      var d = fmtDay.format(keyToDate(ev.dateKey));
      if (ev.endKey !== ev.dateKey) d += " – " + fmtDay.format(keyToDate(ev.endKey));
      return d + " · " + tbaLabel(ev);
    }
    var out = fmtZDay.format(ev.start) + " · ";
    if (!ev.end || ev.end.getTime() === ev.start.getTime()) out += fmtZTime.format(ev.start);
    else if (ev.endKey === ev.dateKey) out += fmtZTime.format(ev.start) + " – " + fmtZTime.format(ev.end);
    else out += fmtZTime.format(ev.start) + " – " + fmtZDay.format(ev.end) + " " + fmtZTime.format(ev.end);
    return out;
  }
  /** "Time TBA" for confirmed date-only events, "Time TBD" for tentative ones. */
  /** "How <event> works" button for an event that has a guide section, else "". */
  function guideButton(ev, cls) {
    return ev.guide ? '<a class="btn btn-small' + (cls ? " " + cls : "") + '" href="' + esc(ev.guide) + '">How ' + esc(ev.title) + " works</a>" : "";
  }
  /** Whether the event's sign-up is shown: until the event starts. */
  function hasSignup(ev) { return !!ev.signup && (ev.timed ? ev.start : keyToDate(ev.dateKey)) > new Date(); }
  function signupLocked(ev) { return !!ev.signup.opens && ev.signup.opens > new Date(); }
  /** "Saturday, January 2 at 6:00 PM PT" */
  function signupOpens(ev) { return new Intl.DateTimeFormat("en-US", { timeZone: CAL.timezone, weekday: "long", month: "long", day: "numeric" }).format(ev.signup.opens) + " at " + clock(ev.signup.opens) + " PT"; }
  /** "Sign up" button (opens the form in a new tab), a disabled one until sign-ups open, or "" without a sign-up. */
  function signupButton(ev, cls) {
    if (!hasSignup(ev)) return "";
    if (signupLocked(ev)) return '<button type="button" class="btn' + (cls ? " " + cls : "") + '" disabled>Sign-ups not open yet</button>';
    return '<a class="btn btn-primary' + (cls ? " " + cls : "") + '" href="' + esc(ev.signup.url) + '" target="_blank" rel="noopener noreferrer">Sign up<span class="visually-hidden"> for the ' + esc(ev.title) + " (opens Microsoft Forms in a new tab)</span></a>";
  }
  /** What to say next to the button, as text lines. */
  function signupLines(ev) {
    if (!hasSignup(ev)) return [];
    return (signupLocked(ev) ? ["Sign-ups open " + signupOpens(ev) + ", after the maintenance."] : []).concat(ev.signup.lines);
  }
  function tbaLabel(ev) { return ev.tentative ? "Time TBD" : "Time TBA"; }
  /** Short start time for calendar cells, e.g. "2:30 PM"; "TBA" / "TBD" for date-only events. */
  function formatTime(ev) { return ev.timed ? fmtZTime.format(ev.start) : (ev.tentative ? "TBD" : "TBA"); }
  /** A moment's clock time in the home zone: "12:00 PM", or with short "12:00p" for narrow phone cells. */
  function clock(d, short) {
    if (!short) return fmtZTime.format(d);
    return fmtZTime.formatToParts(d).map(function (p) {
      return p.type === "dayPeriod" ? p.value.charAt(0).toLowerCase() : p.type === "literal" && /^\s+$/.test(p.value) ? "" : p.value;
    }).join("");
  }
  /** Very short form for narrow phone cells, e.g. "2:30p". */
  function formatTimeShort(ev) {
    if (!ev.timed) return ev.tentative ? "TBD" : "TBA";
    return fmtZTime.formatToParts(ev.start).map(function (p) {
      return p.type === "dayPeriod" ? p.value.charAt(0).toLowerCase() : p.type === "literal" && /^\s+$/.test(p.value) ? "" : p.value;
    }).join("");
  }

  /* ---- .ics export so members can add events to their own calendar ---- */
  function icsUtc(d) { return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); }
  function icsText(s) { return String(s || "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/([,;])/g, "\\$1"); }
  function downloadIcs(ev) {
    var lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Barbar//Member Hub//EN", "BEGIN:VEVENT",
      "UID:" + ev.id + "@barbar-member-hub",
      "DTSTAMP:" + icsUtc(new Date())
    ];
    var desc = isSet(ev.description) ? ev.description : "";
    if (ev.timed) {
      lines.push("DTSTART:" + icsUtc(ev.start));
      if (ev.end) lines.push("DTEND:" + icsUtc(ev.end));
      lines.push("SUMMARY:" + icsText(ev.title));
    } else {
      // Untimed: a date-only (all-day) entry. Never a made-up midnight time.
      var next = keyToDate(ev.endKey); next.setDate(next.getDate() + 1);
      lines.push("DTSTART;VALUE=DATE:" + ev.dateKey.replace(/-/g, ""), "DTEND;VALUE=DATE:" + ymd(next).replace(/-/g, ""));
      lines.push("SUMMARY:" + icsText(ev.title + " (" + tbaLabel(ev).toLowerCase() + ")"));
      desc = (desc ? desc + "\n" : "") + "Time to be announced.";
    }
    if (isSet(ev.location)) lines.push("LOCATION:" + icsText(ev.location));
    if (desc) lines.push("DESCRIPTION:" + icsText(desc));
    lines.push("END:VEVENT", "END:VCALENDAR");
    var blob = new Blob([lines.join("\r\n")], { type: "text/calendar" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = ev.id + ".ics";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 0);
  }

  /* ---- Page chrome ---- */
  /* Discord logo (Clyde), for Discord-style buttons. */
  var DISCORD_LOGO = '<svg class="discord-logo" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/></svg>';
  var DISCORD_RE = /^https:\/\/(discord\.gg|(www\.)?discord\.com\/invite)\//i;
  function discordUrl() {
    var links = (C.resources && Array.isArray(C.resources.links)) ? C.resources.links : [];
    for (var i = 0; i < links.length; i++) {
      var u = links[i] && safeUrl(links[i].url);
      if (u && DISCORD_RE.test(u)) return u;
    }
    return null;
  }

  /* Header Discord button, top right on every page (logo only on phones). */
  function initDiscord() {
    var inner = document.querySelector(".header-inner"), url = discordUrl();
    if (!inner || !url || inner.querySelector(".header-discord")) return;
    var a = document.createElement("a");
    a.className = "header-discord";
    a.href = url;
    a.rel = "noopener noreferrer";
    a.innerHTML = DISCORD_LOGO + '<span class="hd-text">Discord</span><span class="visually-hidden"> (join the Barbar Discord)</span>';
    inner.appendChild(a);
  }

  /* Phone menu: a Menu button that opens and closes the main nav on small screens. */
  function initMenu() {
    var header = document.querySelector(".site-header"), nav = header && header.querySelector(".site-nav");
    if (!nav || header.querySelector(".menu-btn")) return;
    nav.id = nav.id || "site-nav";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "menu-btn";
    btn.setAttribute("aria-controls", nav.id);
    btn.setAttribute("aria-expanded", "false");
    btn.innerHTML = '<span class="menu-bars" aria-hidden="true"><span></span><span></span><span></span></span><span class="menu-text">Menu</span>';
    nav.parentNode.insertBefore(btn, nav);
    function set(open) {
      header.classList.toggle("nav-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    }
    btn.addEventListener("click", function () { set(btn.getAttribute("aria-expanded") !== "true"); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && header.classList.contains("nav-open")) { set(false); btn.focus(); }
    });
    document.addEventListener("click", function (e) {
      if (header.classList.contains("nav-open") && !header.contains(e.target)) set(false);
    });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
    document.documentElement.classList.add("has-menu");
  }

  /* Keep the server name on one line: wrap every "Barbar - Act I" in a no-wrap span,
     including text the page scripts add later. */
  var NAMES = /(Barbar - Act I)/;
  function keepName(rootNode) {
    if (!rootNode || rootNode.nodeType !== 1 && rootNode.nodeType !== 3) return;
    var list = [];
    if (rootNode.nodeType === 3) list.push(rootNode);
    else {
      var w = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT);
      var t;
      while ((t = w.nextNode())) list.push(t);
    }
    list.forEach(function (node) {
      var parent = node.parentNode;
      if (!parent || !NAMES.test(node.data)) return;
      if (parent.closest && parent.closest(".nw, script, style, title, textarea")) return;
      var parts = node.data.split(NAMES), frag = document.createDocumentFragment();
      parts.forEach(function (part, i) {
        if (!part) return;
        if (i % 2) {
          var span = document.createElement("span");
          span.className = "nw";
          span.textContent = part;
          frag.appendChild(span);
        } else frag.appendChild(document.createTextNode(part));
      });
      parent.replaceChild(frag, node);
    });
  }
  function initKeepName() {
    keepName(document.body);
    if (!window.MutationObserver) return;
    new MutationObserver(function (records) {
      records.forEach(function (r) { r.addedNodes.forEach(keepName); });
    }).observe(document.body, { childList: true, subtree: true });
  }

  function initChrome() {
    initKeepName();
    initMenu();
    initDiscord();
    var year = document.querySelector("[data-year]");
    if (year) year.textContent = String(new Date().getFullYear());
    document.querySelectorAll("[data-icon]").forEach(function (el) {
      if (!el.firstElementChild) el.innerHTML = icon(el.getAttribute("data-icon"));
    });
  }

  /** Scroll to and focus the element referenced by the URL hash, after render. */
  function focusHashTarget() {
    if (!location.hash) return;
    var el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!el) return;
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.scrollIntoView({ block: "start" });
    el.focus({ preventScroll: true });
  }

  window.Barbar = {
    content: C, esc: esc, isSet: isSet, safeUrl: safeUrl, pending: pending, editorHint: editorHint,
    factOrPending: factOrPending, icon: icon, emptyState: emptyState, getEvents: getEvents,
    eventEndMoment: eventEndMoment, formatWhen: formatWhen, formatTime: formatTime, tbaLabel: tbaLabel, formatTimeShort: formatTimeShort, clock: clock, guideButton: guideButton, hasSignup: hasSignup, signupLocked: signupLocked, signupLines: signupLines, signupButton: signupButton, ymd: ymd,
    startOfDay: startOfDay, keyToDate: keyToDate, todayKey: todayKey,
    downloadIcs: downloadIcs, discordLogo: DISCORD_LOGO, discordUrl: discordUrl, focusHashTarget: focusHashTarget, fmtDay: fmtDay
  };

  function compactHeader() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    if (window.scrollY > 120) header.classList.add("is-scrolled");
    else if (window.scrollY < 40) header.classList.remove("is-scrolled");
  }
  window.addEventListener("scroll", compactHeader, { passive: true });
  window.addEventListener("pageshow", compactHeader);
  compactHeader();

  // Same-page hash changes (in-page links, or a URL opened while already on the page).
  window.addEventListener("hashchange", focusHashTarget);

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initChrome);
  else initChrome();

  /* ---- Site alert (content.js: alert): a banner on every page and a popup shown once per visitor ---- */
  (function () {
    var A = C.alert;
    if (!A || !isSet(A.title) || !Array.isArray(A.lines)) return;
    var header = document.querySelector(".site-header");
    if (!header) return;
    var lines = A.lines.filter(function (l) { return !l.until || Date.now() < Date.parse(l.until); });
    if (!lines.length) return;
    var list = "<ul>" + lines.map(function (l) {
      return "<li>" + (isSet(l.label) ? "<strong>" + esc(l.label) + ":</strong> " : "") + esc(l.text) + "</li>";
    }).join("") + "</ul>";
    var link = A.link && /^\/(?!\/)/.test(A.link.page || "")
      ? '<a class="btn btn-small" href="' + esc(A.link.page) + '">' + esc(A.link.label) + "</a>" : "";

    var banner = document.createElement("section");
    banner.className = "site-alert";
    banner.setAttribute("aria-label", "Important notice");
    banner.innerHTML = '<div class="container site-alert-inner">' + icon("warn") +
      '<div class="site-alert-text"><p class="site-alert-title">' + esc(A.title) + "</p>" + list + "</div>" + link + "</div>";
    header.insertAdjacentElement("afterend", banner);

    var KEY = "barbar-alert-seen", seen = null;
    try { seen = localStorage.getItem(KEY); } catch (e) { /* storage blocked: the popup just shows again */ }
    if (seen === A.id) return;
    var box = document.createElement("dialog");
    if (typeof box.showModal !== "function") return;
    box.className = "site-alert-popup";
    box.setAttribute("aria-labelledby", "site-alert-popup-title");
    box.innerHTML = icon("warn") + '<h2 id="site-alert-popup-title">' + esc(A.title) + "</h2>" + list +
      '<form method="dialog" class="btn-row"><button class="btn btn-primary" autofocus>Got it</button>' + link + "</form>";
    function remember() { try { localStorage.setItem(KEY, A.id); } catch (e) { /* storage blocked */ } }
    // Only the two buttons close it: clicking outside does nothing, and Escape is blocked.
    box.addEventListener("close", remember);
    box.addEventListener("click", function (e) { if (e.target.closest("a")) remember(); });
    box.addEventListener("cancel", function (e) { e.preventDefault(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && box.open) e.preventDefault(); }, true);
    document.body.appendChild(box);
    box.showModal();
  })();
})();
