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
   * Alert
   *   A big banner at the top of every page, plus a popup each visitor sees
   *   once. Set to null for no alert.
   *     id     change it for every new alert, so the popup shows again
   *     title  the headline
   *     lines  { label, text, until }: a line disappears by itself at `until`
   *            (ISO time with offset). With no lines left, the alert is gone.
   *     link   optional button: { label, page } (page is a path on this site)
   * --------------------------------------------------------------------- */
  alert: {
    id: "end-fight-delay-jan-3",
    title: "The End Fight is delayed by 24 hours",
    lines: [
      { label: "End Fight", text: "Now Sunday, January 3 at 4:00 PM PT (was Saturday, January 2).", until: "2027-01-03T16:00:00-08:00" },
      { label: "Maintenance", text: "Saturday, January 2, 4:00–6:00 PM PT. The server is closed during this time.", until: "2027-01-02T18:00:00-08:00" },
    ],
    link: { label: "See the calendar", page: "/calendar/?event=end-fight" },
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
    voiceChatNote: "Not required to use, but Barbar Companion downloads it automatically.",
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
      name: "Barbar Companion",
      // true = label the download as a beta on the Setup page.
      beta: false,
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
      // Permanent per-Minecraft links. The production release publisher refreshes
      // these aliases automatically; do not change these URLs for each release.
      versions: [
        { minecraft: "26.3", url: "https://github.com/exoflex6/barbar-data/releases/download/companion-latest/barbar-companion-26.3.jar" },
        { minecraft: "26.2", url: "https://github.com/exoflex6/barbar-data/releases/download/companion-latest/barbar-companion-26.2.jar" },
        { minecraft: "1.21.11", url: "https://github.com/exoflex6/barbar-data/releases/download/companion-latest/barbar-companion-1.21.11.jar" },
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
    version: "1.10.0-website",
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
        allowed: "TNT, sand, carpet, rail and tripwire (string) dupers are explicitly allowed.",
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
        title: "No inappropriate or political content",
        details: "No inappropriate or political structures, images or other content.",
      },
      {
        id: "no-social-media-uploads",
        title: "No videos on social media",
        details:
          "Making videos or other recordings of the server and uploading them to social media, such as YouTube, is not allowed.",
      },
      {
        id: "no-extra-armor",
        title: "No spare armor sets in fights",
        details:
          "During a fight, don't carry extra sets of armor in your inventory to swap in. Wear one set and carry no spare armor pieces until the fight is over.",
      },
      {
        id: "no-fight-escapes",
        title: "No escaping fights with Riptide, elytra, Lunge, ender pearls or the safe zone",
        details:
          "Once you're in a fight, don't escape it with a Riptide trident, an elytra, a spear's Lunge or an ender pearl, or by going into the spawn safe zone, even after the 15-second combat timer ends. You can still use those items as part of the fight, such as to close in, get high ground, set up a mace hit, reach a trap or briefly make distance, but not to stay away for an extended time.",
      },
      {
        id: "no-loopholes",
        title: "No loopholes",
        details:
          "These rules are general on purpose. Looking for loopholes, or doing something equivalent to a listed offense that isn't spelled out here, is also prohibited.",
      },
      {
        id: "owner-discretion",
        title: "The owner has the final say on penalties",
        details:
          "The server owner reserves the right to give whatever penalty they see as fitting for what happened, even if it's different from the one listed. These rules are here so you and other players share an understanding of what to be careful about and which penalties are most likely.",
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
          note: "TNT, sand, carpet, rail and tripwire dupers are allowed and are never penalized.",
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
        "no-extra-armor": {
          severity: "Moderate",
          steps: [
            "First offense: warning, and staff may return items the other player lost.",
            "Repeat offense: temporary ban.",
            "Continued offenses: longer temporary ban.",
          ],
        },
        "no-fight-escapes": {
          severity: "Moderate",
          steps: [
            "Escaping with a Riptide trident: the trident is removed.",
            "Escaping with an elytra or a spear's Lunge: the elytra or spear is given to the player you were fighting. If a team attacked you, it goes to whoever started the fight. If you left and came back, it goes to the first player you hit, or who hits you, after you return.",
            "Escaping with an ender pearl: all the armor you were wearing (helmet, chestplate, leggings and boots, whichever you had on) is given to the player you were fighting.",
            "Escaping into the spawn safe zone: the same as with an ender pearl. All the armor you were wearing is given to the player you were fighting.",
            "Repeat offense: temporary ban.",
          ],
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
        text: "Most netherite gear isn't on Barbar. Netherite armor, swords and axes can't be crafted or upgraded at a smithing table, can't be used or worn, and any you have are removed. You can still make:",
        except: ["Netherite pickaxes", "Netherite shovels", "Netherite hoes", "Netherite bows", "Netherite crossbows", "Netherite armor trims"],
      },
      {
        id: "spear-enchantments",
        title: "Spears",
        text: "Spears can be crafted on Barbar, but some enchantments aren't allowed. Lunge is removed from the game: it's not in any loot, villager trades or the enchanting table, it can't be put on a spear, and it's taken off any item that has it. Sharpness can't be put on spears, and it's taken off any spear that has it. A spear hit, whether a jab or a charge, can do at most 15 damage (7.5 hearts).",
      },
      {
        id: "maces",
        title: "Maces",
        text: "Maces are limited on Barbar:",
        except: [
          "Only 3 maces can exist on the server at once. When one is destroyed (it breaks, or burns, falls into the void or despawns as a dropped item), another can be made.",
          "Crafting a mace starts the Mace Ritual: the ingredients are used up, everyone on the server is told where it is, and the mace appears there 5 minutes later. Only one ritual can happen at a time, and crafters can't make maces.",
          "When the ritual's mace is first picked up, everyone within 50 blocks (including whoever picks it up) can't craft a mace for 36 hours.",
          "Maces can't be kept in ender chests, even inside a shulker box or bundle. Any already there move to your inventory.",
          "After a mace hit, the mace has a 5-second cooldown.",
          "A mace hit can do at most 15 damage (7.5 hearts), however far you fall.",
          "Density goes up to III, not V.",
          "Breach is removed from the game: it's not in any loot, villager trades or the enchanting table, it can't be put on a mace, and it's taken off any item that has it.",
        ],
      },
      {
        id: "back",
        title: "/back",
        text: "/back doesn't exist on Barbar, so you can't teleport back to where you died or teleported from. You're still told your death coordinates.",
      },
      {
        id: "smelters-pickaxe",
        title: "Smelter's Pickaxe",
        text: "The Smelter's Pickaxe can't be crafted on Barbar, and ores don't smelt when you mine them.",
      },
      {
        id: "grave-quick-loot",
        title: "Grave quick-loot",
        text: "Sneak + right-clicking a grave doesn't take everything at once. Right-click it to open it and take your items.",
      },
      {
        id: "arrow-railguns",
        title: "Arrow railguns",
        text: "Explosions can't speed up arrows, so TNT arrow cannons don't work. An arrow hit also does at most 24 damage (12 hearts), about the hardest hit a fully drawn Power V bow can do.",
      },
      {
        id: "ender-pearls",
        title: "Ender pearls",
        text: "You can't run away from a fight with ender pearls. While you're in combat and for 20 seconds after it ends, they don't work at all: you can't throw one, and one you threw earlier, even one waiting in a stasis chamber, breaks without teleporting you. The rest of the time they work normally.",
      },
      {
        id: "in-combat",
        title: "While you're in combat",
        text: "After you hit or are hit by another player, you're in combat for 15 seconds. While in combat you can't use Riptide tridents, glide with an elytra (you drop out of a glide when combat starts), or open any container except chests and trapped chests (copper chests count as chests): no ender chests, shulker boxes, barrels, furnaces, hoppers, dispensers, brewing stands, chest minecarts, chest boats or pack animals' chests. Each wind charge you throw puts wind charges on a 3-second cooldown. You also can't get any debuff while in combat, from players, mobs or anything else, and debuffs you already had are removed.",
      },
      {
        id: "tnt-minecarts",
        title: "Stacked TNT minecarts",
        text: "Only one TNT minecart can be in a single block, so they can't be stacked on one rail. TNT minecart explosions also do less damage than usual.",
      },
      {
        id: "weakness-slowness",
        title: "Weakness and Slowness",
        text: "Weakness and Slowness don't affect players on Barbar, whatever the source: potions, tipped arrows, mobs or anything else. They still work on mobs.",
      },
      {
        id: "explosive-pvp",
        title: "Crystal, anchor and bed PvP",
        text: "End crystals, respawn anchors and beds can't hurt other players: their explosions only hurt whoever set them off. Respawn anchors and beds that blow up in the Nether or the End don't break any blocks.",
      },
      {
        id: "harming-arrows",
        title: "Tipped arrows of Harming",
        text: "Tipped arrows of Harming (including Harming II) can't be crafted, shot from a bow or crossbow, fired from a dispenser or picked up. Any you have are removed from your inventory. Any other tipped arrow does no damage and gives no effect when it hits a player.",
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
      {
        id: "dupers",
        title: "TNT, sand, carpet, rail and tripwire dupers",
        text: "Duplicating TNT, sand and other falling blocks, carpets, rails and string (tripwire) with dupers is allowed and never penalized.",
      },
      {
        id: "orbital-strike-cannons",
        title: "Orbital strike cannons",
        text: "Orbital strike cannons are explicitly allowed.",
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
    defaultMonth: "2027-01",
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
        start: "2026-12-23T14:00:00-08:00",
        category: "event",
        description: "",
      },
      {
        id: "soulhunt",
        color: "#3fc5d6",
        title: "Soulhunt",
        start: "2026-12-24T00:00:00-08:00",
        end: "2026-12-30T00:00:00-08:00",
        category: "event",
        description: "",
        // Its card in the Events section of the Resources page, with a "How Soulhunt works" button to it
        // on the calendar and home page. With no `lines`, the card uses the event's `intro` below.
        guide: {
          commands: [
            { command: "/souls", text: "your souls, your rank and how long is left." },
            { command: "/podium", text: "the winners, once Soulhunt has ended. Barbar Companion shows them on a podium." },
          ],
        },
        // Shown once in Barbar Companion before joining while the event runs (see companion.json).
        intro: [
          "A multi-day hunt for souls. Here's how it works:",
          "Everyone starts with 1 soul.",
          "Kill another player and you take one of their souls. Dying any other way costs you nothing.",
          "A player with no souls has nothing to take: killing them gets you nothing.",
          "However many souls you carry, a death only costs you one.",
          "Logging out or falling to your death right after a player hits you still counts as their kill.",
          "The top 3 with the most souls win prizes, and 4th and 5th get a mention. A tie goes to whoever reached that number of souls first.",
          "Check your souls any time with /souls. Ends Dec 30 at 12:00 AM PST.",
        ],
      },
      {
        id: "hunger-games-dec-27",
        color: "#f0a35e",
        title: "Hunger Games",
        start: "2026-12-27T16:00:00-08:00",
        category: "event",
        description: "",
        guide: {
          lines: [
            "Joining opens an hour before the start. Type /join to go to the waiting room. Everything you have is saved and given back when you leave, and nothing from the arena comes back with you.",
            "It needs at least 2 players. Once it starts, nobody new can join.",
            "Everyone starts on their own spot, frozen for a 15-second countdown. There's no grace period: from GO it's every player for themselves.",
            "For the first 25 seconds, names and skins are hidden and chat and voice chat are off.",
            "Weapons, armor, food and wool are in chests around the arena, and the chests refill at 10 and 20 minutes.",
            "You can't break or place anything except wool from the chests, and there are no mobs.",
            "The border starts closing at 5 minutes and keeps shrinking. Nobody gets past it.",
            "At 22 minutes everyone left glows. At 30 minutes sudden death starts: everyone takes damage until one player is left.",
            "When you're out you spectate. Giving information to living players gets you a one-day ban. /leave any time to go back with your own things. Leaving while still alive counts as dying, and your arena loot drops where you stand.",
            "The top 3 get Gold, Silver and Bronze, and the results are shown to everyone.",
          ],
          commands: [
            { command: "/join", text: "go to the waiting room, once joining opens." },
            { command: "/leave", text: "go back with everything you had before." },
          ],
        },
      },
      {
        id: "item-rush-dec-30",
        color: "#2f9e57",
        title: "Item Rush",
        start: "2026-12-30T16:00:00-08:00",
        category: "event",
        description: "",
        guide: {
          lines: [
            "Everyone online when it starts is entered, and so is anyone who joins during the first round.",
            "Each round, a random item is shown big on your screen, then moves up into the boss bar at the top with the time left.",
            "Get that item: the first 20 players to get one go through. Everyone else is out.",
            "A copy you already had when the item was shown doesn't count. You need a new one.",
            "Each round has 3 minutes, and it ends early once every spot is taken. If nobody has found the item when time runs out, another minute is added until somebody does.",
            "The spots go 20, then 12, 8, 5 and 3, and the last round has a single winner, shown on everyone's screen.",
            "The items get harder as the spots shrink: early rounds are quick crafts, and the final asks for something rare.",
            "The scoreboard on the side shows the round, the item, the time left and who has made it through, even after you're out.",
          ],
          commands: [
            { command: "/itemrush", text: "the current round, item and players left." },
          ],
        },
      },
      {
        id: "maintenance-jan-2",
        color: "#e5484d",
        title: "Maintenance",
        start: "2027-01-02T16:00:00-08:00",
        end: "2027-01-02T18:00:00-08:00",
        category: "event",
        description: "The server is closed during maintenance.",
      },
      {
        id: "end-fight",
        color: "#c9a8ff",
        title: "End Fight",
        start: "2027-01-03T16:00:00-08:00",
        category: "event",
        description: "Delayed by 24 hours. It was planned for January 2.",
      },
      {
        id: "item-rush-jan-5",
        color: "#2f9e57",
        title: "Item Rush",
        start: "2027-01-05T16:00:00-08:00",
        category: "event",
        description: "",
        guide: {
          lines: [
            "Everyone online when it starts is entered, and so is anyone who joins during the first round.",
            "Each round, a random item is shown big on your screen, then moves up into the boss bar at the top with the time left.",
            "Get that item: the first 20 players to get one go through. Everyone else is out.",
            "A copy you already had when the item was shown doesn't count. You need a new one.",
            "Each round has 3 minutes, and it ends early once every spot is taken. If nobody has found the item when time runs out, another minute is added until somebody does.",
            "The spots go 20, then 12, 8, 5 and 3, and the last round has a single winner, shown on everyone's screen.",
            "The items get harder as the spots shrink: early rounds are quick crafts, and the final asks for something rare.",
            "The scoreboard on the side shows the round, the item, the time left and who has made it through, even after you're out.",
          ],
          commands: [
            { command: "/itemrush", text: "the current round, item and players left." },
          ],
        },
      },
      {
        id: "wither-fight",
        color: "#b3b8c3",
        title: "Wither Fight",
        start: "2027-01-06T16:00:00-08:00",
        category: "event",
        description: "",
      },
      {
        id: "tournament-jan-7",
        color: "#ff7ac6",
        title: "1v1 Tournament",
        start: "2027-01-07T16:00:00-08:00",
        category: "event",
        description: "One-on-one fights, single elimination.",
        // A sign-up form: a button on the event, a panel on Home and the /tournament/ page (the link to share),
        // until the event starts. Locked until `opens`.
        signup: {
          opens: "2027-01-02T18:00:00-08:00",
          url: "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=DQSIkWdsW0yxEjajBLZtrQAAAAAAAAAAAANAArjFZA5UNVRGT0hJT0JHSDVJWkNLMTE1QUhTVlJaTS4u",
          lines: [
            "You fight with your own gear. Maces and spears with Lunge are not allowed.",
          ],
        },
      },
      {
        id: "border-fall",
        color: "#F8D64A",
        title: "Border Fall",
        start: "2027-01-09T12:00:00-08:00",
        end: "2027-01-09T15:00:00-08:00",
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
  // Server changes: latest three on Home, full history on Changelog (newest first). Each: date (YYYY-MM-DD), title, text, optional link { label, url }.
  changes: [
    {
      date: "2026-12-19",
      title: "Server updated to Paper 26.3 build 277",
      text: "The server now runs the newest stable Paper build for Minecraft 26.3, and the whole overworld inside the border is pre-generated, so exploring new land won't cause lag.",
    },
    {
      date: "2026-12-19",
      title: "Barbar Companion 0.10.13: maintenance light",
      text: "The Barbar light on the title screen now turns yellow while the server is in maintenance. Blue means it's restarting, green means it's online and red means it can't be reached. The mod updates itself when you start the game.",
      link: { label: "Companion setup", url: "/setup/" },
    },
    {
      date: "2026-12-19",
      title: "Barbar Companion 0.10.12",
      text: "The mod updates itself when you start the game. Joining during a restart now explains why, and the Barbar light turns blue. Packs like Vanilla-EPR, Fullbright UB and ModernArch are no longer blocked by mistake, but a pack you switch on in game is checked again before it shows. Moving or sneaking inside menus is blocked, and quitting Minecraft no longer hangs.",
      link: { label: "Companion setup", url: "/setup/" },
    },
    {
      date: "2026-12-19",
      title: "Newbie protection waits for the start",
      text: "Everyone's newbie protection is back to the full 15 minutes and stays paused until the server starts.",
    },
    {
      date: "2026-12-19",
      title: "How Hunger Games works",
      text: "The Dec 27 Hunger Games now has its own guide: joining, the countdown, chests and refills, the closing border and sudden death.",
      link: { label: "Hunger Games guide", url: "/resources/#events" },
    },
    {
      date: "2026-12-19",
      title: "Companion checks for updates before joining",
      text: "Barbar Companion 0.10.9 checks for updates again when you join, even if Minecraft has been open for a while. If an update is needed, it opens the updater instead of only rejecting the connection. Let it download, close Minecraft, then launch again to finish.",
      link: { label: "Companion setup", url: "/setup/" },
    },
    {
      date: "2026-12-19",
      title: "Only chests open in combat",
      text: "While you're in combat, the only containers you can open are chests and trapped chests (copper chests count). Barrels, furnaces, hoppers, ender chests, shulker boxes, chest minecarts, chest boats and the like stay shut until combat ends.",
      link: { label: "Combat rules", url: "/rules/#banned-in-combat" },
    },
    {
      date: "2026-12-19",
      title: "Weapon rules, all in one place",
      text: "The Removed list now covers every weapon limit: spears can't be crafted, netherite swords, axes and armor are removed, tipped arrows don't hurt players, and end crystals, respawn anchors and beds can't hurt other players.",
      link: { label: "Removed from Barbar", url: "/rules/#banned" },
    },
    {
      date: "2026-12-19",
      title: "Barbar Companion 0.10.8",
      text: "Update the mod to join: it updates itself when you start the game. Replay recordings on Barbar keep their label, the rules show once the server unlocks, rule changes take effect at the next restart, and staff can announce a server restart with a countdown.",
      link: { label: "Setup", url: "/setup/" },
    },
    {
      date: "2026-12-19",
      title: "Bow and crossbow range by tier",
      text: "Better tiers now shoot arrows faster, so they fly further and drop less. Iron is the normal distance; Wooden and Gold shoot shorter, Diamond and Netherite further. Damage is the same on every tier.",
      link: { label: "Ranges for each tier", url: "/resources/#bows" },
    },
    {
      date: "2026-12-19",
      title: "Maces are back, with limits",
      text: "Only 3 maces can exist at once. Crafting one starts a 5-minute Mace Ritual that the whole server is told about, and whoever is within 50 blocks when the mace is first picked up can't craft one for 36 hours.",
      link: { label: "All mace limits", url: "/rules/#banned-maces" },
    },
    {
      date: "2026-12-19",
      title: "Wind charges in combat",
      text: "While you're in combat, each wind charge you throw puts wind charges on a 3-second cooldown.",
      link: { label: "Combat rules", url: "/rules/#banned-in-combat" },
    },
    {
      date: "2026-12-19",
      title: "Removed: /back, the Smelter's Pickaxe and grave quick-loot",
      text: "/back no longer exists, the Smelter's Pickaxe can't be crafted, and sneak + right-clicking a grave no longer takes everything at once: open the grave and take your items.",
      link: { label: "Removed from Barbar", url: "/rules/#banned" },
    },
  ],

  resources: {
    links: [
      {
        title: "Join the Barbar Discord",
        url: "https://discord.gg/AUC37YXKwz",
      },
    ],
  },
};
