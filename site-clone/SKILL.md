---
name: site-clone
description: >-
  Build a standalone offline replica of a website — the whole site, or only the
  pages you name — matching the original ("OG") pixel for pixel and behaviour for
  behaviour. Needs only the site's URL: it maps OG itself, vendors OG's own
  CSS and assets, builds the shared chrome and a DB-driven backend once, then
  clones each page side by side with OG in Chrome until screenshots match.
  Triggers on "clone this site", "clone this page", "recreate this page",
  "same to same", "replicate this page exactly", or "build the <tab> page".
argument-hint: "[full | <tab name | OG URL | clone URL> ...] [--og <OG base URL>] [--repo <path>] [--plan-only]"
---

# Site-clone

Build an offline replica of a real product. A reviewer will later open every page beside the original and list each difference. The replica has to survive that: same DOM, same pixels, same behaviour, same quirks, fully offline, driven by a real database. This skill is standalone: all it needs is OG's URL. It maps OG itself.

Terms: **OG** = the original live site. **Clone** = our build. **Site notes** = the files step 4 writes while mapping OG: route table, entities, behaviour notes, done-when checks.

Arguments: $ARGUMENTS

This file is the workflow. Read the reference files when the step that names them starts:

| File | Read at |
|---|---|
| `references/discovery.md` | Step 4, to map OG and write the site notes |
| `references/page-workflow.md` | Step 6, before the first page |
| `references/og-fidelity.md` | Step 5 and before each page; re-read before the fidelity pass |
| `references/data-and-backend.md` | Step 5 F3, and whenever a page needs a new table, column or endpoint |
| `references/plan-template.md` | Step 4, to write the plan |
| `references/page-agent-brief.md` | Step 7, to brief parallel page agents |

## 1. Scope

Every positional argument is a target:

- `full` (or no argument on a repo with no pages built yet) → the whole site: every route in the site notes' route table. Breadth-first (step 5 → 7).
- a tab name (`Market News`, `"Fund Tools"`) → resolve it via the site notes' route table, then the clone's nav source, then OG's nav. A nav group (a menu with children) means every child page.
- an OG URL or a clone URL → that one page. Map it to its counterpart through the route table.

No argument on a repo that already has pages → ask once which pages, and stop.

Before building, print one line per target: `name → clone route → OG URL → status (new | shell exists | built)`. If a name matches more than one page, ask which.

**Page scope** (one or more named pages): build only those pages. Shared chrome (header, footer, nav, search) is built only if it does not exist yet; if it exists and is wrong *on your page*, fix it at its root and list the other pages that use it as untested. Links to unbuilt pages stay as plain in-domain links; do not build the destination.

`--plan-only`: stop after the plan in step 4. `--repo` defaults to the current git root. `--og` is OG's base URL; if omitted, take it from an OG URL argument, the repo's README, or ask once.

## 2. Rules that decide what "correct" means

1. **OG wins.** OG as it behaves right now > site notes > bug reports, screenshots and anything else. Copy OG's quirks too: its odd spacing, its stale defaults, its own error pages. Never "improve" on OG. If the notes and OG disagree, build OG and fix the notes.
2. **Same DOM, same CSS.** Where OG ships a server-rendered page with its own stylesheet bundle, vendor that bundle unchanged and output OG's exact markup and class names, so the CSS needs no edits. Rebuild CSS from extracted tokens only when OG's styling can't be vendored (CSS-in-JS, hashed atomic classes). See `references/og-fidelity.md` §1.
3. **Off-domain is blocked.** Every link, button or redirect that leaves OG's domain (other sites, `mailto:`, `tel:`, social, help centre, app stores, chat widgets, PDFs on other hosts) stays visible and styled as on OG, shows `cursor: not-allowed`, has no hover effect, and does nothing. Never removed, never turned into plain text. One shared component does this (e.g. `ExternalLink`).
4. **Login and logout are never built.** Those controls are blocked the same way. Pages behind login are built as OG shows them logged out (gate page, disabled inputs).
5. **Block only what can't work.** If OG's target is in-domain and could work offline, it must work in the clone.
6. **Fully offline.** No runtime request to any other host: fonts, images, icons, maps, chart libraries, export libraries and PDFs are bundled. Third-party services OG calls (chart export servers, analytics) are replaced by local code or dropped.
7. **Data comes from the DB.** Every number, name and list on a page comes from the backend, seeded deterministically. No hardcoded rows in components. See `references/data-and-backend.md`.
8. **Visible text never says** "clone", "mock", "demo", "test" or "fake".

## 3. Boundaries

