# REP ZONE: notes for Claude

## About the owner
- Complete beginner at coding. This is a practice app and mainly a learning project.
- Civil engineer: analogies to drawings, revisions, specs and project files work well.

## How to explain things
- Explain like I'm 5 / "for dummies." Define every new term in plain words the first time it's used.
- Include small visual examples of what is happening behind the scenes.
- Add new lessons and glossary terms to `guide/field-guide.html` and republish it as the
  "REP ZONE Field Guide" artifact: https://claude.ai/artifact/QmrU2aAtvnsVGVZYLVLinx
- Ask the owner about things a human is better at judging: how it feels on the real iPhone, taste, priorities.
- Hands-on practice lives in the "REP ZONE Sandbox" artifact (`guide/sandbox.html`):
  https://claude.ai/artifact/Md524i6rPxecYS2AhCfWKS
  Each lesson is a small, simplified piece of the real app with 4 challenges. Add lessons there when
  a new feature teaches something useful. Keep learning tools OUT of the app itself (owner's choice).

## The app
- Plain HTML/CSS/JavaScript, no build step, no server. See README.md for the file map and decisions log.
- Keep it organized for a beginner: one job per file, labeled sections, plain-English comments.
  Tell the owner if a file is getting too big (roughly 300+ lines) and propose a split.
- Keep README.md's file map and decisions log up to date with every change.
- Full sets only (no partial-set entry). Multiple sessions on one day add into one daily total.
- NO SCROLLING: the main screen and the Log panel must fit one phone screen in every theme.
  The theme button stays fixed in the top-right corner (same spot in every theme).
- Before every push, run both tests and fix anything they report:
    node tests/fit-test.js       (must print ALL GOOD; also look at tests/screenshots/)
    node tests/offline-test.js   (needs: python3 -m http.server 8123 --bind 127.0.0.1, run from the folder above rep-zone)
    node tests/custom-test.js    (must print ALL GOOD)
- When adding a file the app needs offline, add it to the FILES list in `sw.js` and bump the CACHE version.
- Hosted on GitHub Pages; installed on iPhone with Safari > Share > Add to Home Screen.
- Data lives only on the phone (localStorage): `repzone.v1` reps by date `{"2026-11-30": {"chin": 20, "c...": 15}}`,
  `repzone.custom` the owner's own exercises `[{id, name, set}]`, `repzone.view` the 4 ids shown, in order.
  Never delete or rename existing exercise ids: logged reps are stored under them.
- Names the owner types are shown with escapeHTML() (never inserted as raw HTML).
- Style: early-internet / GeoCities / Windows 95. Keep it.
- Test at iPhone size with Playwright before saying something works.
