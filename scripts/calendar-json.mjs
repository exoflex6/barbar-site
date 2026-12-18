#!/usr/bin/env node
/*
 * Builds /calendar.json, the file Barbar Companion's in-game calendar reads, from the events in
 * assets/js/content.js. Run `npm run calendar` after changing events; `npm run check` fails if
 * calendar.json no longer matches content.js.
 *
 * Format (read by the mod's EventCalendar parser, version 2): title <= 48 chars, 1-42 days,
 * at most 2 events per day, event title <= 48, description <= 180, time "HH:mm" in timeZone,
 * color "#RRGGBB", special = highlighted (confirmed) event.
 *
 * It also writes /calendar-v3.json for newer clients: the same, except that events lasting more
 * than one day are not in `days` but in `spans` (at most 8), each with its first and last day and
 * its start and end time, drawn in-game as one bar across those days. calendar.json stays version 2
 * because released clients reject fields they don't know; it can go once every client reads v3.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import vm from "node:vm";

const ROOT = join(dirname(new URL(import.meta.url).pathname), "..");
export const CALENDAR_JSON = join(ROOT, "calendar.json");
export const CALENDAR_V3_JSON = join(ROOT, "calendar-v3.json");

export function loadContent() {
  const sandbox = { window: {} };
  vm.runInNewContext(readFileSync(join(ROOT, "assets/js/content.js"), "utf8"), sandbox);
  return sandbox.window.BARBAR_CONTENT;
}

/** Date ("YYYY-MM-DD") and time ("HH:mm", or null for date-only) of an event start, in the calendar's zone. */
function localParts(start, zone) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(start)) return { date: start, time: null };
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date(start)).map((p) => [p.type, p.value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

/** Last day ("YYYY-MM-DD") and end time of an event with an end, matching the website: an end at
 *  exactly midnight belongs to the day before. Null when it has no end or ends on its start day. */
function spanEnd(e, zone, startDate) {
  if (!e.end) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(e.end)) return e.end > startDate ? { date: e.end, time: null } : null;
  const end = localParts(e.end, zone);
  const last = localParts(new Date(Date.parse(e.end) - 1).toISOString(), zone).date;
  return last > startDate ? { date: last, time: end.time === "00:00" ? null : end.time } : null;
}

/** "15:00" -> "3:00 PM"; with dropPeriod equal to its own AM/PM, the period is left off ("12:00"). */
function twelveHour(hhmm, dropPeriod) {
  const [h, m] = hhmm.split(":").map(Number);
  const period = h < 12 ? "AM" : "PM";
  const clock = `${h % 12 || 12}:${String(m).padStart(2, "0")}`;
  return dropPeriod === period ? clock : `${clock} ${period}`;
}

export function buildCalendarV3(C) {
  const v2 = buildCalendar(C, true);
  const zone = C.calendar.timezone;
  const spans = [];
  for (const e of C.calendar.events) {
    const { date, time } = localParts(e.start, zone);
    const end = spanEnd(e, zone, date);
    if (!end) continue;
    const span = { title: e.title, start: date };
    if (time) span.startTime = time;
    span.end = end.date;
    if (end.time) span.endTime = end.time;
    const description = (e.description || "").trim();
    if (description) span.description = description;
    span.color = e.color.toUpperCase();
    span.special = !e.tentative;
    spans.push(span);
  }
  return { ...v2, version: 3, spans };
}

export function buildCalendar(C, skipSpans = false) {
  const cal = C.calendar;
  const zone = cal.timezone;
  const days = new Map();
  for (const e of cal.events) {
    const { date, time } = localParts(e.start, zone);
    if (skipSpans && spanEnd(e, zone, date)) continue;
    let description = (e.description || "").trim();
    if (!time) {
      const note = !e.tentative ? "Time to be announced."
        : e.title === "Possible Event" ? "Possible event, not confirmed yet. Time TBD." : "Time TBD.";
      description = description ? `${description} ${note}` : note;
    }
    // An event that ends later the same day shows its range, e.g. "12:00–3:00 PM PT.", since clients only show the start.
    const sameDayEnd = time && e.end && !/^\d{4}-\d{2}-\d{2}$/.test(e.end) && !spanEnd(e, zone, date) ? localParts(e.end, zone) : null;
    if (sameDayEnd && sameDayEnd.date === date) {
      const range = `${twelveHour(time, twelveHour(sameDayEnd.time).slice(-2))}–${twelveHour(sameDayEnd.time)} PT.`;
      description = description ? `${description} ${range}` : range;
    }
    const event = { title: e.title };
    if (time) event.time = time;
    if (description) event.description = description;
    event.color = e.color.toUpperCase();
    event.special = !e.tentative;
    if (!days.has(date)) days.set(date, []);
    days.get(date).push(event);
  }
  return {
    version: 2,
    title: "Barbar Events",
    startDate: cal.activeDays.start,
    endDate: cal.activeDays.end,
    timeZone: zone,
    days: [...days.keys()].sort().map((date) => ({ date, events: days.get(date) })),
  };
}

/** Problems that would make the mod reject the file. */
export function validateCalendar(j) {
  const problems = [];
  const span = (Date.parse(j.endDate) - Date.parse(j.startDate)) / 86400000 + 1;
  if (!(span >= 1 && span <= 42)) problems.push(`calendar spans ${span} days; the in-game calendar allows 1-42`);
  for (const d of j.days) {
    if (d.date < j.startDate || d.date > j.endDate) problems.push(`${d.date} is outside ${j.startDate}..${j.endDate}`);
    if (d.events.length > 2) problems.push(`${d.date} has ${d.events.length} events; the in-game calendar allows 2 per day`);
    for (const e of d.events) {
      if (e.title.length > 48) problems.push(`"${e.title}" title is over 48 characters`);
      if ((e.description || "").length > 180) problems.push(`"${e.title}" description is over 180 characters`);
      if (!/^#[0-9A-F]{6}$/.test(e.color)) problems.push(`"${e.title}" color must be #RRGGBB`);
    }
  }
  for (const s of j.spans || []) {
    if (s.start < j.startDate || s.end > j.endDate || s.end <= s.start) problems.push(`"${s.title}" runs ${s.start}..${s.end}, which must be inside ${j.startDate}..${j.endDate} and last more than a day`);
    if (s.title.length > 48) problems.push(`"${s.title}" title is over 48 characters`);
    if ((s.description || "").length > 180) problems.push(`"${s.title}" description is over 180 characters`);
  }
  if ((j.spans || []).length > 8) problems.push(`${j.spans.length} multi-day events; the in-game calendar allows 8`);
  return problems;
}

export const render = (j) => JSON.stringify(j, null, 2) + "\n";

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const json = buildCalendar(loadContent());
  const problems = validateCalendar(json);
  if (problems.length) {
    for (const p of problems) console.log(`ERROR ${p}`);
    process.exit(1);
  }
  const v3 = buildCalendarV3(loadContent());
  const v3Problems = validateCalendar(v3);
  if (v3Problems.length) {
    for (const p of v3Problems) console.log(`ERROR calendar-v3.json: ${p}`);
    process.exit(1);
  }
  writeFileSync(CALENDAR_JSON, render(json));
  writeFileSync(CALENDAR_V3_JSON, render(v3));
  console.log(`Wrote calendar.json (${json.days.length} days with events) and calendar-v3.json (${v3.spans.length} multi-day).`);
}
