# Report template

Write `RUN/report.md` in this structure. Keep entries tight: one line per field.

```markdown
# QA pre-check — <app host> — <YYYY-MM-DD HH:MM>

- Mode: <fix|check|retest>
- Targets: <tab> → <clone URL> → <OG URL> (one line each)
- Context: <path to rl-context | none>
- Write tests ran on: <scratch instance :3765/:8765 | running app with DB copy at RUN/…>
- Ledger: <n> controls walked · Forms fuzzed: <n> · Evidence: RUN/shots/

## Summary

| # | Area | Checked | Issues found | Fixed | Left for you |
|---|---|---|---|---|---|
| 1 | Dead and unbuilt controls | | | | |
| 2 | Links and destinations | | | | |
| 3 | Off-domain and login/logout blocking | | | | |
| 4 | Forms and validation | | | | |
| 5 | Dropdowns, pickers, native controls | | | | |
| 6 | Modals, popovers, tooltips | | | | |
| 7 | Toasts, confirms, button states | | | | |
| 8 | State, logic, navigation memory | | | | |
| 9 | Lists, tables, empty states | | | | |
| 10 | Charts and maps | | | | |
| 11 | Extra/missing elements and copy | | | | |
| 12 | Layout and visual | | | | |
| 13 | Seed data and consistency | | | | |
| 14 | Offline, console, leaks | | | | |
| | **Total** | | | | |

Resolved: <fixed> of <found> potential QA issues (<percent>%)

## Usage

<the table printed by scripts/usage.mjs: tokens by model, approximate cost>

- 5-hour limit: <before>% → <after>% (this run: <n> points)
- Weekly limit: <before>% → <after>% (this run: <n> points)

## Fixed

### FIX-001 — <one-line summary, written like a ticket title>
- Area: <1–14> · Severity: <High|Medium|Low>
- URL: <full url> · Path: <Page > Component > Sub-element>
- OG: <what the original does, and where you saw it>
- Before: <what the clone did>
- After: <what it does now>
- Also checked: <sibling instances, other path, links inside, cursor, counts, no test data>
- Files changed: `<path>`, `<path>`
- Evidence: shots/FIX-001-before.png, shots/FIX-001-after.png

## Left for the dev

### BUG-001 — <one-line summary, written like a ticket title>
- Area: <1–14> · Type: <UI bug | Functional Bug | Validation Issue | Disable | Data Issue | Flow Issue | Implement>
- Severity: <High|Medium|Low> · Confidence: <high|medium|suspected>
- Why not fixed: <needs new route | needs seed data | scope decision | OG not verified | two attempts failed: …>
- URL: <full url including query string>
- Path: <Page > Component > Sub-element>
- Steps to reproduce:
  1. Open <url>
  2....
- Expected: <OG behaviour, or the blueprint row with file and section>
- Actual: <behaviour observed>
- Evidence: shots/BUG-001.png
- Likely location: `<file or component>` — <one-line fix hint>

## OG not verified

- <control / rule> — <why: OG down, needs an irreversible action, differs between loads>. Clone currently: <behaviour>.

## OG changes made and restored

| What | Before | Changed to | Restored | Snapshot |
|---|---|---|---|---|
| <field / list / setting> | <value> | <value> | yes, confirmed on screen | og-snapshots/<file> |

## Untested siblings

- `<shared component>` was changed; also used on <pages>. Not tested in this run.

## Seen outside scope

- <one line each; not investigated>

## Files changed (uncommitted)

- `<path>` — <FIX ids>
- Reseed needed: <yes: seed source changed in … | no>
```

## bugs.csv

Write only the "Left for the dev" items to `RUN/bugs.csv` with this exact header, one row per bug, every field quoted:

```
Bug Summary,Path,Reference/Description,Type,Reported by,Assign to,Dev Status,Dev Comments,QA Status,QA comments
```

- Bug Summary: the BUG title plus " — Expected:... Actual:..." in one sentence each.
- Path: `Page > Component > Sub-element`, the way the QAs write it.
- Reference/Description: screenshot file name and the full URL.
- Type: as in the report.
- Reported by: `qa-agent`.
- Assign to: the owner from `workdistribution.md` if the route has one, else blank.
- Dev Status, Dev Comments, QA Status, QA comments: blank.

## retest-report.md (retest mode)

```markdown
# QA retest — <app host> — <date> (against <previous run folder>)

| ID | Summary | Result | Evidence | Notes |
|---|---|---|---|---|
| FIX-001 |... | Still fixed / Regressed | shots/RT-FIX-001.png |... |
| BUG-001 |... | Fixed / Still broken | shots/RT-BUG-001.png |... |

## New issues noticed
(same entry format as "Left for the dev", IDs NEW-001...)
```
