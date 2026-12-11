import {
  commodityCatalog,
  type CommodityDemoMarketId,
  type CommodityId,
} from "@shared/commodities";
import {
  footballLeagues,
  type FootballDemoMarketId,
  type FootballLeagueId,
} from "@shared/footballLeagues";
import {
  premierLeagueFixtures,
  premierLeagueFixtureSnapshot,
  type PremierLeagueFixtureId,
  type PremierLeagueFixtureMarketId,
} from "@shared/premierLeagueFixtures";

export type DemoMarketId =
  | "zimbabwe-inflation-2027"
  | "nigeria-world-cup"
  | "gold-production-2027"
  | "bitcoin-150k-2027"
  | "south-africa-renewables-2027"
  | "kenya-growth-2027"
  | "zimbabwe-rainfall-2027"
  | "intra-african-trade-2030"
  | "africa-renewables-2030"
  | FootballDemoMarketId
  | CommodityDemoMarketId
  | PremierLeagueFixtureMarketId;

export type DemoMarket = {
  id: DemoMarketId;
  title: string;
  category: string;
  country: string;
  region: string;
  commodityId?: CommodityId;
  leagueId?: FootballLeagueId;
  fixtureId?: PremierLeagueFixtureId;
  continent?: "Africa" | "Europe";
  season?: string;
  probability: number;
  /** Illustrative percentage-point movement, not market activity. */
  change: number;
  /** Calendar date for draft closes; fixture forecasts use the sourced catalog kickoff. */
  closes: string;
  history: number[];
  image?: string;
  criteria: string;
  source: string;
};

/** Fixed illustrative design series, not live probabilities or AI estimates. */
const footballProbabilitySeries = [
  [44, 46, 45, 48, 47],
  [51, 53, 52, 54, 55],
  [40, 42, 41, 44, 43],
  [46, 48, 47, 49, 50],
  [43, 45, 44, 47, 46],
  [52, 54, 53, 56, 57],
  [48, 50, 49, 52, 51],
  [54, 56, 55, 58, 59],
  [53, 55, 54, 57, 56],
  [50, 52, 51, 54, 53],
  [55, 57, 56, 59, 58],
  [56, 58, 57, 60, 61],
  [49, 51, 50, 53, 52],
  [57, 59, 58, 61, 60],
] as const;

const footballDemoMarkets: DemoMarket[] = footballLeagues.map((league, index) => {
  const history = [...footballProbabilitySeries[index]];
  const closes = league.id === "zimbabwe-psl" ? "2027-06-30" : "2027-01-31";
  return {
    id: league.marketId,
    title: `Will the ${league.name} champion win over 60% of their league matches in ${league.season}?`,
    category: "Football",
    country: league.country,
    region: league.region,
    leagueId: league.id,
    continent: league.continent,
    season: league.season,
    probability: history[history.length - 1],
    change: history[history.length - 1] - history[history.length - 2],
    closes,
    history,
    image: "/manus-storage/public/football_7e82eec8.jpg",
    criteria:
      `Draft illustrative rule, subject to operator approval before publication: YES if the official ${league.name} champion for ${league.season} has wins / played > 0.60 across their league matches; exactly 0.60 or below is NO for a completed season with played > 0. ` +
      "Include all official regular-season, championship and league playoff phases, counting each fixture once; exclude cup matches and friendlies. " +
      "Proposed treatment: include awarded matches in played only when included in the final official league record, and count a win only if that record credits the champion with a win; exclude abandoned matches without a final official result until completed or awarded. " +
      "Apply official revisions through an operator-approved resolution cutoff. If the season is cancelled, no official champion is declared or played is zero, the proposed outcome is void, not an assumed YES or NO. " +
      "Awarded/abandoned-match handling, revisions, phase coverage and cancellation/void rules all need operator approval. " +
      `The draft forecast cutoff is ${closes}; it is not a fixture date or a verified season schedule, and the final resolution date remains unapproved.`,
    source:
      `Proposed source: official ${league.name} or ${league.country} football association champion and final wins/played records for ${league.season}. ` +
      "These records are not connected or verified; no fixtures, standings or actual outcome have been checked. This is a demonstration, not a published market or live AI estimate.",
  };
});

