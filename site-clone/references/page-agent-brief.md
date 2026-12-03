# Page-agent brief (template)

Copy this into `<scratchpad>/page-agent-brief.md`, fill in the angle brackets once for the project, and give each agent: the brief's path, its pages (route + OG URL each), and its nav group. The brief is all the agent knows. Keep it current: add every gotcha an agent reports to the last section before starting the next wave.

```markdown
# Brief: build <product> pages (shared by all page agents)

You're building some pages of a local 1:1 clone of <product> (<OG base URL>). Several agents work on the same
checkout in parallel, each owning different pages. **The original site (OG) wins over everything**: the blueprint
and these notes only point at what to look at; build it the way OG does.

Your pages: <filled per agent: route → OG URL, one per line>.

## Repo and rules
- Repo: <path> (branch <branch>). Read AGENTS.md (<the rules that matter: a11y, OpenAPI metadata, data integrity,
  fetch layer, no `any`, no eslint-disable>). Deliberate deviation: <e.g. no Tailwind; pages are styled only by
  OG's own CSS bundle <path>, so reproduce OG's exact DOM and class names>.
- Don't commit, branch, or run formatters over whole files. Don't run the production build.
- Never start, restart or kill anything on :3000/:8000. Shared servers are already running: frontend
  http://localhost:3765, backend http://localhost:8765 (hot reload, scratch DB). Don't start other servers.
- Other agents edit <page registry> and <API router> at the same time. Add only your own lines with the Edit
  tool; if an edit fails because the file changed, re-read it and retry. Don't touch other agents' pages. If a
  shared component needs a change, make it backwards-compatible and say so in your report.
- Everything offline: any asset a page needs is downloaded from OG into <public dir> at OG's relative path.
- Links leaving OG's domain stay visible but inert: use <ExternalLink component>.

## Reference material (gitignored, under <repo>/<domain>/)
- <og-html dir>: raw OG HTML per page. `python3 -I <skill>/scripts/body.py <file> '<start marker>' '<end marker>'`
  prints the body without scripts. Read the page's inline scripts for its AJAX endpoints and behaviour.
- `<skill>/scripts/fetch.sh <url> <out>`: polite cached GET of OG. Fetch AJAX fragments (tabs, sort, paging,
  modals) into <harvest dir>/raw/<your-area>/. A few hundred requests at most.
- OG's shared JS: <path>.
- Blueprint: 01-topology.md (routes, params), 04-ui-contract.md (behaviour, quirk policy), 05-task-catalog.md.
- Headless Chrome: `node <scripts>/shot.mjs <url> <out.png> [w] [h] [full 1|0]`,
  `node <scripts>/eval.mjs <url> '<js expr>'` (prints the value plus failed and off-host requests),
  `VP=375x812 node <scripts>/steps.mjs <url> <out.png|-> '<json steps>' '<js expr>'`,
  pixel diff: `uv run --no-project --with pillow python -I <scripts>/diff.py og.png clone.png diff.png`.
- Follow <skill>/references/page-workflow.md and check <skill>/references/og-fidelity.md.

## Existing code to reuse (read it first)
- Routing: <dispatcher file> looks up <registry> by <param>. Add `<key>: Component`.
- Chrome: <shell component>, <page-top component and its variants>, <page title component>, <sections config>.
- Components: <Modal (portals to body, Esc, focus trap)>, <news/detail modal>, <chart wrapper>, <ExternalLink>,
  <formatters: num, signed, date, time in OG's timezone>.
- Page example to copy: <Home component>. Backend example: <router + service + schema files>.
- Models: <models dir>. History generators: <file + functions>. Don't change existing columns. A new column or
  table needs a migration (<command>) in the single chain, with a backfill; say so in your report.

## How to build each page
1. Inspect OG (screenshots at 1440 and 375, eval for computed styles and DOM, its markup and scripts). Click
   every tab, sort, pager, select, modal, slider; note URL changes (deep links vs AJAX-only).
2. Backend: read endpoints under /api/<area>/..., server-side sort/filter/paging, hard max page size.
3. Frontend: one folder per page, OG's DOM and classes exactly, behaviour in components, accessible markup.
4. URL state as OG: params OG writes deep-link here too; AJAX-only state stays out of the URL.
5. Verify: <type-check + lint on your files>, <backend lint + type check>, then OG-vs-clone screenshots for every
   page and state you built.

## Report back (concise)
Pages and states built; endpoints added; what OG does that you did not build, and why; shared files you touched;
data missing from the seed (don't edit seed loaders unless the gap blocks a page; if you must, say what changed).

## Gotchas already found (don't rediscover them)
- <timezone rule and the formatter to use>
- <fixed-position elements portal to body because of …>
- <font quirk>
- <seed policy: fictional people; what the DB snapshot differs in>
- <every gotcha agents report, added between waves>
```
