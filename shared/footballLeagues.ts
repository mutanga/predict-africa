/**
 * Static domestic league identities, not fixtures, standings or verified season schedules.
 * Naming references:
 * https://www.uefa.com/nationalassociations/leaguesandcups/
 * https://en.wikipedia.org/wiki/List_of_top-division_football_clubs_in_CAF_countries
 * Season labels and market IDs are coordinated demonstration metadata only.
 */
export const footballLeagues = [
  {
    id: "zimbabwe-psl",
    name: "Zimbabwe Premier Soccer League",
    country: "Zimbabwe",
    region: "Southern Africa",
    continent: "Africa",
    season: "2027",
    marketId: "football-zimbabwe-psl-2027",
  },
  {
    id: "south-africa-premiership",
    name: "South African Premiership",
    country: "South Africa",
    region: "Southern Africa",
    continent: "Africa",
    season: "2026/27",
    marketId: "football-south-africa-premiership-2027",
  },
  {
    id: "nigeria-npfl",
    name: "Nigeria Premier Football League",
    country: "Nigeria",
    region: "West Africa",
    continent: "Africa",
    season: "2026/27",
    marketId: "football-nigeria-npfl-2027",
  },
  {
    id: "kenya-premier-league",
    name: "Kenyan Premier League",
    country: "Kenya",
    region: "East Africa",
    continent: "Africa",
    season: "2026/27",
    marketId: "football-kenya-premier-league-2027",
  },
  {
    id: "ghana-premier-league",
    name: "Ghana Premier League",
    country: "Ghana",
    region: "West Africa",
    continent: "Africa",
    season: "2026/27",
    marketId: "football-ghana-premier-league-2027",
  },
  {
    id: "egypt-premier-league",
    name: "Egyptian Premier League",
    country: "Egypt",
    region: "North Africa",
    continent: "Africa",
    season: "2026/27",
    marketId: "football-egypt-premier-league-2027",
  },
  {
    id: "morocco-botola",
    name: "Botola Pro",
    country: "Morocco",
    region: "North Africa",
    continent: "Africa",
    season: "2026/27",
    marketId: "football-morocco-botola-2027",
  },
  {
    id: "england-premier-league",
    name: "Premier League",
    country: "England",
    region: "Europe",
    continent: "Europe",
    season: "2026/27",
    marketId: "football-england-premier-league-2027",
  },
  {
    id: "spain-la-liga",
    name: "La Liga",
    country: "Spain",
    region: "Europe",
    continent: "Europe",
    season: "2026/27",
    marketId: "football-spain-la-liga-2027",
  },
  {
    id: "italy-serie-a",
    name: "Serie A",
    country: "Italy",
    region: "Europe",
    continent: "Europe",
    season: "2026/27",
    marketId: "football-italy-serie-a-2027",
  },
  {
    id: "germany-bundesliga",
    name: "Bundesliga",
    country: "Germany",
    region: "Europe",
    continent: "Europe",
    season: "2026/27",
    marketId: "football-germany-bundesliga-2027",
  },
  {
    id: "france-ligue-1",
    name: "Ligue 1",
    country: "France",
    region: "Europe",
    continent: "Europe",
    season: "2026/27",
    marketId: "football-france-ligue-1-2027",
  },
  {
    id: "portugal-primeira-liga",
    name: "Primeira Liga",
    country: "Portugal",
    region: "Europe",
    continent: "Europe",
    season: "2026/27",
    marketId: "football-portugal-primeira-liga-2027",
  },
  {
    id: "netherlands-eredivisie",
    name: "Eredivisie",
    country: "Netherlands",
    region: "Europe",
    continent: "Europe",
    season: "2026/27",
    marketId: "football-netherlands-eredivisie-2027",
  },
] as const;

export type FootballLeagueId = (typeof footballLeagues)[number]["id"];
export type FootballDemoMarketId = (typeof footballLeagues)[number]["marketId"];

export const getFootballLeague = (id: string) =>
  footballLeagues.find(league => league.id === id);