/** Fixed illustrative percentage series, not historical commodity prices. */
const commodityProbabilitySeries = [
  [44, 46, 45, 48, 47],
  [51, 53, 52, 54, 55],
  [40, 42, 41, 44, 43],
  [46, 48, 47, 49, 50],
  [43, 45, 44, 47, 46],
  [52, 54, 53, 56, 57],
  [48, 50, 49, 52, 51],
  [54, 56, 55, 58, 59],
  [53, 55, 54, 57, 56],
  [50, 52, 51, 54, 53],
  [55, 57, 56, 59, 58],
  [56, 58, 57, 60, 61],
  [49, 51, 50, 53, 52],
  [57, 59, 58, 61, 60],
  [45, 47, 46, 49, 48],
  [58, 60, 59, 62, 61],
  [47, 49, 48, 51, 50],
  [59, 61, 60, 63, 62],
  [60, 62, 61, 64, 63],
] as const;

const commodityDemoMarkets: DemoMarket[] = commodityCatalog
  .filter(commodity => commodity.id !== "gold")
  .map((commodity, index) => {
    const history = [...commodityProbabilitySeries[index]];
    const isBeans = commodity.id === "beans";
    const isTea = commodity.id === "tea";
    const priceName = isTea ? "Mombasa tea" : commodity.name;
    const draftApproval =
      "The baseline is not yet available or validated for this demonstration. " +
      "Baseline validation, series continuity, missing-observation and void rules, revisions and the final publication cutoff all require operator approval before publication. " +
      "The draft forecast cutoff is 2027-12-31, not a resolution deadline; the final resolution date is unapproved. This is not an active published market.";
    const criteria = commodity.measure === "price"
      ? `Draft illustrative rule: YES if the December 2027 monthly USD nominal average for the agreed ${commodity.series} benchmark (${commodity.unit}) is strictly greater than its December 2026 monthly USD nominal average; equality or a lower value is NO when both observations are valid. ` +
        "Use the same agreed World Bank Pink Sheet series, benchmark grade, location, currency and unit for both months; do not substitute a spot price, futures contract, annual average or another series. " +
        (isTea ? "The Kenya / East Africa location denotes the Mombasa auction benchmark, not all Kenyan or African tea prices. " : "The Global location denotes an international benchmark, not African local prices. ") +
        draftApproval
      : `Draft illustrative rule: YES if ${isBeans ? "Africa's annual dry bean production" : "global annual uranium mine production"} in calendar 2027 is strictly greater than calendar 2026 in ${commodity.unit}, using one agreed comparable ${commodity.series} series; equality or a lower value is NO when both annual observations are valid. ` +
        (isBeans
          ? "Use FAOSTAT item 176 (Beans, dry) production in tonnes, aggregated once across an operator-approved consistent African country set. This excludes cocoa and soybeans and is a production comparison, not a bean price. "
          : "Use tonnes of uranium content (tonnes U), not ore tonnage, uranium oxide prices or reactor demand; select one consistent World Nuclear Association or IAEA–NEA mine-production dataset before publication. ") +
        "Coverage, aggregation and comparability must be agreed before publication. " + draftApproval;
    return {
      id: commodity.marketId,
      commodityId: commodity.id,
      title: commodity.measure === "price"
        ? `Will ${priceName} prices be higher in December 2027 than December 2026?`
        : isBeans
          ? "Will Africa's dry bean production increase in 2027 compared with 2026?"
          : "Will global uranium mine production increase in 2027 compared with 2026?",
      category: "Commodities",
      country: isBeans ? "Africa" : isTea ? "Kenya" : "Global",
      region: isBeans ? "Pan-African" : isTea ? "East Africa" : "Global",
      probability: history[history.length - 1],
      change: history[history.length - 1] - history[history.length - 2],
      closes: "2027-12-31",
      history,
      ...(commodity.group === "agriculture" ? { image: "/manus-storage/public/harvest_76bb7b51.jpg" } : {}),
      criteria,
      source:
        `Proposed source: ${commodity.sourceName}; proposed series: ${commodity.series} (${commodity.unit}). ` +
        "The source is not connected or verified, and no baseline, live price, production outcome or published resolution rule has been evaluated. Probabilities and history are fixed illustrative design examples, not live market activity or AI estimates.",
    };
  });

