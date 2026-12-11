import { getFootballLeague } from "@shared/footballLeagues";
import { getCommodity } from "@shared/commodities";
import { getPremierLeagueFixtureByMarketId } from "@shared/premierLeagueFixtures";
import type { DemoMarket } from "./demoMarkets";

export type DemoMarketFilters = {
  category?: string;
  country?: string;
  text?: string;
  continent?: string;
  league?: string;
  footballView?: string;
  commodity?: string;
  commodityGroup?: string;
  savedOnly?: boolean;
  saved?: string[];
  sort?: string;
};

/** Pure, local filtering. Example values are never treated as live rankings. */
export function filterDemoMarkets(markets: DemoMarket[], filters: DemoMarketFilters) {
  const normalize = (value?: string) => (value || "").trim().toLowerCase();
  const category = normalize(filters.category) || "all";
  const country = normalize(filters.country) || "all";
  const text = normalize(filters.text);
  const continent = normalize(filters.continent);
  const league = normalize(filters.league);
  const footballView = normalize(filters.footballView);
  const commodity = normalize(filters.commodity);
  const commodityGroup = normalize(filters.commodityGroup);
  const cutoff = (market: DemoMarket) => getPremierLeagueFixtureByMarketId(market.id)?.kickoffUtc || `${market.closes}T23:59:59Z`;
  return markets.filter(market => {
    const competition = market.leagueId ? getFootballLeague(market.leagueId) : undefined;
    const product = market.commodityId ? getCommodity(market.commodityId) : undefined;
    return (category === "all" || normalize(market.category) === category) &&
      (country === "all" || normalize(market.country) === country || normalize(market.region) === country) &&
      (!continent || (!!competition && normalize(competition.continent) === continent)) &&
      (!league || (league === "international" ? market.category === "Football" && !market.leagueId : market.leagueId === league)) &&
      (!footballView || (footballView === "matches" ? !!market.fixtureId : footballView === "season" ? market.category === "Football" && !!market.leagueId && !market.fixtureId : false)) &&
      (!commodity || market.commodityId === commodity) &&
      (!commodityGroup || product?.group === commodityGroup) &&
      (!text || normalize(`${market.title} ${market.category} ${market.country} ${market.region} ${competition?.name || ""} ${competition?.id || ""} ${competition?.continent || ""} ${market.season || ""} ${product?.name || ""} ${product?.group || ""} ${product?.aliases.join(" ") || ""}`).includes(text)) &&
      (!filters.savedOnly || (filters.saved || []).includes(market.id));
  }).sort((a, b) => filters.sort === "closing" ? cutoff(a).localeCompare(cutoff(b)) :
    filters.sort === "title" ? a.title.localeCompare(b.title) :
      filters.sort === "change" ? b.change - a.change : b.probability - a.probability);
}
