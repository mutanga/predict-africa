import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { commodityCatalog, commodityGroups, getCommodity } from "../shared/commodities";
import { demoMarkets, getDemoMarket } from "../client/src/lib/demoMarkets";
import { filterDemoMarkets } from "../client/src/lib/marketFilters";
import { CommodityBrowser } from "../client/src/components/CommodityBrowser";
import { MarketCard } from "../client/src/components/MarketCard";
import { DEMO_MARKET_IDS, pointPredictionSchema, PHASE1_FEATURE_FLAGS } from "./phase1";
vi.mock("./phase1Db", () => ({createPredictPointPrediction:vi.fn(),getPredictPointBalance:vi.fn(),getPredictPointHistory:vi.fn(),getPredictPointPredictions:vi.fn(),saveEnterpriseEnquiry:vi.fn()}));
const render = (child: ReturnType<typeof createElement>) => renderToStaticMarkup(createElement(Router, {ssrPath:"/categories/commodities"}, child));

describe("Commodity practice collection", () => {
  it("includes all requested products, related commodities and retained gold without duplicate markets", () => {
    expect(commodityCatalog).toHaveLength(20);
    for (const id of ["wheat","copper","silver","uranium","platinum","cocoa","beans","rice","tea"]) expect(getCommodity(id)).toBeDefined();
    expect(new Set(commodityCatalog.map(item=>item.id)).size).toBe(20);
    expect(new Set(commodityCatalog.map(item=>item.marketId)).size).toBe(20);
    expect(demoMarkets).toHaveLength(52);
    expect(demoMarkets.filter(item=>item.id==="gold-production-2027")).toHaveLength(1);
    expect(new Set(DEMO_MARKET_IDS).size).toBe(DEMO_MARKET_IDS.length);
    expect(DEMO_MARKET_IDS).toHaveLength(52);
  });
  it.each(commodityCatalog)("supports $name through exact product filters, detail routes and protected PP validation", product => {
    const market = getDemoMarket(product.marketId)!;
    expect(market).toBeDefined();
    expect(market.category).toBe("Commodities");
    expect(market.commodityId).toBe(product.id);
    expect(market.history.at(-1)).toBe(market.probability);
    expect(market.criteria).toMatch(/draft|illustrative/i);
    expect(market.source).toMatch(/proposed/i);
    expect(filterDemoMarkets(demoMarkets,{commodity:product.id}).map(item=>item.id)).toEqual([product.marketId]);
    expect(pointPredictionSchema.safeParse({marketId:product.marketId,outcome:"yes",stake:100,probability:50}).success).toBe(true);
    const html = render(createElement(MarketCard,{market}));
    expect(html).toContain(product.name.replace(/&/g,"&amp;"));
    expect(html).toContain(`/markets/${product.marketId}`);
    expect(html).toContain("Demonstration");
    expect(html).toContain(product.measure === "production" ? "Production outlook" : "Price benchmark outlook");
  });
  it.each(commodityGroups)("filters the $name group with exact membership", group => {
    const expected = commodityCatalog.filter(product=>product.group === group.id).map(product=>product.marketId).sort();
    expect(filterDemoMarkets(demoMarkets,{category:"Commodities",commodityGroup:group.id}).map(item=>item.id).sort()).toEqual(expected);
  });
  it("finds spelling aliases without confusing exact beans, cocoa and soybeans selectors", () => {
    for (const [text,id] of [["aluminum","aluminium"],["corn","maize"],["soyabeans","soybeans"],["dry beans","beans"]]) {
      expect(filterDemoMarkets(demoMarkets,{category:"commodities",text}).map(item=>item.commodityId)).toContain(id);
    }
    expect(filterDemoMarkets(demoMarkets,{commodity:"beans"}).map(item=>item.commodityId)).toEqual(["beans"]);
    expect(filterDemoMarkets(demoMarkets,{commodity:"cocoa"}).map(item=>item.commodityId)).toEqual(["cocoa"]);
    expect(filterDemoMarkets(demoMarkets,{commodity:"soybeans"}).map(item=>item.commodityId)).toEqual(["soybeans"]);
  });
  it("combines commodity, group, location, search and saved-only filters", () => {
    const wheat = getCommodity("wheat")!;
    expect(filterDemoMarkets(demoMarkets,{commodity:wheat.id,commodityGroup:wheat.group,country:"Global",text:"wheat",savedOnly:true,saved:[wheat.marketId]})).toHaveLength(1);
    expect(filterDemoMarkets(demoMarkets,{commodity:"wheat",country:"Zimbabwe"})).toHaveLength(0);
    expect(filterDemoMarkets(demoMarkets,{commodity:"wheat",commodityGroup:"industrial-metals"})).toHaveLength(0);
    expect(filterDemoMarkets(demoMarkets,{commodity:"wheat",savedOnly:true,saved:[]})).toHaveLength(0);
  });
  it("keeps unknown product/group selections empty and rejects arbitrary prediction IDs", () => {
    expect(getCommodity("unlisted-product")).toBeUndefined();
    expect(filterDemoMarkets(demoMarkets,{commodity:"unlisted-product"})).toHaveLength(0);
    expect(filterDemoMarkets(demoMarkets,{commodityGroup:"unlisted-group"})).toHaveLength(0);
    expect(pointPredictionSchema.safeParse({marketId:"commodity-invented-2027",outcome:"yes",stake:100}).success).toBe(false);
  });
  it("preserves football and original economic markets with cash disabled", () => {
    expect(filterDemoMarkets(demoMarkets,{category:"football"})).toHaveLength(25);
    expect(filterDemoMarkets(demoMarkets,{category:"football",continent:"europe"})).toHaveLength(17);
    expect(getDemoMarket("zimbabwe-inflation-2027")?.probability).toBe(42);
    expect(PHASE1_FEATURE_FLAGS.realMoney).toBe(false);
    expect(PHASE1_FEATURE_FLAGS.deposits).toBe(false);
  });
  it("renders accessible grouped product controls and clears conflicting sport/location filters", () => {
    const html = render(createElement(CommodityBrowser,{commodity:"copper",group:"industrial-metals",search:"country=Zimbabwe&league=england-premier-league&continent=europe&q=outlook&saved=true"}));
    expect(html).toContain('aria-label="Commodity group filters"');
    expect(html).toContain('aria-current="true"');
    expect(html).toContain("Copper");
    expect(html).not.toContain(">Wheat<");
    expect(html).toContain("not connected");
    expect(html).toContain("dry edible beans");
    expect(html).toContain("q=outlook");
    expect(html).toContain("saved=true");
    expect(html).not.toContain("country=Zimbabwe");
    expect(html).not.toContain("league=england");
    expect(html).not.toContain("continent=europe");
    expect(html).not.toMatch(/<a[^>]*>\s*<a/);
  });
});
