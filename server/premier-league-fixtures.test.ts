import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { readFileSync } from "node:fs";
import {
  getPremierLeagueFixture, getPremierLeagueFixtureByMarketId, isFixtureForecastOpen,
  premierLeagueFixtures, premierLeagueFixtureSnapshot,
} from "../shared/premierLeagueFixtures";
import { demoMarkets, getDemoMarket } from "../client/src/lib/demoMarkets";
import { filterDemoMarkets } from "../client/src/lib/marketFilters";
import { MarketCard } from "../client/src/components/MarketCard";
import { FootballLeagueBrowser } from "../client/src/components/FootballLeagueBrowser";
import { FixtureSourceNote, formatFixtureUtc } from "../client/src/components/PremierLeagueFixture";
import type { TrpcContext } from "./_core/context";

const points = vi.hoisted(() => ({
  createPredictPointPrediction: vi.fn(), getPredictPointBalance: vi.fn(),
  getPredictPointHistory: vi.fn(), getPredictPointPredictions: vi.fn(), saveEnterpriseEnquiry: vi.fn(),
}));
vi.mock("./phase1Db", () => points);
import { DEMO_MARKET_IDS, pointPredictionSchema, pointsRouter } from "./phase1";

const render = (child: ReturnType<typeof createElement>) => renderToStaticMarkup(createElement(Router, { ssrPath: "/markets" }, child));
const context = (signedIn = true): TrpcContext => ({
  user: signedIn ? {
    id: 73, openId: "fixture-test", name: "Test", email: "fixture@example.com", role: "user", loginMethod: "manus",
    createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date(),
  } : null,
  req: { protocol: "https", headers: {} } as TrpcContext["req"], res: {} as TrpcContext["res"],
});
beforeEach(() => vi.clearAllMocks());
afterEach(() => vi.restoreAllMocks());

describe("Sourced static Premier League fixtures", () => {
  it("imports exactly the verified ten-fixture snapshot, with twenty distinct teams", () => {
    const verified = JSON.parse(readFileSync(new URL("../docs/premier-league-fixtures-2026-12-11.json", import.meta.url), "utf8"));
    expect(premierLeagueFixtures.map(({ marketId: _marketId, ...fixture }) => fixture)).toEqual(verified.fixtures);
    expect(premierLeagueFixtures).toHaveLength(10);
    expect(new Set(premierLeagueFixtures.map(f => f.id)).size).toBe(10);
    expect(new Set(premierLeagueFixtures.flatMap(f => [f.home, f.away])).size).toBe(20);
    expect(premierLeagueFixtureSnapshot).toEqual({ season: verified.season, matchweek: verified.matchweek, checkedAt: verified.checkedAt, sourceUrl: verified.officialUrl, crossCheckUrl: verified.crossCheckUrl });
    expect(demoMarkets.slice(42).map(m => m.id)).toEqual(premierLeagueFixtures.map(f => f.marketId));
    expect(new Set(DEMO_MARKET_IDS).size).toBe(52);
    expect(demoMarkets.map(m => m.id)).toEqual([...DEMO_MARKET_IDS]);
  });
  it.each(premierLeagueFixtures)("has exact identity, sourced kickoff and binary draft rules for $home v $away", fixture => {
    expect(getPremierLeagueFixture(fixture.id)).toBe(fixture);
    expect(getPremierLeagueFixtureByMarketId(fixture.marketId)).toBe(fixture);
    const market = getDemoMarket(fixture.marketId)!;
    expect(market).toMatchObject({ fixtureId: fixture.id, leagueId: "england-premier-league", country: "England", region: "Europe", continent: "Europe", season: "2026/27", closes: fixture.kickoffUtc.slice(0, 10) });
    expect(market.title).toContain(`${fixture.home} beat ${fixture.away}`);
    expect(market.history.at(-1)).toBe(market.probability);
    expect(market.criteria).toContain(`YES if ${fixture.home} wins`);
    expect(market.criteria).toContain(`a draw or ${fixture.away} win is NO`);
    expect(market.criteria).toMatch(/90 minutes plus stoppage time/);
    expect(market.criteria).toMatch(/extra time and penalties/);
    expect(market.criteria).toMatch(/manual operator review/);
    expect(market.criteria).toMatch(/no automatic settlement/);
    expect(market.source).toContain(premierLeagueFixtureSnapshot.sourceUrl);
    expect(market.source).toMatch(/fixed illustrative/);
    expect(pointPredictionSchema.safeParse({ marketId: fixture.marketId, outcome: "no", stake: 1 }).success).toBe(true);
  });
  it("does not substitute unknown fixtures or accept unlisted match questions", () => {
    expect(getPremierLeagueFixture("unknown")).toBeUndefined();
    expect(getPremierLeagueFixtureByMarketId("football-pl-unknown")).toBeUndefined();
    expect(getPremierLeagueFixture(premierLeagueFixtures[0].id.toUpperCase())).toBeUndefined();
    expect(pointPredictionSchema.safeParse({ marketId: "football-pl-unknown", outcome: "yes", stake: 100 }).success).toBe(false);
  });
  it("selects ten matches separately from the existing Premier League season question", () => {
    expect(filterDemoMarkets(demoMarkets, { league: "england-premier-league", footballView: "matches" })).toHaveLength(10);
    expect(filterDemoMarkets(demoMarkets, { league: "england-premier-league", footballView: "season" }).map(m => m.id)).toEqual(["football-england-premier-league-2027"]);
    expect(filterDemoMarkets(demoMarkets, { footballView: "matches", league: "international" })).toHaveLength(0);
    expect(filterDemoMarkets(demoMarkets, { footballView: "unknown" })).toHaveLength(0);
    expect(filterDemoMarkets(demoMarkets, { footballView: "matches", category: "commodities" })).toHaveLength(0);
    expect(filterDemoMarkets(demoMarkets, { footballView: "matches", country: "England", text: "Newcastle", continent: "Europe", savedOnly: true, saved: [premierLeagueFixtures[1].marketId] }).map(m => m.id)).toEqual([premierLeagueFixtures[1].marketId]);
  });
  it("sorts fixture forecasts by precise kickoff instead of midnight or illustrative odds", () => {
    const matches = filterDemoMarkets(demoMarkets, { footballView: "matches", sort: "closing" });
    expect(matches.map(m => m.id)).toEqual(premierLeagueFixtures.map(f => f.marketId));
    expect(matches[3].id).toBe("football-pl-man-city-chelsea-2026-12-12");
    expect(matches.at(-1)?.id).toBe("football-pl-hull-tottenham-2026-12-14");
  });
  it("renders sourced UTC/local kickoff, demonstration probabilities and a closed card without claiming results", () => {
    vi.spyOn(Date, "now").mockReturnValue(Date.parse("2026-12-15T00:00:00Z"));
    const html = render(createElement(MarketCard, { market: getDemoMarket(premierLeagueFixtures[0].marketId)! }));
    expect(html).toMatch(/datetime="2026-12-12T15:00:00Z"/i);
    expect(html).toContain("15:00 UTC");
    expect(html).toContain("Your time:");
    expect(html).toContain("Forecasting closed");
    expect(html).toContain("Illustrative YES probability");
    expect(html).toContain("static snapshot, subject to change");
    expect(html).not.toContain("Draft close:");
    expect(html).not.toContain("Invalid Date");
    expect(formatFixtureUtc("2026-12-14T20:00:00Z")).toContain("20:00 UTC");
  });
  it("renders source links and functional match/season navigation that clears conflicting product/location filters", () => {
    const html = render(createElement(FootballLeagueBrowser, { continent: "europe", league: "england-premier-league", search: "footballView=matches&q=Fulham&saved=true&country=Zimbabwe&commodity=gold" }));
    expect(html).toContain('aria-label="Premier League question types"');
    expect(html).toContain("Match markets");
    expect(html).toContain("Season question");
    expect(html).toContain("footballView=matches");
    expect(html).toContain("q=Fulham");
    expect(html).toContain("saved=true");
    expect(html).not.toContain("country=Zimbabwe");
    expect(html).not.toContain("commodity=gold");
    const source = renderToStaticMarkup(createElement(FixtureSourceNote));
    expect(source).toContain(`href="${premierLeagueFixtureSnapshot.sourceUrl}"`);
    expect(source).toContain(`href="${premierLeagueFixtureSnapshot.crossCheckUrl}"`);
    expect(source).toContain("11 December 2026");
    expect(source).toContain("not a live fixture");
  });
});

