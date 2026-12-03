# qa

> Audit one page of a clone against the original site, fix what it finds, and report the rest.

Run this on a page before handing it to manual QA. It opens the page beside the original site, hunts it the way a human QA would, fixes what it finds, and ends with a table of issues found and resolved. It tests only the pages you name.

The checks come from real QA bug sheets.

## Files

```
qa/
├── SKILL.md                       # the workflow Claude follows
├── references/checks.md           # what QAs file, how they hunt, why fixes get reopened, 14 check areas
├── references/report-template.md  # report.md / bugs.csv / retest formats
├── scripts/page_audit.js          # read-only page audit run inside the browser, with OG diff
├── scripts/page_audit.test.mjs    # self-check: node scripts/page_audit.test.mjs
└── scripts/usage.mjs              # tokens by model and approximate cost for the run
```

The run ends with its token count, approximate cost, and how much of the 5-hour and weekly plan limits it used. The plan-limit figures come from the `usage-meter` mod; without that mod the run still reports tokens and cost. Prices live at the top of `scripts/usage.mjs`.

## Install (personal skill — nothing goes in your project repos)

1. Copy this folder to `~/.claude/skills/qa/` (the folder must be named `qa`).
2. Install the Claude in Chrome extension and sign in to the original site in that Chrome profile, so the skill can open it next to the clone.
3. Restart Claude Code (or open a new session) and check `/qa` appears when you type `/`.

Without the extension it falls back to the Playwright MCP or `playwright-core` for the clone only, and says in the report that the original was not compared.

## Usage

From inside the build repo, with the app running:

```
/qa Trends                                   # a tab name
/qa http://localhost:3000/trends             # a frontend URL
/qa Trends "Media Lists" /profile            # several pages, each tested on its own
/qa Trends --mode check                      # report only, edit nothing
/qa Trends --mode retest                     # re-verify the last report for that page
/qa Trends --og https://original.site/trends # give the original's URL yourself
```

Output: `~/qa-reports/<host>/<date_time>/` → `report.md`, `bugs.csv` (only what it could not fix; for your bug tracker), `shots/`, `ledger-*.md`, `og-snapshots/`.

## Behaviour and guardrails

- Stays on the named page. Links to other pages are clicked once to check the destination, never tested further.
- Runs on Opus 5.5 at high effort (`model` and `effort` in SKILL.md) and never above it, whatever the session is on.
- Sizes the page first and fans out subagents to match: none for a small page, up to 6 hunters for a large one (Haiku for trivial sweeps, Sonnet for walking and fuzzing, Opus at high for charts, flows and harder fixes).
- Skips PII: that is cleaned once at the end of the project.
- Fixes are left uncommitted. Review with `git diff`.
- Never starts, restarts or kills the dev servers on :3000/:8000; write tests run on a scratch DB copy on :3765/:8765.
- On the original site it may change things it can put back, and puts them back. It never pays, books, trades, sends, or deletes existing data there.
- Login and logout are never built: those controls are kept cursor-blocked, like off-domain links.

## Sharing

Zip this folder or push it to your own private repo. Others copy it to their own `~/.claude/skills/qa/`.
