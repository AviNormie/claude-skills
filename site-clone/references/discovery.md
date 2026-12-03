# Discovery: map OG and write the site notes

Standalone replacement for any outside spec. You build the spec yourself from OG, once, before foundation work. Write the files to `<repo>/site-notes/` (gitignored). Keep each short; they are working notes, not documentation.

## 1. Crawl the structure

1. Fetch OG's home page with `scripts/fetch.sh` (polite, cached). Read `/robots.txt` and `/sitemap.xml` if they exist, and note anything disallowed.
2. Open OG in Chrome. Walk the header nav, every menu and sub-menu, the footer, the search, and the account area. Record each in-domain page you reach.
3. Group pages: a **template** (many entities share it: a product page, an article, a profile) is one route with a pattern, not N routes.
4. Stay within scope. In page scope, map only the named pages, plus the nav and footer.

## 2. `routes.md`: the route table

One row per route or route pattern:

```
route pattern | OG URL (example) | page name | nav path | needs login? | state in URL | status
```

- **State in URL**: params that change what's shown (`?section=`, `?tab=`, `?page=`). Anything not in the URL is AJAX or client-only; note it.
- **Needs login?** Mark gated pages. They are built as OG shows them logged out.
- **Status**: `new` until built.

## 3. `entities.md`: what the data looks like

For each kind of thing the pages show (funds, products, articles, people, prices, categories):

- name, the fields you can see, and which pages read it;
- how many rows OG shows or implies (list lengths, pager totals, filter counts);
- relationships (an article has an author and a category);
- what is live (prices, clocks, "today") and what is stable.

Derive the schema from this. People are fictional unless they are public figures OG names as such; organisations, instruments and codes stay real.

## 4. `behaviour.md`: what each page does

Per page, in the order a visitor would use it: every control, and what it changes (DOM, URL, focus, scroll, network). Include the main tasks a visitor performs there, since those paths must work end to end. Copy OG's wording for toasts, empty states and errors.

## 5. Quirk policy

Decide once and write it down:

- **Data bugs** (obvious typos, impossible numbers): fix them in the seed.
- **UI-state quirks** (odd defaults, stale labels, its own error page, `NaN`): reproduce them. OG wins.

## 6. `done-when.md`

Three to five concrete checks per phase, for example "every nav item opens a page whose title and heading match OG", "Home matches OG at 1440 and 375 apart from live data", "every table sorts and pages the way OG does".

## Phase order

Home first and finished completely. Then the pages the nav reaches most directly, then deeper pages, then login gates and stubs. Write it at the top of `routes.md`.
