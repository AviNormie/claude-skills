# Check catalog

Distilled from real QA bug sheets: hundreds of bug rows filed by several QAs.

Tags: `dom` = the audit script reports it · `interact` = needs hovering, clicking, typing or scrolling · `og` = only decidable next to the original · `data` = seed/content.

## What QA files (so you know where to spend time)

| What they report | Rows | Share |
|---|---|---|
| Charts and maps: ranges, legends, drawing tools, pan | 82 | 12% |
| Validation: limits, formats, error text and timing | 80 | 12% |
| Control or feature present in OG, dead or unbuilt in the clone | 77 | 11% |
| Logic and state: wrong outcome, stale after save, wrong default, filter logic | 68 | 10% |
| Link goes to the wrong place, 404s, or lands without its filter applied | 53 | 8% |
| Off-domain control not blocked | 42 | 6% |
| Seed data: gibberish, gaps, values that disagree between pages (a few PII rows too; PII is not checked by this skill) | 39 | 6% |
| Static element missing: icon, image, badge, section | 37 | 5% |
| Dropdown options, date pickers, native widget where OG has a custom one | 31 | 5% |
| Extra element OG doesn't have | 29 | 4% |
| Toast, confirm dialog, loader missing or wrong | 24 | 4% |
| Tooltip, info popup, hover card | 22 | 3% |
| Modal structure, dismissal, scroll lock, sticky headers | 22 | 3% |
| Tables, pagination, empty states | 22 | 3% |
| Visual style, spacing, truncation | 16 | 2% |
| Copy, labels, breadcrumbs | 15 | 2% |
| Everything else (search box, drag and drop, downloads, omnibus rows) | 20 | 3% |

Under 5% of rows are about pixels. They test behaviour and content next to OG.

## How they hunt (copy this)

- **Side by side with OG**, same entity, and they write "Expected (original) / Actual (RL)". If you never open OG you will miss most of the sheet.
- **Top to bottom, one area each.** Row order is walk order: page → component → sub-element. Paths 5+ levels deep are normal (F: 130 of 349), e.g. `Reporting > Articles Over Time > Edit > Make changes > Leave > Confirmation` just to find a missing icon.
- **Click everything**: links, icons, headings, chips, tags, thumbnails, kebab items, chevrons, sort arrows, a currency label. Dead ones are the biggest bucket.
- **Hover everything**: rows, headers, icons, bars, chart points, badges, timestamps (many QA rows mention hover).
- **Open every dropdown** and read it: option count, order, groups, single vs multi, selected tick.
- **Type past every limit**, then empty, whitespace, specials, `<script>`, a 6,000-character paste. They measure the cut-off on OG first.
- **Every CRUD verb**, and each verb's toast is its own row: create, rename, delete, set default, add the same thing five times, remove the last one.
- **Matrix over siblings**: all sectors, all 13 option strategies, every card, both calendars. Many QA rows say "apply this to every…".
- **Force the odd state**: empty list, no results, sold out, discounted, no packages, last item deleted, list of 50+.
- **Go away and come back**: save → leave → return; browser Back; re-click the menu item of the page you're on.
- **Read the data**: test names, repeated text, same date on every row, tile vs detail page.

They almost never test: responsive widths, keyboard/focus, Esc, accessibility, console errors, print. Check console and offline anyway (section 14) — it costs nothing.

## Why fixes get reopened (a large share of fixes failed the first retest)

QA retests one level deeper than the bug. A fix survives when all of these hold:

1. **Every sibling got it.** Date-picker limit fixed on one calendar, filed again on the other. "Pre-applied filter" fixed three times in three places. One chart type fixed, the yearly one not.
2. **Every path got it.** Price updates with availability shown but not without; only the X works, the handle and arrows don't.
3. **What you built is clean inside.** New panels and pages bring their own off-domain links, mailto, 404 author pages, footers. Click every link inside anything new.
4. **No test data left.** "Test Khan", "test", "sadasda" in the exact fields the dev typed into — the single biggest reopen cause on the clone.
5. **Blocked means blocked.** A disabled control without `cursor: not-allowed`, or one that still underlines on hover, comes back.
6. **Second-level states exist.** Hard cap vs error message, errors only after Save plus the banner, placeholders returning when a date is cleared, 9 cards not 12, year jump in the calendar.
7. **Numbers still add up.** Review count wrong after a filter fix; totals after search.
8. **Data stands behind the UI.** Chart built, no series seeded.
9. **It's in the build QA gets.** "Not in the build QA gets". Say in the report that changes are uncommitted and unshipped.

