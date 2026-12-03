# Data and backend

The replica is DB-driven: an agent that changes data through the UI must see it change everywhere, and a grader must be able to read the state from the DB. These rules come from the scaffold (FastAPI + SQLAlchemy + Alembic + SQLite, Next.js frontend) but apply to any stack.

## 1. Frozen clock

- The app has one "now": a fixed instant, the day OG was captured (*2026-11-16T20:00Z*), that runs forward at real speed from when the app started. Use the scaffold's mechanism (an env var like `RL_ENV_CURRENT_DATE`, plus a shared started-at file so the frontend and backend agree).
- Everything relative reads that clock: "today", week navigation, "last updated", intraday charts, movers "on the current trading day".
- Seed timestamps relative to that day, so the pages look like OG on the capture day.

## 2. Seed truth

- **What OG shows on the capture day is seeded as OG shows it**: the rows, names, codes and categories of every table and list a user sees first. Harvest them from OG's HTML and fragments (`fetch.sh`), save them as JSON under the seed data folder, and load them deterministically.
- Everything else is generated **deterministically** from a fixed random seed: history behind charts, deeper pages, other entities. The same seed gives the same DB every time.
- People (directors, fund managers, bylines) are fictional by policy. Organisations, instruments and codes are real.
- Never invent a category or flag OG doesn't have. If OG filters by something, harvest which items belong to it. *Example: a made-up `top_stories` news category was replaced by an `in_top_stories` flag per article, harvested day by day from OG's own search, which then matched OG exactly (19 stories for the four days).*
- Store presentation flags OG decides per item (*`has_image`*) instead of deriving them.
- Fix encoding at harvest time (mojibake), and keep harvested raw files in the gitignored context folder, not in the repo.
- Document the seed in the repo's domain docs: what's real, what's generated, what's fictional, and the known gaps.

## 3. Ordering

- Every list's order must be reproducible from columns. If OG sorts "by name" but its order isn't a plain alphabetical sort (collation, articles, share-class suffixes), store OG's order: a **rank column** filled from a harvested JSON list (*`fund.name_rank` from `fund_name_order.json`: 6,433 codes in OG's name order, adjusted per sector*) and sort by it.
- Ties: find OG's tie-break (secondary sort key, insertion order, id). If you can't find it, write it down as a known gap. Don't guess silently.
- Check every filter value against OG, not just the default view. *All 57 sectors were compared against OG's fund lists and order, across all pages.*

## 4. Schema changes

- One linear migration chain. Never edit a migration that's already on main; add a new one.
- **A migration that adds a column also backfills it** for DBs that already exist (the dev's live DB and every teammate's): read the same seed JSON the seeder uses (resolve its path relative to the migration file) and update the rows. Write data migrations by hand with `sa.table(...)` / `update()`, not ORM models (models change later; the migration must not).
- Add an index for every column used to filter or sort a large table.
- If autogenerate needs an up-to-date DB you can't safely migrate, write the migration by hand.
- Test `upgrade` and `downgrade` on a **scratch copy** of the DB, then a fresh reset + seed on another scratch DB, and check the row counts.
- Importing the app package can migrate the DB on import in some scaffolds. Always set the DB-path env var to the scratch copy on every command.

## 5. API

- Read endpoints grouped per area (*`/api/classic/funds`, `/api/classic/news`*): one router, one service, one schema file per area.
- Server-side sort, filter and paging with a hard max page size. Validate params at the boundary; unknown values do what OG does (see `og-fidelity.md` §5).
- OpenAPI metadata on every endpoint (summary, description, response description, error responses) and every field (description, example), if the project requires it.
- Datetimes go out as UTC ISO strings; the frontend formats them in OG's timezone.
- The frontend calls `/api/...` relative paths through the project's fetch layer (e.g. SWR). Don't change the framework config to proxy differently.
- Writes (the few OG allows offline: saved layouts, baskets, defaults) persist to the DB, and reload shows them.

## 6. Data the user created

- The dev's live DB may hold data they created through the UI. Before any reset, reseed, branch switch or merge that touches it, snapshot those rows and restore them after.
- Never commit `data.db`. If an old branch tracked it, merging main can delete the local file. Snapshot it first.
