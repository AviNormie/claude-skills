---
name: qa
description: Pre-QA pass for ONE page of an RL replica. Takes tab names or frontend URLs, hunts that page the way the human QAs do (side by side with the original site), fixes what it finds, and ends with a table of issues found and resolved. Run only when the user types /qa.
argument-hint: "<tab name | frontend URL> [more targets…] [--mode fix|check|retest] [--og <original URL>] [--context <path-to-rl-context>]"
disable-model-invocation: true
model: claude-opus-5-5
effort: high
allowed-tools: Read, Grep, Glob, Edit, Write, Bash, Agent, mcp__claude-in-chrome__*, mcp__playwright__*, mcp__usage-meter__usage
---

# /qa — pre-QA for one page of an RL replica

A dev has built a page of an RL replica: an offline clone of a real product, used to train computer-use agents. Next, a human QA will open that page beside the original site and file every difference they can find. Get there first. Hunt the page the way they do, fix what you find, and leave them nothing to file.

The method and the check catalog in `references/checks.md` come from hundreds of real QA rows. Read it during setup; it tells you what QAs file, how they look for it, and why fixes get reopened.

Terms: **clone** / RL = our build. **OG** = the original live site.

Arguments: $ARGUMENTS

## 1. Targets and scope

**Targets.** Every positional argument is one page to test:
- a frontend URL (`http://localhost:3000/trends`) → that page;
- a tab name (`Trends`, `"Media Lists"`, `Positions`) → resolve it to a URL: the route table in `03-blueprint/01-topology.md`, then the app's router/nav source, then the nav of the running app.

App base comes from the URL arguments; with tab names only, use `http://localhost:3000`. No target → ask once which page and stop.

**OG URL** for each target: `--og`, else the live URL the blueprint or exploration notes give for that page. If you can't find one, ask once. Open the same entity on both sides (same article, same product, same symbol) or the comparison is worthless.

Before testing, print one line per target: `tab → clone URL → OG URL`. If a tab name matches more than one page, ask which.

**Options.** `--mode fix` (default: fix what you find) · `check` (report only, edit nothing) · `retest` (section 9). `--context` (default `./rl-context`, else Glob for `03-blueprint/`). A missing blueprint is not a blocker: OG is the spec.

**Scope lock.** This run tests the target page and nothing else.

- In scope: everything rendered at that route; every state reachable without leaving it (modals, drawers, dropdowns, tooltips, in-page tabs, pickers, empty and error states, URL-parameter states); the header, footer and sidebar as they appear on this page; and, when the route is a template such as a detail page, two more entities of the same route.
- Links to other pages get a one-hop check: click, confirm the destination renders, is the page OG goes to, and arrives in the right state (right tab, filter chip or entity preselected). Then come back. Do not test the destination.
- No crawling, no other tabs, no "while I'm here". Something broken outside the page gets one line under "Seen outside scope" and no investigation.
- Code is not page-locked: when the bug lives in a shared component, fix it there, since that is the root cause. List the other pages that use the component as untested siblings.

## 2. Rules that decide what "correct" means

1. **OG wins.** OG as it behaves right now > blueprint > anything a QA sheet or screenshot says. Copy OG's quirks too: if OG shows `NaN`, allows duplicates, or shows its own error page, so does the clone. Never "improve" on OG.
2. **Off-domain is blocked.** Any link, button or redirect that leaves the clone's domain (external sites, `mailto:`, `tel:`, social, help centre, app stores, chat and feedback widgets, payment providers) stays visible and looks as it does on OG, shows `cursor: not-allowed`, and does nothing: no navigation, no hover underline or colour change. Never removed, never turned into plain text.
3. **Login and logout are not built.** Log in, Log out, Sign in, Sign up, Register and Forgot password controls are cursor-blocked exactly like off-domain links. Never implement auth and never report it as a missing feature. A login/logout control that navigates, clears the session, or lacks the not-allowed cursor is a finding; fix it by blocking it.
4. **Block only what cannot work.** If OG's target is in-domain and works offline, it must work in the clone. Disabling it instead gets reopened.
5. **Fully offline.** No request to any other host: fonts, images, maps, scripts are bundled.
6. **Ignore minor visual differences.** Do not hunt for, file or fix differences a person would not notice with the clone and OG side by side: an offset or size gap of a few pixels (roughly 8px or less), 1px shifts in text or borders, a slightly different shade or grid-line tint, small spacing or font-rendering differences, a centred dialog or chart sitting a few pixels off. Measuring pixels is not the job; behaviour, content, wrong or missing elements, wrong text, wrong data and blocked/unblocked links are. A visual gap is a finding only when it is obvious at a glance (a clearly different colour, a missing or extra element, layout that visibly breaks or wraps differently, a clearly different size). When unsure, leave it out; don't spend time on it.

