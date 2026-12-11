import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { Link, useLocation, useRoute, useSearch } from "wouter";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  FileText,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import {
  demoMarkets,
  demoCategories,
  demoCountries,
  getDemoMarket,
  type DemoMarket,
} from "@/lib/demoMarkets";
import {
  MarketCard,
  ProbabilityChart,
  BOOKMARK_STORAGE_KEY,
  readBookmarks,
} from "@/components/MarketCard";

import { FootballLeagueBrowser } from "@/components/FootballLeagueBrowser";
import { filterDemoMarkets } from "@/lib/marketFilters";
import { getFootballLeague } from "@shared/footballLeagues";
import { CommodityBrowser } from "@/components/CommodityBrowser";
import { getCommodity, getCommodityGroup } from "@shared/commodities";
import { getPremierLeagueFixtureByMarketId, isFixtureForecastOpen } from "@shared/premierLeagueFixtures";
import { FixtureKickoff, FixtureSourceNote, formatFixtureUtc, useFixtureForecastOpen } from "@/components/PremierLeagueFixture";

const panel =
  "rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-[#0D2035]";
const field =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#071426] focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 dark:border-slate-600 dark:bg-[#071426] dark:text-white";
const labelStyle = "mb-2 block text-sm font-semibold";

function PageIntro({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <header className="mb-8 max-w-3xl">
      <p className="eyebrow mb-3">{eyebrow}</p>
      <h1 className="section-title mb-4">{title}</h1>
      <div className="muted text-base leading-relaxed">{children}</div>
    </header>
  );
}
function ErrorState({
  message,
  retry,
}: {
  message: string;
  retry?: () => void;
}) {
  return (
    <div
      className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-[#AD3643] dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200"
      role="alert"
    >
      <p>{message}</p>
      {retry && (
        <button
          type="button"
          onClick={retry}
          className="mt-3 font-semibold underline underline-offset-4"
        >
          Try again
        </button>
      )}
    </div>
  );
}
function EmptyState({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className={`${panel} py-12 text-center`}>
      <h2 className="text-xl font-semibold">{title}</h2>
      <div className="muted mx-auto mt-3 max-w-xl text-sm leading-relaxed">
        {children}
      </div>
    </div>
  );
}
function PracticeNote() {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm leading-relaxed text-[#075E43] dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
      <ShieldCheck size={19} className="mt-0.5 shrink-0" />
      <p>
        <strong>Practice mode only.</strong> Predict Points (PP) are free,
        non-purchasable, non-transferable and non-redeemable. They have no
        monetary value. Demonstration forecasts are learning exercises, not
        published markets or cash wagers.
      </p>
    </div>
  );
}
function SignInPrompt({
  title = "Your forecasting journey starts here",
}: {
  title?: string;
}) {
  return (
    <EmptyState title={title}>
      <p>
        Sign in to access your own Predict Points, forecasts and learning
        history. Registered users receive an initial allocation of 10,000 PP
        from the server.
      </p>
      <Link href="/login" className="btn-primary mt-6 inline-flex">
        Sign in or get started <ArrowRight size={16} />
      </Link>
    </EmptyState>
  );
}

export function MarketExplorer() {
  const search = useSearch();
  const [, navigate] = useLocation();
  const [, categoryRoute] = useRoute("/categories/:slug");
  const [, countryRoute] = useRoute("/countries/:slug");
  const query = new URLSearchParams(search);
  const league = (query.get("league") || "").toLowerCase();
  const continent = (query.get("continent") || "").toLowerCase();
  const footballView = (query.get("footballView") || "").toLowerCase();
  const commodity = (query.get("commodity") || "").toLowerCase();
  const commodityGroup = (query.get("commodityGroup") || "").toLowerCase();
  const categorySelection = query.get("category") || categoryRoute?.slug?.replace(/-/g, " ") || (commodity || commodityGroup ? "commodities" : league || continent || footballView ? "football" : "all");
  const category = categorySelection.toLowerCase() === "global" ? "all" : categorySelection;
  const country =
    query.get("country") || query.get("region") || countryRoute?.slug?.replace(/-/g, " ") || (categorySelection.toLowerCase() === "global" ? "Global" : "all");
  const text = query.get("q") || "";
  const tab = query.get("tab") === "legacy" ? "legacy" : "demo";
  const requestedSort =
    query.get("sort") || (tab === "legacy" ? "title" : "probability");
  const allowedSorts =
    tab === "legacy"
      ? ["title", "closing"]
      : ["probability", "closing", "title", "change"];
  const sort = allowedSorts.includes(requestedSort)
    ? requestedSort
    : allowedSorts[0];
  const savedOnly = query.get("saved") === "true";
  const [saved, setSaved] = useState(readBookmarks);
  useEffect(() => {
    const update = () => setSaved(readBookmarks());
    window.addEventListener("predict-bookmarks-changed", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("predict-bookmarks-changed", update);
      window.removeEventListener("storage", update);
    };
  }, []);
  const legacy = trpc.markets.list.useQuery(undefined, {
    enabled: tab === "legacy",
    retry: false,
    refetchOnWindowFocus: false,
  });
  const updateQuery = (key: string, value: string) => {
    const next = new URLSearchParams(search);
    if (key === "country") next.delete("region");
    if ((key === "category" && value !== "football") || (key === "tab" && value === "legacy")) {
      next.delete("league");
      next.delete("continent");
      next.delete("footballView");
    }
    if ((key === "category" && value !== "commodities") || (key === "tab" && value === "legacy")) {
      next.delete("commodity");
      next.delete("commodityGroup");
    }
    if (categoryRoute?.slug && !next.has("category"))
      next.set("category", category);
    if (countryRoute?.slug && !next.has("country"))
      next.set("country", country);
    if (!value || value === "all") next.delete(key);
    else next.set(key, value);
    navigate(`/markets${next.toString() ? `?${next.toString()}` : ""}`);
  };
  const filtered = useMemo(() => filterDemoMarkets(demoMarkets, {
    category, country, text, sort, savedOnly, saved, league, continent, footballView, commodity, commodityGroup,
  }), [category, country, text, sort, savedOnly, saved, league, continent, footballView, commodity, commodityGroup]);
  const legacyFiltered = (legacy.data || [])
    .filter(
      m =>
        (category === "all" ||
          m.category.toLowerCase() === category.toLowerCase()) &&
        (country === "all" ||
          (m.region || "").toLowerCase().includes(country.toLowerCase())) &&
        (!text ||
          `${m.title} ${m.description} ${m.category} ${m.region || ""}`
            .toLowerCase()
            .includes(text.toLowerCase()))
    )
    .sort((a, b) =>
      sort === "closing"
        ? new Date(a.resolutionDate).getTime() -
          new Date(b.resolutionDate).getTime()
        : a.title.localeCompare(b.title)
    );
  const categories =
    tab === "legacy"
      ? Array.from(new Set((legacy.data || []).map(m => m.category))).sort()
      : demoCategories;
  const countries =
    tab === "legacy"
      ? Array.from(
          new Set(
            (legacy.data || [])
              .map(m => m.region)
              .filter((v): v is string => !!v)
          )
        ).sort()
      : Array.from(new Set([...demoCountries,"Southern Africa","East Africa","West Africa","Central Africa","North Africa","Europe"]));
  return (
    <div className="phase-container py-10 md:py-14">
      <PageIntro
        eyebrow={category.toLowerCase() === "football" ? "Football forecasting" : category.toLowerCase() === "commodities" ? "Commodity forecasting" : "The forecasting network"}
        title={category.toLowerCase() === "football" ? "The world's game. Your perspective." : category.toLowerCase() === "commodities" ? "The resources shaping tomorrow." : "Explore what happens next."}
      >
        <p>
          {category.toLowerCase() === "football" ? "Explore African and European domestic leagues, plus international football. Build your own forecast with free Predict Points — never real-money wagers." : category.toLowerCase() === "commodities" ? "Explore questions about metals, energy and agricultural products, from copper and uranium to wheat and cocoa. Practise forecasting price benchmarks and production with free Predict Points." : "Questions that connect economies, communities and possible futures. Discover illustrative forecasts, then practise forming your own view."}
        </p>
      </PageIntro>
      {requestedSort === "active" && <p className="muted text-sm mb-6" role="status">Activity rankings are not available yet. These demonstration questions are sorted by illustrative probability, not participation or volume.</p>}
      <div
        className="mb-6 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4 dark:border-slate-700"
        aria-label="Market catalog"
      >
        <button
          type="button"
          aria-pressed={tab === "demo"}
          onClick={() => updateQuery("tab", "demo")}
          className={tab === "demo" ? "btn-primary" : "btn-outline"}
        >
          Demonstration markets
        </button>
        <button
          type="button"
          aria-pressed={tab === "legacy"}
          onClick={() => updateQuery("tab", "legacy")}
          className={tab === "legacy" ? "btn-primary" : "btn-outline"}
        >
          Legacy catalog
        </button>
        <span className="muted ml-auto text-xs">
          {tab === "demo"
            ? "Illustrative probabilities · static data, not live"
            : "Existing database records · not a verified live feed"}
        </span>
      </div>
      <div className="mb-6 grid gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr] dark:border-slate-700 dark:bg-[#0D2035]">
        <label>
          <span className={labelStyle}>Search questions</span>
          <div className="relative">
            <Search
              size={16}
              className="absolute left-3 top-3.5 text-slate-400"
            />
            <input
              type="search"
              value={text}
              onChange={e => updateQuery("q", e.target.value)}
              placeholder="Economy, energy, football…"
              className={`${field} pl-9`}
            />
          </div>
        </label>
        <label>
          <span className={labelStyle}>Category</span>
          <select
            value={category.toLowerCase()}
            onChange={e => updateQuery("category", e.target.value)}
            className={field}
          >
            <option value="all">All categories</option>
            {!categories.some(
              c => c.toLowerCase() === category.toLowerCase()
            ) &&
              category !== "all" && (
                <option value={category.toLowerCase()}>{category}</option>
              )}
            {categories.map(c => (
              <option key={c} value={c.toLowerCase()}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className={labelStyle}>
            {tab === "legacy" ? "Region" : "Country or region"}
          </span>
          <select
            value={country.toLowerCase()}
            onChange={e => updateQuery("country", e.target.value)}
            className={field}
          >
            <option value="all">All locations</option>
            {!countries.some(c => c.toLowerCase() === country.toLowerCase()) &&
              country !== "all" &&
              ![
                "Southern Africa",
                "East Africa",
                "West Africa",
                "Pan-African",
              ].some(c => c.toLowerCase() === country.toLowerCase()) && (
                <option value={country.toLowerCase()}>{country}</option>
              )}
            {countries.map(c => (
              <option key={c} value={c.toLowerCase()}>
                {c}
              </option>
            ))}
            {tab === "demo" &&
              [
                "Pan-African",
              ].filter(c=>!countries.includes(c)).map(c => (
                <option key={c} value={c.toLowerCase()}>
                  {c}
                </option>
              ))}
          </select>
        </label>
        <label>
          <span className={labelStyle}>Sort by</span>
          <select
            value={sort}
            onChange={e => updateQuery("sort", e.target.value)}
            className={field}
          >
            {tab === "demo" && (
              <option value="probability">Illustrative probability</option>
            )}
            <option value="closing">
              {tab === "demo" ? "Forecast cutoff / kickoff" : "Resolution date"}
            </option>
            <option value="title">Question A–Z</option>
            {tab === "demo" && (
              <option value="change">Illustrative movement</option>
            )}
          </select>
        </label>
      </div>
      {tab === "demo" && category.toLowerCase() === "football" && (
        <FootballLeagueBrowser continent={continent} league={league} search={search} />
      )}
      {tab === "demo" && category.toLowerCase() === "commodities" && <CommodityBrowser commodity={commodity} group={commodityGroup} search={search} />}
      {tab === "legacy" && (league || continent) && <p className="muted mb-6 text-sm">League filters apply only to demonstration markets. Legacy records do not have verified league metadata.</p>}
      {tab === "legacy" && (commodity || commodityGroup) && <p className="muted mb-6 text-sm">Commodity product filters apply only to demonstrations. Legacy records do not have verified product metadata.</p>}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="muted" role="status" aria-live="polite">
          {tab === "demo"
            ? `${filtered.length} demonstration question${filtered.length === 1 ? "" : "s"}`
            : legacy.isLoading
              ? "Loading legacy catalog…"
              : `${legacyFiltered.length} legacy records`}
        </p>
        <div className="flex items-center gap-4">
          {tab === "demo" && (
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={savedOnly}
                onChange={e =>
                  updateQuery("saved", e.target.checked ? "true" : "")
                }
                className="accent-emerald-600"
              />
              Saved on this device
            </label>
          )}
          <button
            type="button"
            onClick={() =>
              navigate(`/markets${tab === "legacy" ? "?tab=legacy" : ""}`)
            }
            className="font-semibold text-[#007A50] underline underline-offset-4 dark:text-emerald-300"
          >
            Reset filters
          </button>
        </div>
      </div>
      {tab === "demo" ? (
        <>
          <div className="mb-6">
            <PracticeNote />
          </div>
          {filtered.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map(m => (
                <MarketCard key={m.id} market={m} />
              ))}
            </div>
          ) : (
            <EmptyState title="No matching demonstration questions">
              <p>
                Try a different category, location, league, commodity or search. Device bookmarks
                do not sync across accounts.
              </p>
            </EmptyState>
          )}
        </>
      ) : (
        <>
          <p className="muted mb-6 text-sm">
            This catalog preserves access to existing records and their original
            detail pages. Status labels come from the database; they do not
            certify current activity, approved resolution rules or available
            real-money trading. No legacy balances are converted into PP.
          </p>
          {legacy.isLoading ? (
            <p className={`${panel} muted`} role="status">
              Loading existing market records…
            </p>
          ) : legacy.error ? (
            <ErrorState
              message="The legacy catalog could not be loaded. Demonstration markets remain available."
              retry={() => {
                void legacy.refetch();
              }}
            />
          ) : legacyFiltered.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {legacyFiltered.map(m => (
                <article key={m.id} className={panel}>
                  <div className="muted mb-3 flex justify-between gap-2 text-xs">
                    <span className="capitalize">
                      {m.category} · {m.region || "Location not specified"}
                    </span>
                    <span>Legacy · {m.status}</span>
                  </div>
                  <h2 className="mb-3 text-lg font-semibold">
                    <Link href={`/market/${m.id}`} className="hover:underline">
                      {m.title}
                    </Link>
                  </h2>
                  <p className="muted mb-5 line-clamp-3 text-sm">
                    {m.description}
                  </p>
                  <p className="muted mb-4 text-xs">
                    Recorded resolution date:{" "}
                    {new Date(m.resolutionDate).toLocaleDateString("en-GB")}
                  </p>
                  <Link
                    href={`/market/${m.id}`}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#007A50] dark:text-emerald-300"
                  >
                    Open legacy detail <ArrowRight size={14} />
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState title="No legacy records match">
              <p>
                The database returned no matching records. Explore the clearly
                labelled demonstration catalog instead.
              </p>
            </EmptyState>
          )}
        </>
      )}
    </div>
  );
}

function ForecastPanel({ market }: { market: DemoMarket }) {
  const search = useSearch();
  const fixture = getPremierLeagueFixtureByMarketId(market.id);
  const fixtureOpen = useFixtureForecastOpen(market.id);
  const auth = trpc.auth.me.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });
  const balance = trpc.points.balance.useQuery(undefined, {
    enabled: !!auth.data,
    retry: false,
  });
  const utils = trpc.useUtils();
  const [outcome, setOutcome] = useState<"yes" | "no">(() =>
    new URLSearchParams(search).get("outcome") === "no" ? "no" : "yes"
  );
  const [probability, setProbability] = useState(50);
  const [stake, setStake] = useState("100");
  const [validation, setValidation] = useState("");
  const [success, setSuccess] = useState(false);
  const predict = trpc.points.predict.useMutation({
    onSuccess: () => {
      setSuccess(true);
      void utils.points.balance.invalidate();
      void utils.points.history.invalidate();
      void utils.points.predictions.invalidate();
    },
  });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidation("");
    setSuccess(false);
    predict.reset();
    if (!isFixtureForecastOpen(market.id)) {
      setValidation("Forecasting is closed. The stored scheduled kickoff has passed; no new forecast can be recorded.");
      return;
    }
    const amount = Number(stake);
    if (!Number.isInteger(amount) || amount < 1 || amount > 1000) {
      setValidation("Enter a whole-number stake between 1 and 1,000 PP.");
      return;
    }
    if (balance.data && amount > balance.data.amount) {
      setValidation("Your stake exceeds your available Predict Points.");
      return;
    }
    predict.mutate({
      marketId: market.id,
      outcome,
      stake: amount,
      probability,
    });
  };
  return (
    <aside className={panel}>
      <p className="eyebrow mb-3">A learning exercise</p>
      <h2 className="mb-2 text-xl font-semibold">Make your own forecast</h2>
      <p className="muted mb-6 text-sm">
        Express your view. Your forecast is recorded privately in your practice
        portfolio; it does not change the demonstration chart or imply crowd
        consensus.
      </p>
      {fixture && <p className="muted mb-5 text-sm leading-relaxed"><strong>YES:</strong> {fixture.home} wins. <strong>NO:</strong> a draw or {fixture.away} wins. Regulation time plus stoppage time only.</p>}
      {!fixtureOpen ? <div role="status" className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200"><h3 className="font-semibold">Forecasting closed</h3><p className="mt-2">The stored scheduled kickoff has passed. New forecasts are disabled; this does not mean a result has been verified or the question settled.</p><Link href="/markets?category=football&league=england-premier-league&footballView=matches" className="mt-3 inline-flex underline underline-offset-4">Browse Premier League matches</Link></div> : auth.isLoading ? (
        <p role="status" className="muted">
          Checking your session…
        </p>
      ) : auth.error ? (
        <ErrorState
          message="Your session could not be checked."
          retry={() => {
            void auth.refetch();
          }}
        />
      ) : !auth.data ? (
        <>
          <p className="muted text-sm">
            Sign in to record a forecast using non-redeemable PP.
          </p>
          <Link href="/login" className="btn-primary mt-5 inline-flex">
            Sign in to practise <ArrowRight size={16} />
          </Link>
        </>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <p className="muted text-sm">
            Available:{" "}
            {balance.isLoading
              ? "Loading…"
              : balance.data
                ? `${balance.data.amount.toLocaleString("en-GB")} PP`
                : "Unavailable"}
          </p>
          {balance.error && (
            <ErrorState
              message="Your PP balance is unavailable. Please retry before forecasting."
              retry={() => {
                void balance.refetch();
              }}
            />
          )}
          <fieldset>
            <legend className={labelStyle}>Your chosen outcome</legend>
            <div className="grid grid-cols-2 gap-3">
              {(["yes", "no"] as const).map(value => (
                <label
                  key={value}
                  className={`flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-3 font-semibold ${value === "yes" ? "border-emerald-200 bg-emerald-50 text-[#007A50] dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300" : "border-rose-200 bg-rose-50 text-[#AD3643] dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300"}`}
                >
                  <input
                    type="radio"
                    name="outcome"
                    value={value}
                    checked={outcome === value}
                    onChange={() => {
                      setOutcome(value);
                      setSuccess(false);
                    }}
                    className="accent-emerald-600"
                  />
                  {value.toUpperCase()}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="block">
            <span className={`${labelStyle} flex justify-between gap-2`}>
              Your probability of YES{" "}
              <span className="font-mono">{probability}%</span>
            </span>
            <input
              type="range"
              min={1}
              max={99}
              step={1}
              value={probability}
              onChange={e => {
                setProbability(Number(e.target.value));
                setSuccess(false);
              }}
              className="w-full accent-emerald-600"
            />
            <span className="muted text-xs">
              This is your judgement, not an AI estimate.
            </span>
          </label>
          <label className="block">
            <span className={labelStyle}>Practice stake (PP)</span>
            <input
              type="number"
              required
              min={1}
              step={1}
              max={Math.min(balance.data?.amount ?? 1000, 1000)}
              value={stake}
              onChange={e => {
                setStake(e.target.value);
                setSuccess(false);
              }}
              className={field}
            />
            <span className="muted mt-2 block text-xs">
              Maximum 1,000 PP per forecast. Points are deducted by the server
              when your forecast is accepted. No cash value or guaranteed
              return.
            </span>
          </label>
          {validation && <ErrorState message={validation} />}
          {predict.error && (
            <ErrorState
              message={
                predict.error.message ||
                "The forecast could not be saved. No success has been confirmed."
              }
            />
          )}
          {success && (
            <div
              className="rounded-lg bg-emerald-50 p-4 text-sm text-[#075E43] dark:bg-emerald-950 dark:text-emerald-200"
              role="status"
            >
              <p className="flex items-center gap-2 font-semibold">
                <CheckCircle2 size={17} />
                Practice forecast recorded
              </p>
              <p className="mt-2">
                The illustration remains unchanged.{" "}
                <Link href="/portfolio" className="underline">
                  View your forecast history.
                </Link>
              </p>
            </div>
          )}
          <button
            type="submit"
            className="btn-primary w-full justify-center"
            disabled={
              !fixtureOpen || predict.isPending || balance.isLoading || !balance.data || success
            }
          >
            {predict.isPending
              ? "Recording forecast…"
              : success
                ? "Forecast recorded"
                : "Record practice forecast"}
          </button>
        </form>
      )}
      <p className="muted mt-6 border-t border-slate-200 pt-4 text-xs leading-relaxed dark:border-slate-700">
        This is a draft demonstration, not an active published market. No
        automatic real-event settlement or performance ranking is promised.
      </p>
    </aside>
  );
}

export function DemoMarketDetail() {
  const [, params] = useRoute("/markets/:slug");
  const market = params?.slug ? getDemoMarket(params.slug) : undefined;
  if (!market)
    return (
      <div className="phase-container py-14">
        <EmptyState title="Demonstration question not found">
          <p>
            This URL does not identify one of our demonstration questions. No
            substitute question has been selected.
          </p>
          <Link href="/markets" className="btn-primary mt-6 inline-flex">
            Explore demonstration markets
          </Link>
        </EmptyState>
      </div>
    );
  const fixture = getPremierLeagueFixtureByMarketId(market.id);
  return (
    <div className="phase-container py-10 md:py-14">
      <Link
        href="/markets"
        className="muted mb-7 inline-flex items-center gap-1 text-sm hover:underline"
      >
        <ChevronLeft size={16} />
        All markets
      </Link>
      <div className="mb-7 flex flex-wrap gap-3 text-xs font-semibold">
        <span className="text-[#007A50] dark:text-emerald-300">
          {market.category}
        </span>
        <span className="muted">
          {market.country} · {market.region}
        </span>
        {market.leagueId && <Link href={`/markets?category=football&league=${market.leagueId}${fixture ? "&footballView=matches" : ""}`} className="text-[#007A50] underline underline-offset-4 dark:text-emerald-300">{getFootballLeague(market.leagueId)?.name} · {fixture ? "season" : "draft season"} {market.season}</Link>}
        {market.commodityId && <Link href={`/markets?category=commodities&commodity=${market.commodityId}`} className="text-[#007A50] underline underline-offset-4 dark:text-emerald-300">{getCommodity(market.commodityId)?.name} · {getCommodityGroup(getCommodity(market.commodityId)?.group || "")?.name}</Link>}
        <span className="rounded bg-amber-50 px-2 py-0.5 text-amber-800 dark:bg-amber-950 dark:text-amber-200">
          Draft demonstration · not published
        </span>
      </div>
      <h1 className="section-title mb-7 max-w-4xl">{market.title}</h1>
      <div className="mb-8">
        <PracticeNote />
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(320px,1fr)]">
        <div className="space-y-6">
          {fixture && <section className={panel} aria-label="Sourced match details"><h2 className="mb-4 text-xl font-semibold">{fixture.home} v {fixture.away}</h2><div className="mb-4 text-sm"><FixtureKickoff kickoffUtc={fixture.kickoffUtc} /></div><FixtureSourceNote /><p className="muted mt-4 text-sm">Forecasting closes at the stored scheduled kickoff. Changes or postponements require a reviewed catalog update; no automatic rescheduling or settlement is connected.</p></section>}
          <section
            className={panel}
            aria-label="Illustrative probability chart"
          >
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="muted mb-2 text-sm">
                  Illustrative YES probability
                </p>
                <p className="font-mono text-5xl font-semibold tabular-nums text-[#007A50] dark:text-emerald-300">
                  {market.probability}%
                </p>
              </div>
              <p className="muted text-sm">
                NO {100 - market.probability}% · {market.change > 0 ? "+" : ""}
                {market.change} pp example movement
              </p>
            </div>
            <ProbabilityChart history={market.history} large className="h-48" />
            <div className="muted mt-4 flex justify-between gap-4 text-xs">
              <span>Earlier illustrative observations</span>
              <span>Latest illustrative observation</span>
            </div>
            <p className="muted mt-5 text-xs leading-relaxed">
              A fixed, deterministic chart for design and learning. It is not
              observed market activity, a consensus forecast, or model output.
              Participants and discussions are unavailable.
            </p>
          </section>
          <section className={panel}>
            <h2 className="mb-4 text-xl font-semibold">
              Draft resolution framework
            </h2>
            <p className="mb-5 text-sm leading-relaxed">{market.criteria}</p>
            <div className="border-t border-slate-200 pt-4 dark:border-slate-700">
              <h3 className="mb-2 text-sm font-semibold">
                {fixture ? "Schedule provenance and draft evidence source" : "Proposed evidence source"}
              </h3>
              <p className="muted text-sm leading-relaxed [overflow-wrap:anywhere]">{market.source}</p>
            </div>
            {fixture ? <p className="muted mt-5 text-sm">Forecast cutoff: {formatFixtureUtc(fixture.kickoffUtc)}. New forecasts are rejected at or after this instant. No result or settlement is implied.</p> : <p className="muted mt-5 text-sm">
              Draft forecast cutoff:{" "}
              {new Date(`${market.closes}T23:59:59Z`).toLocaleDateString(
                "en-GB",
                { dateStyle: "long", timeZone: "UTC" }
              )}
              , 23:59 UTC. Reporting and resolution may occur later; a final
              publication deadline is not defined.
            </p>}
            <Link
              href="/legal"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#007A50] dark:text-emerald-300"
            >
              Read our Phase 1 transparency notes <ArrowRight size={15} />
            </Link>
          </section>
        </div>
        <ForecastPanel key={market.id} market={market} />
      </div>
    </div>
  );
}

const foundations: Record<
  string,
  { eyebrow: string; title: string; intro: string; features: string[] }
> = {
  discover: {
    eyebrow: "Connect the signals",
    title: "Discover a wider perspective.",
    intro:
      "Explore questions by theme and geography. The current discovery experience uses clearly labelled demonstration data, not verified trends or a real-time activity feed.",
    features: [
      "Explore questions about African economies and the world",
      "Compare topics without treating example probabilities as evidence",
      "Save interesting questions on your device",
    ],
  },
  intelligence: {
    eyebrow: "Africa intelligence",
    title: "What does Africa think?",
    intro:
      "A foundation for country and regional forecasting intelligence. Country-level participation and probability estimates will require sufficient, genuine data before they are shown.",
    features: [
      "Country and regional research views are planned",
      "Insufficient data must never be mistaken for low activity",
      "Platform participants are not representative of a country's population",
    ],
  },
  community: {
    eyebrow: "Collective intelligence",
    title: "Better questions. Stronger reasoning.",
    intro:
      "A future home for evidence-led discussion and respectful disagreement. A public social feed and community profiles are not available in Phase 1.",
    features: [
      "Explain your assumptions and distinguish facts from forecasts",
      "Share verifiable sources, not personal information",
      "Challenge ideas respectfully; no harassment or guaranteed predictions",
    ],
  },
  tournaments: {
    eyebrow: "Learn together",
    title: "Forecasting challenges are on the horizon.",
    intro:
      "Practice competitions are planned. There are no active tournaments, entry fees, cash prizes or scheduled events announced here.",
    features: [
      "Transparent questions and resolution criteria",
      "Fair scoring over resolved forecast histories",
      "Free, non-redeemable practice participation",
    ],
  },
  experts: {
    eyebrow: "Evidence over authority",
    title: "Expert knowledge, clearly accountable.",
    intro:
      "Expert participation and verification are planned. No verified expert directory or endorsements are available in this phase.",
    features: [
      "Published expertise and verification criteria",
      "Disclosure of conflicts and uncertainty",
      "Evidence-led contributions with attributable sources",
    ],
  },
  developers: {
    eyebrow: "Build with intelligence",
    title: "A future platform for forecasting data.",
    intro:
      "Public developer APIs and data access are planned, not available products. Our existing internal application API is not a supported public developer service.",
    features: [
      "Documented, versioned data contracts",
      "Privacy-conscious permissions and rate limits",
      "Clear separation of demonstration and observed data",
    ],
  },
  research: {
    eyebrow: "Research foundation",
    title: "Make uncertainty worth studying.",
    intro:
      "Research workspaces, exports and institutional analytics are planned. Today you can structure a question with our rule-based research checklist.",
    features: [
      "Write a falsifiable question and define its deadline",
      "Choose comparable, independently verifiable evidence",
      "Record assumptions before seeing the outcome",
    ],
  },
  careers: {
    eyebrow: "Company foundation",
    title: "Help shape better forecasting.",
    intro:
      "There are no published vacancies in this phase. Do not send sensitive employment information through the enterprise enquiry form.",
    features: [
      "Future roles will have clear descriptions",
      "Hiring announcements will use verified channels",
      "No employment or recruitment partnerships are implied",
    ],
  },
  blog: {
    eyebrow: "Ideas and analysis",
    title: "A space for considered perspectives.",
    intro:
      "The editorial publication is planned. There are no fabricated news stories, author profiles or research claims in this foundation.",
    features: [
      "Forecasting education and transparent methods",
      "Source-led analysis with publication dates",
      "Corrections and clear distinctions between opinion and evidence",
    ],
  },
};

function ResearchChecklist() {
  const [question, setQuestion] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [error, setError] = useState("");
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = question.trim();
    if (q.length < 12) {
      setError("Write a research question of at least 12 characters.");
      return;
    }
    setError("");
    setSubmitted(q);
  };
  return (
    <section className={panel}>
      <div className="mb-5 flex items-center gap-2">
        <Sparkles size={20} className="text-[#007A50] dark:text-emerald-300" />
        <h2 className="text-xl font-semibold">A clearer starting point</h2>
      </div>
      <p className="muted mb-5 text-sm">
        This tool creates a fixed, rule-based research checklist. It does not
        call an AI model, browse the web, verify facts or calculate a
        probability. Your question stays in this page's memory and is not
        submitted by this tool.
      </p>
      <form onSubmit={submit}>
        <label className={labelStyle} htmlFor="research-question">
          What would you like to understand?
        </label>
        <textarea
          id="research-question"
          value={question}
          onChange={e => setQuestion(e.target.value)}
          minLength={12}
          maxLength={600}
          required
          rows={3}
          placeholder="What factors could influence Zimbabwe’s economic growth in 2027?"
          className={field}
        />
        <button type="submit" className="btn-primary mt-4">
          Create research checklist <ArrowRight size={16} />
        </button>
      </form>
      {error && (
        <div className="mt-4">
          <ErrorState message={error} />
        </div>
      )}
      {submitted && (
        <div
          className="mt-7 border-t border-slate-200 pt-6 dark:border-slate-700"
          role="status"
        >
          <p className="eyebrow mb-2">Rule-based checklist · not AI output</p>
          <h3 className="mb-5 font-semibold break-words">{submitted}</h3>
          <ol className="space-y-4 text-sm leading-relaxed">
            {[
              [
                "Define the outcome",
                "Specify the measurable event, threshold, timeframe, geography and what counts as YES or NO.",
              ],
              [
                "Establish the baseline",
                "Find an official historical series; note its publication date, methodology, units and known revisions.",
              ],
              [
                "Map the drivers",
                "List plausible economic, policy, environmental or behavioural drivers. Separate assumptions from verified observations.",
              ],
              [
                "Test the counter-case",
                "Write the strongest argument against your initial view. Identify evidence that would change your mind.",
              ],
              [
                "Compare plausible scenarios",
                "Consider favourable, central and adverse scenarios. Do not treat a scenario as a guaranteed outcome.",
              ],
              [
                "Choose a source and revisit date",
                "Select an independent resolution source, document missing evidence and schedule your own review before the deadline.",
              ],
            ].map(([title, body], i) => (
              <li key={title} className="flex gap-3">
                <span className="font-mono text-[#007A50] dark:text-emerald-300">
                  0{i + 1}
                </span>
                <div>
                  <strong>{title}</strong>
                  <p className="muted mt-1">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}

function InformativeContent({ kind }: { kind: string }) {
  if (kind === "learn")
    return (
      <>
        <PageIntro
          eyebrow="Learning centre"
          title="Predict tomorrow. Understand today."
        >
          <p>
            Forecasting is a way to express uncertainty, not a promise of what
            will happen. Start with a clear question and learn from evidence.
          </p>
        </PageIntro>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            [
              "01",
              "Discover",
              "Read the question carefully. Define the timeframe and evidence needed to judge the outcome. Our current examples have draft rules, not published market terms.",
            ],
            [
              "02",
              "Predict",
              "Choose YES or NO, state your probability of YES, and allocate a whole-number practice stake. PP have no monetary value; the server records your accepted forecast.",
            ],
            [
              "03",
              "Learn",
              "Review your own reasoning and revisit assumptions as evidence changes. Demonstration examples do not have verified resolutions or performance scores.",
            ],
          ].map(([n, title, body]) => (
            <section key={n} className={panel}>
              <p className="eyebrow mb-4">{n}</p>
              <h2 className="mb-3 text-xl font-semibold">{title}</h2>
              <p className="muted text-sm leading-relaxed">{body}</p>
            </section>
          ))}
        </div>
        <section className={`${panel} mt-6`}>
          <h2 className="mb-3 text-xl font-semibold">
            What does a probability mean?
          </h2>
          <p className="muted text-sm leading-relaxed">
            A 70% forecast is not certainty. Across many comparable events given
            a 70% probability, a well-calibrated forecaster would expect roughly
            seven in ten to occur. One result cannot establish accuracy. A Brier
            score averages (p − y)² for resolved binary forecasts, with p
            between 0 and 1 and y equal to 0 or 1; lower is better. We do not
            calculate or display scores without eligible verified outcomes.
          </p>
        </section>
      </>
    );
  if (kind === "about")
    return (
      <>
        <PageIntro
          eyebrow="Built for Africa. Connected to the world."
          title="The future is a collective intelligence."
        >
          <p>
            predict.africa is being built as a forecasting and collective
            intelligence network for people, researchers, businesses and
            institutions exploring the events that shape Africa and the world.
          </p>
        </PageIntro>
        <section id="mission" className={panel}>
          <h2 className="mb-3 text-xl font-semibold">
            A foundation, not a finished promise
          </h2>
          <p className="muted mb-5 text-sm leading-relaxed">
            Phase 1 establishes a visual identity, demonstration market
            discovery, free Predict Points practice, research education and
            institutional enquiries. Social forecasting, model-backed
            intelligence, verified performance rankings and enterprise
            workspaces remain planned capabilities.
          </p>
          <h2 className="mb-3 text-xl font-semibold">
            Uncertainty deserves transparency
          </h2>
          <p className="muted text-sm leading-relaxed">
            We distinguish illustrative probabilities, personal forecasts,
            verified outcomes and future model estimates. We do not claim
            partnerships, certifications, regulatory approval or a
            representative view of any country's population.
          </p>
        </section>
      </>
    );
  if (kind === "help")
    return (
      <>
        <PageIntro
          eyebrow="Help centre"
          title="A straightforward place to start."
        >
          <p>
            Answers about the Phase 1 practice experience. No deposits,
            withdrawals or money conversion are available.
          </p>
        </PageIntro>
        <div id="faqs" className="space-y-3">
          {[
            [
              "How do I start?",
              "Explore demonstration questions without an account. Sign in through the configured authentication provider to record practice forecasts and access your own PP wallet.",
            ],
            [
              "What are Predict Points?",
              "Free virtual points for learning. Registered users receive an initial server allocation of 10,000 PP. They cannot be bought, transferred, redeemed or converted into money.",
            ],
            [
              "Are the displayed probabilities live?",
              "No. Demonstration probabilities and chart histories are fixed examples, not live market activity, AI predictions or a crowd consensus. The separate legacy catalog contains existing database records.",
            ],
            [
              "Why did my forecast fail?",
              "Check that you are signed in, enter a whole-number stake of at least 1 PP, and make sure sufficient points are available. A server error is not a confirmed forecast; review your portfolio before resubmitting.",
            ],
            [
              "Where are my bookmarks?",
              "Bookmarks are stored on this browser/device. They do not sync to your account. Clearing browser storage removes them.",
            ],
            [
              "What about settlement and rankings?",
              "The current examples are draft learning demonstrations, not active published markets. We do not promise settlement or display Brier, calibration or leaderboard results without verified resolved histories.",
            ],
          ].map(([q, a]) => (
            <details key={q} className={panel}>
              <summary className="cursor-pointer font-semibold">{q}</summary>
              <p className="muted mt-4 text-sm leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </>
    );
  return (
    <>
      <PageIntro
        eyebrow="Trust & transparency"
        title="Clear boundaries. Better judgement."
      >
        <p>
          Phase 1 product and policy notes. These explanatory foundations do not
          claim regulatory approval or replace final jurisdiction-specific
          policies.
        </p>
      </PageIntro>
      <div className="space-y-5">
        {[
          [
            "Practice terms",
            "The current experience is for learning with free, non-purchasable, non-transferable and non-redeemable Predict Points. PP have no monetary value. No deposits, withdrawals, real-money conversion or cash prizes are enabled. Future regulated services would require separate legal and technical approval.",
          ],
          [
            "Market rules & resolution",
            "Every demonstration question is a draft. Its proposed threshold, evidence source and close date require review before publication. A published market must define unambiguous outcomes, timezone, data revisions, missing-data rules, resolution deadlines and a fair review process. No such review process or automatic demonstration settlement is claimed to be operational.",
          ],
          [
            "Privacy & device storage",
            "Authenticated services process the account and practice forecast information required to provide your wallet and portfolio. Enterprise enquiries submit the form details to the server with your consent. Bookmarks and low-bandwidth preferences are stored in your browser. The research-checklist tool does not send your question to a server. Do not include sensitive personal information in research or enquiry text. A complete retention, rights and contact policy must be finalised before a broader production launch.",
          ],
          [
            "Responsible participation",
            "Use forecasts to test reasoning, not to pursue guaranteed returns. Take breaks, respect uncertainty and avoid relying on the platform as personal financial, medical or legal advice. Disagree with ideas respectfully; do not harass people, manipulate discussion or disclose private information.",
          ],
          [
            "AI transparency",
            "No model-backed forecasts, fabricated citations or AI performance figures are shown in this foundation. The research tool is a deterministic checklist, not model output. Future AI features must identify sources, assumptions, estimates and uncertainty.",
          ],
          [
            "Cookies & future regulatory requirements",
            "The existing sign-in flow uses a session cookie. Optional device preferences can be cleared in Settings. We do not claim licences, certifications or availability of real-money markets. Such services remain disabled pending applicable licensing, KYC, AML, age-verification and responsible-participation requirements.",
          ],
        ].map(([title, body]) => (
          <section key={title} id={({"Practice terms":"terms","Market rules & resolution":"resolution","Privacy & device storage":"privacy","Responsible participation":"responsible","AI transparency":"ai","Cookies & future regulatory requirements":"cookies"} as Record<string,string>)[title]} className={panel}>
            <h2 className="mb-3 text-xl font-semibold">{title}</h2>
            <p className="muted text-sm leading-relaxed">{body}</p>
          </section>
        ))}
        <section id="regulatory" className={panel}><h2 className="text-xl font-semibold mb-3">Regulatory information</h2><p className="muted text-sm leading-relaxed">Phase 1 is a free virtual-points practice product. No real-money services or regulatory approvals are claimed. Country eligibility and regulated payment products remain disabled.</p></section>
      </div>
    </>
  );
}

export function FoundationPage({ kind }: { kind: string }) {
  const normalized = kind.toLowerCase();
  if (["learn", "about", "help", "legal"].includes(normalized))
    return (
      <div className="phase-container py-10 md:py-14">
        <InformativeContent kind={normalized} />
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/markets" className="btn-primary">
            Explore demonstrations <ArrowRight size={16} />
          </Link>
          <Link href="/help" className="btn-outline">
            Help centre
          </Link>
        </div>
      </div>
    );
  if (normalized === "ai")
    return (
      <div className="phase-container py-10 md:py-14">
        <PageIntro
          eyebrow="Predict Intelligence · foundation"
          title="Go beyond the odds."
        >
          <p>
            Build a better research question before forming a view. Model-backed
            analysis, verified citations and AI agents are planned; they are not
            active in this phase.
          </p>
        </PageIntro>
        <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
          <ResearchChecklist />
          <aside className={panel}>
            <h2 className="mb-4 text-xl font-semibold">
              Know what you're reading
            </h2>
            <ul className="muted space-y-4 text-sm leading-relaxed">
              <li>
                <strong className="text-foreground">
                  Verified information:
                </strong>{" "}
                requires a checked source and date. This tool does not verify
                facts.
              </li>
              <li>
                <strong className="text-foreground">Market consensus:</strong>{" "}
                requires genuine participation. Example probabilities are not
                consensus.
              </li>
              <li>
                <strong className="text-foreground">Model estimates:</strong>{" "}
                require a disclosed model and assumptions. No model is called
                here.
              </li>
              <li>
                <strong className="text-foreground">Uncertainty:</strong> should
                be stated, not hidden behind a confident answer.
              </li>
            </ul>
            <Link href="/learn" className="btn-outline mt-6 inline-flex">
              <BookOpen size={16} />
              Learn forecasting basics
            </Link>
          </aside>
        </div>
      </div>
    );
  const content = foundations[normalized] || {
    eyebrow: "Phase 1 foundation",
    title: "This part of the network is taking shape.",
    intro:
      "This capability is planned for a later phase. No activity, accounts, products or release dates are implied by this foundation.",
    features: [
      "Transparent data and clear permissions",
      "Accessible, evidence-led experiences",
      "Honest availability and implementation status",
    ],
  };
  return (
    <div className="phase-container py-10 md:py-14">
      <PageIntro eyebrow={content.eyebrow} title={content.title}>
        <p>{content.intro}</p>
      </PageIntro>
      <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section className={panel}>
          <p className="eyebrow mb-5">
            {normalized === "discover"
              ? "Available to explore"
              : "Planned capabilities"}
          </p>
          <ul className="space-y-5">
            {content.features.map(f => (
              <li
                key={f}
                className="flex items-start gap-3 text-sm leading-relaxed"
              >
                <Check
                  size={17}
                  className="mt-0.5 shrink-0 text-[#007A50] dark:text-emerald-300"
                />
                {f}
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/markets" className="btn-primary">
              Explore questions <ArrowRight size={16} />
            </Link>
            <Link
              href={normalized === "developers" ? "/enterprise" : "/ai"}
              className="btn-outline"
            >
              {normalized === "developers"
                ? "Make an enterprise enquiry"
                : "Structure your research"}
            </Link>
          </div>
        </section>
        <aside className={panel}>
          <p className="eyebrow mb-3">No invented signals</p>
          <h2 className="mb-3 text-xl font-semibold">Evidence comes first.</h2>
          <p className="muted text-sm leading-relaxed">
            We do not show fabricated participation, expert profiles,
            discussions or AI performance. Demonstration data remain clearly
            marked until genuine, eligible histories exist.
          </p>
          <Link
            href="/legal"
            className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#007A50] dark:text-emerald-300"
          >
            Trust & transparency <ArrowRight size={14} />
          </Link>
        </aside>
      </div>
      {normalized === "research" && (
        <div className="mt-6">
          <ResearchChecklist />
        </div>
      )}
    </div>
  );
}

export function EnterprisePage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    organisation: "",
    interest: "",
    message: "",
    consent: false,
    website: "",
  });
  const [validation, setValidation] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const enquiry = trpc.enterprise.enquire.useMutation({
    onSuccess: () => setConfirmed(true),
  });
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValidation("");
    enquiry.reset();
    if (form.name.trim().length < 2 || form.organisation.trim().length < 2) {
      setValidation(
        "Please provide a name and organisation of at least two characters each."
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setValidation("Enter a valid email address.");
      return;
    }
    if (!form.interest || form.message.trim().length < 10) {
      setValidation(
        "Choose an area of interest and write a message of at least 10 characters."
      );
      return;
    }
    if (!form.consent) {
      setValidation("Please consent to being contacted about your enquiry.");
      return;
    }
    enquiry.mutate({
      name: form.name.trim(),
      email: form.email.trim(),
      organisation: form.organisation.trim(),
      interest: form.interest,
      message: form.message.trim(),
      consent: true,
      website: form.website,
    });
  };
  return (
    <div className="phase-container py-10 md:py-14">
      <PageIntro
        eyebrow="Enterprise forecasting"
        title="Better decisions begin with better forecasts."
      >
        <p>
          For governments, businesses, universities, research institutions and
          organisations that want to understand uncertainty together. Tell us
          what you are exploring.
        </p>
      </PageIntro>
      <div className="grid items-start gap-8 lg:grid-cols-2">
        <section>
          <p className="eyebrow mb-5">Planned, not yet available</p>
          <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
            {[
              [
                "Private workspaces",
                "Bring teams around clearly defined strategic questions.",
              ],
              [
                "Risk intelligence",
                "Structure economic, project and supply-chain uncertainty.",
              ],
              [
                "Research dashboards",
                "Connect assumptions, evidence and forecast histories.",
              ],
              [
                "Data & integrations",
                "Future APIs and exports with explicit privacy permissions.",
              ],
            ].map(([title, body]) => (
              <div
                key={title}
                className="border-t border-slate-200 pt-4 dark:border-slate-700"
              >
                <h2 className="mb-2 font-semibold">{title}</h2>
                <p className="muted text-sm leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
          <p className="muted mt-7 text-sm leading-relaxed">
            An enquiry is not a product booking or service commitment. We do not
            claim existing customers, partnerships, regulatory approval or
            deployment dates.
          </p>
        </section>
        <section className={panel}>
          <h2 className="mb-5 text-xl font-semibold">Start a conversation</h2>
          {confirmed ? (
            <div role="status">
              <CheckCircle2
                size={28}
                className="mb-4 text-[#007A50] dark:text-emerald-300"
              />
              <h3 className="mb-2 text-lg font-semibold">
                Your enquiry was received.
              </h3>
              <p className="muted text-sm leading-relaxed">
                The server confirmed your submission. No automatic email,
                response time or product availability is promised.
              </p>
              <button
                type="button"
                onClick={() => {
                  setConfirmed(false);
                  setForm({
                    name: "",
                    email: "",
                    organisation: "",
                    interest: "",
                    message: "",
                    consent: false,
                    website: "",
                  });
                  enquiry.reset();
                }}
                className="btn-outline mt-5"
              >
                Send another enquiry
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <label>
                  <span className={labelStyle}>Name</span>
                  <input
                    required
                    autoComplete="name"
                    minLength={2}
                    maxLength={120}
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    className={field}
                  />
                </label>
                <label>
                  <span className={labelStyle}>Email</span>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    maxLength={254}
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    className={field}
                  />
                </label>
              </div>
              <label className="block">
                <span className={labelStyle}>Organisation</span>
                <input
                  required
                  autoComplete="organization"
                  minLength={2}
                  maxLength={180}
                  value={form.organisation}
                  onChange={e =>
                    setForm({ ...form, organisation: e.target.value })
                  }
                  className={field}
                />
              </label>
              <label className="block">
                <span className={labelStyle}>Area of interest</span>
                <select
                  required
                  value={form.interest}
                  onChange={e => setForm({ ...form, interest: e.target.value })}
                  className={field}
                >
                  <option value="">Choose an area</option>
                  {[
                    "Private forecasting workspace",
                    "Strategic risk forecasting",
                    "Research and education",
                    "Economic intelligence",
                    "Data APIs and integrations",
                    "Other",
                  ].map(i => (
                    <option key={i}>{i}</option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className={labelStyle}>
                  What are you looking to understand?
                </span>
                <textarea
                  required
                  minLength={10}
                  maxLength={3000}
                  rows={4}
                  value={form.message}
                  onChange={e => setForm({ ...form, message: e.target.value })}
                  className={field}
                />
                <span className="muted mt-2 block text-xs">
                  Please do not include confidential or sensitive personal
                  information.
                </span>
              </label>
              <div aria-hidden="true" className="hidden">
                <label>
                  Website
                  <input
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={e =>
                      setForm({ ...form, website: e.target.value })
                    }
                  />
                </label>
              </div>
              <label className="flex items-start gap-3 text-sm leading-relaxed">
                <input
                  type="checkbox"
                  required
                  checked={form.consent}
                  onChange={e =>
                    setForm({ ...form, consent: e.target.checked })
                  }
                  className="mt-1 accent-emerald-600"
                />
                <span>
                  I consent to the submission of these details and being
                  contacted about this enquiry.{" "}
                  <Link href="/legal" className="underline">
                    Read the Phase 1 privacy notes.
                  </Link>
                </span>
              </label>
              {validation && <ErrorState message={validation} />}
              {enquiry.error && (
                <ErrorState
                  message={
                    enquiry.error.message ||
                    "Your enquiry could not be submitted. Please try again."
                  }
                />
              )}
              <button
                type="submit"
                disabled={enquiry.isPending}
                className="btn-primary w-full justify-center"
              >
                {enquiry.isPending
                  ? "Sending enquiry…"
                  : "Send enterprise enquiry"}
                <ArrowRight size={16} />
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}

export function PointsPortfolio() {
  const auth = trpc.auth.me.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });
  const predictions = trpc.points.predictions.useQuery(undefined, {
    enabled: !!auth.data,
    retry: false,
  });
  return (
    <div className="phase-container py-10 md:py-14">
      <PageIntro
        eyebrow="Your practice portfolio"
        title="Your forecasts. Your perspective."
      >
        <p>
          A record of your own learning-only forecasts. Demonstration activity
          is not a verified performance history and does not earn a public
          ranking.
        </p>
      </PageIntro>
      <div className="mb-7">
        <PracticeNote />
      </div>
      {auth.isLoading ? (
        <p role="status" className="muted">
          Checking your session…
        </p>
      ) : auth.error ? (
        <ErrorState
          message="Your session could not be checked."
          retry={() => {
            void auth.refetch();
          }}
        />
      ) : !auth.data ? (
        <SignInPrompt />
      ) : predictions.isLoading ? (
        <p role="status" className={`${panel} muted`}>
          Loading your practice forecasts…
        </p>
      ) : predictions.error ? (
        <ErrorState
          message="Your practice forecasts could not be loaded."
          retry={() => {
            void predictions.refetch();
          }}
        />
      ) : predictions.data?.length ? (
        <div className="space-y-4">
          {predictions.data.map(p => {
            const m = getDemoMarket(p.marketId);
            return (
              <article key={p.id} className={panel}>
                <div className="mb-4 flex flex-wrap justify-between gap-2">
                  <p className="eyebrow">Learning-only demonstration</p>
                  <span className="muted text-xs">
                    {new Date(p.createdAt).toLocaleString("en-GB")}
                  </span>
                </div>
                <h2 className="mb-5 text-lg font-semibold">
                  {m ? (
                    <Link href={`/markets/${m.id}`} className="hover:underline">
                      {m.title}
                    </Link>
                  ) : (
                    p.marketId
                  )}
                </h2>
                <dl className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <dt className="muted text-xs">Chosen outcome</dt>
                    <dd
                      className={`mt-1 font-semibold uppercase ${p.outcome === "yes" ? "text-[#007A50] dark:text-emerald-300" : "text-[#AD3643] dark:text-rose-300"}`}
                    >
                      {p.outcome}
                    </dd>
                  </div>
                  <div>
                    <dt className="muted text-xs">Your YES probability</dt>
                    <dd className="mt-1 font-mono font-semibold">
                      {p.probability == null
                        ? "Not provided"
                        : `${p.probability}%`}
                    </dd>
                  </div>
                  <div>
                    <dt className="muted text-xs">Practice stake</dt>
                    <dd className="mt-1 font-mono font-semibold">
                      {p.stake.toLocaleString("en-GB")} PP
                    </dd>
                  </div>
                </dl>
                <p className="muted mt-5 text-xs">
                  Verified resolution and performance score: unavailable for
                  this demonstration.
                </p>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState title="Your first forecast is still ahead">
          <p>
            Explore a draft demonstration and record your own view. No positions
            or performance results have been invented.
          </p>
          <Link href="/markets" className="btn-primary mt-6 inline-flex">
            Explore markets <ArrowRight size={16} />
          </Link>
        </EmptyState>
      )}
      <div className="mt-7 flex flex-wrap gap-3">
        <Link href="/wallet" className="btn-outline">
          View PP wallet
        </Link>
        <Link href="/learn" className="btn-outline">
          Learn about forecasting
        </Link>
      </div>
    </div>
  );
}

export function LeaderboardFoundation() {
  return (
    <div className="phase-container py-10 md:py-14">
      <PageIntro
        eyebrow="Forecaster rankings · foundation"
        title="Africa’s sharpest minds."
      >
        <p>
          Reputation should follow evidence, not confidence. Meaningful
          comparisons need verified outcomes, sufficient participation and a
          clearly published scoring method.
        </p>
      </PageIntro>
      <EmptyState title="No eligible ranked histories">
        <p>
          No verified Phase 1 ranking dataset is available. We do not invent
          forecasters, AI agents, Brier scores, calibration scores or accuracy
          figures.
        </p>
        <Link href="/markets" className="btn-primary mt-6 inline-flex">
          Build your forecasting practice <ArrowRight size={16} />
        </Link>
      </EmptyState>
      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {[
          [
            "Minimum participation",
            "A proposed minimum of 20 verified resolved forecasts is required before ranking. Demonstration predictions alone do not meet that requirement.",
          ],
          [
            "Transparent scoring",
            "A Brier score measures mean squared probability error; lower is better. Calibration compares forecast probabilities with outcome frequencies. Neither is displayed without eligible observations.",
          ],
          [
            "Fair comparison",
            "Country, category and time-window filters are planned. Rankings must disclose sample size and cannot imply that participants represent the whole population.",
          ],
        ].map(([title, body]) => (
          <section key={title} id={({"Practice terms":"terms","Market rules & resolution":"resolution","Privacy & device storage":"privacy","Responsible participation":"responsible","AI transparency":"ai","Cookies & future regulatory requirements":"cookies"} as Record<string,string>)[title]} className={panel}>
            <h2 className="mb-3 font-semibold">{title}</h2>
            <p className="muted text-sm leading-relaxed">{body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}

export function LoginPage() {
  const auth = trpc.auth.me.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });
  const [error, setError] = useState("");
  const [redirecting, setRedirecting] = useState(false);
  const signIn = () => {
    setError("");
    try {
      if (
        !import.meta.env.VITE_OAUTH_PORTAL_URL ||
        !import.meta.env.VITE_APP_ID
      )
        throw new Error(
          "Sign-in is not configured for this environment. You can still explore demonstration markets without an account."
        );
      const url = getLoginUrl();
      setRedirecting(true);
      window.location.assign(url);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Sign-in could not be started."
      );
      setRedirecting(false);
    }
  };
  return (
    <div className="phase-container py-12 md:py-20">
      <div className="mx-auto max-w-xl">
        <PageIntro
          eyebrow="Free forecasting practice"
          title={
            auth.data
              ? "You're already signed in."
              : "Your perspective matters."
          }
        >
          <p>
            Explore the future with free, non-redeemable Predict Points. No
            deposit required. Learn, forecast and build better judgement.
          </p>
        </PageIntro>
        <section className={panel}>
          {auth.isLoading ? (
            <p role="status" className="muted">
              Checking your session…
            </p>
          ) : auth.error ? (
            <ErrorState
              message="Your session could not be checked."
              retry={() => {
                void auth.refetch();
              }}
            />
          ) : auth.data ? (
            <>
              <p className="muted mb-5 text-sm">
                You can view your private practice portfolio and PP wallet.
              </p>
              <Link href="/portfolio" className="btn-primary">
                Go to your portfolio <ArrowRight size={16} />
              </Link>
            </>
          ) : (
            <>
              <h2 className="mb-3 text-xl font-semibold">
                Sign in or create an account
              </h2>
              <p className="muted mb-5 text-sm leading-relaxed">
                Continue through the configured authentication provider. New
                registered users receive a server-issued initial allocation of
                10,000 PP. This page does not collect passwords or payment
                details.
              </p>
              {error && (
                <div className="mb-5">
                  <ErrorState message={error} />
                </div>
              )}
              <button
                type="button"
                onClick={signIn}
                disabled={redirecting}
                className="btn-primary w-full justify-center"
              >
                {redirecting
                  ? "Opening secure sign-in…"
                  : "Continue to sign in"}
                <ArrowRight size={16} />
              </button>
            </>
          )}
          <div className="mt-6">
            <PracticeNote />
          </div>
          <Link
            href="/markets"
            className="muted mt-6 inline-flex text-sm underline underline-offset-4"
          >
            Explore without signing in
          </Link>
        </section>
        <p className="muted mt-6 text-center text-xs leading-relaxed">
          Review our{" "}
          <Link href="/legal" className="underline">
            Phase 1 product and privacy notes
          </Link>{" "}
          before continuing.
        </p>
      </div>
    </div>
  );
}

export function SettingsPage() {
  const [lowBandwidth, setLowBandwidth] = useState(() => {
    try {
      return localStorage.getItem("predict-low-bandwidth") === "true";
    } catch {
      return false;
    }
  });
  const [notice, setNotice] = useState("");
  const toggle = (enabled: boolean) => {
    try {
      localStorage.setItem("predict-low-bandwidth", String(enabled));
      setLowBandwidth(enabled);
      window.dispatchEvent(new Event("predict-settings-changed"));
      setNotice(
        enabled
          ? "Low-bandwidth mode enabled on this device."
          : "Low-bandwidth mode disabled on this device."
      );
    } catch {
      setNotice(
        "Device storage is unavailable; the preference could not be saved."
      );
    }
  };
  const clearBookmarks = () => {
    try {
      localStorage.removeItem(BOOKMARK_STORAGE_KEY);
      window.dispatchEvent(new Event("predict-bookmarks-changed"));
      setNotice("Demonstration bookmarks cleared on this device.");
    } catch {
      setNotice("Your browser could not clear bookmarks.");
    }
  };
  return (
    <div className="phase-container py-10 md:py-14">
      <PageIntro
        eyebrow="Your preferences"
        title="A lighter, clearer experience."
      >
        <p>
          Device-level preferences for the Phase 1 experience. These settings do
          not change your account or synchronise across devices.
        </p>
      </PageIntro>
      <div className="max-w-3xl space-y-5">
        <section className={panel}>
          <div className="flex items-start justify-between gap-5">
            <div>
              <h2 className="mb-2 flex items-center gap-2 text-lg font-semibold">
                <SlidersHorizontal size={18} />
                Low-bandwidth mode
              </h2>
              <p className="muted text-sm leading-relaxed">
                Skip optional market thumbnails and reduce nonessential visual
                loading. Charts remain inline and do not request external chart
                data.
              </p>
            </div>
            <label className="flex shrink-0 items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={lowBandwidth}
                onChange={e => toggle(e.target.checked)}
                className="h-5 w-5 accent-emerald-600"
              />
              Enabled
            </label>
          </div>
        </section>
        <section className={panel}>
          <h2 className="mb-2 text-lg font-semibold">Language</h2>
          <p className="mb-2 text-sm font-semibold">English</p>
          <p className="muted text-sm">
            English is the implemented Phase 1 language. French, Portuguese,
            Arabic, Swahili and additional African languages are planned. No
            unavailable language selector is presented.
          </p>
        </section>
        <section className={panel}>
          <h2 className="mb-2 text-lg font-semibold">Device bookmarks</h2>
          <p className="muted mb-4 text-sm">
            Remove saved demonstration questions from this browser. This does
            not delete account information or recorded forecasts.
          </p>
          <button
            type="button"
            onClick={clearBookmarks}
            className="btn-outline"
          >
            Clear device bookmarks
          </button>
        </section>
        {notice && (
          <p role="status" className="muted text-sm">
            {notice}
          </p>
        )}
        <Link
          href="/legal"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#007A50] dark:text-emerald-300"
        >
          <FileText size={16} />
          Privacy & device storage
        </Link>
      </div>
    </div>
  );
}
