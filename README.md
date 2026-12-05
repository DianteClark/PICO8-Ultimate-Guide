# PICO-8 Ultimate Guide

A learn-by-doing course for [PICO-8](https://www.lexaloffle.com/pico-8.php): missions, a mini PICO-8 that runs in the browser, checked coding challenges, and build-alongs for real game systems.

**▶ Play it live: https://dianteclark.github.io/PICO8-Ultimate-Guide/**

- [Start the course](https://dianteclark.github.io/PICO8-Ultimate-Guide/)
- [Sandbox](https://dianteclark.github.io/PICO8-Ultimate-Guide/#sandbox) · [Skills & badges](https://dianteclark.github.io/PICO8-Ultimate-Guide/#skills) · [Glossary](https://dianteclark.github.io/PICO8-Ultimate-Guide/#glossary) · [Handbook](https://dianteclark.github.io/PICO8-Ultimate-Guide/handbook/)

- `index.html`: **PICO-8 Quest**, the interactive course (open it in a browser, or serve with GitHub Pages)
- `handbook/`: the reference handbook (one long page)

## How it works

| File | What it is |
|---|---|
| `lua.js` | [fengari](https://fengari.io), a Lua VM in JavaScript (MIT licence) |
| `p8.js` | The mini PICO-8: PICO-8 syntax translation, drawing, input, a PICO-8-style sound synth and music player, memory map (peek/poke), `.p8` export/import, error messages |
| `studio.js` | Sprite, map, sound and music editors working on a saved "work cartridge" |
| `app.js` | The course app: world map, mission cards, challenges, progress |
| `w*.js` | Course content, one file per group of worlds |
| `tests/` | Headless-browser tests (Playwright) for the engine and every challenge |

Progress is saved in the browser (localStorage).

## Running the tests

```
pip install playwright && playwright install chromium
python3 tests/test_engine.py
python3 tests/test_lessons.py
```

`test_lessons.py` runs every example, checks that every challenge's answer passes its checker, and that every starting code fails.

## GitHub Pages

Settings → Pages → Deploy from a branch → `main` / root. The site is plain static files, no build step.

PICO-8 is made by Lexaloffle Games. This guide is a fan-made learning resource and isn't affiliated with Lexaloffle.

## Learning layer

- **Boss levels**: every world ends with a boss. You get goals and a checklist, with no hints. Most also have a **review** challenge that mixes older topics.
- **Sandbox** (`#sandbox`): saved projects, a token counter and a CPU meter, the full Studio editors, and `.p8` export and import (download, copy, open a file or paste).
- **Skills & badges** (`#skills`): a skill tree of the worlds and 20 badges.
- **Glossary** (`#glossary`): a searchable reference with runnable examples, links to the mission that teaches each topic, and a compact cheat-sheet view.
