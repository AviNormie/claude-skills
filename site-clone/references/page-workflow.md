# Per-page workflow

The loop for one page: capture OG, walk it, give it data, build it, compare until it matches. It replaces the old `page-clone` skill, and keeps its checklists.

Work in `RUN = <scratchpad>/<page-slug>/` for screenshots, harvested fragments and notes. Nothing from here goes into the repo except vendored assets.

## 1. Identify the page

- Route, OG URL and URL params from `01-topology.md`. If the page is a template (a factsheet, a detail page), pick a representative entity and two more that differ (with/without optional sections, long names, missing data).
- The behaviour contract for the page in `04-ui-contract.md`, and its row in `05-task-catalog.md` (what an agent will be asked to do here: those paths must work).
- Record: `route | OG URL | entities | contract notes`.

## 2. Capture OG

### 2.1 Screenshots

- Full page at **1440×900** and **375×812** (`scripts/shot.mjs <url> RUN/og_<slug>.png 1440 900 1`). If OG needs a session or cookies the headless browser doesn't have, use the Chrome extension: `computer` screenshot with `save_to_disk`.
- Every state reachable on the page: each tab, open menus, open modals, expanded accordions, sorted columns, page 2 and last page of every pager, empty search results, validation messages, hover on each kind of control. Name them `og_<slug>_<state>.png`.

### 2.2 Markup and scripts

- `scripts/fetch.sh <OG URL> RUN/og.html`, then `python3 -I scripts/body.py RUN/og.html '<marker before content>' '<marker after content>'` for the body without scripts, and `python3 -I scripts/tree.py` for an outline.
- Read the page's inline `<script>`s and OG's shared JS. They tell you the AJAX endpoints (sort, paging, tabs, modals), the parameters they send, debounce and timing, and what happens to focus and scroll. Fetch each fragment you need with `fetch.sh` into `RUN/frag/`.
- OG pages behind a load balancer can differ between servers (an `active` class missing, a server tag in a comment). Fetch twice when something looks odd, and don't build a variant that only one server shows.

### 2.3 Computed styles and tokens

Only where the vendored CSS doesn't already settle it (or when OG's CSS can't be vendored):

- Run `scripts/extract-tokens.js` with `javascript_tool`. Its output truncates around 1 KB and `javascript_tool` blocks query strings in returned text, so return small JSON (one section at a time) or write large output into a `<pre>` and read it with `get_page_text`.
- Measure specific elements with `scripts/eval.mjs` (`getBoundingClientRect`, `getComputedStyle(...).paddingLeft`, `font-family` actually used).
- Record fonts, sizes, weights, line heights, colours, container widths, padding and margins, borders, radii, shadows, breakpoints, sticky/fixed elements, and hover/focus/active/disabled states.

### 2.4 Inventory

Before coding, list every section and component, top to bottom, with its states:

- header, nav, search, breadcrumbs, page title, disclaimers;
- each content block: tables (columns, sort keys, pager), lists, cards, charts (type, periods, menu, tooltips, export), tabs and their contents, forms (fields, defaults, validation), modals and what opens them;
- footer and anything floating or sticky;
- loading, empty and error states you could observe;
- every link: in-domain (where it goes, with which params) or off-domain (blocked).

This list is the checklist for "done".

## 3. Walk OG

For every control on the inventory, on OG:

- **What it does:** navigation (to what URL, with which params), AJAX replace (which container), client-only toggle.
- **URL:** does the state land in the URL (deep link) or stay AJAX-only? Reproduce exactly that: params OG writes are deep-linkable in the clone; AJAX-only state is lost on reload in the clone too.
- **Focus and scroll:** where is the page scrolled after the action? Is it the same on the first click as on later ones? (OG's server-rendered first page often behaves differently from its AJAX-loaded later pages.) Mobile accordions may animate scroll to the opened panel.
- **Timing:** loaders ("Please wait…"), debounce, animations (duration, easing).
- **Keyboard:** Enter on inputs, Space on link-buttons, Esc on menus and modals, Tab order.
- **Edge inputs:** empty, spaces only, letters in number boxes, 0, decimals, huge numbers, unknown codes in the URL. Record OG's exact response (message text, clamp, ignore).
- **Back / reload:** after a search, a tab change, a sort, a page change.
- **Off-domain:** note every link that leaves the domain.

Write each as one line in `RUN/behaviour.md`: `control | action | URL change | DOM change | focus/scroll | edge cases`.

## 4. Data

- Each block's data comes from an endpoint; list what it needs (filters, sort keys, page size, totals).
- Check the seed has the rows OG shows on the frozen day, in OG's order. If OG's order isn't one of your columns, it needs a column (see `data-and-backend.md` §3).
- Server-side sort/filter/paging with a hard max page size. Never ship a whole growing table to the browser.
- OpenAPI metadata on every endpoint and field, if the project requires it.

## 5. Build

- One folder per page under the project's pages directory. Copy OG's DOM for each block from `body.py` output: same element types, same nesting, same class names, same text, same whitespace between inline elements (`{" "}` in JSX where OG has a space or newline between tags).
- Reuse the shared chrome and components; extend them backwards-compatibly rather than forking.
- Behaviour in components that keep OG's DOM. Accessibility basics: OG's `<a href="#">` buttons get a real fragment href and `role="button"`, Space activates them, modals trap focus and close on Esc, headings don't skip levels.
- Fetch through the project's data layer (e.g. SWR with relative `/api` paths). No hardcoded rows.
- Off-domain links through the shared blocked-link component.

## 6. Compare

Screenshot the clone in the same state and width as each OG shot.

1. `uv run --no-project --with pillow python -I scripts/diff.py og.png clone.png diff.png` prints the row bands that differ and their x-range.
2. For each band, `crop.py og.png clone.png x0 y0 x1 y1 crop.png` and read the crop.
3. Fix in this order: page height and section order → container widths and columns → spacing (padding/margins, whitespace between inline elements) → typography (font actually used, wrapping, line breaks) → colours and borders → icons and images → states.
4. Re-shoot and repeat. Bands that remain must each be explainable as data (live prices, timestamps, chart series, fictional names). Write those down.

Then repeat at 375 wide, and for every state screenshot from 2.1.

## 7. Behaviour check

Go through `RUN/behaviour.md` line by line on the clone beside OG (`scripts/steps.mjs` for scripted sequences, the Chrome extension for hover and real key presses). Check scroll position after each pager/tab action, focus after modals close, Back and reload, and the edge inputs. Check the console is clean and `scripts/eval.mjs` reports no failed or off-host requests.

## Completion checklist

- [ ] Route, OG URL and entities identified from the scoper output.
- [ ] Full page and every state captured at 1440 and 375.
- [ ] Inventory complete; every item built or listed as a gap with the reason.
- [ ] DOM and classes match OG; whitespace between inline elements matches.
- [ ] Data from the DB, in OG's order, with server-side paging.
- [ ] Screenshots match apart from listed data differences, at both widths and in every state.
- [ ] Every behaviour line matches, including URL state, scroll, focus, keyboard, Back and edge inputs.
- [ ] Off-domain links blocked and visible; login/logout blocked.
- [ ] No console errors; no off-host requests.
- [ ] Type-check and lint clean for the files touched.
