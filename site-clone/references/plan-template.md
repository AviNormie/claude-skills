# Plan template (full-site or more than three pages)

Fill in the angle-bracket parts. Keep it to one screen per section. Get the user's approval before building.

```markdown
# <Product> clone: <scope in one line>

## Context
<repo> is <state: empty scaffold "initial scaffold" commit | N pages built>. Site notes for <domain> are in <repo>/site-notes/.
Goal: an offline clone of <which part of the product>, matching OG in UI and behaviour, <styled by OG's own CSS | CSS rebuilt from tokens, because …>.
Built breadth-first: every route gets a shell first, then each is filled in. Left for later: <out-of-scope areas>.

## Setup
1. Clone <repo> to <path> (next to the user's other repos).
2. Map OG into <repo>/site-notes/ (gitignored), following references/discovery.md.
3. Install dependencies (<backend tool>, <frontend tool>). Read AGENTS.md, <reuse/seed docs> first and follow them.
4. No commits until you say "commit".

## OG assets (fully offline)
- Stylesheet(s): <paths> → public/ unchanged, plus every url(...) they reference.
- Scripts: <chart library vX.Y.Z + modules, incl. offline export>, loaded with <script loader>.
- Behaviour OG does with <jQuery/Bootstrap/…>: rebuilt in components that output OG's exact DOM. Not shipping <jQuery>.
- Off-domain links (<list the main ones>): visible, cursor-blocked.

## Routing
- <URL scheme> → one dispatcher → page components. Unknown → OG's 404.
- Extra routes: <popups, detached views, print pages>.
- Shared chrome, built once: <header, nav menus, search, footer, disclaimers, loaders>.

## Backend
- Models + deterministic seed for: <entities from the site notes>.
- Clock frozen at <instant, timezone>. Capture-day rows match OG; the rest is generated from a fixed seed. Full profiles for <key entities>.
- Read endpoints under /api/<area>/*; writes only for <what OG lets you save>.
- Quirk policy: data bugs fixed; UI-state quirks reproduced (<examples from the site notes>).

## Build order
- B0. Shells: chrome on all <N> routes, titles, headings, scaffolding; stub pages finished.
- B1. Data: models, seed, read APIs.
- B2. Home, complete, pixel-compared with OG.
- B3. Every nav page in the site notes' phase order: <list>. Parallel page agents per nav group: <groups>.
- B4. Fidelity pass at 1440 and 375 on every page.

## Verification
- Spare ports 3765/8765 against a scratch DB copy; :3000/:8000 untouched; stopped at the end.
- OG vs clone screenshots per page and state; interactions from the site notes.
- Acceptance: "done when" checks in the site notes, e.g. <3–5 concrete checks>.
- <type-check>, <build>, <backend tests>, migrations up/down on a scratch DB.
- Network: no request leaves localhost.
```