const premierLeagueFixtureDemoMarkets: DemoMarket[] = premierLeagueFixtures.map((fixture, index) => {
  // Reuse fixed design series only, never odds or observed match probabilities.
  const history = [...footballProbabilitySeries[index]];
  const date = new Intl.DateTimeFormat("en-GB", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  }).format(new Date(fixture.kickoffUtc));
  return {
    id: fixture.marketId,
    fixtureId: fixture.id,
    title: `Will ${fixture.home} beat ${fixture.away} in the Premier League on ${date}?`,
    category: "Football",
    leagueId: "england-premier-league",
    continent: "Europe",
    region: "Europe",
    country: "England",
    season: premierLeagueFixtureSnapshot.season,
    probability: history[history.length - 1],
    change: history[history.length - 1] - history[history.length - 2],
    closes: fixture.kickoffUtc.slice(0, 10),
    history,
    image: "/manus-storage/public/football_7e82eec8.jpg",
    criteria:
      `Draft learning rule, subject to operator approval: count normal 90 minutes plus stoppage time only. YES if ${fixture.home} wins; a draw or ${fixture.away} win is NO for a completed match. ` +
      "Exclude extra time and penalties. Cancelled, abandoned, uncompleted or awarded matches need manual operator review and an approved void decision, with no assumed YES or NO outcome. " +
      "Postponed matches require manual review; the stored scheduled cutoff remains until a reviewed catalog update, with no automatic reopening. " +
      `Practice forecasts close at the stored kickoff ${fixture.kickoffUtc}. The static fixture snapshot can change; there is no automatic settlement. These are draft practice questions, not published wagers.`,
    source:
      `Fixtures checked 11 December 2026 (${premierLeagueFixtureSnapshot.checkedAt}); official source: ${premierLeagueFixtureSnapshot.sourceUrl}; cross-check: ${premierLeagueFixtureSnapshot.crossCheckUrl}. ` +
      "Static fixture snapshot only, subject to schedule changes. Probabilities and histories are fixed illustrative design examples, not live probabilities, odds or AI estimates. The results feed is unconnected; no outcome has been checked and no automatic settlement is performed. These are not published wagers.",
  };
});