describe("Authoritative fixture kickoff cutoff", () => {
  it.each(premierLeagueFixtures)("accepts $home v $away only before its own kickoff", async fixture => {
    const kickoff = Date.parse(fixture.kickoffUtc);
    vi.spyOn(Date, "now").mockReturnValue(kickoff - 1);
    const input = { marketId: fixture.marketId, outcome: "yes" as const, stake: 100, probability: 53 };
    points.createPredictPointPrediction.mockResolvedValue({ success: true });
    await pointsRouter.createCaller(context()).predict(input);
    expect(points.createPredictPointPrediction).toHaveBeenCalledWith(73, input);
    expect(isFixtureForecastOpen(fixture.marketId, kickoff - 1)).toBe(true);
    expect(isFixtureForecastOpen(fixture.marketId, kickoff)).toBe(false);
    expect(isFixtureForecastOpen(fixture.marketId, kickoff + 1)).toBe(false);
  });
  it.each(premierLeagueFixtures.flatMap(fixture => [0, 1].map(offset => ({ ...fixture, offset }))))("rejects $home v $away at kickoff + $offset ms before any storage/debit", async fixture => {
    vi.spyOn(Date, "now").mockReturnValue(Date.parse(fixture.kickoffUtc) + fixture.offset);
    await expect(pointsRouter.createCaller(context()).predict({ marketId: fixture.marketId, outcome: "no", stake: 100 })).rejects.toMatchObject({ code: "BAD_REQUEST", message: expect.stringMatching(/closed/) });
    expect(points.createPredictPointPrediction).not.toHaveBeenCalled();
  });
  it("keeps anonymous forecasts forbidden, even while a fixture is open", async () => {
    vi.spyOn(Date, "now").mockReturnValue(Date.parse("2026-12-11T12:00:00Z"));
    await expect(pointsRouter.createCaller(context(false)).predict({ marketId: premierLeagueFixtures[0].marketId, outcome: "yes", stake: 1 })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(points.createPredictPointPrediction).not.toHaveBeenCalled();
  });
  it("does not prematurely close later matches or alter nonfixture practice behavior", () => {
    const now = Date.parse("2026-12-12T16:00:00Z");
    expect(isFixtureForecastOpen(premierLeagueFixtures[0].marketId, now)).toBe(false);
    expect(isFixtureForecastOpen(premierLeagueFixtures[3].marketId, now)).toBe(true);
    expect(isFixtureForecastOpen(premierLeagueFixtures[9].marketId, now)).toBe(true);
    expect(isFixtureForecastOpen("gold-production-2027", Date.parse("2035-01-01T00:00:00Z"))).toBe(true);
  });
});
