import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { readFileSync } from "node:fs";
import { footballLeagues, getFootballLeague } from "../shared/footballLeagues";
import { demoMarkets, getDemoMarket } from "../client/src/lib/demoMarkets";
import { filterDemoMarkets } from "../client/src/lib/marketFilters";
import { FootballLeagueBrowser } from "../client/src/components/FootballLeagueBrowser";
import { MarketCard } from "../client/src/components/MarketCard";
import { pointPredictionSchema, DEMO_MARKET_IDS, PHASE1_FEATURE_FLAGS } from "./phase1";

vi.mock("./phase1Db", () => ({
  createPredictPointPrediction: vi.fn(), getPredictPointBalance: vi.fn(),
  getPredictPointHistory: vi.fn(), getPredictPointPredictions: vi.fn(), saveEnterpriseEnquiry: vi.fn(),
}));
const render = (child: ReturnType<typeof createElement>) => renderToStaticMarkup(createElement(Router, { ssrPath: "/categories/football" }, child));

describe("African and European football leagues", () => {
  it("provides seven unique domestic leagues per continent and retains the original examples", () => {
    expect(footballLeagues).toHaveLength(14);
    expect(footballLeagues.filter(item => item.continent === "Africa")).toHaveLength(7);
    expect(footballLeagues.filter(item => item.continent === "Europe")).toHaveLength(7);
    expect(new Set(footballLeagues.map(item => item.id)).size).toBe(14);
    expect(new Set(footballLeagues.map(item => item.marketId)).size).toBe(14);
    expect(demoMarkets).toHaveLength(52);
    for (const id of ["nigeria-world-cup", "zimbabwe-inflation-2027", "africa-renewables-2030"]) expect(getDemoMarket(id)).toBeDefined();
  });
  it.each(footballLeagues)("supports $name through cards, routes and strict PP validation", item => {
    const market = getDemoMarket(item.marketId)!;
    expect(market.category).toBe("Football");
    expect(market.leagueId).toBe(item.id);
    expect(market.country).toBe(item.country);
    expect(market.region).toBe(item.region);
    expect(market.season).toBe(item.season);
    expect(market.history.at(-1)).toBe(market.probability);
    expect(market.criteria).toMatch(/draft|illustrative/i);
    expect(market.source).toMatch(/proposed/i);
    expect(DEMO_MARKET_IDS).toContain(item.marketId);
    expect(pointPredictionSchema.safeParse({marketId:item.marketId,outcome:"yes",stake:100,probability:50}).success).toBe(true);
    const html = render(createElement(MarketCard, {market}));
    expect(html).toContain(item.name);
    expect(html).toContain(`/markets/${item.marketId}`);
    expect(html).toContain("Demonstration");
  });
  it("returns all football, domestic continent subsets and international football separately", () => {
    expect(filterDemoMarkets(demoMarkets, {category:"football"})).toHaveLength(25);
    expect(filterDemoMarkets(demoMarkets, {category:"football",continent:"africa"})).toHaveLength(7);
    expect(filterDemoMarkets(demoMarkets, {category:"football",continent:"europe"})).toHaveLength(17);
    expect(filterDemoMarkets(demoMarkets, {category:"football",league:"england-premier-league"})).toHaveLength(11);
    expect(filterDemoMarkets(demoMarkets, {category:"football",league:"international"}).map(item=>item.id)).toEqual(["nigeria-world-cup"]);
  });
  it("combines league, country, continent, search and device bookmarks without mutation", () => {
    const league = getFootballLeague("england-premier-league")!;
    expect(filterDemoMarkets(demoMarkets, {category:"Football",league:league.id,country:"England",text:"PREMIER LEAGUE",continent:"Europe",savedOnly:true,saved:[league.marketId]}).map(item=>item.id)).toEqual([league.marketId]);
    expect(filterDemoMarkets(demoMarkets, {league:league.id,country:"Zimbabwe"})).toHaveLength(0);
    expect(filterDemoMarkets(demoMarkets, {league:league.id,savedOnly:true,saved:[]})).toHaveLength(0);
    expect(filterDemoMarkets(demoMarkets, {text:"Eredivisie"})).toHaveLength(1);
    const order = demoMarkets.map(item=>item.id);
    filterDemoMarkets(demoMarkets,{sort:"title"});
    expect(demoMarkets.map(item=>item.id)).toEqual(order);
  });
  it("keeps invalid league and continent selections empty instead of defaulting to another market", () => {
    expect(getFootballLeague("not-a-league")).toBeUndefined();
    expect(filterDemoMarkets(demoMarkets, {league:"not-a-league"})).toHaveLength(0);
    expect(filterDemoMarkets(demoMarkets, {continent:"not-a-continent"})).toHaveLength(0);
    expect(pointPredictionSchema.safeParse({marketId:"football-invented-2027",outcome:"yes",stake:100}).success).toBe(false);
  });
  it("preserves non-football geography, sorting and the cash-disabled invariant", () => {
    expect(filterDemoMarkets(demoMarkets, {category:"Economy",country:"Zimbabwe"}).map(item=>item.id)).toEqual(["zimbabwe-inflation-2027"]);
    expect(filterDemoMarkets(demoMarkets, {category:"Crypto",country:"Global"}).map(item=>item.id)).toEqual(["bitcoin-150k-2027"]);
    expect(PHASE1_FEATURE_FLAGS.realMoney).toBe(false);
    expect(PHASE1_FEATURE_FLAGS.deposits).toBe(false);
    expect(PHASE1_FEATURE_FLAGS.cashPrizes).toBe(false);
  });
  it("renders accessible league navigation and clears conflicting location filters while retaining search", () => {
    const html = render(createElement(FootballLeagueBrowser, {continent:"europe",league:"england-premier-league",search:"country=Zimbabwe&q=champion&saved=true"}));
    expect(html).toContain('aria-label="Football continent filters"');
    expect(html).toContain('aria-current="true"');
    expect(html).toContain("No live fixtures");
    expect(html).toContain("Premier League");
    expect(html).not.toContain("Zimbabwe Premier Soccer League");
    expect(html).toContain("q=champion");
    expect(html).toContain("saved=true");
    expect(html).not.toContain("country=Zimbabwe");
    expect(html).not.toMatch(/<a[^>]*>\s*<a/);
  });
  it("does not emit undefined social image URLs for league detail routes", () => {
    const layout = readFileSync(new URL("../client/src/components/SiteLayout.tsx", import.meta.url), "utf8");
    expect(layout).toContain("(market && demoSocialImages[market.id]) ||");
  });
});
