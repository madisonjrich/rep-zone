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

## The app
- Plain HTML/CSS/JavaScript in `index.html`. No build step, no server.
- Hosted on GitHub Pages; installed on iPhone with Safari > Share > Add to Home Screen.
- Data lives only on the phone (localStorage key `repzone.v1`), keyed by date: `{"2026-11-30": {"chin": 20, ...}}`.
- Style: early-internet / GeoCities / Windows 95. Keep it.
- Test at iPhone size with Playwright before saying something works.
