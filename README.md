# REP ZONE

A one-tap workout tracker for iPhone, styled like a 1990s homepage (plus 7 other themes).
This is a practice app and a learning project.

**Live app:** https://madisonjrich.github.io/rep-zone/ (works once GitHub Pages is turned on)

---

## What it does
- 4 exercises. **One tap = one full set** (no partial sets):
  | Exercise | One tap adds |
  |---|---|
  | Chin-ups | 10 |
  | Push-ups | 20 |
  | Ab Wheel | 10 |
  | Squats | 20 |
- The **−** button takes one set back if you tap by mistake.
- Every set done on the same day adds into that day's total, no matter what time you did it.
- ◀ ▶ arrows let you log a day you forgot (no future days).
- **Everything fits on one screen, no scrolling**, on any iPhone size. The 4 exercise buttons stretch to fill the space.
- 5 themes: Homepage '97, MORE!!!, Spreadsheet, K-Pop Stage, Death Metal. Tap **THEME 1/5 ▶** (always in the top-right corner) to cycle; after the last one it goes back to 1.
- Bottom buttons:
  - **Log**: one week per page (Mon–Sun) with a week total. ◀ ▶ flip weeks. Also shows "Offline: READY ✓".
  - **Copy**: copies your whole log so you can paste it into Google Sheets as a backup.
  - **Import**: pastes rows from Google Sheets into the app.

## Install on iPhone
1. Open the live app link above in **Safari**.
2. Tap **Share** (the square with the arrow), then **Add to Home Screen**.
3. From now on, **only use the Home Screen icon.** The Safari tab and the icon keep separate notebooks.

## Where your data lives
Your reps are saved only on your phone, in the browser's built-in storage (called **localStorage**),
under the label `repzone.v1`. They are **not** on GitHub and **not** in the cloud.

- Back it up: tap **Copy for Google Sheets** every week or two, then paste into your sheet.
- Deleting the Home Screen icon deletes the data.

## Project files (the map)
```
rep-zone/
├── index.html          The page's structure: what's on screen and where (HTML)
├── css/
│   ├── style.css       The base look (theme 1) and the one-screen layout (CSS)
│   └── themes/         One file per theme "costume" (CSS)
│       └── more.css  sheet.css  kpop.css  metal.css
├── js/                 The behavior (JavaScript). Loaded in this order:
│   ├── data.js         1. The exercise list + saving/loading the notebook
│   ├── sprite.js       2. The moving pixel figure
│   ├── metal-logo.js   2b. Death Metal only: draws the thorny logo and forest backdrop
│   ├── themes.js       3. The list of themes (words, colors) and the theme button
│   └── app.js          4. Buttons, taps, Log Book, backup, import. Starts the app.
├── icons/              Home Screen icons
├── manifest.json       App name, icon and colors, used when it's installed
├── sw.js               "Service worker": keeps a copy so the app opens with no signal
├── tests/              Automatic checks Claude runs before every upload
│   ├── fit-test.js     Every theme fits one screen on 3 iPhone sizes, nothing overlaps
│   └── offline-test.js The app opens with the internet turned off
├── guide/              Learning pages (not part of the app)
│   ├── field-guide.html  The beginner Field Guide (explainer)
│   └── sandbox.html      The Sandbox: edit pieces of the code and see results live
├── CLAUDE.md           Standing instructions for Claude sessions
└── README.md           This file
```

### Common changes, and where to make them
| I want to... | Edit this |
|---|---|
| Change reps per tap or rename an exercise | `js/data.js` (the `EXERCISES` list at the top) |
| Change a theme's words (title, banner text) | `js/themes.js` |
| Change a theme's colors or fonts | `css/themes/<theme>.css` (e.g. `metal.css`) |
| Add a new theme | new file in `css/themes/`, a `<link>` in `index.html`, an entry in `js/themes.js`, and the file in `sw.js` |
| Change the moving figure | `js/sprite.js` (the `#` / `o` / `=` pixel drawings) |
| Nudge the top or bottom spacing | `css/style.css`, the "LAYOUT KNOBS" at the top (`--top-gap`, `--bottom`) |

After any change: Claude tests it, makes a commit, and pushes. GitHub Pages updates the live app
within a minute or two. The app opens from its saved copy first (that's what makes it work offline),
so on the phone **open the app, close it completely, and open it again** to see an update.

## Decisions log
| Date | Decision |
|---|---|
| 11/30/26 | Web app on GitHub Pages instead of an App Store app (no Mac, no $99/yr, no 7-day expiry). |
| 11/30/26 | Data stays on the phone only; backup is a manual copy to Google Sheets. |
| 11/30/26 | Full sets only. No partial-set entry, to keep it simple. |
| 11/30/26 | Sets done at different times on the same day go into one daily total. |
| 11/30/26 | Themes copy the *style* of real products but don't use their names or logos. |
| 11/30/26 | Code split into separate files (css/, js/) so each file has one job. |
| 11/30/26 | No scrolling: the main screen fits one phone screen; the Log shows one week per page. |
| 11/30/26 | Theme button pinned to the same top-right spot on every theme, below the status bar blur. |
| 11/30/26 | Offline helper switched to "saved copy first" (updates show on the second open). |
| 11/30/26 | Offline confirmed working on the real iPhone. |
| 11/30/26 | Workout figure made smaller to save space. |
| 11/30/26 | 5 more themes (13 total). Themes inspired by shows, characters or bands copy the *style* only, with original content. |
| 11/30/26 | Themes file split into one file per theme (it had passed 300 lines). |
| 11/30/26 | Trimmed to 5 themes: Homepage '97, MORE!!!, Spreadsheet, K-Pop Stage, Death Metal. |
| 11/30/26 | Death Metal made brutal: mirrored unreadable logo, gnarly fonts, screen shakes on every set. Numbers stay readable. |
| 11/30/26 | Peek button removed: learning about the app happens in the Field Guide, not inside the app. |
| 11/30/26 | Death Metal redone as black metal: black/white/gray only (no red), faded and grainy, logo drawn by code with thorns, forest backdrop. |

## History to import
From the original Google Sheet sample, with the duplicate 11/24 corrected to 11/25.
Some old entries are partial sets (e.g. Ab Wheel 5); the app keeps them as they are.
Paste this into **Import / Restore** on the phone:
```
11/20/2026	10	20	5	10
11/21/2026	10	20	10	10
11/22/2026	10	10	10	15
11/23/2026	10	20	10	20
11/24/2026	10	20	10	20
11/25/2026	10	20	10	20
11/28/2026	20	40	20	40
11/29/2026	20	40	20	40
```