**Git.** Never commit until the user says "commit". Then: one commit per fix (`<type>: desc`), never on main, branch `<type>/<summary>`. Another session may share the checkout and its index, so:
- commit with `git commit -m "…" -- <paths>` (only your own files; `git add -N <new file>` first so a new file can be named);
- restore files the dev server regenerates (e.g. `frontend/next-env.d.ts`) before committing;
- never `git add -A`, `git stash`, `git reset --hard` or a checkout that drops other people's work.
Never commit `data.db`. Never delete a branch, local or remote. Never add Co-Authored-By or any AI mention to commits, PRs or the repo. Never run a whole-file formatter. Before opening a PR: pull main, merge or rebase, and confirm no conflicts. PRs follow the repo's template, draft while work is in progress.

**Servers.** The dev runs the app on :3000/:8000. Never start, restart or kill them. Build and check on spare ports — frontend **3765**, backend **8765** — pointed at a **scratch copy** of the DB (the project's DB-path env var), and stop both when the work is done.

**Data.** Never reset or reseed the dev's live DB. Before any reset, reseed, branch switch or merge that touches it, snapshot data the user created through the UI and restore it after. Seed changes go into the seed source and are tested on the scratch copy; tell the user a reseed is needed.

**OG.** Click, hover, open and type freely. Anything you change on OG must be reversible and put back. Never pay, book, trade, send messages or delete existing data there. Fetch OG at human pace: cached, a few hundred requests at most (`scripts/fetch.sh`). If OG shows a bot challenge, stop and tell the user.

## 4. Setup and discovery

1. **OG URL (hard gate).** You need OG's base URL and a working connection to it. If you have no URL, ask once and stop. If OG shows a bot challenge or needs a login for the pages in scope, say so and stop.
2. **Repo.** Use `--repo` or the current git root. If it's empty, scaffold the smallest app that gives you a frontend, a backend and a database (the project's own choice if it has one). Install dependencies with the project's tools. Read `AGENTS.md`/`CLAUDE.md`, `README` and any reuse or seed-data docs before writing code. Their rules apply unless OG requires otherwise (e.g. "no Tailwind" when OG's CSS is vendored) — say so in the plan.
3. **Map OG** following `references/discovery.md`. Write the site notes to `<repo>/site-notes/` and add `/site-notes/` to `.gitignore`. In page scope, map only the pages you were given, plus the nav and footer. The notes hold: the route table, the entities and seed sizes, behaviour notes per page, which state lives in the URL, a quirk policy, and a "done when" list per phase.
4. **Plan.** For full scope, or more than three pages, write a plan from `references/plan-template.md` and get the user's approval before building. For one to three pages, print a five-line plan and continue.
5. **Scratch instance.** Copy the DB to the scratchpad, start backend on 8765 and frontend on 3765 (frontend proxied to 8765), in the background. Note the frozen clock if the project has one.
6. **Tooling.** Load the Chrome tools in one ToolSearch call (`tabs_context_mcp`, `tabs_create_mcp`, `navigate`, `computer`, `javascript_tool`, `get_page_text`, `read_page`, `find`, `resize_window`, `read_network_requests`, `read_console_messages`). If the extension is down, use the headless scripts in `scripts/` (run `npm install` in a scratch copy of `scripts/` once) — they drive local Chrome via `playwright-core`.

## 5. Foundation (once per repo; skip what exists)

Build these before any page. In page scope, build only what your pages need and is missing.

**F1. OG assets.** Download OG's stylesheet(s) unchanged into `public/` at OG's relative path, then every `url(...)` they reference (fonts, sprites, icons) at their relative paths, so the CSS works untouched. Save the favicon, logos and every `<img>` the in-scope pages show. Vendor OG's script libraries that draw UI you must match (charting libraries and their modules, including export / offline-export and anything those load lazily). Pin exact versions; get them from OG, else jsDelivr / cdnjs at the same version. Load OG's CSS from the replica's layout only, so it can't leak into other apps in the repo.

**F2. Shell and routing.** Reproduce OG's URL scheme exactly (including `index.php?section=…` style routes) with one dispatcher that maps the URL to a page component; unknown routes show OG's 404. Build the shared chrome once, in OG's exact markup: header, nav with its hover/click menus, header search, footer, disclaimers, loaders. Behaviour OG does with jQuery/Bootstrap is rebuilt in components that output OG's DOM (tabs, collapses, dropdowns, modals, sliders, datepickers) — don't ship jQuery. Add the shared pieces every page needs: `ExternalLink` (rule 3), a `Modal` that portals to `<body>`, date/number formatters in OG's timezone and formats, a chart wrapper.

**F3. Data layer.** Models, a deterministic seed and read APIs for the entities the in-scope pages read, following the entities in the site notes. Freeze the clock. Details and the rules on migrations, ordering and seed truth are in `references/data-and-backend.md`.

