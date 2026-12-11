import { useEffect, useId, useState } from "react";
import { Link } from "wouter";
import {
  ArrowDownRight,
  ArrowUpRight,
  Bookmark,
  CalendarDays,
} from "lucide-react";
import type { DemoMarket } from "@/lib/demoMarkets";
import { getFootballLeague } from "@shared/footballLeagues";
import { getCommodity } from "@shared/commodities";
import { getPremierLeagueFixtureByMarketId, premierLeagueFixtureSnapshot } from "@shared/premierLeagueFixtures";
import { FixtureKickoff, useFixtureForecastOpen } from "./PremierLeagueFixture";

export const BOOKMARK_STORAGE_KEY = "predict-demo-bookmarks";

export function readBookmarks(): string[] {
  try {
    const value: unknown = JSON.parse(
      localStorage.getItem(BOOKMARK_STORAGE_KEY) || "[]"
    );
    return Array.isArray(value)
      ? value.filter((v): v is string => typeof v === "string")
      : [];
  } catch {
    return [];
  }
}

export function ProbabilityChart({
  history,
  className = "",
  label = "Illustrative YES probability history",
  large = false,
}: {
  history: number[];
  className?: string;
  label?: string;
  large?: boolean;
}) {
  const titleId = useId();
  const width = 400;
  const height = large ? 190 : 58;
  const pad = 8;
  const values = history.length ? history : [50, 50];
  const points = values
    .map(
      (value, index) =>
        `${pad + (index * (width - pad * 2)) / Math.max(values.length - 1, 1)},${pad + ((100 - Math.min(100, Math.max(0, value))) / 100) * (height - pad * 2)}`
    )
    .join(" ");
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={`w-full ${className}`}
      role="img"
      aria-labelledby={titleId}
      preserveAspectRatio="none"
    >
      <title id={titleId}>
        {`${label}: ${values.join(", ")} percent. Demonstration data, not live activity.`}
      </title>
      {[25, 50, 75].map(p => (
        <line
          key={p}
          x1={pad}
          x2={width - pad}
          y1={pad + (p / 100) * (height - pad * 2)}
          y2={pad + (p / 100) * (height - pad * 2)}
          stroke="currentColor"
          className="text-slate-200 dark:text-slate-700"
          strokeDasharray="3 5"
        />
      ))}
      <polyline
        points={points}
        fill="none"
        stroke="#00B878"
        strokeWidth={large ? 3 : 2.5}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
export const Sparkline = ProbabilityChart;

export function MarketCard({
  market,
  className = "",
}: {
  market: DemoMarket;
  className?: string;
}) {
  const fixture = getPremierLeagueFixtureByMarketId(market.id);
  const fixtureOpen = useFixtureForecastOpen(market.id);
  const [saved, setSaved] = useState(() => readBookmarks().includes(market.id));
  const [notice, setNotice] = useState("");
  const [lowBandwidth, setLowBandwidth] = useState(() => {
    try {
      return localStorage.getItem("predict-low-bandwidth") === "true";
    } catch {
      return false;
    }
  });
  useEffect(() => {
    const refresh = () => {
      setSaved(readBookmarks().includes(market.id));
      try {
        setLowBandwidth(
          localStorage.getItem("predict-low-bandwidth") === "true"
        );
      } catch {
        /* Device storage is optional. */
      }
    };
    window.addEventListener("storage", refresh);
    window.addEventListener("predict-bookmarks-changed", refresh);
    window.addEventListener("predict-settings-changed", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("predict-bookmarks-changed", refresh);
      window.removeEventListener("predict-settings-changed", refresh);
    };
  }, [market.id]);
  const toggleBookmark = () => {
    const bookmarks = readBookmarks();
    const next = bookmarks.includes(market.id)
      ? bookmarks.filter(id => id !== market.id)
      : [...bookmarks, market.id];
    try {
      localStorage.setItem(BOOKMARK_STORAGE_KEY, JSON.stringify(next));
      setSaved(next.includes(market.id));
      setNotice(
        next.includes(market.id) ? "Saved on this device." : "Bookmark removed."
      );
      window.dispatchEvent(new Event("predict-bookmarks-changed"));
    } catch {
      setNotice(
        "Your browser could not save this bookmark. Allow device storage and try again."
      );
    }
  };
  return (
    <article
      className={`market-card flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-[#0D2035] ${className}`}
    >
      <div className="mb-3 flex items-start gap-3">
        {market.image && !lowBandwidth && (
          <img
            src={market.image}
            alt=""
            loading="lazy"
            decoding="async"
            width={48}
            height={48}
            className="h-12 w-12 shrink-0 rounded-lg object-cover"
          />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-[#007A50] dark:text-emerald-300">
            {market.category}{" "}
            <span className="text-slate-400" aria-hidden="true">
              ·
            </span>{" "}
            <span className="text-slate-600 dark:text-slate-300">
              {market.country}
            </span>
          </p>
          <p className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
            Demonstration · draft question
          </p>
          {fixture && <p className="mt-1 text-xs font-semibold text-[#007A50] dark:text-emerald-300">Match practice · Matchweek {premierLeagueFixtureSnapshot.matchweek}</p>}
          {market.leagueId && <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{getFootballLeague(market.leagueId)?.name} · {market.season}</p>}
          {market.commodityId && <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{getCommodity(market.commodityId)?.name} · {getCommodity(market.commodityId)?.measure === "production" ? "Production outlook" : "Price benchmark outlook"}</p>}
        </div>
        <button
          type="button"
          onClick={toggleBookmark}
          aria-pressed={saved}
          aria-label={`${saved ? "Remove bookmark for" : "Bookmark"} ${market.title}`}
          className="-mr-1 -mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 dark:hover:bg-slate-800"
        >
          <Bookmark size={17} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <h3 className="mb-4 min-h-[3.3rem] text-base font-semibold leading-snug text-[#071426] dark:text-white">
        <Link
          href={`/markets/${market.id}`}
          className="hover:underline focus-visible:outline-2 focus-visible:outline-emerald-600"
        >
          {market.title}
        </Link>
      </h3>
      <div className="flex items-end justify-between gap-2">
        <div>
          <span className="font-mono text-3xl font-semibold tabular-nums text-[#071426] dark:text-white">
            {market.probability}%
          </span>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Illustrative YES probability
          </p>
        </div>
        <span
          className={`flex items-center gap-1 text-xs font-medium ${market.change >= 0 ? "text-[#007A50] dark:text-emerald-300" : "text-[#AD3643] dark:text-rose-300"}`}
        >
          {market.change >= 0 ? (
            <ArrowUpRight size={14} />
          ) : (
            <ArrowDownRight size={14} />
          )}
          {market.change > 0 ? "+" : ""}
          {market.change} pp{" "}
          <span className="sr-only">illustrative change</span>
        </span>
      </div>
      <div className="my-3">
        <ProbabilityChart history={market.history} />
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm font-semibold tabular-nums">
        <Link
          href={`/markets/${market.id}?outcome=yes`}
          className="rounded-md bg-emerald-50 px-3 py-2 text-center text-[#007A50] hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300"
        >
          YES {market.probability}%
        </Link>
        <Link
          href={`/markets/${market.id}?outcome=no`}
          className="rounded-md bg-rose-50 px-3 py-2 text-center text-[#AD3643] hover:bg-rose-100 dark:bg-rose-950 dark:text-rose-300"
        >
          NO {100 - market.probability}%
        </Link>
      </div>
      <div className="mt-4 border-t border-slate-100 pt-3 text-[11px] text-slate-500 dark:border-slate-700 dark:text-slate-400">
        {fixture ? <><FixtureKickoff kickoffUtc={fixture.kickoffUtc} /><p className="mt-1">{fixtureOpen ? "Forecasts close at scheduled kickoff" : "Forecasting closed · scheduled kickoff passed"}</p><p className="mt-1">Sourced fixture · static snapshot, subject to change</p></> : <p className="flex items-center gap-1">
          <CalendarDays size={12} />
          Draft close:{" "}
          {new Date(`${market.closes}T00:00:00Z`).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC",
          })}
        </p>}
        <p className="mt-1">Participants & discussion: unavailable</p>
      </div>
      <span
        className={
          notice
            ? "mt-2 text-[11px] text-slate-600 dark:text-slate-300"
            : "sr-only"
        }
        aria-live="polite"
      >
        {notice}
      </span>
    </article>
  );
}
export default MarketCard;
