# Barbar - Act I

A static website for existing members of the Barbar Minecraft server: a welcome page plus
separate, directly linkable pages for the **Calendar**, **Rules** and **Setup** (installing
Barbar Companion), plus a Discord button in the header of every page.

Plain HTML, CSS and JavaScript. No framework, no build step, no dependencies. The repository
root is the site root.

## Updating member content

**All server facts live in one file: [`assets/js/content.js`](assets/js/content.js).**
It is commented field by field. Every page reads from it, so you never need to edit the HTML.

| What | Field |
| --- | --- |
| Server info on Home | `server.minecraftVersion`, `server.clientNote` (ViaVersion), `server.connectNote`, `server.connectFirstJoin`, `server.connectImage` (+ `connectImageAlt`), `server.voiceChatMod`, `server.voiceChatIcon`, `server.voiceChatNote`, `server.voiceChatHelp` |
| Barbar Companion download (Setup) | `setup.companion.versions`: one `{ minecraft, url }` per supported Minecraft version (a version picker on the Setup page); each `url` is a GitHub release asset `.jar`. `setup.companion.beta` toggles a Beta badge; `setup.companion.otherVersionsNote` is the "ask the owner" line. Empty list shows "coming soon". |
| Official rules | `rules.confirmed` |
| Rules version / page address | `rules.version`, `rules.url` |
| Penalties | `rules.penalties` (`principles`, and `byRule` keyed by rule id) |
| Contacting staff (Home and Rules) | `staff.contact`, `staff.important` |
| Banned things (shown after Penalties) | `rules.banned` (`id`, `title`, `text`, optional `except` list) |
| Explicitly allowed things (confusing cases, e.g. Fullbright) | `rules.allowed` (`id`, `title`, `text`) |
| Rule acceptance text (not shown on the site; matches the in-game text) | `rules.acceptance.statement` |
| Calendar heading, act buttons | `calendar.title`, `calendar.acts` (`comingSoon: true` shows a greyed, disabled button) |
| Calendar months, time zone | `calendar.months`, `calendar.timezone` |
| Days shown in the single calendar grid | `calendar.activeDays` (`2026-12-20` to `2027-01-09`) |
| Events (each has its own `color` on the calendar) | `calendar.events` |
| Discord invite (header button on every page) | `resources.links` |
| Home page countdown target (event id) | `calendar.launchEvent` |

Rules for editing:

- Don't invent links. The Setup page shows a download only for a GitHub release
  asset URL (per version in `setup.companion.versions`); `npm run check` rejects anything else.
- **Untimed events:** give a date only (`"2027-01-03"`). They show as **Time TBA** (or
  **Time TBD** with `tentative: true`, for possible events) and are never
  turned into a midnight time. Timed events need an explicit offset
  (`"2026-12-20T14:30:00-08:00"`).
- Events are placed and timed in `calendar.timezone` (Pacific) for every viewer. No time zone
  label is shown on the site.
- Members can only view the months in `calendar.months`. `npm run check` fails if an event falls
  outside them.

> **Never put the server IP, address or port anywhere in this repository.** The site is
> public. `npm run check` fails if it finds an IP address, a `host:port`, the default Minecraft
> port, or an address-like field in `content.js`.

### Where the current facts came from

These were supplied by the server owner from local files that are **not** part of this
repository:

| Content | Source |
| --- | --- |
| Calendar events (America/Los_Angeles) | `volar-companion/client-integrity/calendar/calendar.json`. |
| Rules (all except "No videos on social media") | `volar-companion/src/main/resources/modules/rules/config.yml` and `reference/barbar/plugins/AcceptTheRules/rules.yml` (spelling and formatting tidied, meaning unchanged) |
| Server info: Minecraft 26.3, any client version via ViaVersion | owner confirmation |
| Discord invite `https://discord.gg/AUC37YXKwz` | the Barbar Companion mod |
| Barbar Companion download | Barbar Setup, MC 26.3 / 26.2 / 1.21.11, from GitHub release `setup-1.1.7` in `exoflex6/barbar-data` |

"No videos on social media" and its permanent ban were set by the server owner directly.

The other penalties were drafted for the owner, who adopted them as written. They are not part of any source file.

## Page URLs (for the Minecraft mod)

Every page is a real folder with its own `index.html`, so these URLs work directly with no
redirects or client-side routing. Production base: `https://hub.student.equipment`.

| Page | URL |
| --- | --- |
| Home | `/` |
| Calendar (all days, Dec 20 – Jan 9) | `/calendar/` |
| Calendar, a month's first event day selected | `/calendar/?month=2026-12` or `/calendar/?month=2027-01` |
| Calendar, a day | `/calendar/?day=2026-12-20` |
| Calendar, an event | `/calendar/?event=<id>`: `server-start`, `nether-opens`, `hunger-games-dec-27`, `item-rush-dec-30`, `end-fight`, `wither-fight`, `border-fall` |
| Rules | `/rules/` |
| A rule | `/rules/#rule-<id>`: `no-hacks`, `no-exploits`, `no-seed-cracking`, `no-spawn-killing`, `no-griefing`, `language`, `no-inappropriate-content`, `no-social-media-uploads`, `no-loopholes` |
| Penalties | `/rules/#penalties`, one rule: `/rules/#penalty-<id>` |
| Banned / Explicitly allowed | `/rules/#banned`, `/rules/#allowed` |
| Setup | `/setup/` (sections: `#download`, `#install`) |