**F4. Shells (full scope).** Every in-scope route renders: correct `<title>`, heading, chrome, and the page's scaffolding (tabs, table headers, empty containers) in OG markup. Pages OG serves as stubs (login gates, broken pages with OG's own error body) are finished here. After F4 the whole nav clicks through.

## 6. Per page

Order: Home first, finished completely; then the phase order in the site notes. For each page follow `references/page-workflow.md`:

1. **Capture OG** — full-page screenshots at 1440 and 375, raw HTML (`fetch.sh` + `body.py`), the page's inline scripts (they name its AJAX endpoints and behaviour), and its AJAX fragments for every tab, sort, pager and modal.
2. **Walk OG** — every control, and what it does to the DOM, the URL, focus and scroll. Note which state is in the URL and which is AJAX-only.
3. **Data** — endpoint(s) with server-side sort/filter/paging; seed what OG shows.
4. **Build** — OG's markup and classes, behaviour in components, data via the project's fetch layer.
5. **Compare** — clone vs OG screenshots at the same width and state; `scripts/diff.py` to find bands, `crop.py` to look closely; fix the biggest geometry first. Repeat until only live data differs.
6. **Behaviour check** — every interaction side by side, including keyboard, Back, reload mid-state, scroll position after paging, and mobile width.

A page is done when its screenshots match OG apart from data that legitimately differs (live prices, timestamps, fictional people), every control behaves as on OG, the console is clean, and no request leaves localhost.

## 7. Parallel page agents (full scope)

After F1–F4, pages are independent; build them in parallel. Split by nav group so two agents never own the same page, at most 4–5 agents at once. Brief each one from `references/page-agent-brief.md` — the brief is all it knows. Use `opus` for pages with charts, multi-step state or calculators; `sonnet` for tables, lists and static pages.

Rules for the fan-out:
- One shared scratch instance (3765/8765) that you start; agents never start servers.
- Shared files (page registry, API router, migrations chain): agents add only their own lines with Edit and re-read on conflict. Shared components change only backwards-compatibly, and the agent says so.
- Agents never commit. If they must stage, they commit with `-- <paths>` too.
- You keep: the foundation, every shared-file merge, migration chain order, and the final fidelity pass. When an agent returns, open two of its pages beside OG yourself before accepting them.

## 8. Fidelity pass and verification

1. For every page in scope, re-read `references/og-fidelity.md` and go through it against OG at 1440 and 375: screenshots, diff bands, then the behaviour items.
2. Off-domain sweep: on every page, every off-domain link is blocked and still visible; login/logout blocked.
3. Offline sweep: load each page with the network log on; zero requests to other hosts (`scripts/eval.mjs` prints failed and off-host requests).
4. Project checks: type-check, lint, build, backend tests, migrations upgrade and downgrade on a scratch DB, a fresh reset/seed on a scratch DB.
5. Acceptance: the "done when" checks in the site notes for each phase in scope.
6. Stop the 3765/8765 servers. Confirm :3000/:8000 are untouched.

## 9. Report

Reply with:
- pages built (route → OG URL → status) and what each covers;
- shared pieces added or changed;
- endpoints, tables, migrations; whether a reseed is needed;
- what OG does that was not built, and why (out of scope, needs login, OG broken at capture time) — also recorded in the repo's known-gaps doc;
- verification run and results, with anything not verified stated plainly;
- files changed, uncommitted, and a reminder that nothing is committed until the user says so.

## Files

```
site-clone/
├── SKILL.md                         this workflow
├── README.md                        what it does, install, use
├── references/
│   ├── discovery.md                 map OG and write the site notes (step 4)
│   ├── page-workflow.md             per-page capture → build → compare loop (detail for step 6)
│   ├── og-fidelity.md               the things QA catches and how to match OG on each
│   ├── data-and-backend.md          frozen clock, seed truth, ordering, migrations, API rules
│   ├── plan-template.md             plan for full-site builds
│   └── page-agent-brief.md          brief template for parallel page agents
└── scripts/
    ├── shot.mjs / multishot.mjs     headless Chrome screenshots (one URL / many in parallel)
    ├── steps.mjs                    drive a page (click/select/fill/type/hover/press/wait), then screenshot + eval
    ├── eval.mjs                     evaluate JS on a page; prints failed and off-host requests
    ├── extract-tokens.js            computed design tokens (run in OG via javascript_tool)
    ├── fetch.sh / body.py / tree.py harvest OG HTML politely; strip to body; outline the DOM
    ├── diff.py / crop.py            pixel diff bands; stacked crops of a band
    └── selftest.sh                  checks the toolchain works
```