## Easy to miss (rare, but each showed up more than once)

- Page behind a modal scrolls while you scroll the modal's list.
- Outside click must close some dialogs and must not close others — Filters stays open while you pick.
- Time zone and frozen date: clone shows `GMT+5:30` where OG shows `ET`; history with day gaps up to "today"; "today" not frozen.
- Summary tile and its detail page disagree: $3.4k vs $557k; language Dutch in one place, English in another.
- Saved value not reflected when you return to the page (–); typed value appears in other dropdowns before save.
- Raw backend text on screen: "Internal Server Error", "Input should be less than or equal to 30", "Value error, …" — and the record is created anyway.
- Navigation lands with the term typed into the search box instead of a filter chip / preselected tracker.
- Closed dropdown still shows its placeholder after a selection.
- Transient button states: "Saved" must revert to "Save Changes"; Update disabled until the form is dirty; "Allow all" disappears when everything is on; menu item only inside a folder.
- First-render defaults: chart opens on 5Y not TODAY, strike width 10 not 5, name field pre-filled wrong, form opens with no category.
- OG quirks a tidy dev "fixes": OG allows duplicate adds, shows `$ NaN`, shows its own error page. Match them.
- Sticky parts inside scrollers: search box and group headings in a modal list, modal title, first table column, tab bar.
- Popup pokes out of the viewport and gives the page a horizontal scrollbar; wide table widens the whole page.
- Native `<select>` / browser date picker where OG has a custom one.
- Pagination thresholds only visible next to OG: 3 items then "View all", 9 cards per page, "Show more" after 50; "Load more" to the end must not empty the list.
- Date picker details: week starts Monday, month/year jump, two months shown, one-year limit, range highlight, preset keeps its name and exact dates.
- Browser Back restores exactly what OG restores — date kept, destination cleared; Back from sub-tabs.
- Hidden-until-scrolled extras: floating "Back to top" only after card ~50; two video controls at one scroll offset.
- Elements that look like text but are links in OG: chips, thumbnails, headings, a price's currency.
- Raw codes and null-derived values: "en" for English, "GB"/"DE", "0 min read", "$0.00".
- Product variants: discounted, group pricing, no packages, sold out. Only seen by opening more than one entity.
- Textarea resize handle; browser tab title; CSV export columns and empty-list download.
- Keyboard: Enter on an invalid autocomplete entry does nothing; arrow keys can't take a number below 0; Enter vs click on a suggestion differ in OG.
- Drag: whole card drags, not just its header; columns reorder.
- Gesture gating: pan only by drag; click on blank chart area opens nothing.

---

## 1. Dead and unbuilt controls

- `dom` `deadControls`, `pointerNoControl`: anything that looks clickable with no href and no handler → wire it like OG or block it. Never leave it silently dead (, –).
- `interact` Click and hover every button, icon, chevron, heading, tab, chip, tag, thumbnail, kebab item, sort arrow, (i)/(?) icon → each acts as on OG.
- `og` `ogDiff.missingControls` → present in OG, absent here. Build it if it works in-domain; a missing dialog or panel on this page is a bug, not a scope gap.
- `og` Element is plain text here but a link in OG, or the reverse.
- `interact` Drag where OG drags: cards by any part, columns, list order.

## 2. Links and destinations

- `interact` One hop on every internal link: page renders (no 404, 500, endless spinner, blank), it is the page OG goes to, same tab vs new tab as OG.
- `interact` Landing state: tag/topic/name/"View trends" links arrive with the filter chip or entity preselected, not text in the search box, and the user's own filters kept.
- `interact` Links carry the right params: account number, symbol, the search term.
- `interact` In-page anchors scroll to and expand the right section.
- `dom` `ogDiff.newTabOnlyInOg` / `newTabOnlyInClone` → `target="_blank"` matches OG.
- `interact` Entity type goes to its own tab, not a sibling's.
- `interact` Count shown on a link equals the count on the page it opens.
- `interact` "Go back" / Exit / Cancel land where OG lands.
- `dom` Breadcrumb: full path, last crumb present, no extra back link, each crumb resolves.
- `data` A link to an entity with no page → remove the entry or block the link; never a 404.

