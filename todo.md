# Predict.Africa TODO

The Phase 1 section below is the current delivery status. Older entries record historical work and are superseded where they mention payments, stablecoins, generic odds or prior visual designs. See PHASE1-REPORT.md for current behavior.

## Core Features

- [x] Database schema for markets, positions, transactions, and comments
- [x] Market listing page with filters (Category, Region, Resolution date, Popularity)
- [x] Market detail page with odds/pricing widget
- [x] Create market wizard (multi-step form)
- [x] User wallet/balance page
- [x] User profile and portfolio page
- [x] Leaderboard system
- [ ] Admin dashboard for market moderation
- [ ] Blog/resources section
- [ ] Legal pages (TOS, Privacy Policy)

## Authentication & User Management

- [x] User authentication (already provided by template)
- [x] User profile with stats and P&L
- [ ] KYC/identity verification placeholder

## Market Features

- [x] Binary and categorical market support
- [x] Market creation with resolution rules
- [x] Place positions/bets on markets
- [x] Live price/probability tracking
- [ ] Market resolution flow
- [x] Comments and discussion on markets
- [x] Market categories (Football, Elections, Sports, Politics, Music, Celebs)

## Payments & Wallet

- [x] Balance display (stablecoins + platform token)
- [x] Deposit/withdraw flows (placeholder for external integrations)
- [x] Transaction history
- [ ] Payout processing

## UI/UX

- [x] Responsive mobile-first design
- [x] African-themed color palette (Deep Navy, Teal, Gold)
- [x] Logo integration
- [x] Hero section with CTAs
- [x] Feature highlights section
- [x] Error pages (404, 500)
- [x] Loading states and empty states

## Advanced Features (Future)

- [ ] Real-time updates via WebSockets
- [ ] Multi-language support (French, Portuguese, Arabic)
- [ ] Gamification (badges, streaks)
- [ ] Social sharing
- [ ] SEO optimization


## New Advanced Features

- [x] Admin dashboard page
- [x] Market resolution backend API
- [x] Market resolution UI
- [x] Payout distribution system
- [ ] WebSocket real-time updates
- [ ] Live odds updates
- [ ] Real-time notifications


## Market Analytics Dashboard

- [x] Backend API for analytics data aggregation
- [x] Trading volume over time chart
- [x] Price movement history chart
- [x] User participation metrics
- [x] Market-specific analytics page
- [x] Global platform analytics
- [ ] Export analytics data functionality


## Global Analytics Dashboard

- [x] Platform-wide metrics overview
- [x] Market distribution by category chart
- [ ] Market distribution by region chart
- [x] Top 10 trending markets
- [x] User growth over time chart
- [x] Platform volume over time chart
- [x] Navigation link to global analytics


## Choropleth Map Visualization

- [x] Backend API for country-level market and volume data
- [x] Interactive choropleth map component
- [x] Color scale based on trading volume
- [x] Tooltip showing country statistics on hover
- [x] Integration into platform analytics dashboard


## Kalshi-Inspired Redesign

- [x] Analyze Kalshi's design system and UI patterns
- [x] Update homepage with cleaner, more professional layout
- [x] Redesign navigation bar (simpler, more minimal)
- [x] Update market cards with Kalshi-style design
- [x] Improve typography (larger, cleaner fonts)
- [x] Update color scheme (more neutral, professional)
- [x] Add real African events and markets
- [ ] Update market categories with African focus
- [ ] Improve spacing and white space usage
- [ ] Add better visual hierarchy
- [ ] Update button styles and interactions
- [ ] Improve mobile responsiveness


## Bug Fixes

- [x] Fix nested anchor tag error in Home.tsx


## Global Events Addition

- [x] Add US politics and election markets
- [x] Add international sports events (Olympics, World Cup, etc.)
- [x] Add technology and business markets (AI, crypto, stocks)
- [x] Add entertainment markets (Oscars, Grammy, box office)
- [x] Add global economics markets (inflation, GDP, interest rates)

