<div align="center">

# claude-skills

**[Claude Code](https://claude.com/claude-code) skills for building pixel-accurate offline site replicas, checking them against the original, running a LinkedIn presence, growing a YouTube channel, and designing brand identities.**

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Claude Code](https://img.shields.io/badge/Claude%20Code-skills-6B4FBB)
![Node](https://img.shields.io/badge/node-%E2%89%A518-339933)

</div>

---

## Overview

A replica is only useful if it behaves like the real site. These skills turn that into a repeatable workflow: one builds the clone side by side with the original, the other hunts for whatever still differs.

| Skill | Command | What it does |
|---|---|---|
| [**explainer-reel**](explainer-reel) | `/explainer-reel` | Makes a sub-90-second 3D explainer reel end to end: story, voiceover, camera-driven Remotion scene and captions. Voice engine is flexible, Sarvam recommended first. |
| [**site-clone**](site-clone) | `/site-clone` | Builds an offline replica of a whole site, or only the pages you name. Same markup, same pixels, same behaviour, backed by a seeded database. |
| [**qa**](qa) | `/qa` | Opens one page of the clone beside the original, hunts for differences the way a human QA would, fixes what it can, and reports the rest. |
| [**li-post**](li-post) | `/li-post` | Turns a raw idea into a LinkedIn post: three hook options from 21 proven formulas and one full draft in your own voice. Nothing is published without your yes. |
| [**li-audit**](li-audit) | `/li-audit` | Post-mortem on what you have already published: which posts worked, why, and what to stop doing. |
| [**li-profile**](li-profile) | `/li-profile` | Scores a LinkedIn profile out of 100 against a 12-part rubric and rewrites the parts that lose points. |
| [**yt-script**](yt-script) | `/yt-script` | Writes a video script from a raw idea: hook options off 21 formulas, scored, then the full spoken script with retention beats marked. |
| [**yt-package**](yt-package) | `/yt-package` | Writes and lints a video's title and thumbnail as one pairing, checking truncation, duplication and vagueness before publish. |
| [**yt-audit**](yt-audit) | `/yt-audit` | Audits a channel end to end: packaging, consistency, the first fifteen seconds, and what to fix first. |
| [**yt-viral**](yt-viral) | `/yt-viral` | Finds what is working in your niche and ranks videos by how far each beat its own channel, then names the formula. |
| [**yt-retention**](yt-retention) | `/yt-retention` | Reads a YouTube Studio retention export, finds where viewers leave, and says what to change. |
| [**brandkit**](brandkit) | `/brandkit` | Generates premium brand-kit boards: logo concepts, colour, type and applications in one presentation-grade grid. |
| [**launch-video**](launch-video) | `/launch-video` | Builds a 30-45 second product launch video in code: beat sheet, glass-UI product screens, typed prompt, proof and call to action, exported to MP4. |

```
  scope of the site                                             report + bugs.csv
        │                                                              ▲
        ▼                                                              │
  ┌─────────────┐   page built   ┌────────┐   issues fixed or listed   │
  │ /site-clone │ ─────────────▶ │  /qa   │ ───────────────────────────┘
  └─────────────┘                └────────┘
   vendor CSS + assets            side-by-side hunt against the original
   shared chrome + backend        interaction, layout and data checks
   per-page screenshot diffs      uncommitted fixes you review with git diff
```

### LinkedIn and YouTube skills

The `yt-*` skills work from what you paste in too (a topic, a transcript, a retention CSV, a list of videos); a few ship small Python helpers (`hookscore.py`, `title.py`, `retention.py`, `swipe.py`) that run on plain `python3`. `li-post`, `li-audit` and `li-profile` work from text you paste in (a draft idea, your analytics, your profile sections). They never post or edit anything on LinkedIn for you. `li-post` and `li-profile` pass drafts through a companion `/li-human` skill to make them read less like AI. That skill is not included here, so skip that step if you don't have it.

## Highlights

- **The original wins.** Every decision defers to how the original site actually behaves, quirks included. Nothing is "improved".
- **Same DOM, same CSS.** The original's stylesheet and assets are vendored unchanged wherever possible, so the clone inherits its exact rendering.
- **Verified by pixels.** Each page is screenshot-diffed against the original at desktop and mobile widths until only live data differs.
- **Fully offline.** Every font, image and asset is bundled. The finished clone makes no runtime calls to the internet.
- **Parallel by design.** Full-site builds fan pages out to parallel agents by navigation group, from a shared brief.
- **Safe by default.** Fixes are left uncommitted, dev servers are never touched, and tests run against a scratch copy of the database.

## Quick start

```bash
git clone https://github.com/AviNormie/claude-skills.git
cd claude-skills

# install the skills
mkdir -p ~/.claude/skills
cp -R explainer-reel site-clone qa li-post li-audit li-profile yt-script yt-package yt-audit yt-viral yt-retention brandkit launch-video ~/.claude/skills/

# one-time setup for the screenshot helpers
cd ~/.claude/skills/site-clone/scripts && npm install
bash selftest.sh        # should print: selftest ok
```

Restart Claude Code, type `/` and check that the skills appear. Then, from inside the repo you are building:

```text
/site-clone "Market News"          # clone one page
/site-clone full --plan-only       # plan the whole site, build nothing
/qa Trends                         # audit one page against the original
/qa Trends --mode check            # report only, edit nothing
```

See each skill's README for every option.

## Requirements

- [Claude Code](https://claude.com/claude-code)
- Node.js 18 or newer, and Google Chrome (driven through `playwright-core`, no browser download)
- The Claude in Chrome extension, for inspecting the original in a real signed-in session
- `python3` for the image-diff helpers

## Repository layout

```
claude-skills/
├── site-clone/
│   ├── SKILL.md              the workflow Claude follows
│   ├── references/           per-page loop, fidelity rules, data and backend rules, plan and brief templates
│   └── scripts/              headless Chrome capture, harvesting, pixel diff, design-token extraction, selftest
├── qa/
│   ├── SKILL.md              the workflow Claude follows
│   ├── references/           the check catalogue and report formats
│   └── scripts/              in-browser page audit with original-site diff, and run usage reporting
├── li-post/                  SKILL.md and the 21-hook library (hooks.json)
├── li-audit/                 SKILL.md
├── li-profile/               SKILL.md and the scoring rubric (rubric.json)
├── yt-script, yt-package, yt-audit, yt-viral, yt-retention/   SKILL.md each, plus small Python helpers
├── brandkit/                 SKILL.md
├── explainer-reel/           SKILL.md
└── launch-video/             SKILL.md
```

## Contributing

Issues and pull requests are welcome. Keep changes small and match the surrounding style.

## License

[MIT](LICENSE)
