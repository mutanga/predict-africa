import { useEffect, useState } from "react";
import {
  getPremierLeagueFixtureByMarketId,
  isFixtureForecastOpen,
  premierLeagueFixtureSnapshot,
} from "@shared/premierLeagueFixtures";

export function formatFixtureUtc(kickoffUtc: string): string {
  return `${new Date(kickoffUtc).toLocaleString("en-GB", {
    dateStyle: "medium", timeStyle: "short", timeZone: "UTC",
  })} UTC`;
}

/** Both the viewer's local time and an unambiguous UTC reference. */
export function FixtureKickoff({ kickoffUtc }: { kickoffUtc: string }) {
  const kickoff = new Date(kickoffUtc);
  return (
    <span className="block">
      <span className="block">Scheduled kickoff: <time dateTime={kickoffUtc}>{formatFixtureUtc(kickoffUtc)}</time></span>
      <span className="mt-1 block">Your time: {kickoff.toLocaleString(undefined, {
        year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", timeZoneName: "short",
      })}</span>
    </span>
  );
}

export function FixtureSourceNote() {
  return (
    <div className="muted text-sm leading-relaxed">
      <p>Fixture snapshot checked {new Date(premierLeagueFixtureSnapshot.checkedAt).toLocaleDateString("en-GB", {
        day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
      })}. Dates and times are sourced, but subject to change. This is a static import, not a live fixture, result or odds feed.</p>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
        <a href={premierLeagueFixtureSnapshot.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#007A50] underline underline-offset-4 dark:text-emerald-300">Official Premier League schedule</a>
        <a href={premierLeagueFixtureSnapshot.crossCheckUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#007A50] underline underline-offset-4 dark:text-emerald-300">Football Web Pages cross-check</a>
      </p>
    </div>
  );
}

/** Refresh at kickoff, and when returning to a suspended browser tab. Server time is authoritative. */
export function useFixtureForecastOpen(marketId: string): boolean {
  const [now, setNow] = useState(Date.now);
  const kickoffUtc = getPremierLeagueFixtureByMarketId(marketId)?.kickoffUtc;
  useEffect(() => {
    if (!kickoffUtc) return;
    const refresh = () => setNow(Date.now());
    const remaining = Date.parse(kickoffUtc) - Date.now();
    const timer = remaining > 0 ? window.setTimeout(refresh, Math.min(remaining + 1, 2_147_483_647)) : undefined;
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [kickoffUtc, now]);
  return isFixtureForecastOpen(marketId, now);
}
