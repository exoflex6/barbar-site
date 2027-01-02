#!/usr/bin/env node
/*
 * Static checks for the Barbar member hub. No dependencies: `npm run check`.
 *  - JS syntax of every script
 *  - content.js shape (events, rules, mods, links)
 *  - local links/assets in every HTML file resolve to real files
 *  - every page has the same main nav with exactly one current page
 *  - no duplicate static ids
 *  - calendar.json (read by the in-game calendar) matches content.js
 *  - nothing that looks like a server IP / host:port anywhere in the site
 */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, relative, extname } from "node:path";
import { execFileSync } from "node:child_process";
import vm from "node:vm";
import { buildCalendar, buildCalendarV3, validateCalendar, render, CALENDAR_JSON, CALENDAR_V3_JSON } from "./calendar-json.mjs";
import { buildCompanion, validateCompanion, render as renderCompanion, COMPANION_JSON } from "./companion-json.mjs";

const ROOT = join(dirname(new URL(import.meta.url).pathname), "..");
const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === ".git" || name === "node_modules") continue;
    const p = join(dir, name);
    statSync(p).isDirectory() ? walk(p, out) : out.push(p);
  }
  return out;
}
const files = walk(ROOT);
const rel = (p) => relative(ROOT, p);

/* 1. JS syntax */
for (const f of files.filter((f) => f.endsWith(".js") || f.endsWith(".mjs"))) {
  try { execFileSync(process.execPath, ["--check", f], { stdio: "pipe" }); }
  catch (e) { err(`${rel(f)}: syntax error\n${e.stderr}`); }
}

