# Matching OG: what QA catches and how to get it right

Each item is something a reviewer caught on a real build, or something that cost hours to find. The examples in *italics* come from the Barclays Research Centre build. Check each item on every page.

## 1. Styling source

- **Vendor OG's stylesheet unchanged** when it's a normal bundle (`/css/site.min.css`): same path under `public/`, plus every `url(...)` it references at the same relative path. Then copy OG's markup and the CSS does the rest. Rebuilding styles by hand drifts by a pixel everywhere. *Barclays: `wfg.min.css` + fonts + sprites, no Tailwind; pages styled by class names alone.*
- If the project's rules require a CSS framework, OG's bundle still wins for the replica pages. Load it only from the replica's layout so it can't leak elsewhere, and say so in the plan.
- **Global fixes go in one small `globals.css`**, never in the vendored file. *Example: `.menu:focus:not(:focus-visible){outline:0}` to hide a mouse-click outline that OG's jQuery menus never got.*
- Check the font the page **actually renders in**, not the one the CSS declares. *Barclays: the body rendered in Verdana because a nested `<body style=…>` inside an OG modal leaked its style onto the real body. The clone had to set it on purpose.*

## 2. Markup and spacing

- **Whitespace between inline elements is layout.** `<a>…</a> <a>…</a>` on OG renders a 4px gap that JSX drops. Add `{" "}` wherever OG has a space or newline between inline tags: pager items, icon + text, adjacent buttons, print/download icons.
- Same wrapper structure, not just the same classes. An extra or missing `col-xs-12` / `row` changes padding by 15px. *Example: one table config needed a `bareRow` option because OG renders that table without the column wrapper the others have.*
- Same element types: OG's `<a href="#">` buttons, `<table>`s used for layout, `<h5>` titles. QA compares DOM-level behaviour too (what's focusable, what's a link).
- Read OG's markup per page. Pages that look alike often differ in one wrapper.

## 3. Dates, times, numbers

- **Print times in OG's timezone, whatever the viewer's timezone is.** *Barclays prints London time.* Use formatters with an explicit `timeZone`; never `getHours()` or `toLocaleString()` without it.
- Match OG's exact formats per context: `16/11/2026` vs `16/11/26` vs `Sun 15 November 2026` vs `5:28 pm, 16 Nov 2026`. Thousands separators, sign on positive changes (`+1.20`), and `-` for missing values.
- Colour rules for up/down: whether zero counts as positive, negative or neutral differs between widgets on the same site.
- The frozen clock: everything relative ("today", "this week", "last updated") follows the app clock, not the machine clock.

## 4. Layout traps

- **A transform on a wrapper breaks `position: fixed`** for everything inside it. Portal modals, popovers and overlays to `document.body`. *Barclays: `#wrapper` had a transform.*
- Modals: OG's exact markup (Bootstrap version matters: `modal-dialog` structure differs between v3 and v4-alpha), backdrop, close on Esc and backdrop click, focus trap, focus back to the opener.
- Sticky and fixed bars at both widths. Mobile menus.

## 5. Navigation and URL state

