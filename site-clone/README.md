# site-clone — build an RL replica, whole site or chosen pages

Builds an offline copy of a real product for an RL environment, matching the original site ("OG") in markup, pixels and behaviour, backed by a seeded database. It replaces the old `page-clone` skill: one page is just a smaller scope.

It needs the scoper output (`<domain>/01-research`, `02-exploration`, `03-blueprint`) and stops without it.

## Use

```
/site-clone full                                    # whole site, breadth-first; asks to approve a plan first
/site-clone "Market News"                           # one tab
/site-clone "Fund Tools"                            # a nav group = all its pages
/site-clone https://og.site/index.php?section=x     # one page by OG URL
/site-clone http://localhost:3000/?section=x        # one page by clone URL
/site-clone Home "Market Diary" Currencies          # several pages
/site-clone full --plan-only                        # write the plan, build nothing
```

Or just say "clone this page" / "clone the site" in a repo that has the scoper output.

## What it does

1. Gate: finds the scoper output, reads the repo's AGENTS.md and docs.
2. Foundation, once per repo: vendors OG's CSS and assets unchanged, builds the shared chrome in OG's markup, models + deterministic seed + read APIs, a shell for every route.
3. Per page: captures OG (screenshots at 1440 and 375, HTML, AJAX fragments), walks every control, builds the page, then screenshot-diffs against OG until only live data differs.
4. Full scope: fans pages out to parallel agents by nav group, with a shared brief.
5. Fidelity pass, offline and off-domain sweeps, project checks, report.

## Files

```
site-clone/
├── SKILL.md                      the workflow
├── references/page-workflow.md   per-page capture → build → compare loop + checklist
├── references/og-fidelity.md     what QA catches and how OG does it (spacing, timezones, modals, pagers, charts, a11y…)
├── references/data-and-backend.md frozen clock, seed truth, ordering, migrations with backfill, API rules
├── references/plan-template.md   plan for full-site builds
├── references/page-agent-brief.md brief template for parallel page agents
└── scripts/                      headless Chrome (shot, multishot, steps, eval), harvest (fetch.sh, body.py, tree.py),
                                  pixel diff (diff.py, crop.py), extract-tokens.js, selftest.sh
```

## Install

1. Copy this folder to `~/.claude/skills/site-clone/`.
2. `cd ~/.claude/skills/site-clone/scripts && npm install` (installs `playwright-core`; it drives your installed Chrome, no browser download).
3. `bash scripts/selftest.sh` should print `selftest ok`.
4. For OG inspection with a real session, install the Claude in Chrome extension.

## What it won't do

- Commit, push, delete branches, or run whole-file formatters. Commits only when you say "commit", one per fix, only its own files.
- Touch the dev servers on :3000/:8000 or the live DB. It builds on :3765/:8765 against a scratch DB copy and stops them after.
- Build login/logout or follow off-domain links. Those stay visible and cursor-blocked.
- Make irreversible changes on OG.

Pair it with `/qa <page>` after a page is built, before handing it to manual QA.
