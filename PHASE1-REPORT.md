# Predict.Africa — Phase 1 delivery and testing report

**10 December 2026 · Football, commodity and Premier League fixture updates: 11 December 2026**

Predict.Africa now has an original collective-intelligence identity, a responsive homepage and a working free-points practice flow. The running application retains its existing database and authentication. The Supabase/PostgreSQL schema is provided as a separate, unapplied migration; the application has not been moved to Supabase.

Preview: https://3000-ij6rsyvexrw59sqzx9h35-a73b64ce.us5.manus.computer

## Brand and product design

The Future Signal mark uses three forecasting trajectories converging on a gold point. The italic lowercase wordmark is outlined vector artwork. Exported logos therefore do not depend on fonts loading in the browser. The asset package includes horizontal, stacked, symbol, monochrome, light/dark, favicon, app and profile variants in SVG and PNG, with reproduction sources and font-license notes. Demonstration markets have separate editable social-preview templates.

The light marketplace and navy hero use the requested navy, ocean, emerald, teal, gold, cloud, slate and coral palette. Manrope handles product headings, Inter handles interface copy and IBM Plex Mono handles probabilities and points. Shared tokens, typography, responsive grids, buttons, cards and reduced-motion behavior live in `client/src/index.css` and `client/src/phase1.css`.

The homepage implements the “Africa, What Happens Next?” hero, an interactive demonstration probability preview, example signal ticker, market collection, geographic Africa map, research preview, human-versus-AI roadmap, editorial discussion prompts, honest leaderboard empty state, free practice explanation, learning steps, enterprise introduction and trust links. No users, testimonials, partnerships, participant counts or trading volumes were invented.

## Routes and implemented interactions

| Area | Routes | Working behavior |
| --- | --- | --- |
| Discovery | `/`, `/markets`, `/markets/:id`, `/categories/:slug` | 52 practice examples: original nine, 14 domestic league questions, 19 additional commodity questions and ten sourced Premier League match questions; category, country/region, football continent/league and match/season views, commodity group/product, alias search and saved filters; precise kickoff sorting; chart periods; YES/NO selection; local bookmarks |
| Geography | `/intelligence`, `/countries/:slug` | Real country outlines; five region filters; keyboard/country selection; honest unavailable-activity labels; invalid-country message |
| Practice | `/wallet`, `/portfolio` | Authenticated PP balance, ledger and own forecasts; accepted practice stakes debit the server balance |
| Research and social foundations | `/discover`, `/ai`, `/community`, `/leaderboards`, `/tournaments` | Route content and honest unavailable states; fixed rule-based research checklist; no active AI model or fabricated rankings |
| Organisation enquiries | `/enterprise` | Validated, consented enquiry persisted to the database before success; loading, error and success feedback |
| Account and guidance | `/login`, `/register`, `/settings`, `/learn`, `/about`, `/help`, `/legal`, `/developers` | Existing OAuth sign-in, theme/low-bandwidth settings, English language foundation, forecasting guidance, policy information and developer status |
| Preserved legacy workspace | `/market/:id`, `/market/:id/analytics`, `/create-market`, `/profile`, `/analytics`, `/admin`, `/admin/resolve/:id` | Existing records, positions, creation, comments, administration, resolution and aggregate analytics remain accessible |

Desktop navigation, category navigation, a search dialog, mobile menu and bottom navigation share one site layout. Search focuses its input, contains keyboard focus, closes with Escape and returns focus on close. Footer policy links have real target sections.

Legacy pages have a historical-practice notice. Historical balances and volume displays use **LC**, meaning legacy credits. LC are separate from PP and have no funding or conversion flow. Preserving those records does not turn old questions into verified current events.

## African and European football leagues

Football now includes seven African domestic leagues: Zimbabwe Premier Soccer League, South African Premiership, Nigeria Premier Football League, Kenyan Premier League, Ghana Premier League, Egyptian Premier League and Morocco's Botola Pro. European coverage includes England's Premier League, La Liga, Serie A, Bundesliga, Ligue 1, Primeira Liga and Eredivisie.