/** Fixed practice design values; fixture schedules are sourced separately, never live odds. */
export const demoMarkets: DemoMarket[] = [
  {
    id: "zimbabwe-inflation-2027",
    title: "Will Zimbabwe’s annual inflation fall below 10% in 2027?",
    category: "Economy",
    country: "Zimbabwe",
    region: "Southern Africa",
    probability: 42,
    change: 3,
    closes: "2027-12-31",
    history: [32, 35, 34, 38, 36, 39, 41, 40, 42],
    image: "/manus-storage/public/nairobi_1f8bd1f2.jpg",
    criteria:
      "Draft illustrative rule: YES if the official December 2027 year-on-year consumer price inflation rate is below 10%. The currency series, publication cutoff and treatment of revisions must be specified before publication.",
    source:
      "Proposed source: Zimbabwe National Statistics Agency CPI release. Not verified for this demonstration; no published resolution rule.",
  },
  {
    id: "nigeria-world-cup",
    title: "Will Nigeria qualify for the next FIFA World Cup?",
    category: "Football",
    country: "Nigeria",
    region: "West Africa",
    continent: "Africa",
    probability: 61,
    change: 4,
    closes: "2029-12-31",
    history: [50, 53, 51, 55, 57, 56, 59, 60, 61],
    image: "/manus-storage/public/football_7e82eec8.jpg",
    criteria:
      "Draft illustrative rule: interpret ‘next’ as the 2030 men's FIFA World Cup. YES requires Nigeria on the final qualified-team list. The actual qualification deadline and cancellation rules must be confirmed before publication.",
    source:
      "Proposed source: FIFA official qualification records. This example is not a published football market.",
  },
  {
    id: "gold-production-2027",
    title: "Will Africa’s gold production increase in 2027?",
    category: "Commodities",
    commodityId: "gold",
    country: "Africa",
    region: "Pan-African",
    probability: 57,
    change: -2,
    closes: "2027-12-31",
    history: [61, 60, 58, 60, 59, 56, 58, 59, 57],
    criteria:
      "Draft illustrative rule: YES if continent-wide mine production in metric tonnes in 2027 exceeds 2026. The country coverage, single comparable dataset and final reporting cutoff must be defined before publication.",
    source:
      "Proposed source: a consistent USGS or World Gold Council mine-production dataset. Coverage and comparability have not been verified.",
  },
  {
    id: "bitcoin-150k-2027",
    title: "Will Bitcoin exceed $150,000 before the end of 2027?",
    category: "Crypto",
    country: "Global",
    region: "Global",
    probability: 46,
    change: 5,
    closes: "2027-12-31",
    history: [33, 38, 36, 42, 39, 43, 41, 44, 46],
    criteria:
      "Draft illustrative rule: YES if a specified BTC/USD daily reference price exceeds US$150,000 at least once by 23:59 UTC on 31 December 2027. The provider, observation time and outage fallback must be agreed before publication.",
    source:
      "Proposed source: a published independent BTC/USD reference price. No price provider has been designated or verified.",
  },
  {
    id: "south-africa-renewables-2027",
    title: "Will South Africa increase its renewable energy capacity in 2027?",
    category: "Energy",
    country: "South Africa",
    region: "Southern Africa",
    probability: 72,
    change: 2,
    closes: "2027-12-31",
    history: [63, 65, 64, 68, 67, 70, 69, 71, 72],
    image: "/manus-storage/public/solar_753c8201.jpg",
    criteria:
      "Draft illustrative rule: YES if installed renewable electricity capacity at year-end 2027 is greater than year-end 2026. Capacity definitions, included technologies, revisions and reporting cutoff must be fixed before publication.",
    source:
      "Proposed source: IRENA renewable capacity statistics using a comparable annual series. No actual outcome has been evaluated.",
  },
  {
    id: "kenya-growth-2027",
    title: "Will Kenya’s economy grow by more than 5% in 2027?",
    category: "Economy",
    country: "Kenya",
    region: "East Africa",
    probability: 64,
    change: 1,
    closes: "2027-12-31",
    history: [58, 60, 59, 61, 62, 60, 63, 63, 64],
    image: "/manus-storage/public/nairobi_1f8bd1f2.jpg",
    criteria:
      "Draft illustrative rule: YES if official annual real GDP growth for calendar 2027 is strictly above 5%. The statistical release, revision policy and resolution date must be agreed before publication.",
    source:
      "Proposed source: Kenya National Bureau of Statistics annual national accounts. No release has been checked for this demonstration.",
  },
  {
    id: "zimbabwe-rainfall-2027",
    title: "Will Zimbabwe record above-average rainfall next season?",
    category: "Weather",
    country: "Zimbabwe",
    region: "Southern Africa",
    probability: 55,
    change: -1,
    closes: "2027-04-30",
    history: [60, 58, 59, 57, 58, 56, 54, 56, 55],
    image: "/manus-storage/public/harvest_76bb7b51.jpg",
    criteria:
      "Draft illustrative rule: interpret ‘next season’ as October 2026–April 2027. YES requires national area-weighted rainfall above the 1991–2020 seasonal mean. Dataset, station coverage, missing observations and deadline require approval.",
    source:
      "Proposed source: Zimbabwe Meteorological Services Department seasonal rainfall data. This draft does not assert that the specified series is available.",
  },
  {
    id: "intra-african-trade-2030",
    title: "Will intra-African trade increase significantly by 2030?",
    category: "Business",
    country: "Africa",
    region: "Pan-African",
    probability: 59,
    change: 3,
    closes: "2030-12-31",
    history: [45, 48, 47, 50, 52, 54, 53, 56, 59],
    image: "/manus-storage/public/nairobi_1f8bd1f2.jpg",
    criteria:
      "Draft illustrative rule: define ‘significantly’ as a rise of at least 20% in inflation-adjusted intra-African merchandise trade value in 2030 versus 2025. Country coverage, deflator, dataset and publication cutoff remain to be specified.",
    source:
      "Proposed source: an agreed UNCTAD or African Union trade dataset. The baseline and measurement method are not yet verified.",
  },
  {
    id: "africa-renewables-2030",
    title: "Will Africa’s renewable energy capacity double by 2030?",
    category: "Energy",
    country: "Africa",
    region: "Pan-African",
    probability: 68,
    change: 4,
    closes: "2030-12-31",
    history: [42, 46, 44, 51, 49, 56, 54, 60, 59, 65, 63, 68],
    image: "/manus-storage/public/solar_753c8201.jpg",
    criteria:
      "Draft illustrative rule: YES if Africa's installed renewable electricity capacity at year-end 2030 is at least twice the year-end 2025 baseline. Included technologies, country coverage, revisions and reporting cutoff must be fixed before publication.",
    source:
      "Proposed source: IRENA renewable capacity statistics. No baseline has been validated and this is not an active published market.",
  },
  ...footballDemoMarkets,
  ...commodityDemoMarkets,
  ...premierLeagueFixtureDemoMarkets,
];

export const DEMO_MARKETS = demoMarkets;
export const heroMarket = demoMarkets.find(
  m => m.id === "africa-renewables-2030"
)!;
export const demoCategories = Array.from(
  new Set(demoMarkets.map(m => m.category))
).sort();
export const demoCountries = Array.from(
  new Set(demoMarkets.map(m => m.country))
).sort();
export const getDemoMarket = (id: string) => demoMarkets.find(m => m.id === id);
export default demoMarkets;