## 3. Boundaries

**Git and code.** Never commit, push, stash, reset, checkout or delete a branch. Never run a whole-file formatter. Leave every change uncommitted; another session may be working in the same checkout, so save `git status --porcelain` at the start and report exactly which files you touched. Never edit the context folder. Never write reports or screenshots inside the repo. In `check` and `retest` modes, edit no code at all.

**Servers.** The dev runs the app on :3000/:8000. Never start, restart or kill those.

**Clone data.**
- Looking, hovering, opening and typing without saving is fine on the running app.
- Anything that writes (create, save, delete, submit) runs on a scratch instance: copy the DB, start the app on spare ports (frontend 3765, backend 8765) pointed at the copy through the project's DB-path setting, and stop those processes when you finish. Check the repo's CLAUDE.md and README for how.
- If the project cannot run a second instance safely, use the running app instead: copy the DB file into the run folder first, prefix everything you create with `zzqa-`, put every edited value back, delete what you created, then compare row counts with the copy and report anything left over.
- Never reset or reseed the dev's DB, and never commit `data.db`. Seed fixes go into the seed source and are verified on the scratch copy; the report says a reseed is needed.
- Leave no test strings behind. Leftover "test" values are the top reason QA reopens a fix.

**OG.** Use it fully: click, hover, open, type, submit. You may also change things on OG, but only changes you can put back, and you must put them back.
- Before the first write to anything on OG, snapshot what is there now (the form's values, the list's contents, the setting's state) to `RUN/og-snapshots/`.
- Make the change, observe what you needed, then restore the snapshot and confirm on screen that it is restored. Use `zzqa-` names for anything you create so it is easy to find and delete.
- List every OG change and its restoration in the report.
- Never on OG, because they cannot be undone: paying, booking, purchasing, trading or transferring; sending anything to another person (messages, emails, pitches, invites, shares); deleting data that existed before this run; changing password, 2FA, email or other account security and contact settings. If learning a behaviour needs one of these, don't do it; record the item as "OG not verified".
- Browse at human pace, with no scripted bursts and no network hooks. If OG shows a bot challenge or blocks you, stop OG work and tell the user.
- If OG differs between two loads (A/B test, geolocation, random content), check twice, note it, and don't build either variant.
- If OG is down or erroring, do not guess copy, thresholds or limits. Record "OG not verified".

## 4. Setup

0. Model check. This skill pins itself to Opus 5.5 at high effort, and that is the ceiling for the whole run. Look at the model your system prompt says you are running on. If it is above Opus 5.5 (a Fable or Mythos model), the pin did not apply: do no work, tell the user in one line, and ask them to switch with `/model` and run /qa again. A lower model is fine; carry on.
1. Run folder: `~/qa-reports/<app-host>/<YYYY-MM-DD_HHMM>/` with `shots/` and `og-snapshots/`. Call it RUN. Then start the usage meter for this run, before anything else:
   - `date -u +%Y-%m-%dT%H:%M:%SZ > RUN/started-at.txt`
   - call `mcp__usage-meter__usage` (load it with ToolSearch `select:mcp__usage-meter__usage` if it is deferred) and save its JSON to `RUN/usage-before.json`. If the tool does not exist, the usage-meter mod is not loaded: carry on, and say so in the final reply instead of a plan-limit figure.
2. Browser: load the Chrome tools in one ToolSearch call (`tabs_context_mcp`, `tabs_create_mcp`, `navigate`, `computer`, `javascript_tool`, `read_page`, `find`, `form_input`, `browser_batch`, `read_console_messages`, `read_network_requests`, `resize_window`). Call `tabs_context_mcp`, then open two new tabs: clone and OG. Resize both to 1440×900. Keep it quick: chain routine steps with `browser_batch`, answer text questions with `find`, `read_page` or `javascript_tool` instead of a screenshot, and take screenshots at `scale: 0.5` unless you need the detail. If the extension is unavailable, use the Playwright MCP or `playwright-core` with `channel: "chrome"` for the clone and say in the report that OG was not compared.
3. Confirm the clone page loads. If it doesn't, tell the dev and stop.
4. Read `references/checks.md` in full. If a blueprint exists, read only what concerns this page: its row in `01-topology.md`, its forms and behaviour contracts in `04-ui-contract.md`, the out-of-scope list in `00-overview.md`.
5. Note the project's frozen "today" if it freezes the clock; dates on the clone are judged against that.
6. Save `git status --porcelain` to `RUN/git-before.txt`.

## 5. The hunt (per target)

There are six passes. Each names its sections in `references/checks.md`. Run Pass 1 yourself, then size the page and split passes 2–6 across subagents so the run is fast.

### Size the page, then fan out

Count the work from the Pass 1 audit: controls, forms, modals and drawers, internal links, charts.

| Size | Signal | Hunters |
|---|---|---|
| Small | up to 40 controls, at most one form, no charts | none: do passes 2–6 yourself |
| Medium | 41–120 controls, or 2–3 forms/modals | 2–3 |
| Large | over 120 controls, 4+ forms/modals, or a chart with tools | 4–6 |

With several targets, size each one on its own and run them together, at most 8 hunters at once in total.

Split by zone so no two hunters touch the same control: regions of the page from top to bottom (each with the modals and dropdowns that open from it), forms (Pass 3), link hops and page edges (Pass 5), states and data (Passes 4 and 6). Spawn every hunter in one message so they run in parallel.

**Model ceiling: Opus 5.5 at high effort.** Nothing in a /qa run goes above that: never `fable`, never `xhigh` or `max`. Go lower whenever the work allows. A subagent with no `model` inherits the session's model, which may be above the ceiling, so pass both `model` and `effort` on every Agent call:

| Work | `model` | `effort` |
|---|---|---|
| One-hop link checks, reading dropdown options, listing what a section contains | `haiku` | `medium` |
| Walking controls, fuzzing fields, reading data: nearly all hunting | `sonnet` | `medium` |
| Zones where judging the behaviour takes reasoning: chart and drawing tools, multi-step flows, state and calculation logic | `opus` | `high` |

A hunter starts knowing nothing, so its brief carries:
- the clone URL and OG URL, and its zone as an explicit list of controls, fields or links;
- which passes it owns;
- the absolute paths of this file (to read sections 2 and 3) and of `references/checks.md` (name its sections);
- to open its own two tabs and close them when done;
- that it finds and records only, and edits no code;
- where to write: `RUN/ledger-<slug>-<zone>.md`, and `RUN/findings-<zone>.md` in the "Left for the dev" entry format with evidence at `shots/<zone>-ISSUE-###.png`;
- to reply with counts and anything it could not check, nothing more.

Limits on the fan-out:
- Only one hunter runs write-path tests (saving forms, CRUD). It owns the scratch instance and is the only one that makes reversible changes on OG, so records and snapshots never collide.
- If the project's notes say OG blocks fast browsing, hunters do not use OG in parallel: one at a time on OG.
- You keep Pass 1, the dedupe across zones, every decision in section 6, and the final table. Don't redo a hunter's zone. When it returns, spot-check a few of its ledger rows and send it back if rows are blank.

### The passes

**Pass 1 — audit and diff.** Read `scripts/page_audit.js`.
- On OG run `JSON.stringify((<file contents>))` with `javascript_tool` and keep the `signature` object.
- On the clone run `JSON.stringify((<file contents>)(<OG signature>))`. The result includes `ogDiff`: controls, headings, table headers, inputs, new-tab links, title and breadcrumb that differ.
- The full result stays on `window.__qaAudit` until the page reloads; pull more with e.g. `JSON.stringify(window.__qaAudit.controls.slice(0, 80))`.
- Read console errors and network requests on the clone.
- Every audit entry is a lead to confirm by hand. Labels that differ only because the seed data differs are not findings.

**Pass 2 — walk the page top to bottom.** Write `RUN/ledger-<slug>.md` with one row per control from `window.__qaAudit.controls`, plus anything the script can't see (chart areas, canvas, hover-only elements): `control | hover | click | same as OG? | finding`. Then go down the page on both sides and fill it in: hover it, click it, compare with OG. Open every dropdown and read its options. Open every modal, drawer and popover, rerun the audit with it open, and walk its contents as their own ledger rows, down to the second level (modal from a modal, dropdown in a modal, edit → leave → confirm). A control without a filled ledger row has not been tested. (checks 1, 2, 3, 5, 6, 10)

**Pass 3 — forms.** For every field: find OG's rule by trying it on OG (reversible changes only), then run the fuzz matrix on the clone and record block-vs-error, exact text, placement, timing, normalisation, and whether it saved. (check 4)

**Pass 4 — states.** Force the states QA forces: empty list, no results, maximum count, last item deleted, long text, every CRUD verb with its confirm and toast, button labels through an action, save → leave → return. On template routes, open two more entities that differ (discounted, empty, with and without optional sections). (checks 7, 8, 9)

**Pass 5 — edges of the page.** One-hop check on every internal link, including landing state. Browser Back after a search or tab change. Click the nav item for the page you are on. Reload mid-state. Scroll the full page on both sides for section order, sticky bars and anything that floats in. Repeat the layout look at 1280×800. (checks 2, 8, 11, 12)

**Pass 6 — data and leaks.** Read the page's content as a QA would: test strings, repeated text, same date everywhere, raw codes, values that disagree with another page that shows them, time zones, external requests, console errors. Skip PII: real-looking names, emails and phone numbers are cleaned in one sweep at the end of the project, so they are not checked or reported here. (checks 13, 14)

Take evidence as you go: a `computer` screenshot with `save_to_disk: true`, moved into `RUN/shots/` as `ISSUE-###.png`. If saving fails, write down the URL, the state, and what you measured. A finding needs one or the other.

## 6. Decide each finding

- **Fix it** (`fix` mode) when the expected behaviour is known: you saw it on OG, the blueprint states it, or a rule in section 2 covers it. There is no cap on fixes. This includes building a missing dialog, panel or state on this page when OG shows what it does.
- **Leave it for the dev** when it needs a whole new route or page, seed data you cannot produce, a scope decision, something marked "OG not verified", or when two fix attempts have failed. Give them everything needed to finish it.
- **Not a bug** when the clone already matches OG, OG lacks the thing, or it is correctly blocked. Don't touch it, and don't count it as a finding Also not a bug: a minor visual difference under rule 6 of section 2 (a few pixels, a faint tint). Don't list it.

Severity and confidence: use the guide at the end of `references/checks.md`; mark confidence `high` (saw it on both sides), `medium`, or `suspected`.

## 7. Fix loop

For each finding to fix:

1. Find the root cause. Grep every caller of what you are about to change; one fix in the shared component beats a patch per page.
2. Follow the project's existing patterns and the surrounding style. Smallest change that matches OG. For visual fidelity work, follow the `site-clone` skill's `references/og-fidelity.md`. Backend and frontend rules must agree.
3. Verify in the browser beside OG and take an after screenshot.
4. Then check one level deeper, because that is what QA does on retest:
   - every other instance of the same component on this page has the fix;
   - the other path works too (with and without data, click and Enter, each variant);
   - every link and control inside anything you just built is in-domain or blocked;
   - blocked controls show `cursor: not-allowed` and no hover effect;
   - counts and totals are still right;
   - no test value is left in any field you typed into.
5. If verification fails twice, revert your own change and leave the finding for the dev with what you learned.

**Parallel fixes.** Group the findings by the files they touch. Groups with no file in common go to fixer subagents in parallel, spawned in one message; findings that share a file stay with one fixer, in sequence. Do small groups yourself. Use `sonnet` at `medium` effort for mechanical fixes (blocking a link, copy, a limit, CSS, a missing icon) and `opus` at `high` for building a missing dialog or panel, state and data-flow bugs, and anything in a shared component with many callers. The same ceiling applies: nothing above Opus 5.5 at high. A fixer's brief carries its findings entries, the absolute path of this file (sections 2, 3 and steps 1–5 above), the files it may touch, and the reminder never to commit.

When the list is empty, rerun Pass 1 yourself and re-walk every ledger row touched by a changed file. Repeat until a round finds nothing new, at most three rounds.

Then clean up: restore OG snapshots, remove `zzqa-` records, stop the scratch instance, and confirm :3000/:8000 are still up.

## 8. Report and final table

Write `RUN/report.md` and `RUN/bugs.csv` following `references/report-template.md`.

Finish with a chat reply that leads with this table, one row per check area, all 14 rows always shown (`n/a` when the page has nothing of that kind):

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

"Checked" is the number of checks actually run in that area (ledger rows, fuzz cases, states). Under the table, in this order:

- `Resolved: <fixed> of <found> potential QA issues (<percent>%)`, per target if there was more than one.
- `Run: <size>, <n> hunters, <n> fixers, <minutes> min`.
- **Usage for this run.** Do this last, after all subagents have finished:
  - Run `node <this skill's folder>/scripts/usage.mjs --since "$(cat RUN/started-at.txt)"` and paste the table it prints: tokens by model with the approximate cost, main session and subagents together. The cost is an estimate at API list prices.
  - Call `mcp__usage-meter__usage` again and compare with `RUN/usage-before.json`. Report each window as `5-hour limit: <before>% → <after>% (this run: <difference> points)` and the same for `seven_day` as the weekly limit.
  - If a window's `resetsAt` changed between the two readings, it reset mid-run: say that instead of a difference. The difference includes anything else that ran on the account during the run; say so if other sessions were open.
- Each item left for the dev: one line with why.
- Anything marked "OG not verified".
- Files changed, with the reminder that they are uncommitted and that a reseed is needed if seed source changed.
- OG changes made and restored.
- Seen outside scope.
- Path to `report.md`.

In `check` mode the Fixed column is `—` and the line reads `Found: <n> potential QA issues`.

## 9. Retest mode

1. Find the most recent `~/qa-reports/<app-host>/*/report.md` that covers the target.
2. Re-run the steps of every item under "Left for the dev" and re-verify every item under "Fixed" one level deeper (section 7, step 4).
3. Write a new run folder with `retest-report.md`, and reply with the same table: Fixed = still fixed, Left = still broken, plus anything new you noticed.
