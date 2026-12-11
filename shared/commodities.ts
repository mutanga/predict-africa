/**
 * Static commodity identities and proposed benchmark metadata, not live prices.
 * Price naming reference (World Bank Pink Sheet commodity descriptions):
 * https://thedocs.worldbank.org/en/doc/74e8be41ceb20fa0da750cda2f6b9e4e-0050012026/related/CMO-Pink-Sheet-December-2026.pdf
 * Dry beans production reference (FAOSTAT item 176, Beans, dry):
 * https://data.un.org/Data.aspx?d=FAO&f=itemCode%3A176
 * Source connections, baselines and resolution rules require operator approval.
 */
export const commodityGroups = [
  { id: "precious-metals", name: "Precious metals" },
  { id: "industrial-metals", name: "Industrial metals" },
  { id: "energy", name: "Energy commodities" },
  { id: "agriculture", name: "Agricultural commodities" },
] as const;

export type CommodityGroupId = (typeof commodityGroups)[number]["id"];

export const commodityCatalog = [
  {
    id: "gold",
    name: "Gold",
    group: "precious-metals",
    aliases: ["gold", "African gold", "mine production"],
    marketId: "gold-production-2027",
    measure: "production",
    series: "African mine production",
    unit: "tonnes",
    sourceName: "USGS / World Gold Council",
  },
  {
    id: "silver",
    name: "Silver",
    group: "precious-metals",
    aliases: ["silver", "London silver"],
    marketId: "commodity-silver-2027",
    measure: "price",
    series: "Silver, 99.9%, London",
    unit: "$/troy ounce",
    sourceName: "World Bank Pink Sheet",
  },
  {
    id: "platinum",
    name: "Platinum",
    group: "precious-metals",
    aliases: ["platinum"],
    marketId: "commodity-platinum-2027",
    measure: "price",
    series: "Platinum, 99.95%",
    unit: "$/troy ounce",
    sourceName: "World Bank Pink Sheet",
  },
  {
    id: "copper",
    name: "Copper",
    group: "industrial-metals",
    aliases: ["copper", "LME copper"],
    marketId: "commodity-copper-2027",
    measure: "price",
    series: "Copper, LME grade A",
    unit: "$/mt",
    sourceName: "World Bank Pink Sheet",
  },
  {
    id: "aluminium",
    name: "Aluminium",
    group: "industrial-metals",
    aliases: ["aluminium", "aluminum", "LME aluminium"],
    marketId: "commodity-aluminium-2027",
    measure: "price",
    series: "Aluminium, LME high grade",
    unit: "$/mt",
    sourceName: "World Bank Pink Sheet",
  },
  {
    id: "nickel",
    name: "Nickel",
    group: "industrial-metals",
    aliases: ["nickel", "LME nickel"],
    marketId: "commodity-nickel-2027",
    measure: "price",
    series: "Nickel, LME high grade",
    unit: "$/mt",
    sourceName: "World Bank Pink Sheet",
  },
  {
    id: "iron-ore",
    name: "Iron ore",
    group: "industrial-metals",
    aliases: ["iron ore", "iron-ore", "62% Fe"],
    marketId: "commodity-iron-ore-2027",
    measure: "price",
    series: "Iron ore, 62% Fe, China",
    unit: "$/dmt",
    sourceName: "World Bank Pink Sheet",
  },
  {
    id: "uranium",
    name: "Uranium",
    group: "energy",
    aliases: ["uranium", "uranium mine production"],
    marketId: "commodity-uranium-2027",
    measure: "production",
    series: "Global uranium mine production",
    unit: "tonnes U",
    sourceName: "World Nuclear Association / IAEA–NEA",
  },
  {
    id: "crude-oil",
    name: "Crude oil",
    group: "energy",
    aliases: ["crude oil", "crude-oil", "Brent", "Brent crude"],
    marketId: "commodity-crude-oil-2027",
    measure: "price",
    series: "Crude oil, Brent",
    unit: "$/barrel",
    sourceName: "World Bank Pink Sheet",
  },
  {
    id: "natural-gas",
    name: "Natural gas",
    group: "energy",
    aliases: ["natural gas", "natural-gas", "TTF", "European gas"],
    marketId: "commodity-natural-gas-2027",
    measure: "price",
    series: "Natural gas, Europe (TTF)",
    unit: "$/MMBtu",
    sourceName: "World Bank Pink Sheet",
  },
  {
    id: "wheat",
    name: "Wheat",
    group: "agriculture",
    aliases: ["wheat", "HRW", "hard red winter wheat"],
    marketId: "commodity-wheat-2027",
    measure: "price",
    series: "Wheat, US HRW",
    unit: "$/mt",
    sourceName: "World Bank Pink Sheet",
  },
  {
    id: "rice",
    name: "Rice",
    group: "agriculture",
    aliases: ["rice", "Thailand 5% rice"],
    marketId: "commodity-rice-2027",
    measure: "price",
    series: "Rice, Thailand 5%",
    unit: "$/mt",
    sourceName: "World Bank Pink Sheet",
  },
  {
    id: "maize",
    name: "Maize",
    group: "agriculture",
    aliases: ["maize", "corn", "yellow maize"],
    marketId: "commodity-maize-2027",
    measure: "price",
    series: "Maize, US yellow",
    unit: "$/mt",
    sourceName: "World Bank Pink Sheet",
  },
  {
    id: "soybeans",
    name: "Soybeans",
    group: "agriculture",
    aliases: ["soybeans", "soyabeans", "soya beans", "soy beans"],
    marketId: "commodity-soybeans-2027",
    measure: "price",
    series: "Soybeans, US Gulf",
    unit: "$/mt",
    sourceName: "World Bank Pink Sheet",
  },
  {
    id: "beans",
    name: "Beans (dry)",
    group: "agriculture",
    aliases: ["beans", "dry beans", "drybeans", "pulses"],
    marketId: "commodity-beans-2027",
    measure: "production",
    series: "FAOSTAT Beans, dry — African production",
    unit: "tonnes",
    sourceName: "FAOSTAT (UNdata, item 176: Beans, dry)",
  },
  {
    id: "cocoa",
    name: "Cocoa",
    group: "agriculture",
    aliases: ["cocoa", "cacao", "ICCO"],
    marketId: "commodity-cocoa-2027",
    measure: "price",
    series: "Cocoa, ICCO",
    unit: "$/kg",
    sourceName: "World Bank Pink Sheet",
  },
  {
    id: "coffee",
    name: "Coffee",
    group: "agriculture",
    aliases: ["coffee", "Arabica"],
    marketId: "commodity-coffee-2027",
    measure: "price",
    series: "Coffee, Arabica",
    unit: "$/kg",
    sourceName: "World Bank Pink Sheet",
  },
  {
    id: "tea",
    name: "Tea",
    group: "agriculture",
    aliases: ["tea", "Mombasa", "Mombasa tea"],
    marketId: "commodity-tea-2027",
    measure: "price",
    series: "Tea, Mombasa",
    unit: "$/kg",
    sourceName: "World Bank Pink Sheet",
  },
  {
    id: "cotton",
    name: "Cotton",
    group: "agriculture",
    aliases: ["cotton", "Cotlook A"],
    marketId: "commodity-cotton-2027",
    measure: "price",
    series: "Cotton, Cotlook A",
    unit: "$/kg",
    sourceName: "World Bank Pink Sheet",
  },
  {
    id: "sugar",
    name: "Sugar",
    group: "agriculture",
    aliases: ["sugar", "world sugar"],
    marketId: "commodity-sugar-2027",
    measure: "price",
    series: "Sugar, World",
    unit: "$/kg",
    sourceName: "World Bank Pink Sheet",
  },
] as const satisfies readonly {
  id: string;
  name: string;
  group: CommodityGroupId;
  aliases: readonly string[];
  marketId: string;
  measure: "price" | "production";
  series: string;
  unit: string;
  sourceName: string;
}[];

export type CommodityId = (typeof commodityCatalog)[number]["id"];
export type CommodityDemoMarketId = (typeof commodityCatalog)[number]["marketId"];

export const getCommodity = (id: string) =>
  commodityCatalog.find(commodity => commodity.id === id);
export const getCommodityGroup = (id: string) =>
  commodityGroups.find(group => group.id === id);
