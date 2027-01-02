#!/usr/bin/env node
/*
 * Builds /companion.json, which Barbar Companion reads before a player joins: the current rules (shown on the
 * Companion's rules screen; agreeing there counts as accepting them on the server, by rules.version) and the
 * intros of events that have one (shown once while the event runs). Generated from assets/js/content.js:
 * `npm run calendar` writes it together with calendar.json, and `npm run check` fails if it is out of date.
 *
 * Limits the mod enforces: at most 24 rules, rule title <= 80, details/allowed <= 400; at most 4 intros, intro
 * title <= 48, at most 12 lines of <= 220 characters.
 */
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { loadContent } from "./calendar-json.mjs";

const ROOT = join(dirname(new URL(import.meta.url).pathname), "..");
export const COMPANION_JSON = join(ROOT, "companion.json");

export function buildCompanion(C) {
  const rules = C.rules;
  return {
    version: 1,
    rules: {
      version: rules.version,
      url: rules.url,
      items: rules.confirmed.map((r) => {
        const item = { title: r.title, details: r.details };
        if (r.allowed) item.allowed = r.allowed;
        return item;
      }),
    },
    intros: C.calendar.events.filter((e) => e.intro).map((e) => ({
      id: e.id, title: e.title, start: e.start, end: e.end, lines: e.intro,
    })),
  };
}

export function validateCompanion(j) {
  const problems = [];
  if (!j.rules.version || j.rules.version.length > 64) problems.push("rules.version must be 1-64 characters");
  if (j.rules.items.length < 1 || j.rules.items.length > 24) problems.push("the Companion shows 1-24 rules");
  for (const r of j.rules.items) {
    if (r.title.length > 80) problems.push(`rule "${r.title}" title is over 80 characters`);
    if (r.details.length > 400 || (r.allowed || "").length > 400) problems.push(`rule "${r.title}" text is over 400 characters`);
  }
  if (j.intros.length > 4) problems.push("at most 4 event intros");
  for (const i of j.intros) {
    if (!/^[a-z0-9-]{1,32}$/.test(i.id)) problems.push(`intro id "${i.id}" must be lowercase letters, digits or dashes`);
    if (!i.end) problems.push(`intro "${i.id}" needs an event end`);
    if (i.title.length > 48) problems.push(`intro "${i.id}" title is over 48 characters`);
    if (!Array.isArray(i.lines) || i.lines.length < 1 || i.lines.length > 12) problems.push(`intro "${i.id}" needs 1-12 lines`);
    for (const l of i.lines || []) if (l.length > 220) problems.push(`intro "${i.id}" has a line over 220 characters`);
  }
  return problems;
}

export const render = (j) => JSON.stringify(j, null, 2) + "\n";

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const json = buildCompanion(loadContent());
  const problems = validateCompanion(json);
  if (problems.length) { for (const p of problems) console.log(`ERROR ${p}`); process.exit(1); }
  writeFileSync(COMPANION_JSON, render(json));
  console.log(`Wrote companion.json (${json.rules.items.length} rules, ${json.intros.length} intros).`);
}