/* 2. Content shape */
const sandbox = { window: {} };
try {
  vm.runInNewContext(readFileSync(join(ROOT, "assets/js/content.js"), "utf8"), sandbox);
} catch (e) { err(`content.js failed to load: ${e.message}`); }
const C = sandbox.window.BARBAR_CONTENT;
if (!C) err("content.js must define window.BARBAR_CONTENT");
else {
  const FORBIDDEN_KEYS = /^(ip|ipaddress|serverip|address|serveraddress|host|hostname|port)$/i;
  (function scanKeys(obj, path) {
    if (obj && typeof obj === "object") for (const [k, v] of Object.entries(obj)) {
      if (FORBIDDEN_KEYS.test(k)) err(`content.js: key "${path}${k}" looks like a server address field. The address must not be published.`);
      scanKeys(v, `${path}${k}.`);
    }
  })(C, "");

  const DATE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:\d{2}))?$/;
  const events = C.calendar?.events ?? [];
  if (!Array.isArray(events)) err("calendar.events must be an array");
  const seen = new Set();
  events.forEach?.((e, i) => {
    const at = `calendar.events[${i}]`;
    if (!e?.title) err(`${at}: missing title`);
    if (!DATE.test(e?.start ?? "")) err(`${at}: start "${e?.start}" must be YYYY-MM-DD or a full ISO time with offset (e.g. 2026-12-12T19:00:00-08:00)`);
    else if (isNaN(new Date(e.start))) err(`${at}: start is not a real date`);
    if (e?.end != null && !DATE.test(e.end)) err(`${at}: end "${e.end}" has the wrong format`);
    if (e?.end && DATE.test(e.end) && new Date(e.end) < new Date(e.start)) err(`${at}: end is before start`);
    if (e?.description != null && typeof e.description !== "string") err(`${at}: description must be text in quotes, e.g. description: "Meet at spawn."`);
    if (e?.signup && !/^https:\/\//.test(e.signup.url ?? "")) err(`${at}: signup.url must start with https://`);
    if (e?.signup?.opens && !(DATE.test(e.signup.opens) && /T/.test(e.signup.opens))) err(`${at}: signup.opens must be a full ISO time with offset`);
    if (!e?.id) warn(`${at}: no id, so direct links (?event=...) will use a position-based id that changes when events move`);
    else if (seen.has(e.id)) err(`${at}: duplicate id "${e.id}"`); else seen.add(e.id);
    if (e?.category && !["event", "build", "maintenance", "meeting", "other"].includes(e.category)) warn(`${at}: unknown category "${e.category}"`);
  });

  const rules = C.rules?.confirmed ?? [];
  if (!Array.isArray(rules)) err("rules.confirmed must be an array");
  const ruleIds = new Set();
  rules.forEach?.((r, i) => {
    if (!r?.title) err(`rules.confirmed[${i}]: missing title`);
    if (!r?.id) err(`rules.confirmed[${i}]: missing id (needed for /rules/#rule-<id> links)`);
    else if (ruleIds.has(r.id)) err(`rules.confirmed[${i}]: duplicate id "${r.id}"`);
    else ruleIds.add(r.id);
  });
  const pen = C.rules?.penalties;
  if (C.rules?.proposedPenalties) err("rules.proposedPenalties was renamed to rules.penalties");
  if (pen) {
    for (const id of Object.keys(pen.byRule ?? {})) if (!ruleIds.has(id)) err(`rules.penalties.byRule.${id}: no confirmed rule has that id`);
    for (const r of rules) if (r?.id && !pen.byRule?.[r.id]) warn(`rules.penalties: no penalty listed for rule "${r.id}"`);
  }
  if (C.rules?.url && !/^https:\/\//.test(C.rules.url)) err("rules.url must start with https://");

  const months = C.calendar?.months;
  if (months != null) {
    if (!Array.isArray(months) || !months.every((m) => /^\d{4}-(0[1-9]|1[0-2])$/.test(m))) err('calendar.months must be a list like ["2026-12", "2027-01"]');
    else {
      if (C.calendar.defaultMonth && !months.includes(C.calendar.defaultMonth)) err(`calendar.defaultMonth "${C.calendar.defaultMonth}" is not in calendar.months`);
      events.forEach?.((e, i) => {
        const tz = C.calendar.timezone;
        const m = /^\d{4}-\d{2}-\d{2}$/.test(e?.start ?? "") ? e.start.slice(0, 7)
          : new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit" }).format(new Date(e.start)).slice(0, 7);
        if (!months.includes(m)) err(`calendar.events[${i}] ("${e?.title}") falls in ${m}, outside calendar.months, so members could never see it`);
      });
    }
  }
  const ad = C.calendar?.activeDays;
  if (ad) {
    const D = /^\d{4}-\d{2}-\d{2}$/;
    if (!D.test(ad.start ?? "") || !D.test(ad.end ?? "") || ad.start > ad.end) err('calendar.activeDays must be { start: "YYYY-MM-DD", end: "YYYY-MM-DD" } with start <= end');
    else events.forEach?.((e, i) => {
      const k = /^\d{4}-\d{2}-\d{2}$/.test(e?.start ?? "") ? e.start
        : new Intl.DateTimeFormat("en-CA", { timeZone: C.calendar.timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(e.start));
      if (k < ad.start || k > ad.end) err(`calendar.events[${i}] ("${e?.title}") is on ${k}, outside calendar.activeDays, so it would be greyed out`);
    });
  }
  if (C.calendar?.timezone) {
    try { new Intl.DateTimeFormat("en", { timeZone: C.calendar.timezone }); } catch { err(`calendar.timezone "${C.calendar.timezone}" is not a valid IANA zone`); }
  }
  events.forEach?.((e, i) => {
    if (/T00:00(:00)?/.test(e?.start ?? "")) warn(`calendar.events[${i}] ("${e?.title}") starts at exactly midnight. If the time is not confirmed, use a date only ("YYYY-MM-DD") so it shows as Time TBA.`);
  });

  // Setup: only the Barbar Companion download, as a GitHub release asset.
  for (const legacy of ["serverVersion", "player", "minecraftVersion", "fabricLoaderVersion", "javaVersion", "requiredMods", "optionalMods", "addressNote", "notes"]) {
    if (C.setup && legacy in C.setup) err(`setup.${legacy} is no longer used. Setup only covers installing Barbar Companion; server facts live in server.*`);
  }
  const GH_ASSET = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/releases\/(?:latest\/download|download\/[^/?#]+)\/[^/?#]+\.jar$/i;
  const companion = C.setup?.companion ?? {};
  if (companion.downloadUrl !== undefined) err("setup.companion.downloadUrl was replaced by setup.companion.versions (a list of { minecraft, url }).");
  let haveDownload = false;
  if (companion.versions !== undefined) {
    if (!Array.isArray(companion.versions)) err("setup.companion.versions must be an array of { minecraft, url }");
    else {
      const seenMc = new Set();
      companion.versions.forEach((v, i) => {
        const at = `setup.companion.versions[${i}]`;
        if (!v || !v.minecraft) err(`${at}: missing "minecraft" version label`);
        else if (seenMc.has(v.minecraft)) err(`${at}: duplicate minecraft version "${v.minecraft}"`);
        else seenMc.add(v.minecraft);
        if (!v || typeof v.url !== "string" || !GH_ASSET.test(v.url)) err(`${at}: url must be a GitHub release asset, e.g. https://github.com/<owner>/<repo>/releases/latest/download/<file>.jar`);
      });
      haveDownload = companion.versions.length > 0;
    }
  }
  if (!C.server?.minecraftVersion) warn("server.minecraftVersion is empty: the Home page won't show the server version");
  if (C.site?.showEditorHints) warn("site.showEditorHints is true: implementation hints are visible to members");
  if (C.calendar?.launchEvent != null) {
    const le = (C.calendar.events ?? []).find((e) => e?.id === C.calendar.launchEvent);
    if (!le) err(`calendar.launchEvent "${C.calendar.launchEvent}" doesn't match any event id`);
    else if (/^\d{4}-\d{2}-\d{2}$/.test(le.start)) warn(`calendar.launchEvent "${le.id}" has no time yet, so the Home page countdown is hidden`);
  }
  (C.resources?.links ?? []).forEach((l, i) => {
    if (!l?.title) err(`resources.links[${i}]: missing title`);
    if (!/^https:\/\//.test(l?.url ?? "")) err(`resources.links[${i}]: url must start with https://`);
  });

  const pendingFacts = [];
  if (!haveDownload) pendingFacts.push("setup.companion.versions (Setup shows \"coming soon\")");
  if (!C.rules?.confirmed?.length) pendingFacts.push("rules.confirmed");
  if (!events.length) pendingFacts.push("calendar.events");
  if (pendingFacts.length) warn(`Not set yet: ${pendingFacts.join(", ")}`);
}

/* 3. HTML: links, nav, ids */
const htmlFiles = files.filter((f) => f.endsWith(".html"));
const NAV = ["Home", "Calendar", "Rules", "Setup", "Resources"];
for (const f of htmlFiles) {
  const html = readFileSync(f, "utf8");
  const r = rel(f);
  if (!/^<!DOCTYPE html>/i.test(html)) err(`${r}: missing doctype`);
  if (!/<html lang="/.test(html)) err(`${r}: missing lang`);
  if (!/<title>[^<]+<\/title>/.test(html)) err(`${r}: missing title`);
  if (!r.startsWith("scripts/") && !/class="skip-link"/.test(html)) err(`${r}: missing skip link`);

  for (const m of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = m[1];
    if (/^(https?:|mailto:|#|data:)/.test(url)) continue;
    const clean = url.split(/[?#]/)[0];
    let target = clean.startsWith("/") ? join(ROOT, clean) : join(dirname(f), clean);
    if (clean === "" ) continue;
    if (clean.endsWith("/") || (existsSync(target) && statSync(target).isDirectory())) target = join(target, "index.html");
    if (!existsSync(target)) err(`${r}: broken local link "${url}"`);
  }

  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (dup.length) err(`${r}: duplicate ids ${[...new Set(dup)].join(", ")}`);

  if (r === "404.html" || r === "discord/index.html" || r === "tournament/index.html" || r.startsWith("scripts/")) continue; // tool and redirect pages have no site nav
  const nav = html.match(/<nav class="site-nav"[\s\S]*?<\/nav>/)?.[0] ?? "";
  for (const label of NAV) if (!new RegExp(`>${label}</a>`).test(nav)) err(`${r}: main nav missing "${label}"`);
  const current = (nav.match(/aria-current="page"/g) || []).length;
  if (current !== 1) err(`${r}: main nav should mark exactly one page as current (found ${current})`);
}

/* 3b. In-game calendar file */
if (C?.calendar?.events) {
  try {
    const json = buildCalendar(C);
    for (const p of validateCalendar(json)) err(`calendar.json: ${p}`);
    if (!existsSync(CALENDAR_JSON)) err("calendar.json is missing. Run `npm run calendar`.");
    else if (readFileSync(CALENDAR_JSON, "utf8") !== render(json)) err("calendar.json doesn't match the events in content.js. Run `npm run calendar`.");
    const v3 = buildCalendarV3(C);
    for (const p of validateCalendar(v3)) err(`calendar-v3.json: ${p}`);
    if (!existsSync(CALENDAR_V3_JSON)) err("calendar-v3.json is missing. Run `npm run calendar`.");
    else if (readFileSync(CALENDAR_V3_JSON, "utf8") !== render(v3)) err("calendar-v3.json doesn't match the events in content.js. Run `npm run calendar`.");
    const companion = buildCompanion(C);
    for (const p of validateCompanion(companion)) err(`companion.json: ${p}`);
    if (!existsSync(COMPANION_JSON)) err("companion.json is missing. Run `npm run calendar`.");
    else if (readFileSync(COMPANION_JSON, "utf8") !== renderCompanion(companion)) err("companion.json doesn't match content.js. Run `npm run calendar`.");
  } catch (e) { err(`calendar.json could not be built: ${e.message}`); }
}

/* 4. No server address anywhere */
const IPV4 = /(?<![\d.])(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}(?![\d.])/;
const HOSTPORT = /\b[a-z0-9-]+(?:\.[a-z0-9-]+)+:\d{2,5}\b/i;
const MCPORT = /\b25565\b/;
for (const f of files.filter((f) => [".html", ".js", ".mjs", ".css", ".md", ".json", ".txt", ""].includes(extname(f)))) {
  if (rel(f) === "scripts/check.mjs") continue;
  const lines = readFileSync(f, "utf8").split("\n");
  lines.forEach((line, i) => {
    // Loopback (127.x.x.x, e.g. local preview instructions) can never be the server's address.
    const scan = line.replace(/(?<![\d.])127(?:\.\d{1,3}){3}(?::\d{2,5})?(?![\d.])/g, "");
    for (const [re, what] of [[IPV4, "an IP address"], [HOSTPORT, "a host:port address"], [MCPORT, "the default Minecraft port"]]) {
      if (re.test(scan)) err(`${rel(f)}:${i + 1}: contains what looks like ${what}. The server address must not be published.`);
    }
  });
}

/* Report */
for (const w of warnings) console.log(`warn  ${w}`);
for (const e of errors) console.log(`ERROR ${e}`);
console.log(`\nChecked ${htmlFiles.length} HTML files, ${files.length} files total: ${errors.length} error(s), ${warnings.length} warning(s).`);
process.exit(errors.length ? 1 : 0);