- **Deep-link exactly what OG deep-links.** Params OG writes into the URL (sector, tab, page) must work when typed in. State OG keeps only in AJAX (sort, later pages) is lost on reload in the clone too.
- Unknown values in the URL: do what OG does (ignore, fall back to default, show its error). *Example: a sector code without its prefix gave an empty table on OG, and the clone had to match.*
- Clicking the nav item of the current page, Back after a search, reload in mid-state.
- Header search: which values persist across pages (*only on the results page*), whether Search is disabled until text is typed, Enter vs click, spaces-only input (*refused with OG's message*), dependent selects (*the index select resets when the type moves away from Stocks*).

## 6. Pagers, sorting, scroll position

- **Scroll after paging is a classic QA row.** Record on OG where the page is scrolled after first / previous / next / last / numbered clicks, from the first page and from later pages. *Barclays: only the first pager click on the server-rendered page jumps to the top. Chrome does that when the focused link is removed from the document. After AJAX loads, the browser only clamps scroll when content shrinks. The clone needed a `topOnClick` flag for the first load only.*
- The page-number box: empty, letters, `0`, decimals (`2.5` stays in the box; the page goes to 2), beyond the last page. Copy OG's exact handling.
- Sort: default column and direction, what happens to the page number after a sort (*it stays put, no scroll*), the tie-break order (see `data-and-backend.md` §3).
- Totals in "x of y" must agree with the rows you can reach.

## 7. Tabs and accordions

- Desktop tabs vs mobile accordions are often the same component switching at a breakpoint (*responsive-tabs at ≤767px*). Build both modes.
- On mobile, opening an accordion panel may **animate the scroll** to the panel (*to its top minus 20px over 500ms, swing easing*). Reproduce it with the same easing, and skip the animation under `prefers-reduced-motion`.
- Which tab is active on load, whether the active tab is in the URL, and whether a tab's content loads again on every click.
- A pill or tab that OG leaves "active" after a search stays active in the clone too.

## 8. Charts

- Vendor OG's charting library and modules at the **exact version** (*Highcharts 10.2.0*), and copy OG's chart options from its inline scripts.
- **Chart export menus call an online export server by default.** That fails offline and leaks requests. Add the library's offline-export module, set the lazy-loaded export libraries to a local path (*`exporting.libURL: "/js/lib"`, with `jspdf.js` and `svg2pdf.js` vendored*) and `fallbackToExportServer: false`. Load scripts in dependency order (core → exporting → offline-exporting). Test PNG, JPEG, PDF and SVG downloads and look at the files.
- A browser tab opened before the fix keeps the old config and still shows the export server's error page. Reload before re-testing.
- Static charts OG renders as images are inert images in the clone too.
- Periods and ranges, the ≡ menu items, tooltips, the series colours, and the y-axis range (it depends on the data).

## 9. Lists, tables, news

- Row order exactly as OG on the frozen day (see `data-and-backend.md`).
- Per-row variants: rows with an image use a different layout (*`col-xs-5` image + `col-xs-7` text*). Store the flag (*`has_image`*), don't guess it.
- Item modals: print does what OG does (*OG's `Popup()` writes the modal into a small window with the page stylesheets, prints after 500ms and closes after 1500ms*); download produces the same file name and content shape.
- Empty results: OG's exact text and placement.
- Category filters must use the same membership OG uses. Harvest it, don't infer it. *Top Stories was a flag per article, gathered day by day from OG's search, not a category.*

## 10. Off-domain and auth

- Every off-domain link: visible, OG's styling, `cursor: not-allowed`, **no hover underline or colour change**, click does nothing (no `#` jump, no focus ring flash). One shared component.
- Some entries are off-domain only at one width (*Stock Alerts in the mobile menu*). Check the mobile nav separately.
- Login/logout/sign-up: blocked the same way. Pages behind login show OG's logged-out view.

## 11. Accessibility (QA files these too)

- One `h1` per page, no skipped heading levels (may need visually-hidden headings to keep OG's look).
- Space and Enter activate link-buttons and tabs; Esc closes menus and modals and returns focus.
- Focus indicator with at least 3:1 contrast on inputs and selects; no outline flash on mouse click.
- Unique ids (repeated components generate duplicates).
- Labels on inputs, alt on images, `aria-label` on icon-only buttons.

## 12. OG variance and broken OG

- OG may be load-balanced across servers that serve slightly different markup. Fetch twice; build the common version.
- A/B tests, geolocation, random content: check twice, note it, don't build either variant.
- OG broken at capture time (a 502 body, a failing tab): reproduce OG's broken output if it is consistent, otherwise record a gap. Never guess the content.
- When a reviewer (human or bot) asks for something that contradicts OG, OG wins. Reply on the PR with what OG does.

## 13. Data on screen

- Names of people are fictional by policy and will differ from OG. Everything else (labels, codes, categories, units, order) should match.
- Mojibake from harvested data (`Â£`, `â€™`): fix encoding at harvest time.
- The same value shown on two pages must agree (a price on the index page and on the factsheet).
- No test strings, lorem ipsum or "N/A" where OG shows `-`.
