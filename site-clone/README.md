# site-clone

> Build a standalone offline replica of a website, whole or page by page, matching the original in markup, pixels and behaviour.

`site-clone` needs nothing but the original site's URL. It maps the site itself, vendors the original's own CSS and assets, builds the shared chrome and a database-driven backend once, then clones each page side by side with the original in Chrome until the screenshots match. In this skill the original is called **OG**.

## Usage

```text
/site-clone full --og https://example.com             # whole site, breadth-first; asks you to approve a plan first
/site-clone "Market News"                             # one tab
/site-clone "Fund Tools"                              # a nav group = all its pages
/site-clone https://example.com/index.php?section=x   # one page by OG URL
/site-clone http://localhost:3000/?section=x          # one page by clone URL
/site-clone Home "Market Diary" Currencies            # several pages
/site-clone full --plan-only                          # write the plan, build nothing
```

You can also just say "clone this page" or "clone the site" and give the URL.

## How it works

1. **Discover.** Crawls OG's nav, sitemap and pages and writes short site notes (route table, entities, behaviour per page, quirk policy, done-when checks) to a gitignored `site-notes/` folder. See [`references/discovery.md`](references/discovery.md).
2. **Foundation, once.** Vendors OG's CSS and assets unchanged, builds the shared chrome in OG's markup, then models, a deterministic seed and read APIs, and a shell for every route.
3. **Per page.** Captures OG (screenshots at 1440 and 375 wide, HTML, AJAX fragments), walks every control, builds the page, then screenshot-diffs against OG until only live data differs.
4. **Full scope.** Fans pages out to parallel agents by nav group, from a shared brief.
5. **Verify.** Fidelity pass, offline and off-domain sweeps, project checks, and a report.

## Install

1. Copy this folder to `~/.claude/skills/site-clone/`.
2. `cd ~/.claude/skills/site-clone/scripts && npm install`. This installs `playwright-core`, which drives your installed Chrome; no browser download.
3. `bash scripts/selftest.sh` should print `selftest ok`.
4. For inspecting OG in a real session, install the Claude in Chrome extension.

## Files

```
site-clone/
├── SKILL.md                        the workflow
├── references/
│   ├── discovery.md                map OG and write the site notes
│   ├── page-workflow.md            per-page capture, build and compare loop, with checklist
│   ├── og-fidelity.md              what reviewers catch and how OG does it (spacing, timezones, modals, pagers, charts, a11y)
│   ├── data-and-backend.md         frozen clock, seed truth, ordering, migrations with backfill, API rules
│   ├── plan-template.md            plan for full-site builds
│   └── page-agent-brief.md         brief template for parallel page agents
└── scripts/                        headless Chrome (shot, multishot, steps, eval), harvest (fetch.sh, body.py, tree.py),
                                    pixel diff (diff.py, crop.py), extract-tokens.js, selftest.sh
```

## Guardrails

- Never commits, pushes, deletes branches or runs whole-file formatters. It commits only when you say "commit", one commit per fix, only its own files.
- Never touches your dev servers on :3000/:8000 or your live database. It builds on :3765/:8765 against a scratch copy of the database and stops them afterwards.
- Never builds login or logout, and never follows off-domain links. Those controls stay visible and cursor-blocked.
- Never makes irreversible changes on OG: no payments, bookings, trades, messages or deletions.
- Fully offline: every font, image and library is bundled, and no page makes a runtime request to another host.

Pair it with `/qa <page>` after a page is built to audit it against OG.