The football category has continent and league navigation, an international-football view and combined search/location/bookmark filters. Each league has one labelled season practice question, a detail page and private PP forecasting through the existing authenticated API. Season questions use a common champion win-rate template. Their season labels, cutoff dates and probability histories remain demonstration values. The separate Premier League fixture import below adds sourced match dates, but no live fixtures, standings, results or odds feed. New market previews use the existing brand image when no market-specific social artwork is available.

`shared/footballLeagues.ts` coordinates league identities, seasons and market IDs across the browser and strict server whitelist. `client/src/lib/marketFilters.ts` centralizes the local filtering logic. Selecting a league clears conflicting location filters; switching away from football or into the legacy catalog clears demonstration league filters. Unknown selections produce an empty state. This update changes no database schema, legacy records or payment settings.

League naming references are the [UEFA domestic league directory](https://www.uefa.com/nationalassociations/leaguesandcups/) and the [African top-division directory](https://en.wikipedia.org/wiki/List_of_top-division_football_clubs_in_CAF_countries), consulted on 11 December 2026. These references establish league identities, not a connected data feed or a commercial partnership.

## Premier League match markets — static fixture import

The user's Google “premier league games” link identified the upcoming games. The [official Premier League schedule article](https://www.premierleague.com/en/news/4675097/all-380-fixtures-for-202627-premier-league-season), cross-checked against [Football Web Pages](https://www.footballwebpages.co.uk/premier-league/fixtures-results), supplies the complete next ten-match round, Matchweek 15 of 2026/27. Checked on **11 December 2026**. The official article states that unmarked weekend games kick off at 15:00 UK time and all fixtures are subject to change. Python `zoneinfo` verifies that UK time in this December window is GMT, equal to UTC. Google-localized times were not assumed to be UTC.

| Scheduled date | Kickoff UTC | Home | Away |
| --- | --- | --- | --- |
| 12 December 2026 | 15:00 | Fulham | Brentford |
| 12 December 2026 | 15:00 | Ipswich Town | Newcastle United |
| 12 December 2026 | 15:00 | Liverpool | Leeds United |
| 12 December 2026 | 17:30 | Manchester City | Chelsea |
| 13 December 2026 | 14:00 | Arsenal | AFC Bournemouth |
| 13 December 2026 | 14:00 | Brighton & Hove Albion | Everton |
| 13 December 2026 | 14:00 | Sunderland | Nottingham Forest |
| 13 December 2026 | 16:30 | Coventry City | Aston Villa |
| 13 December 2026 | 19:00 | Crystal Palace | Manchester United |
| 14 December 2026 | 20:00 | Hull City | Tottenham Hotspur |

Each match has one draft binary question: **Will the home team beat the away team?** YES means a home win; a draw or away win means NO, counting 90 minutes plus stoppage time, excluding extra time and penalties. Cancelled, abandoned, uncompleted and awarded matches require manual operator review and an approved void decision; no outcome is assumed. Postponements require a reviewed catalog update, not automatic reopening. These are free-PP learning questions, not published wagers.

`shared/premierLeagueFixtures.ts` stores stable fixture/market IDs, UTC kickoff strings and source-snapshot metadata. `docs/premier-league-fixtures-2026-12-11.json` preserves the verified source table. The first 42 market objects are unchanged and ten questions are appended. League identities remain 14 and commodity products remain 20. Football now contains 25 questions, Europe 17, and Premier League 11: ten matches plus the existing season question.

The existing football browser adds a Premier League matches link and exact all/match/season controls. Match-only access is `/markets?category=football&league=england-premier-league&footballView=matches`. Cards and details show sourced kickoff in UTC and the viewer's local timezone, with static-import warnings and clickable evidence links. Sorting by forecast cutoff uses each precise fixture timestamp rather than midnight. Existing search, geography, sorting and device bookmarks combine with the new view; incompatible filters clear when changing category or entering the legacy catalog. Unknown selections remain empty.

The protected `points.predict` mutation checks the server clock and rejects new fixture forecasts **at or after the stored kickoff**, before calling accounting storage. The client checks again on submit, switches to a closed state at kickoff and refreshes when returning to a suspended tab. The server is authoritative if a user's device clock is wrong. A closed state only means forecasting has stopped; it is not a verified result or settlement. Ordinary demonstration forecasting remains unchanged.

**Data boundary:** fixture dates are sourced, but all probabilities, movements and histories are fixed illustrative design examples, not odds, observed activity, AI output or consensus. No live feed, automatic schedule refresh, scores, result verification, settlement, PP refunds or performance rankings were implemented. Changes require manual source checking and an explicit catalog update. No credentials, external subscriptions, database migration, payment activation or legacy-record mutation were introduced.

## Commodity catalog and practice questions

The Commodities category contains 20 products across four groups. The original gold-production question is retained once; 19 added questions brought the collection to 42 before the ten Premier League matches expanded it to 52.

| Group | Products |
| --- | --- |
| Precious metals | Gold, silver, platinum |
| Industrial metals | Copper, aluminium, nickel, iron ore |
| Energy commodities | Uranium, crude oil, natural gas |
| Agricultural commodities | Wheat, rice, maize, soybeans, beans (dry), cocoa, coffee, tea, cotton, sugar |

Group tabs and exact product links work with search, location, sorting and device bookmarks. Search recognizes aliases including aluminum, corn, soyabeans and dry beans. Selecting Beans (dry) does not include cocoa or soybeans. Group/product links clear conflicting location and football filters. Switching category or opening the legacy catalog removes incompatible demonstration filters; invalid product/group IDs produce an empty state.

Gold, dry beans and uranium are production questions. The remaining products compare proposed December 2027 and December 2026 monthly nominal USD price benchmarks. The tea question names the Mombasa benchmark and uses Kenya / East Africa, rather than claiming a national tea price. Other price questions identify international benchmarks. Cards label price versus production; details identify the commodity, proposed source, series, unit and draft criteria. The chart shows illustrative YES probabilities, not commodity prices.

New criteria use strict greater-than comparisons, with equality resolving NO only when both observations are valid. Baselines, consistent coverage, missing observations, revisions, void rules and final publication cutoffs still require operator approval. The draft 31 December 2027 forecast cutoff is not a promised resolution deadline. Live prices, production results and activity feeds are not connected.

`shared/commodities.ts` coordinates product/group identities, aliases, proposed benchmark metadata and market IDs. The existing strict PP whitelist includes each catalog market ID and continues to reject invented IDs. The browser reuses the existing market cards, charts and authenticated practice form; no duplicate commodity-specific forecasting components or database tables were added. Original demonstrations, football and legacy records remain preserved. Payment settings are unchanged.

Naming and benchmark references, consulted on 11 December 2026, are the [World Bank commodity portal](https://www.worldbank.org/en/research/commodity-markets), its [December 2026 Pink Sheet descriptions](https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Pink-Sheet-December-2026.pdf), and [FAOSTAT Beans, dry (UNdata item 176)](https://data.un.org/Data.aspx?d=FAO&f=itemCode%3A176). Uranium production lists World Nuclear Association / IAEA–NEA as proposed sources; no dataset connection has been approved. These are naming references and proposed sources, not implemented feeds or partnerships.

## Predict Points accounting

`points.balance` allocates **10,000 PP once** on a user's first authenticated wallet request. The shared header requests that balance after sign-in. A unique user-wallet constraint and an atomic transaction prevent concurrent requests from duplicating the welcome grant.

`points.predict` records a learning-only forecast and debits the separate PP wallet in a row-locked transaction. Stakes must be whole numbers from 1 to 1,000. Market IDs and outcome values are validated. Probability estimates are explicitly the user's own estimates. The portfolio and ledger expose only the authenticated user's records.

PP cannot be purchased, transferred, redeemed or converted. They have no monetary value. There are no cash prizes, deposits or withdrawals. Demonstration questions have no promised real-event settlement or verified performance score.

The legacy deposit endpoint always returns `FORBIDDEN`. Paystack, M-Pesa and X402 were not restored. Real-money, point-purchase, transfer and cash-prize flags are permanently false in this phase, including country/product-scoped requests.

## Database and security

The additive MySQL migration `drizzle/0003_lame_shriek.sql` was reviewed and applied to the existing managed database. It adds `predictPointWallets`, `predictPointPredictions`, `predictPointLedger`, `enterpriseEnquiries` and `foundationFeatureFlags`. It does not delete, rename or migrate legacy tables. Temporary live-test records were removed after testing.

`supabase/migrations/202612100001_phase1_foundation.sql` provides the portable PostgreSQL foundation in an isolated `predict_foundation` schema. It includes modular tables, foreign keys, indexes, row-level policies, restricted grants and transactional wallet functions. **It has not been applied or runtime-tested against Supabase.** A future switch requires a supplied Supabase project, authentication mapping, reviewed migration sequencing and a separate deployment decision.

Existing Manus OAuth and secure server sessions remain in use. New PP procedures are protected. Enterprise enquiries use strict input validation, consent, a honeypot and bounded process-local rate limits. The limits are five requests per IP and three per email in a fifteen-minute window. A multi-instance production deployment should replace that limiter with shared storage.

Public comment and legacy leaderboard user projections contain only ID and display name. Public market analytics withhold individual participant IDs and volumes. Aggregate participation counts require at least five participants; admins retain individual detail access. The new geographic map displays no participant activity until verified, thresholded data exists.

The server adds basic response headers and a strict public-asset proxy. The proxy rejects private paths and traversal. Secrets remain in environment configuration, not in source exports. The PP ledger is an accounting audit trail; a full platform-wide moderation/security audit-log service is still deferred.

## Accessibility, performance and SEO

Checks cover semantic headings, visible keyboard focus, accessible map/chart names, form labels, dialog focus containment, responsive navigation, zoomable viewport and reduced-motion rules. This is an accessibility foundation targeting WCAG 2.2 AA, not a certified full audit.

Calculated contrast examples: navy/cloud **17.51:1**, slate/white **4.76:1**, white/action emerald `#00875D` **4.54:1**, and gold/navy **12.79:1**. Bright brand emerald is retained for accents; a darker action color is used where white button text needs contrast.

Thumbnails are compressed and lazy-loaded. Low-bandwidth mode suppresses imagery and decorative effects. Legacy pages load as separate JavaScript chunks. The production build still reports a main-chunk size warning; further route splitting and performance measurement remain useful before a broad launch.

The English message catalog includes a ten-locale registry and Arabic RTL direction metadata. Only English is enabled. Full translated catalogs and an Arabic layout audit are not implemented.

The PWA manifest, favicon and app-icon references are present. Offline caching, a service worker, push notifications and native apps are not implemented. SEO foundations include semantic markup, route-specific client metadata, Open Graph data, canonical URLs, robots guidance, sitemap and WebSite structured data. Canonicals use `https://predict.africa`; this does not connect the domain. Server-rendered per-route previews for non-JavaScript social crawlers remain a deployment improvement.

## Development and acceptance testing

| Check | Result |
| --- | --- |
| Default Vitest suite | **247 passed** after the Premier League fixture update; four opt-in live integration tests skipped by default |
| Live database integration suite | **4 passed**, including concurrent one-time grants, atomic forecasts/debits, blocked deposits/invalid stakes and persisted enquiries |
| TypeScript | `pnpm check` passed |
| Production build | `pnpm build` passed; non-fatal chunk-size warning documented above |
| Patch hygiene | `git diff --check` passed |
| Desktop, tablet and mobile | Homepage, market and enquiry layouts inspected; no observed horizontal overflow |
| Light and dark | Visual/token checks passed; brand remains readable and matched to the background |
| Browser controls | Period switching, bookmark toggling, Kenya selection, region/global filtering, search autofocus/trap/Escape, theme toggle and invalid-country state passed |
| Data honesty | Example labels and unavailable participation/discussion states verified; no invented ranking profiles |
| Existing functionality | Original regression tests passed; legacy admin, wallet/portfolio, AI foundation and analytics layouts checked |
| Football browser regression | Passed at 320px, 390px, 768px and 1440px in light/dark; all/continent/league navigation, details, metadata and no horizontal overflow |
| Football filter compatibility | African/European counts, international view, bookmarks, reset, invalid leagues and clearing league filters for legacy catalog passed |
| Commodity browser regression | Passed at 320px, 390px, 768px and 1440px in light/dark; all 20 cards, industrial/product selection, detail/practice sign-in, metadata and no horizontal overflow or page errors |
| Commodity filter compatibility | Agricultural/energy counts, exact dry beans, uranium production labels, aliases, bookmark removal, empty/reset states, invalid IDs and category/legacy cleanup passed |
| Homepage alignment | Removed forecast/PP card rotations, asymmetric mobile offsets and offset PP shadow; top-aligned shrinkable hero and practice columns. Chromium passed at 320/390/640/768/960/1024/1440/1899px in both themes: straight card geometry, mobile centering, no overflow/page errors, chart periods and YES/NO controls preserved |
| Fixture automated coverage | 48 new tests cover the verified snapshot, IDs, binary rules, filters, precise sorting, source links, UTC rendering and every fixture's pre/at/post-kickoff protected API boundary; per-ID acceptance tests pin time for reproducibility |
| Premier League browser regression | Passed at 320/390/768/1440px in light/dark: ten matches, one season question, eleven combined questions, UTC/Harare time display, sourced details, YES/NO navigation, metadata and no horizontal overflow/page errors; mobile card and desktop detail/browser screenshots visually inspected |
| Fixture compatibility and closure | Passed bookmark removal/empty/reset, combined search, New York timezone display, category/legacy cleanup, invalid view/detail routes, exact/post-kickoff closed UI and automatic in-tab closure; existing football, commodity and all sixteen homepage alignment cases re-run successfully |

Regression tests also cover public identity projection, protected endpoints, input rejection, rate limits, accounting rollback, SQL permissions, real-money flags, unique geographic paths, chart endpoint mapping, rendered chart titles, responsive rules and storage-path restrictions.

Commands:

```bash
pnpm install --frozen-lockfile
pnpm test
pnpm check
pnpm build
# Optional: creates and cleans isolated records in a configured test database
RUN_PHASE1_INTEGRATION=1 pnpm exec vitest run server/phase1.integration.test.ts
```

## Deployment and outstanding work

The tested implementation runs on React, TypeScript, Tailwind, Express, tRPC, Drizzle/MySQL and Manus OAuth. It is not a Lovable project and does not silently replace the existing working stack.

Publishing the new managed checkpoint is separate from saving it. The existing published site may continue to show its previous version until the new checkpoint is published. The intended `predict.africa` domain requires domain configuration.

A source archive is a Node application, not a static cPanel upload. Self-hosting requires a compatible Node hosting process, database migrations, production environment secrets, HTTPS, OAuth callback configuration and a replacement or configured managed-storage gateway. The export excludes `.env`, credentials, dependencies, logs and Git history.

Active AI agents, verified news/data ingestion, real human-versus-AI comparisons, community posting for the new demonstration collection, public score-based leaderboards, enterprise workspaces, API products, full translations and country eligibility decisions remain deferred. Current legal pages explain practice behavior; production terms and privacy policies require operator-specific review. No regulatory approval or real-money readiness is claimed.
