# REP ZONE

A one-tap workout tracker for iPhone, styled like a 1990s homepage (plus 7 other themes).
This is a practice app and a learning project.

**Live app:** https://madisonjrich.github.io/rep-zone/ (works once GitHub Pages is turned on)

---

## What it does
- 4 exercises on screen at a time. **One tap = one full set** (no partial sets). The built-in 4:
  | Exercise | One tap adds |
  |---|---|
  | Chin-ups | 10 |
  | Push-ups | 20 |
  | Ab Wheel | 10 |
  | Squats | 20 |
- **Your own exercises:** tap **Exercises** to add one (name + reps per tap) and pick which 4 show. The order you tap them = their order on screen. Your pick is remembered.
  - Up to 12 exercises in the list. Hiding one only hides its button; its reps stay saved and still count.
  - Exercises you made can be deleted (tap ✕ twice) only if they have no reps logged.
- The **−** button takes one set back if you tap by mistake.
- Every set done on the same day adds into that day's total, no matter what time you did it.
- ◀ ▶ arrows let you log a day you forgot (no future days).
- **Everything fits on one screen, no scrolling**, on any iPhone size. The 4 exercise buttons stretch to fill the space.
- 6 themes: Homepage '97, MORE!!!, Spreadsheet, K-Pop Stage, Death Metal, Cats. Tap **THEME 1/6 ▶** (always in the top-right corner) to cycle; after the last one it goes back to 1.
- Bottom buttons:
  - **Log**: one week per page (Mon–Sun) with a week total. Columns = the 4 showing exercises, plus **Other** when hidden ones have reps that week. ◀ ▶ flip weeks. Also shows "Offline: READY ✓".
  - **Copy**: copies every exercise and every day (headers like `Lunges (+15)`) to paste into Google Sheets as a backup.
  - **Import**: pastes rows back in. It reads the header row, so a Copy backup restores your own exercises too. No header = the built-in 4 in order.
  - **Exercises**: pick your 4, add your own.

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
│       └── more.css  sheet.css  kpop.css  metal.css  cats.css
├── js/                 The behavior (JavaScript). Loaded in this order:
│   ├── data.js         1. Exercise lists (built-in + yours), which 4 show, saving/loading
│   ├── sprite.js       2. The moving pixel figure
│   ├── metal-logo.js   2b. Death Metal only: draws the thorny logo and forest backdrop
│   ├── themes.js       3. The list of themes (words, colors) and the theme button
│   ├── backup.js       4. Copy and Import
│   ├── picker.js       5. The Exercises page (pick 4, add, delete)
│   └── app.js          6. The 4 buttons, taps, Log Book. Starts the app.
├── icons/              Home Screen icons
├── manifest.json       App name, icon and colors, used when it's installed
├── sw.js               "Service worker": keeps a copy so the app opens with no signal
├── tests/              Automatic checks Claude runs before every upload
│   ├── fit-test.js     Every theme fits one screen on 3 iPhone sizes, nothing overlaps
│   ├── custom-test.js  Your own exercises + Copy/Import round trips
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
| Change a built-in exercise | `js/data.js` (the `BUILT_IN` list at the top) |
| Add your own exercise | no code: tap **Exercises** in the app |
| Change a theme's words (title, banner text) | `js/themes.js` |
| Change a theme's colors or fonts | `css/themes/<theme>.css` (e.g. `metal.css`) |
| Add a new theme | new file in `css/themes/`, a `<link>` in `index.html`, an entry in `js/themes.js`, and the file in `sw.js` |
| Change the moving figure | `js/sprite.js` (the `#` / `o` / `=` pixel drawings). A theme can bring its own drawing with `frames` in `js/themes.js` (see Cats) |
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
| 12/3/26 | Your own exercises: saved list (max 12), exactly 4 shown at a time, pick remembered. Hidden exercises keep their reps. Only unused ones you made can be deleted. |
| 12/3/26 | Copy/Import use header rows like `Lunges (+15)` so a backup restores your own exercises. Import now replaces only the exercises in the paste. |
| 12/3/26 | Cats theme added, with its own pixel cat doing push-ups. Themes can now bring their own animation frames. |
| 12/3/26 | Fixed: the Log table could run off the right edge when the Other column showed. Columns now have fixed widths; the fit test checks the right edge. |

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