Calendar URLs outside December 20, 2026 – January 9, 2027, or with invalid values, are clamped
to the nearest allowed day, and a short notice explains this. Unknown event ids open the
calendar with the first event day selected.

## Design

The original Minecraft-style layout (beveled block panels, pixel buttons, block-strip header
and hero ground) recoloured to Barbar's palette only: golden yellow `#F8D64A`, warm cream
`#F3EAC7` and charcoal grounds. Page icons (clock, book, pickaxe, chest…) are the original colourful 8×8 pixel icons in `assets/js/common.js`. The header logo, favicon and app icon are the Barbar pixel bird,
converted pixel for pixel from the owner's 40×40 image (trimmed by the owner: two tail pixels, a bright pixel at the left edge of the head, the pixel below the feet and the pixel right of the right foot removed) into `assets/img/barbar-icon.svg` (one
square per pixel, white background removed), so it stays sharp at any size. PNG copies:
`favicon.ico` (site root, fallback for every page), `icon-66.png` and `apple-touch-icon.png` (180×180 on charcoal). No external images or fonts.

All colours are CSS variables at the top of `assets/css/site.css`, with the gold/cream state
overrides at the end of the file.

## Structure

```
index.html            Home
calendar/index.html   Calendar
rules/index.html      Rules
setup/index.html      Setup: install Barbar Companion
404.html              Not-found page (GitHub Pages)
assets/js/content.js  ← all editable member content
assets/js/common.js   shared helpers (escaping, pending states, icons, time zones, .ics export)
assets/js/<page>.js   one script per page
assets/css/site.css   theme (Minecraft-style layout in gold, cream and charcoal)
assets/img/           site icon: barbar-icon.svg (pixel-exact, scales cleanly), icon-66.png, apple-touch-icon.png
scripts/check.mjs     static checks
```

## Preview locally

```bash
npm run preview
```

Then open <http://localhost:8080/>. Any static file server works.

## Checks

```bash
npm run check
```

Needs Node 18 or newer and installs nothing. It checks:

- script syntax
- the shape of `content.js`: dates, ids, URLs, months, time zone, penalties matching rule ids
- local links and assets, nav consistency and duplicate ids
- that no server address is exposed

It also warns about a missing Companion download link, midnight event times and rules
without a penalty.

## In-game calendar

`calendar.json` is what Barbar Companion's in-game calendar shows. It is generated from the
events in `content.js`: run `npm run calendar` after changing events. `npm run check` fails
until it matches.

## Deployment

The site is live at `https://hub.student.equipment`, served by GitHub Pages from the root of
the `main` branch of `exoflex6/barbar-site`. There is no build step and no workflow.

- **Account:** publish only as the `exoflex6` account. Commits are authored as
  `EXOFLEX <202019424+exoflex6@users.noreply.github.com>`.
- **Domain:** the `CNAME` file sets `hub.student.equipment`. Keep it.
- **History:** by the owner's choice, `main` holds a single commit. Each publish replaces it
  with one fresh commit (no parent) containing the current site, then force-pushes it:

  ```bash
  tree=$(git rev-parse HEAD^{tree})
  commit=$(GIT_AUTHOR_NAME=EXOFLEX GIT_AUTHOR_EMAIL=202019424+exoflex6@users.noreply.github.com \
    GIT_COMMITTER_NAME=EXOFLEX GIT_COMMITTER_EMAIL=202019424+exoflex6@users.noreply.github.com \
    git commit-tree "$tree" -m "Publish Barbar site")
  git push --force origin "$commit":main
  ```

- **Verify after publishing:** open `https://hub.student.equipment/rules/`,
  `/rules/#banned`, `/rules/#penalties`, `/calendar/?event=server-start` and `/setup/`
  and confirm the current content (rules version `1.3.0-website`, nine confirmed rules, the
  seven events (Hunger Games and Item Rush at 4:00 PM), Minecraft 26.3 on Home, the countdown to Server Start, the Discord button in the header).

### Dependency: server rule-acceptance configs

The server's source initialization defaults and both local server config copies have already
been edited (locally, by the owner) to show a clickable
`https://hub.student.equipment/rules/` line, rules version **`1.3.0-website`**, and the formal
acceptance text in `rules.acceptance.statement`. Those server configs have **not** been
reloaded, restarted or deployed.

**Order matters:** verify the live website first (see above). Only then reload or restart
the server with the new rule configs. Otherwise players would be asked to accept rules
"at this website" while the live page still shows the old content.

The website now has a ninth rule (no videos on social media) that the server's local rule
configs may not mention yet. Decide with the owner whether the configs and `rules.version`
need updating before reloading them.

Keep these in sync whenever either side changes: `rules.version`, `rules.url` and the
acceptance statement here must match the server's rule config.

Also note:

- The Setup download is live for Minecraft 26.3, 26.2 and 1.21.11 via
  `setup.companion.versions`, served from GitHub release `setup-1.1.7` in `exoflex6/barbar-data`.
  To add or change a version, edit that list (each entry a GitHub release `.jar`).
