/** Verified static fixture snapshot, not a live feed; schedules can change. */
export const premierLeagueFixtures = [
  {
    id: "fulham-brentford-2026-12-12",
    marketId: "football-pl-fulham-brentford-2026-12-12",
    home: "Fulham",
    away: "Brentford",
    kickoffUtc: "2026-12-12T15:00:00Z",
  },
  {
    id: "ipswich-newcastle-2026-12-12",
    marketId: "football-pl-ipswich-newcastle-2026-12-12",
    home: "Ipswich Town",
    away: "Newcastle United",
    kickoffUtc: "2026-12-12T15:00:00Z",
  },
  {
    id: "liverpool-leeds-2026-12-12",
    marketId: "football-pl-liverpool-leeds-2026-12-12",
    home: "Liverpool",
    away: "Leeds United",
    kickoffUtc: "2026-12-12T15:00:00Z",
  },
  {
    id: "man-city-chelsea-2026-12-12",
    marketId: "football-pl-man-city-chelsea-2026-12-12",
    home: "Manchester City",
    away: "Chelsea",
    kickoffUtc: "2026-12-12T17:30:00Z",
  },
  {
    id: "arsenal-bournemouth-2026-12-13",
    marketId: "football-pl-arsenal-bournemouth-2026-12-13",
    home: "Arsenal",
    away: "AFC Bournemouth",
    kickoffUtc: "2026-12-13T14:00:00Z",
  },
  {
    id: "brighton-everton-2026-12-13",
    marketId: "football-pl-brighton-everton-2026-12-13",
    home: "Brighton & Hove Albion",
    away: "Everton",
    kickoffUtc: "2026-12-13T14:00:00Z",
  },
  {
    id: "sunderland-forest-2026-12-13",
    marketId: "football-pl-sunderland-forest-2026-12-13",
    home: "Sunderland",
    away: "Nottingham Forest",
    kickoffUtc: "2026-12-13T14:00:00Z",
  },
  {
    id: "coventry-aston-villa-2026-12-13",
    marketId: "football-pl-coventry-aston-villa-2026-12-13",
    home: "Coventry City",
    away: "Aston Villa",
    kickoffUtc: "2026-12-13T16:30:00Z",
  },
  {
    id: "palace-man-utd-2026-12-13",
    marketId: "football-pl-palace-man-utd-2026-12-13",
    home: "Crystal Palace",
    away: "Manchester United",
    kickoffUtc: "2026-12-13T19:00:00Z",
  },
  {
    id: "hull-tottenham-2026-12-14",
    marketId: "football-pl-hull-tottenham-2026-12-14",
    home: "Hull City",
    away: "Tottenham Hotspur",
    kickoffUtc: "2026-12-14T20:00:00Z",
  },
] as const;

export type PremierLeagueFixtureId = (typeof premierLeagueFixtures)[number]["id"];
export type PremierLeagueFixtureMarketId = (typeof premierLeagueFixtures)[number]["marketId"];

export const premierLeagueFixtureSnapshot = {
  season: "2026/27",
  matchweek: 15,
  checkedAt: "2026-12-11T10:18:19Z",
  sourceUrl: "https://www.premierleague.com/en/news/4675097/all-380-fixtures-for-202627-premier-league-season",
  crossCheckUrl: "https://www.footballwebpages.co.uk/premier-league/fixtures-results",
} as const;

export const getPremierLeagueFixture = (id: string) =>
  premierLeagueFixtures.find(fixture => fixture.id === id);

export const getPremierLeagueFixtureByMarketId = (marketId: string) =>
  premierLeagueFixtures.find(fixture => fixture.marketId === marketId);

/** Only catalog fixtures close at kickoff; this does not settle any forecast. */
export function isFixtureForecastOpen(marketId: string, now = Date.now()): boolean {
  const fixture = getPremierLeagueFixtureByMarketId(marketId);
  return !fixture || now < Date.parse(fixture.kickoffUtc);
}
