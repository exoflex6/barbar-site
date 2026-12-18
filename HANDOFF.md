# Barbar - Act I website: handoff

This is everything you need to run and change the Barbar - Act I member website. For a
field-by-field reference, see [README.md](README.md).

## 1. What it is

- **Purpose:** a public website for members of the Barbar Minecraft server, for the
  2026–2027 season (Barbar - Act I).
- **Live address:** <https://hub.student.equipment>
- **Pages:** Home, Calendar, Rules and Setup. A **Discord** button sits at the top right of
  every page.
- **Mod links:** the Barbar Companion mod opens these pages directly, so their addresses must
  not change (see [Page addresses](#6-page-addresses-used-by-the-mod)).
- **Code:** plain HTML, CSS and JavaScript. No framework, no build step, nothing to install.
- **Hosting:** GitHub Pages, from the `main` branch of `exoflex6/barbar-site`.

## 2. The one file you edit

**All content lives in [`assets/js/content.js`](assets/js/content.js).** Every page reads
from it, so you never need to touch the HTML to change facts.

After any edit, run the checks:

```bash
npm run check
```

They need Node 18 or newer and install nothing. Fix any **error** before publishing. Right now
the checks pass with 0 errors and 0 warnings.

Editing rules:

- Text goes in double quotes. Every entry ends with a comma.
- Text is shown exactly as written (no HTML).
- `null` or `""` means "nothing yet". The site then hides that item or says "coming soon"; it
  never guesses.
- **Never put the server IP, address or port anywhere.** The site is public, and the checks
  fail if they find one.

## 3. What each page shows and where it comes from

### Home (`/`)

- **Title:** "Welcome to Barbar - Act I", written in `index.html`.
- **Main box:** the welcome heading, two buttons, and a card on the right that changes by
  itself:
  - **Before launch:** a live countdown (days, hours, minutes, seconds) to the launch event,
    set by `calendar.launchEvent` (currently `server-start`, Dec 20, 2026 at 2:30 PM). At zero it
    switches to the event card below without a reload.
  - **Happening now:** while an event is underway.
  - **Next event · In N days:** otherwise, the next upcoming event. Days are counted in
    Pacific time.
  - **Latest event:** after the season ends, the last event.

  The card uses the event's title, date and time, color and description, all from the
  calendar events.
- **Your hub:** three cards (Calendar, Rules, Setup), each with a live status line.
- **Server info:** `server.minecraftVersion`, `server.clientNote`, `server.connectNote` and
  `server.voiceChatNote`. The Connecting row shows `connectNote` (the in-game button
  connects you directly, no IP to type), then the picture `connectImage`
  (`assets/img/connect-button.png`, the in-game Barbar button, 294×60; `null` shows nothing),
  then `connectFirstJoin` (enter your first name and be approved unless already whitelisted),
  then a link to Setup.
  The Voice chat row shows the Simple Voice Chat icon (`server.voiceChatIcon`,
  `assets/img/simple-voice-chat.png`, taken from the mod's GitHub repo), "Barbar uses Simple
  Voice Chat" (`server.voiceChatMod`), then `server.voiceChatNote` and `server.voiceChatHelp`.
- **Coming up next / After that:** before launch, the next three events. After launch, the
  three after the one in the main box. This panel hides itself when there are none.
- **Footer:** "Barbar - Act I · 2026–2027". It's written in each page's HTML.

### Calendar (`/calendar/`)

- **One grid:** every day from December 20, 2026 to January 9, 2027 (`calendar.activeDays`)
  is shown at once, three weeks, with no month switching.
- **Title and acts:** the heading is `calendar.title` ("December 20 – January 9"). Under it are the
  act buttons from `calendar.acts`. Right now there is only **Act I** (selected). To show a
  future act as a greyed, disabled button, add `{ name: "Act II", comingSoon: true }`.
- **Months:** each month's first day shows its short name (DEC on the 20th, JAN on the 1st),
  January tiles are lighter than December tiles, and a small key under the grid names both
  months (each key square has a small yellow or cream square in its middle). `calendar.months` still lists the months the grid may cover.
- **Time zone:** all times are Pacific (`calendar.timezone`), for every viewer, with no time
  zone label shown.
- **Colors:** each event has its own color, shown as a thick border around its day. There is no color key.
- **Day tiles:** an event day shows the event name and its start time below it (or "TBA"). On phones only the short time shows, like "2:30p".
- **Add to my calendar:** each event has this button, which downloads an `.ics` file.
- **Time TBA:** events with a date but no time are marked **Time TBA**. The note above the
  calendar reads: "Events marked Time TBA have a confirmed date but not time; the time will be
  announced once it is known."
- **Time TBD events:** none right now. A possible event can be added with `tentative: true`
  in `content.js`; tentative date-only events show **Time TBD** instead of Time TBA, and the
  calendar note adds: "Time TBD means the time hasn't been decided yet." When one is confirmed,
  give it a real title, remove `tentative: true`, and add its time if known.

### Rules (`/rules/`)

- The nine rules (`rules.confirmed`).
- How penalties work (`rules.penalties.principles`).
- **Contacting staff** (`staff` in `content.js`): its own section after Penalties
  (`/rules/#contact-staff`) and a "Contacting staff" row in Home's Server info. It says to DM a
  staff member on Discord, plus an Important notice that the server owner is the only staff
  member right now. Update `staff.important` when more staff join (or set it to `null`).
- The penalty for each rule (`rules.penalties.byRule`, keyed by rule `id`).
- Banned and Explicitly allowed (below).
- There is no "Accepting the rules" section. `rules.acceptance.statement` is kept in `content.js`
  only as a record of the in-game text; the site doesn't show it.

Penalties are shown plainly, as the rules in effect.

### Rules: Banned and Explicitly allowed

- Two sections after **Penalties**, at the end of the page, each with a link in the On this
  page bar.
- **Banned** (`rules.banned` in `content.js`): things removed from the server, to let players
  know (not a rule with a penalty). Right now: Netherite (armor, sword and axe recipes are blocked on the server;
  netherite pickaxes, shovels, hoes and armor trims are allowed, the `except` list) Spear enchantments
  (Lunge removed from the whole game and from spears; Sharpness can't be on spears; both enforced by the gameplay plugin's combat module) and Maces (debuffs to be listed
  soon; replace its `text` when they are known), Weakness and Slowness (blocked on players from
  every source by the gameplay plugin) and Tipped arrows of Harming (banned items).
- **Resources page** (`resources/index.html`, static, no script of its own): recipe cards with crafting-grid icons for the tier bows and crossbows from the gameplay plugin's `bows` module, with durability. Keep it in step with `BowsModule.java`. Item icons are 16px PNGs in `assets/img/items/` (vanilla textures from the 26.3 client jar, tier ones from the plugin's `barbar-assets/bows.zip`).
- **Explicitly allowed** (`rules.allowed`): things that might seem against the rules but are
  allowed. Not a mod or texture pack list. Right now: Fullbright.
- A notice at the bottom of Banned apologizes that the list may not cover everything
  (`rules.bannedNote`; `null` hides it).
- Each item needs an `id`; links are `/rules/#banned-<id>` and `/rules/#allowed-<id>`. An empty
  list hides its section.

### Setup (`/setup/`)

- **Names:** Home's install button and Setup card, and the Setup page's title and intro,
  say **Barbar Companion** (the required companion mod for players; it does not connect you
  to the server by itself). What the Setup page downloads is named **Barbar Setup** (the
  Download box, step 2 and the launchers section). The Download box name is
  `setup.companion.name` in `content.js`. The Voice chat note on Home says "Barbar Companion
  (or Barbar Setup)" (`server.voiceChatNote`).

- How to install Barbar Companion with Fabric.
- **Download:** the box (no Beta badge; `setup.companion.beta: false`) shows a
  **Minecraft version picker** built from `setup.companion.versions` — one
  `{ minecraft, url }` per supported version (currently 26.3, 26.2 and 1.21.11, each a
  GitHub release `.jar`). The player chooses their Minecraft version and the Download button
  links the matching jar. Under it, `setup.companion.otherVersionsNote` tells players to ask
  the owner for a version that isn't listed. With an empty `versions` list the page says the
  download is coming soon. Only GitHub release `.jar` links are accepted.
- **Install steps:** these are written in `setup/index.html`. Six steps: install Fabric, get
  the mods, add them to the mods folder, launch the game, wait for the restart (then the
  Barbar UI shows), and, before the server starts, check **Barbar ready** in the top right
  and hover over it for the steps to make it green.
- **Using another launcher or client:** a section under the steps saying other launchers and
  clients that support Fabric work too: add the mods to that launcher's `mods` folder (the
  method differs per launcher).

### Discord button (every page)

The old Resources page (`/resources/`) has been removed; the Discord button replaces it.
If the Minecraft mod still opens `/resources/`, point it at the Discord invite instead.

- **Where:** top right of the header, styled like Discord's own button. On computers it shows
  the logo and "Discord"; on phones just the logo, next to the Menu button.
- **Link:** the first Discord invite in `resources.links`
  (`https://discord.gg/AUC37YXKwz`). Change it there.

### On phones

- **Menu:** on screens up to 640px wide, the four page buttons collapse into a **Menu**
  button in the header. Tapping it opens the full-width list; tapping a page, tapping outside,
  or pressing Escape closes it.
- **Touch screens:** small links get larger tap areas. There is no tip text under the calendar.

## 4. Common tasks

### Add or change an event

Events are in `calendar.events`. Each one looks like this:

```js
{
  id: "nether-opens",            // unique, lowercase, dashes; used in links
  color: "#ff6b5e",              // optional; leave out to get an automatic color
  title: "Nether Opens",
  start: "2026-12-23T14:00:00-08:00",
  category: "event",
  description: "",               // optional text shown under the event
},
```

- **Known time:** write the date, time and the Pacific offset `-08:00`, like
  `"2026-12-23T14:00:00-08:00"` (2:00 PM).
- **Time not known yet:** write only the date, like `"2027-01-03"`. It shows as **Time
  TBA**. When the time is announced, change it to the full form.
- **Optional end time:** add `end`, in the same format as `start`.
- **Allowed dates:** every event must fall between December 20, 2026 and January 9, 2027,
  or the checks fail.
- **Never use midnight for an unknown time:** `T00:00` makes the checks warn.
- **Not confirmed yet:** add `tentative: true`. A date-only tentative event shows **Time TBD**.

### Add a description to an event

Every event already has a `description` field. Type text between the quotes:

```js
description: "Meet at spawn. Bring armor.",
```

It shows under the event on the Calendar, in the Home page featured card, and in the "After
that" list. Leave it as `""` to show nothing. Today only Server Start and Border Fall have
descriptions.

### Set the Barbar Companion download

The download is the **Barbar Setup** mod, offered per Minecraft version in
`setup.companion.versions` and no longer marked beta (`beta: false`). Each entry is a
Minecraft version plus its GitHub release `.jar`:

```js
versions: [
  { minecraft: "26.3", url: "https://github.com/exoflex6/barbar-data/releases/download/setup-1.1.7/barbar-setup-26.3.jar" },
  // ...one per supported version, newest first
],
```

The jars live as assets on a GitHub **release** in `exoflex6/barbar-data` (tag `setup-1.1.7`).
To publish a newer Setup: cut a new GitHub release of the new jars (keep the same asset
filenames `barbar-setup-<mc>.jar`), then update each `url`'s tag here. Only GitHub release
`.jar` links are accepted. Add a version with `{ minecraft, url }`; remove one by deleting its
entry. Set `beta: false` to drop the Beta badge.

### Change a rule or penalty

- **Rules:** edit `rules.confirmed`. Each rule has an `id`, `title` and `details`, plus
  optional `allowed` (an exception) and `nonExhaustive: true`.
- **Penalties:** each rule needs an entry with the same `id` in `rules.penalties.byRule`,
  with a `severity` and a list of `steps`.
- **Server sync:** if you change the rules, also see
  [Keeping the server in sync](#8-keeping-the-server-in-sync).

### Change the countdown

Set `calendar.launchEvent` to the `id` of the event to count down to. It must have a time,
not just a date. `npm run check` errors if the id doesn't exist and warns if it has no time.

### Change server info or links

- **Server info:** edit the `server` section.
- **Discord:** edit the invite in `resources.links`. Each link has a `title` and `url`, plus
  an optional `description`.

## 5. Look and icons

- **Style:** a Minecraft-style block layout in gold `#F8D64A`, cream `#F3EAC7` and charcoal.
  All colors are CSS variables in [`assets/css/site.css`](assets/css/site.css).
- **Small icons:** the colorful 8×8 pixel icons on cards (clock, book, pickaxe, chest…) are
  drawn in code in [`assets/js/common.js`](assets/js/common.js).
- **Logo and favicon:** the header logo, browser favicon and phone icon are the Barbar pixel
  bird, in these files:
  - `assets/img/barbar-icon.svg`
  - `assets/img/icon-66.png`
  - `assets/img/apple-touch-icon.png`
  - `favicon.ico`
- **Replacing the bird:** if you change it, replace all four files and raise `?v=4` to `?v=5`
  in every page's `<head>` and header, so browsers fetch the new image.
- **Link previews:** when a page link is pasted in Discord (or other apps), it shows a card
  with `assets/img/og-image.png` (1200×630: the bird, "Barbar - Act I", 2026–2027) and the
  page's title and description. These come from the `og:` and `twitter:` tags in each page's
  `<head>`. If you replace the image, raise its `?v=1` in those tags so Discord fetches the new
  one (Discord also keeps old previews for a while).

## 6. Page addresses used by the mod

These must keep working:

| Page | Address |
| --- | --- |
| Home | `/` |
| Calendar | `/calendar/`, `/calendar/?month=2026-12`, `/calendar/?day=2026-12-20`, `/calendar/?event=<id>` |
| Rules | `/rules/`, `/rules/#rule-<id>`, `/rules/#penalties`, `/rules/#penalty-<id>`, `/rules/#banned`, `/rules/#allowed` |
| Setup | `/setup/`, `/setup/#download`, `/setup/#install` |

Changing an event or rule `id` breaks any link that uses the old one.

## 7. Publishing

- **Where:** the site goes live from the `main` branch. Only `main` is pushed; no other
  branches.
- **Account:** publish as **EXOFLEX** (`202019424+exoflex6@users.noreply.github.com`).
- **History:** `main` holds a single commit. Each publish replaces it with one fresh commit
  containing the current site.

Steps:

1. Check your changes:

   ```bash
   npm run check
   ```

2. Preview the site. This command starts a local server; then open http://localhost:8080/:

   ```bash
   npm run preview
   ```

3. Commit your changes locally.
4. Publish:

   ```bash
   tree=$(git rev-parse HEAD^{tree})
   commit=$(GIT_AUTHOR_NAME=EXOFLEX GIT_AUTHOR_EMAIL=202019424+exoflex6@users.noreply.github.com \
     GIT_COMMITTER_NAME=EXOFLEX GIT_COMMITTER_EMAIL=202019424+exoflex6@users.noreply.github.com \
     git commit-tree "$tree" -m "Publish Barbar site")
   git push --force origin "$commit":main
   ```

5. Wait a minute for GitHub Pages to deploy. You can follow it under the repository's
   **Actions** or **Deployments**.
6. Open the live site and check the pages you changed. If a page still looks old, reload it
   while bypassing the browser cache.

**After changing CSS or JavaScript files** (anything in `assets/css/` or `assets/js/`, including
`content.js`), raise the `?v=67` on their `<link>` and `<script>` tags in every page to `?v=68`
(and so on), so phones and browsers fetch the new files instead of an old cached copy.

Don't delete the `CNAME` file: it connects the custom domain `hub.student.equipment`.

### Multi-day events (`calendar-v3.json`)

An event whose `end` falls on a later day than its `start` (like Soulhunt) is drawn on the calendar
page as a block at the bottom of each of its days: its start time on the first day, its end time on
the last, its title in between. `npm run calendar` also writes `calendar-v3.json`, which newer Barbar Companion versions read
instead of `calendar.json` so they can draw the same blocks in-game. Keep both files committed:
`calendar.json` stays for older Companion versions, which reject the newer format.

### Event guides (Resources page)

The Resources page's **Events** section has a card, styled like a calendar event, for every event
with a `guide` in `content.js`; it lives at `/resources/#<event id>`, and the event gets a
"How <event> works" button on the calendar and home page. A guide is
`{ lines: ["...", ...], commands: [{ command: "/x", text: "what it does" }] }`, both optional. With
no `lines` it uses the event's `intro` (what Barbar Companion shows before joining): the first line as
a summary, the rest as "How it works". Soulhunt works this way.

## 7b. Companion rules and event intros (`companion.json`)

Barbar Companion reads `/companion.json` from this repository (through the GitHub API, like
`calendar.json`) before a player joins: the rules shown on its rules screen (agreeing there counts
as accepting them on the server, matched by `rules.version`) and the intro of an event that has one.
It is generated from `assets/js/content.js`: `npm run calendar` writes it together with
`calendar.json`, and `npm run check` fails if it is out of date. An event gets an intro by adding an
`intro: [lines]` list to it in `content.js`. When you change the rules version here, change
`modules.rules.version` on the server to the same value, or players will be asked again in-game.

## 7a. In-game calendar file (`calendar.json`)

- Barbar Companion's in-game calendar reads `calendar.json` from this repository's `main`
  branch through GitHub's Contents API (not the website URL), so the game and the website show
  the same events. Older Companion builds read `exoflex6/barbar-data/calendar.json` instead.
- It is generated from `calendar.events` in `content.js`: after changing events run
  `npm run calendar`, then `npm run check` (which fails if `calendar.json` is out of date or
  breaks the game's limits: 42 days, 2 events a day, 48-character titles, 180-character
  descriptions). Don't edit `calendar.json` by hand.
- Date-only events get "Time to be announced." added to their in-game description, possible
  events get "Possible event, not confirmed yet. Time TBD." and are not highlighted.

## 7b. Announcement image (not linked on the site)

- **Address:** <https://hub.student.equipment/act-1-schedule.png>. Nothing on the website links
  to it; share the address (or the image itself) in community announcements. It is not
  private: anyone with the address can open it.
- **What it shows:** 1080×1350 image with the bird, "Barbar - Act I", 2026–2027, every event
  with its date, color, time (Pacific, no time zone label, like the site) or "Time TBA" /
  "Time TBD", and its description if it has one. Every event is shown; to leave one off the
  poster, add its id to the `HIDE` list near the bottom of `scripts/schedule-image.html`.
- **Updating it:** the image is made from `scripts/schedule-image.html`, which reads the events
  from `content.js`. After changing events:
  1. Run `npm run preview` and open <http://localhost:8080/scripts/schedule-image.html> in a
     desktop browser.
  2. Screenshot the poster at exactly 1080×1350. In Chrome: DevTools → device toolbar →
     set 1080 × 1350 → "Capture node screenshot" on the `.poster` element.
  3. Save it over `act-1-schedule.png` in the site root, then publish.
- Discord and phones may cache the old image for a while. If it must change immediately, save
  it under a new name (for example `act-1-schedule-2.png`) and share that address.

## 8. Keeping the server in sync

The Minecraft server's rule-acceptance config points players to
`https://hub.student.equipment/rules/`. Keep these three values the same on the website and
on the server:

- `rules.url`
- `rules.version` (currently `1.4.0-website`; the Rules page shows it as "Rules version 1.4.0"; the hosted server's `modules.rules.version` was set to match on 2026-12-13)
- `rules.acceptance.statement` (kept in `content.js`, not shown on the site)

Open items:

- **Ninth rule:** "No videos on social media" (permanent ban) was added on the website. The
  server's local rule configs may not mention it yet. Decide whether to update them and bump
  `rules.version`.
- **Server configs:** they were edited locally but not yet reloaded. Reload or restart the
  server only after the live website shows the current rules.
- **Companion download:** the Setup download is live for Minecraft 26.3, 26.2 and
  1.21.11, from GitHub release `setup-1.1.7` in `exoflex6/barbar-data` (see
  [Set the Barbar Companion download](#set-the-barbar-companion-download)).

## 9. Files

```
index.html, calendar/, rules/, resources/, setup/, 404.html   the pages
assets/js/content.js    all content (edit this)
assets/js/common.js     shared code: events, times, colors, pixel icons, .ics export
assets/js/<page>.js     one script per page
assets/css/site.css     all styling
assets/img/, favicon.ico   the Barbar bird icon and the link preview image
scripts/check.mjs       the checks behind `npm run check`
scripts/schedule-image.html  generator for the announcement image
act-1-schedule.png      the announcement image (unlisted)
CNAME                   custom domain
README.md               detailed reference
HANDOFF.md              this file
```

Unused fields: `site.subtitle` ("Ascension") and `site.showEditorHints` are kept in
`content.js` but don't show on the site right now. `rules.lastUpdated` shows next to the
rules version once you set it to a date.
