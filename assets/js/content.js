/*
 * ============================================================================
 *  BARBAR MEMBER HUB — SITE CONTENT
 * ============================================================================
 *  This is the ONE file to edit when server facts change. Every page reads
 *  from it. You do not need to touch any HTML, CSS or other JS.
 *
 *  Rules for editing:
 *   - Leave a value as `null` (or an empty list `[]`) when the fact is not
 *     confirmed yet. The site then shows a clear "Pending" / empty state
 *     instead of guessing.
 *   - NEVER put the server IP / address / port in this file. The site is
 *     public and the address is intentionally not published. `npm run check`
 *     fails if it finds anything that looks like an IP or a `:port`.
 *   - Dates use ISO 8601. Give timed events an explicit UTC offset, e.g.
 *     "2026-12-12T19:00:00-08:00". Times are shown in Pacific time.
 *   - Strings are shown as plain text (HTML is escaped), so no markup needed.
 *
 *  After editing, run `npm run check` (needs Node 18+, no install required).
 * ============================================================================
 */
window.BARBAR_CONTENT = {
  /* ------------------------------------------------------------------------
   * General
   * --------------------------------------------------------------------- */
  site: {
    // The server's name, written exactly like this everywhere.
    name: "Barbar - Act I",
    // Secondary mark used in existing Barbar branding. Shown small in the
    // home page banner. Set to null to hide.
    subtitle: "Ascension",
    // true = show small "Editor: set <field>" hints next to pending facts on
    // member pages (useful while drafting). Keep false for members; the field
    // names are documented in README.md.
    showEditorHints: false,
  },

  /* ------------------------------------------------------------------------
   * Server info (shown on the Home page)
   * --------------------------------------------------------------------- */
  server: {
    // The Minecraft version the server runs.
    minecraftVersion: "26.3",
    // Shown under the version. Players on any client version can join
    // because the server runs ViaVersion.
    clientNote: "Any client version can join, thanks to ViaVersion.",
    // How players connect (a "Connecting" row on Home). null = no row.
    // Never put the server address in this file.
    connectNote: "Once you have Barbar Companion, there will be a button in game that connects you directly to Barbar, so there's no need to type in the IP!",
    // Shown under the button picture.
    connectFirstJoin: "The first time you join, you'll need to enter your first name and be approved before you can play, unless you're already whitelisted.",
    // Picture of the in-game connect button (a wide, horizontal image), shown
    // under connectNote. Put the file in assets/img/ and set its path here, for
    // example "/assets/img/connect-button.png". null = no picture.
    connectImage: "/assets/img/connect-button.png",
    // Describes the picture for screen readers.
    connectImageAlt: "The in-game Barbar button: the word Barbar with a green dot.",
    // Voice chat row on the Home page: the mod name with its icon, then the
    // notes. Icon: the Simple Voice Chat mod icon, from the mod's GitHub repo.
    voiceChatMod: "Simple Voice Chat",
    voiceChatIcon: "/assets/img/simple-voice-chat.png",
    voiceChatNote: "Not required to use, but Barbar Companion (or Barbar Setup) downloads it automatically.",
    voiceChatHelp: "Not sure how it works? Just ask around. Other players will be happy to help.",
  },

  /* ------------------------------------------------------------------------
   * Contacting staff: shown on Home (Server info) and as its own section on
   * the Rules page (/rules/#contact-staff). `important` shows as a
   * highlighted notice; set it to null when it no longer applies.
   * --------------------------------------------------------------------- */
  staff: {
    contact: "For questions, help or to appeal a penalty, DM a staff member on Discord.",
    important: "Right now, the only staff member is the server owner, so make sure you contact him.",
  },

  /* ------------------------------------------------------------------------
   * Setup: installing Barbar Companion with Fabric
   * --------------------------------------------------------------------- */
  setup: {
    companion: {
      // Name of the download on the Setup page.
      name: "Barbar Setup",
      // true = label the download as a beta on the Setup page.
      beta: true,
      // One entry per supported Minecraft version (newest first). The Setup
      // page shows a version picker; the player chooses their Minecraft
      // version and downloads the matching .jar.
      //   minecraft: the Minecraft version this jar is for (shown in the picker).
      //   url: the matching GitHub release asset (.jar), for example:
      //     https://github.com/<owner>/<repo>/releases/latest/download/<file>.jar
      //     https://github.com/<owner>/<repo>/releases/download/<tag>/<file>.jar
      // Leave the list empty ([]) for "coming soon". `npm run check` rejects
      // any url that isn't a GitHub release asset URL.
      //
      // Publishing a newer Setup: cut a GitHub release of the new jars (keeping
      // these asset filenames) and update each url's tag here.
      versions: [
        { minecraft: "26.3", url: "https://github.com/exoflex6/barbar-data/releases/download/setup-1.1.6/barbar-setup-26.3.jar" },
        { minecraft: "26.2", url: "https://github.com/exoflex6/barbar-data/releases/download/setup-1.1.6/barbar-setup-26.2.jar" },
        { minecraft: "1.21.11", url: "https://github.com/exoflex6/barbar-data/releases/download/setup-1.1.6/barbar-setup-1.21.11.jar" },
      ],
      // Shown under the picker, in the player's own words.
      otherVersionsNote: "Want a different Minecraft version? Ask the owner and it might be added to this list.",
    },
  },

  /* ------------------------------------------------------------------------
   * Rules
   *   Source: volar-companion/src/main/resources/modules/rules/config.yml and
   *   reference/barbar/plugins/AcceptTheRules/rules.yml (the server owner's
   *   rule text, with spelling/formatting tidied without changing meaning).
   *
   *   confirmed: the official server rules, shown as binding.
   *     { id, title, details, allowed?, nonExhaustive? }
   *     - id becomes a direct link: /rules/#rule-<id>
   *     - allowed: an explicit exception, shown in its own callout
   *     - nonExhaustive: adds "This list is not exhaustive."
   *
   *   penalties: how penalties work (principles) and the penalty for each
   *   rule (byRule, keyed by rule id; link: /rules/#penalty-<id>).
   * --------------------------------------------------------------------- */
  rules: {
    // Canonical public address of the rules page (used in acceptance text
    // and by the Minecraft mod).
    url: "https://hub.student.equipment/rules/",
    // Rules version used by the server's rule-acceptance config. The Rules
    // page shows it without "-website" (as 1.3.0).
    version: "1.3.0-website",
    lastUpdated: null, // e.g. "2026-12-01"
    confirmed: [
      {
        id: "no-hacks",
        title: "No hacks",
        details:
          "No hacks, including movement, combat, block, item and render hacks, ESP and X-ray.",
        nonExhaustive: true,
      },
      {
        id: "no-exploits",
        title: "No exploits, dupe glitches or illegal items",
        details:
          "Don't use exploits or duplication glitches, and don't obtain or use illegal items such as bedrock.",
        allowed: "TNT dupers and sand dupers are explicitly allowed.",
      },
      {
        id: "no-seed-cracking",
        title: "No seed cracking",
        details:
          "Don't crack or otherwise obtain the world seed, whether by using mods, clients, other software or any other method.",
      },
      {
        id: "no-spawn-killing",
        title: "No spawn killing",
        details:
          "Don't kill a player at their spawn point immediately after they respawn.",
      },
      {
        id: "no-griefing",
        title: "No griefing player bases or builds",
        details:
          "Griefing means destroying another player's creations (with TNT, tools, mobs or any other means) randomly or outside of immediate self-defense or retaliation. It also includes random block placement and killing their mobs.",
        nonExhaustive: true,
      },
      {
        id: "language",
        title: "Minimal swearing, no slurs",
        details: "Keep swearing to a minimum. Slurs are never allowed.",
      },
      {
        id: "no-inappropriate-content",
        title: "No inappropriate content",
        details: "No inappropriate structures, images or other content.",
      },
      {
        id: "no-social-media-uploads",
        title: "No videos on social media",
        details:
          "Making videos or other recordings of the server and uploading them to social media, such as YouTube, is not allowed.",
      },
      {
        id: "no-loopholes",
        title: "No loopholes",
        details:
          "These rules are general on purpose. Looking for loopholes, or doing something equivalent to a listed offense that isn't spelled out here, is also prohibited.",
      },
    ],

    penalties: {
      principles: [
        "Penalties scale with severity, intent, impact on other players and repetition. A first minor or accidental offense usually gets a warning.",
        "Players are expected to restore or repay damage they caused. Staff may roll back changes and remove items gained by breaking a rule.",
        "Temporary restrictions (such as a chat mute) or temporary bans come next. Exact durations are set by the server owner.",
        "Serious or repeated offenses can skip steps and escalate up to a permanent ban.",
        "Every penalty can be appealed by contacting staff. The appeal is reviewed by someone other than the staff member who issued it, where possible.",
      ],
      byRule: {
        "no-hacks": {
          severity: "Serious",
          steps: [
            "Confirmed use: temporary ban, plus removal of items and progress gained by cheating.",
            "Repeat offense: permanent ban.",
          ],
        },
        "no-exploits": {
          severity: "Moderate to serious",
          steps: [
            "Minor or accidental use: warning, and duplicated or illegal items are removed.",
            "Deliberate or large-scale use: temporary ban, plus removal of the items and anything made from them.",
            "Repeat offense: longer ban, up to a permanent ban.",
          ],
          note: "TNT and sand dupers are allowed and are never penalized.",
        },
        "no-seed-cracking": {
          severity: "Serious",
          steps: [
            "Confirmed seed cracking or seed use: temporary ban, plus removal of advantages gained from it.",
            "Repeat offense: permanent ban.",
          ],
        },
        "no-spawn-killing": {
          severity: "Moderate",
          steps: [
            "First offense: warning, and staff may return items the victim lost.",
            "Repeat offense: temporary restriction or temporary ban.",
            "Continued spawn killing: longer temporary ban, up to a permanent ban.",
          ],
        },
        "no-griefing": {
          severity: "Moderate to serious, depending on the damage",
          steps: [
            "Minor griefing: warning, and the griefer must repair or repay the damage (or staff roll it back).",
            "Significant damage: temporary ban plus restoration of the damage.",
            "Repeat or large-scale griefing: longer ban, up to a permanent ban.",
          ],
          note: "Destruction within immediate self-defense or retaliation is covered by the rule's exception. Staff review the context before acting.",
        },
        language: {
          severity: "Minor (swearing) to serious (slurs)",
          steps: [
            "Excessive swearing: reminder, then warning, then a temporary chat mute.",
            "Any slur: no warning step. Temporary mute or temporary ban.",
            "Repeat slurs: longer ban, up to a permanent ban.",
          ],
        },
        "no-inappropriate-content": {
          severity: "Moderate to serious",
          steps: [
            "First offense: warning, and the content must be removed (or staff remove it).",
            "Severe or repeat offense: temporary ban.",
            "Extreme or continued offenses: permanent ban.",
          ],
        },
        "no-social-media-uploads": {
          severity: "Serious",
          steps: ["Permanent ban."],
        },
        "no-loopholes": {
          severity: "Same as the closest listed rule",
          steps: [
            "Handled with the penalties of the rule the conduct is equivalent to.",
          ],
        },
      },
    },

    // Formal acceptance statement: the text the in-game Accept button uses.
    // Not shown on the website; kept here so it matches the server's config.
    // Banned: things removed from the server, so players know what to expect
    // (shown after the penalties). Each item: id (for /rules/#banned-<id>), title, text, and
    // optional `except` (a list of allowed exceptions).
    banned: [
      {
        id: "netherite",
        title: "Netherite",
        text: "Netherite isn't on Barbar. The recipes for netherite armor and other netherite items are blocked, so you can't make them. You can still make:",
        except: ["Netherite hoes", "Netherite armor trims"],
      },
      {
        id: "spear-enchantments",
        title: "Spear enchantments",
        text: "Lunge is removed from the game: it's not in any loot, villager trades or the enchanting table, it can't be put on a spear, and it's taken off any item that has it. Sharpness can't be put on spears, and it's taken off any spear that has it.",
      },
      {
        id: "maces",
        title: "Maces",
        text: "Maces will have debuffs on Barbar. The mace debuffs will be listed here soon.",
      },
      {
        id: "weakness-slowness",
        title: "Weakness and Slowness",
        text: "Weakness and Slowness don't affect players on Barbar, whatever the source: potions, tipped arrows, mobs or anything else. They still work on mobs.",
      },
      {
        id: "harming-arrows",
        title: "Tipped arrows of Harming",
        text: "Tipped arrows of Harming (including Harming II) can't be crafted, shot from a bow or crossbow, fired from a dispenser or picked up. Any you have are removed from your inventory.",
      },
    ],

    // Notice shown at the bottom of the Banned list. null = none.
    bannedNote: "Sorry, this list may not cover everything. Some things that have been removed or changed on the server might not be listed here yet.",

    // Explicitly allowed: things that might seem against the rules but are
    // allowed. Not a mod or texture pack list; for anything that could be
    // confusing. Each item: id (for /rules/#allowed-<id>), title, text.
    allowed: [
      {
        id: "fullbright",
        title: "Fullbright",
        text: "Fullbright (full brightness, so you can see in the dark) is allowed.",
      },
    ],

    acceptance: {
      statement:
        "By clicking Accept, you acknowledge that you have read and understood the server rules at this website and agree to comply with them and with the published penalties currently in effect.",
    },
  },

  /* ------------------------------------------------------------------------
   * Calendar
   *   Source: volar-companion/client-integrity/calendar/calendar.json
   *
   *   timezone:     IANA zone the schedule is defined in (Pacific). Event
   *                 dates, times and the grid always follow this zone. No zone
   *                 label is shown on the site.
   *   months:       the ONLY months members can view, in order ("YYYY-MM").
   *                 Navigation, keyboard and URLs are clamped to these.
   *   defaultMonth: month shown when no date is in the URL.
   *
   *   Event fields:
   *     id          url-safe unique id (direct link: /calendar/?event=<id>)
   *     title       required
   *     start       timed:    "2026-12-19T14:00:00-08:00" (explicit offset)
   *                 untimed:  "2027-01-03" (date only, shown as "Time TBA";
   *                 never converted to midnight)
   *     end         optional, same format as start
   *     location    optional in-game place (never the IP!)
   *     category    "event" | "build" | "maintenance" | "meeting" | "other"
   *     color       optional colour for this event on the calendar, e.g. "#ff6b5e"
   *                 (each event gets its own colour automatically if left out)
   *     description optional text shown under the event on the calendar and
   *                 Home page. Leave it as "" to show nothing.
   *     note        optional small print, e.g. where a fact came from
   *     tentative   true = a possible event that isn't confirmed; a date-only
   *                 tentative event shows "Time TBD" instead of "Time TBA"
   * --------------------------------------------------------------------- */
  calendar: {
    timezone: "America/Los_Angeles",
    months: ["2026-12", "2027-01"],
    // Days shown on the calendar: Server Start to Border Fall. Days outside this
    // window are greyed out.
    activeDays: { start: "2026-12-20", end: "2027-01-09" },
    defaultMonth: "2026-12",
    // Heading above the calendar grid.
    title: "December 20 – January 9",
    // Buttons under the heading. The current act is shown as selected;
    // comingSoon: true shows a greyed, disabled button.
    // Add more later, e.g. { name: "Act II", comingSoon: true }.
    acts: [{ name: "Act I" }],
    // The Home page counts down to this event (by id) until it starts, then
    // shows the current or next event instead.
    launchEvent: "server-start",
    events: [
      {
        id: "server-start",
        color: "#8fd14f",
        title: "Server Start",
        start: "2026-12-20T14:30:00-08:00",
        category: "event",
        description: "Barbar begins. See you on the server!",
      },
      {
        id: "nether-opens",
        color: "#ff6b5e",
        title: "Nether Opens",
        start: "2026-12-22T14:00:00-08:00",
        category: "event",
        description: "",
      },
      {
        id: "end-fight",
        color: "#c9a8ff",
        title: "End Fight",
        start: "2026-12-27T16:00:00-08:00",
        category: "event",
        description: "",
      },
      {
        id: "possible-event-dec-29",
        color: "#f0a35e",
        title: "Possible Event",
        tentative: true,
        start: "2026-12-29",
        category: "event",
        description: "",
      },
      {
        id: "possible-event-dec-31",
        color: "#f0a35e",
        title: "Possible Event",
        tentative: true,
        start: "2026-12-31",
        category: "event",
        description: "",
      },
      {
        id: "wither-fight",
        color: "#b3b8c3",
        title: "Wither Fight",
        start: "2027-01-03",
        category: "event",
        description: "",
      },
      {
        id: "possible-event-jan-6",
        color: "#f0a35e",
        title: "Possible Event",
        tentative: true,
        start: "2027-01-06",
        category: "event",
        description: "",
      },
      {
        id: "border-fall",
        color: "#F8D64A",
        title: "Border Fall",
        start: "2027-01-09",
        category: "event",
        description: "The finale of Barbar - Act I.",
      },
    ],
  },

  /* ------------------------------------------------------------------------
   * Member resources
   *   Links shown on the Resources page. Only add real, confirmed links.
   *   { title: "...", url: "https://...", description: "..." (optional) }
   *   The Discord invite is the one used by the Barbar Companion mod.
   * --------------------------------------------------------------------- */
  resources: {
    links: [
      {
        title: "Join the Barbar Discord",
        url: "https://discord.gg/AUC37YXKwz",
      },
    ],
  },
};