## 3. Off-domain controls and login/logout

- `dom` `externalLinks` with `disabledLike: false` → live link leaving the domain. Block it: visible, same look as OG, `cursor: not-allowed`, no navigation (, –,).
- `dom` `authControls` with `blocked: false` → Log in / Log out / Sign in / Sign up / Register / Forgot password must be cursor-blocked. We don't build auth; never implement it and never report it as missing.
- `dom` `outOfScopeCandidates`, `linkColoredText` → disabled links turned into plain text are wrong too: they must still look like links (–).
- `interact` Hover each blocked control: not-allowed cursor, and no underline, colour change, shadow or pointer.
- `interact` Buttons whose action needs the outside world (promo code check, PayPal, bank linking, feedback forms, chat, add-to-cart to an external store) → blocked, as OG looks.
- `og` Block only what truly leaves the domain. If OG opens an in-domain panel, build it.
- `dom` mailto:/tel:/sms: anywhere, including seeded text and new panels.

## 4. Forms and validation

Find the rule on OG first (type past the limit there and note where it stops; don't save). Then the site notes. Never invent a limit.

| Case | Input |
|---|---|
| Empty | clear, blur, submit |
| Whitespace only | `"     "` — and do spaces count toward the limit? |
| At / over limit | exactly N, N+1, paste of N+500 and 6,000 chars |
| Under minimum | below OG's minimum |
| Special characters | `<script>alert(1)</script>`, `' "; --`, `😀`, `é ñ ü`, `#%&*` |
| Leading/trailing spaces | `"  value  "` |
| Duplicate | existing name / URL / the same item twice in one submission |
| URL | `example`, `example.com`, `http://`, `https://example.com`, `facebook.com`, 800+ chars |
| Email | `a`, `a@`, `a@b`, `a@b.co` |
| Date | `999999`, `31/02/2026`, `00/00/0000`, end before start, past/future beyond OG's range, clear it again |
| Number / money | letters, negative, decimal, hyphen, 0, one digit over the cap, arrow keys below 0 |
| Min/max pair | only one bound, min > max |
| Slug / handle | spaces, `!@#`, 1 char |
| Colour hex | `#zzzzzz`, `red`, `FEAE8E`, `#abc`, `#AABBCCDD` |
| Address | PO Box, 5+ digit ZIP, territory/APO state |
| Count cap | add up to OG's max (10 sources, 5 fields), then one more |

Record for every case, on both OG and clone:

- Blocked at input (can't type more, no error) or accepted then rejected? Hard cap vs message is a classic reopen.
- Exact error text, its icon and colour, and where it sits (under the field / banner / toast).
- When it appears: typing, blur, or only on Save — plus the "Please correct the errors below" style banner.
- Normalisation: trimmed, `https://` added, uppercased, auto-quoted, phone reformatted to `(xxx) xxx-xxxx`, date auto-formatted.
- Did it save anyway? Reload and look. Did submitting twice create two records?
- Errors clear when you switch the tab/toggle that owns the field.
- Any raw server message on screen is a bug even if the rule is right.

Also:
- `dom` `ogDiff.inputMismatches` → maxlength, type, required, first-render value differ from OG; `extraInputs` → field OG doesn't have.
- `interact` Conditional fields appear for each choice; dependent child dropdowns recompute when the parent changes.
- `interact` Editing field A must not overwrite field B.
- `interact` Submit button: disabled until dirty/valid if OG does that; stays enabled if OG keeps it enabled.
- `dom` Textarea `resize` matches OG.

## 5. Dropdowns, pickers and native controls

- `dom` `nativeControls` → a browser `<select>`, date, time or colour input. OG almost always has a custom widget; compare and replace.
- `interact` Open every dropdown: option count, order, grouping, selected tick, arrow flips, hover colour, search inside, "clear" once something is chosen.
- `interact` Options are complete: not empty, not "No options available", not only A–B, no raw codes, all states/territories.
- `interact` Single vs multi-select as OG; a selection becomes a removable chip; typing into it works (–).
- `interact` After selecting, the closed trigger shows the selection, not the placeholder — including "All"/"View all".
- `interact` Autocomplete: only matched letters bold, footer link, no suggestions right after clearing, special characters show only "Search for …", Enter vs click as OG.
- `interact` Every date picker on the page (there is usually more than one): months shown, week start, weekday labels, month/year jump, disabled days, range limit, single vs range, range highlight, anchored under its field, typed format, presets keep their name and exact dates, URL params.
- `og` First-render default of every select, radio, toggle and range button.

## 6. Modals, popovers and tooltips

Run the audit again with each modal open.

- `dom` `layout.modalWithoutScrollLock` → page behind scrolls. Lock it; the list inside the modal scrolls on its own.
- `dom` `layout.offscreen`, `layout.horizontalScroll` → popup outside the viewport or page gained a horizontal scrollbar.
- `interact` Close paths: X, outside click, Cancel, primary button — each as OG. Pickers and filter dialogs stay open on option click and keep applied filters.
- `og` Container type and origin: centred modal vs slide-over vs inline expand; opens above or below; X shape.
- `interact` Second level: modal from a modal, dropdown inside a modal, edit → leave → confirm. Check icon, copy and buttons there too.
- `dom` `sticky` + `ogDiff.stickyMissing` → sticky title, search box, group headings inside long modals and lists.
- `interact` Hover every icon, badge, timestamp, truncated text, row, header, bar and chart point → OG's tooltip or hover card, with that widget's own text.
- `interact` Click every (i)/(?)/dotted-underline term → popup with OG's title and copy word for word, closes as OG (–).
- `interact` Clicking empty space opens nothing.

## 7. Feedback: toasts, confirms, button states

- `interact` Every destructive or exit action (delete, remove, reset, clear all, leave with unsaved changes, exit a wizard) → confirm dialog with OG's copy, icon and buttons; Cancel cancels, Confirm does it.
- `interact` Every save/create/rename/move/delete → OG's toast: wording, position (top bar vs bottom), colour, icon, auto-dismiss. One shared toast component, not one per feature (,, –).
- `interact` Button label and state through the action: Save → Saved → Save Changes; disabled until dirty; hidden when not applicable.
- `interact` One-time banners don't come back after reload.
- `interact` Loading state while results refresh, if OG shows one.
- `interact` Submit clicked fast several times → one record.

## 8. State, logic and navigation memory

- `interact` Save → leave → come back → reopen the form: new values shown, dependent cards and totals recalculated, nothing stale or zeroed (–).
- `interact` A change in one widget updates every widget bound to it: date chip, recent search, results, price with traveller count.
- `interact` Filters: results actually match (language filter returns that language), counts update, URL updates, clearing resets both.
- `interact` Browser Back after a search or tab switch restores what OG restores.
- `interact` Click the nav item of the page you are on → nothing resets.
- `interact` Reload mid-state → OG's behaviour (persisted or reset).
- `interact` Reset / delete the last item → true zero state, URL params cleared.
- `interact` Multi-step flows: editing an earlier step keeps other steps' summaries; step list, button labels, Exit target as OG.
- `interact` Conditional UI by choice or product type: payment-method specific blocks, primary traveller, sold-out, timeout dialog (–).
- `og` Open two more entities of the same page type: discounted, group-priced, empty, with/without optional sections.
- `interact` Selecting rows shows OG's toolbar with OG's actions.
- `interact` Keyboard where OG has behaviour: Enter, Shift+Enter, arrows in number fields, shortcuts.

## 9. Lists, tables, empty states

- `interact` Force every list empty (search nonsense, filter to nothing, empty folder, no bookings) → OG's message, alignment, CTA button, "Showing 1 - 0 of 0" style counts.
- `og` Items per page and "View all"/"See all" thresholds match OG; paging control type matches.
- `interact` "Load more" to the end → end state, list intact.
- `interact` Sort each column: asc, desc, cleared; arrow and header style.
- `dom` Tables wider than their card scroll inside the card; first column sticky if OG's is.
- `dom` `ogDiff.missingTableHeaders` / `extraTableHeaders` → column set and wording ("Avg. UVM", not "UVM").
- `interact` Carousels and galleries: wrap at both ends as OG; thumbnail opens its own item, not the first.
- `interact` Downloads/exports: columns, header and disclaimer rows; empty list does what OG does.

## 10. Charts and maps

Biggest single bucket (82 rows), mostly trading and reporting pages. Skip if the page has none.

- `interact` Every range, interval and toggle button changes the chart as on OG, on every chart instance on the page.
- `interact` Legend click strikes the item and hides its series, stays after mouse-out, click again restores; hover fade only if OG has it.
- `interact` Hover points/bars → tooltip with OG's labels, units and number format; nothing truncated.
- `og` Axis labels complete (last month present), headings and column names.
- `interact` Pan/zoom/crosshair gestures only as OG allows; "return to latest" control; expand/full screen.
- `interact` Drawing and indicator tools, one by one: click count, live preview, handles, labels, undo/redo enabled state, right-click settings, clear-all confirm (–, –).
- `data` Every range and every toggle has data behind it; extreme parameter values don't break rendering.
- `interact` Maps: tiles render offline, drag, zoom and arrow controls work.

## 11. Extra and missing elements, copy

- `dom` `ogDiff.extraControls`, `extraHeadings`, `extraInputs` → not on OG: remove. Typical: back-to-top, "Read more", extra footer/breadcrumb/nav, extra menu items, extra dropdowns, an "Exit" link (, –,,).
- `og` Before removing, confirm OG really lacks it today, on the same entity.
- `og` Scroll the whole page on both: section order, missing sections, badges ("Likely to Sell Out"), struck-through prices, illustrations.
- `dom` `brokenImages`, `missingImages`; letter-circle placeholders where OG has a logo.
- `og` Icons present in dialogs, tables, sidebars, buttons.
- `dom` `ogDiff.title`, `ogDiff.breadcrumb`, `missingHeadings` → tab title, breadcrumb, headings word for word.
- `og` Button, menu and link labels: same words, order and case; popup and tooltip copy including small print.
- `og` If a section only shows for some data, make sure it shows for the entity QA will open first.

## 12. Layout and visual

- `dom` `truncated` → clipped text without a tooltip or "See more": tooltips, legends, labels, footer options, descriptions.
- `interact` Popovers and dropdowns sit above their neighbours, not under them.
- `og` Colours that carry meaning (Sell = red), button looks enabled/disabled as OG, icon backgrounds.
- `interact` Scroll: sticky tab bars and filter rows stay; nothing OG lacks floats in.
- Check at 1440×900 and 1280×800.
- Skip minor visual differences (a few px of offset or size, 1px shifts, a faint colour or grid tint, small spacing): SKILL.md section 2, rule 6. Report only what is obvious at a glance.

## 13. Seed data and consistency

- `dom` `suspectText` kind `test-data` / `repeated-letters` → "aaaaa", "sadasda", "asdf", "test", "Test Khan", lorem, `example.com`. Check the first account QA logs in with hardest.
- PII (real-looking names, emails, phones) is out of scope here: it is cleaned in one sweep at the end of the project. Don't check it and don't report it.
- `data` Content fits the domain: job titles, social URLs in profile format, image matches title, no two cards sharing an image.
- `data` Variety: dates differ per row, text not repeated across rows, names not all "Standard Experience".
- `data` Generated IDs follow OG's pattern (numbers only).
- `data` Same value on every page that shows it: tile vs detail, list vs checkout.
- `data` Series reach the frozen "today" with no gaps.
- `data` Long-text fields are long enough to reach "See more"; articles have full bodies.
- `data` Seed a taken name/URL so duplicate errors can be shown.
- `data` Whatever you typed during this run is gone at the end.

## 14. Offline, console, leaks

- `dom` `externalRequests` → any host other than the app. Must be empty: fonts, images, maps, analytics all bundled.
- Console errors and failed requests on load and after each interaction.
- `dom` `suspectText` kind `backend-leak` → "Internal Server Error", "Input should be", "Value error", `undefined`, `[object Object]`, "Invalid Date", `NaN` (unless OG shows it too).
- `dom` `suspectText` kind `zero-value` → "$0.00", "0 min read": usually a null field behind a computed value.
- `dom` `timeStrings` → every "As of …" and footer timestamp in OG's zone and on the frozen date.
- `dom` `favicon`, tab title.

## Severity

- **High**: blocks the page's main task, crash/404/500, wrong data, live external link or request, record saved despite an error.
- **Medium**: feature missing or behaving differently from OG, validation mismatch, missing confirm, unblocked login/logout.
- **Low**: copy, cosmetic, minor parity.