## Phase 1 — Original Collective Intelligence Redesign (December 2026)

- [x] Verify restored checkpoint, dependencies, runtime and existing tests.
- [x] Create Future Signal SVG/PNG logo variants and favicon/app assets.
- [x] Establish Manrope/Inter/IBM Plex Mono, navy/emerald/gold design tokens and light/dark modes.
- [x] Build shared desktop/category/mobile navigation, search and accessible layouts.
- [x] Rebuild editorial homepage with navy hero, probability preview and demonstration ticker.
- [x] Build reusable demonstration market cards, filtering, bookmarking and market detail foundations.
- [x] Add interactive geographic Africa map with honest insufficient-data states.
- [x] Add intelligence, human-vs-AI, community, leaderboard, practice, enterprise, how-it-works and trust sections.
- [x] Establish all requested routes, preserving existing working market/admin/analytics features.
- [x] Disable deposits/withdrawals server-side and expose separate non-monetary Predict Points wallet with one-time 10,000 PP grant.
- [x] Implement validated, rate-limited enterprise enquiry storage.
- [x] Add private-data-safe public projections and feature flags with real money disabled.
- [x] Provide additive database foundations and portable Supabase/PostgreSQL RLS migration without destructive migration.
- [x] Add SEO, PWA, low-bandwidth, translation-ready and reduced-motion foundations.
- [x] Verify desktop/tablet/mobile, light/dark, routes, interactions, error states and production build.
- [x] Document decisions, test results and unconnected/deferred modules; save a tested checkpoint.

## Phase 1 deployment dependencies and subsequent phases

- [ ] Publish the new managed checkpoint and configure predict.africa domain.
- [ ] Review and connect a supplied Supabase project before any runtime switch.
- [ ] Add shared production rate-limit storage and full audit logging.
- [ ] Activate verified data ingestion, reviewed AI agents and resolved-forecast scoring in a later phase.
- [ ] Complete community, tournament, enterprise workspace and public API products.
- [ ] Add translated catalogs, Arabic layout audit and optional offline PWA service worker.
- [ ] Obtain operator-specific legal/privacy review; keep all real-money products disabled.

## Football leagues follow-up — December 2026

- [x] Add a shared catalog of seven African and seven European domestic leagues with clearly labelled practice examples; preserve original and legacy markets.
- [x] Implement continent/league browsing, searchable league names, detail labels and compatible free-PP prediction validation.
- [x] Test filtering, routes, accessibility, regression suite, TypeScript and production build; document the update for the tested checkpoint.

## Commodities follow-up — December 2026

- [x] Add wheat, copper, silver, uranium, platinum, cocoa, dry beans, rice and tea plus major related products; preserve gold, football and legacy markets.
- [x] Implement shared commodity identifiers, group/product filters, alias search, price/production labels and protected free-PP practice support.
- [x] Test commodity controls, empty/reset/bookmark states, mobile/themes, regression suite and build; document and save the tested update.

## Homepage alignment fix — December 2026

- [x] Remove decorative rotations from forecast and Predict Points cards; remove asymmetric mobile offsets and top-align hero/practice columns.
- [x] Verify straight geometry, mobile centering, chart/forecast controls, full regression tests, TypeScript and production build; update documentation.

## Premier League fixture markets — 11 December 2026

- [x] Import the next full ten-match Premier League matchweek (12–14 December 2026) from the official schedule, cross-checked against Football Web Pages; keep fixture dates distinct from illustrative probabilities.
- [x] Append ten home-win free-PP practice questions, exact match/season browsing, sourced kickoff details and client/server forecasting cutoff; preserve all existing 42 examples, legacy records and disabled payments.
- [x] Verify fixture criteria, whitelist/authentication, kickoff boundaries, filters, responsive light/dark UI, full automated suite, TypeScript and build; refresh documentation and source archive, then save a new checkpoint.
