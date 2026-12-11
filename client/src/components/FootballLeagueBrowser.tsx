import { Link } from "wouter";
import { ArrowUpRight, Trophy } from "lucide-react";
import { footballLeagues, getFootballLeague } from "@shared/footballLeagues";
import { FixtureSourceNote } from "./PremierLeagueFixture";

export function FootballLeagueBrowser({ continent, league, search }: {
  continent: string;
  league: string;
  search: string;
}) {
  const selected = getFootballLeague(league);
  const footballView = new URLSearchParams(search).get("footballView") || "";
  const hrefFor = (scope: string, leagueId = "", view = "") => {
    const query = new URLSearchParams(search);
    query.set("category", "football");
    for (const key of ["country", "region", "continent", "league", "footballView", "commodity", "commodityGroup"]) query.delete(key);
    if (scope) query.set("continent", scope);
    if (leagueId) query.set("league", leagueId);
    if (view) query.set("footballView", view);
    return `/markets?${query.toString()}`;
  };
  return (
    <section aria-labelledby="football-leagues-title" className="mb-6 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-[#0D2035]">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="football-leagues-title" className="flex items-center gap-2 text-lg font-semibold">
            <Trophy size={19} className="text-[#007A50] dark:text-emerald-300" />Football, across continents.
          </h2>
          <p className="muted mt-2 text-sm">Seven African leagues. Seven European leagues. Free forecasting practice.</p>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          <Link href={hrefFor("europe", "england-premier-league", "matches")} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#007A50] underline underline-offset-4 dark:text-emerald-300">Premier League matches <ArrowUpRight size={15} /></Link>
          <Link href={hrefFor("", "international")} aria-current={league === "international" ? "true" : undefined} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#007A50] underline underline-offset-4 dark:text-emerald-300">International football <ArrowUpRight size={15} /></Link>
        </div>
      </div>
      <nav aria-label="Football continent filters" className="mb-5 flex flex-wrap gap-2">
        {[["", "All football"], ["africa", "African leagues"], ["europe", "European leagues"]].map(([value, label]) => (
          <Link key={label} href={hrefFor(value)} aria-current={!league && continent === value ? "true" : undefined} className={!league && continent === value ? "btn-primary" : "btn-outline"}>{label}</Link>
        ))}
      </nav>
      <div className={`grid gap-5 ${continent ? "" : "md:grid-cols-2"}`}>
        {(["Africa", "Europe"] as const).filter(group => !continent || continent === group.toLowerCase()).map(group => (
          <div key={group}>
            <h3 className="eyebrow mb-3">{group === "Africa" ? "African" : "European"} leagues</h3>
            <nav aria-label={`${group} domestic leagues`} className={`grid gap-2 sm:grid-cols-2 ${continent ? "lg:grid-cols-4" : ""}`}>
              {footballLeagues.filter(item => item.continent === group).map(item => (
                <Link key={item.id} href={hrefFor(group.toLowerCase(), item.id)} aria-current={league === item.id ? "true" : undefined} className={`flex min-h-14 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${league === item.id ? "border-emerald-600 bg-emerald-50 text-[#075E43] dark:border-emerald-500 dark:bg-emerald-950 dark:text-emerald-200" : "border-slate-200 hover:border-emerald-600 dark:border-slate-700 dark:hover:border-emerald-500"}`}>
                  <span className="min-w-0"><span className="block font-semibold">{item.name}</span><span className="muted block text-xs">{item.country}</span></span><ArrowUpRight size={14} className="shrink-0" />
                </Link>
              ))}
            </nav>
          </div>
        ))}
      </div>
      {league === "england-premier-league" && <div className="mt-5 border-t border-slate-200 pt-5 dark:border-slate-700">
        <nav aria-label="Premier League question types" className="mb-4 flex flex-wrap gap-2">
          {[["", "All Premier League questions"], ["matches", "Match markets"], ["season", "Season question"]].map(([view, label]) => <Link key={label} href={hrefFor("europe", league, view)} aria-current={footballView === view ? "true" : undefined} className={footballView === view ? "btn-primary" : "btn-outline"}>{label}</Link>)}
        </nav>
        <p className="mb-3 text-sm font-semibold">Matchweek 15 · 12–14 December 2026 · 10 sourced fixtures</p>
        <FixtureSourceNote />
      </div>}
      <p className="muted mt-5 text-xs leading-relaxed" role="status">
        {selected ? `${selected.name} · ${selected.country} · season ${selected.season}. ` : ""}
        League identities are real. Season questions and their dates are illustrative; Premier League match kickoffs use a checked static schedule. All probabilities are illustrative. No live fixtures, results, standings or odds feed is connected.
      </p>
    </section>
  );
}
