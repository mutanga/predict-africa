import { useId, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import {
  AFRICA_VIEWBOX,
  africaCountries,
  africaRegions,
  africaSilhouette,
  getAfricaCountry,
  type AfricaCountry,
  type AfricaRegion,
} from "@/lib/africaGeo";
import { demoMarkets } from "@/lib/demoMarkets";

export type AfricaIntelligenceMapProps = {
  variant?: "hero" | "section";
  /** Accepts an ISO alpha-2 code, country slug, or country name. */
  selectedCountry?: string;
  /** Called with the selected country slug, e.g. "zimbabwe". */
  onSelect?: (countrySlug: string) => void;
};

/** Real geography, deliberately no participation or activity heatmap. */
export default function AfricaIntelligenceMap({
  variant = "section",
  selectedCountry,
  onSelect,
}: AfricaIntelligenceMapProps) {
  const id = useId().replace(/:/g, "");
  const [localCountry, setLocalCountry] = useState("zimbabwe");
  const [region, setRegion] = useState<AfricaRegion | "All Africa">(
    "All Africa"
  );
  const [hovered, setHovered] = useState<AfricaCountry | null>(null);
  const [focusCode, setFocusCode] = useState<string | null>(null);
  const paths = useRef(new Map<string, SVGPathElement>());
  const country =
    getAfricaCountry(selectedCountry ?? localCountry) ??
    getAfricaCountry("zimbabwe")!;
  const examples = demoMarkets.filter(m => m.country === country.name);
  const visibleCountries = africaCountries.filter(
    c => region === "All Africa" || c.region === region
  );
  const hero = variant === "hero";
  const tooltip =
    hovered ?? (focusCode ? getAfricaCountry(focusCode) : undefined);

  function select(next: AfricaCountry) {
    setLocalCountry(next.slug);
    onSelect?.(next.slug);
  }

  function chooseRegion(next: AfricaRegion | "All Africa") {
    setRegion(next);
    setHovered(null);
    setFocusCode(null);
    if (next !== "All Africa" && country.region !== next) {
      const choices = africaCountries.filter(c => c.region === next);
      select(
        choices.find(c => demoMarkets.some(m => m.country === c.name)) ??
          choices[0]
      );
    }
  }

  function moveFocus(
    event: React.KeyboardEvent<SVGPathElement>,
    current: AfricaCountry
  ) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      select(current);
      return;
    }
    if (event.key === "Escape") {
      setFocusCode(null);
      setHovered(null);
      return;
    }
    if (
      ![
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight",
        "Home",
        "End",
      ].includes(event.key)
    )
      return;
    event.preventDefault();
    let next: AfricaCountry | undefined;
    if (event.key === "Home") next = visibleCountries[0];
    else if (event.key === "End")
      next = visibleCountries[visibleCountries.length - 1];
    else {
      const [x, y] = current.center;
      const direction = event.key;
      // Follow geography rather than alphabetical order with the arrow keys.
      next = visibleCountries
        .filter(c => {
          if (c.code === current.code) return false;
          const [cx, cy] = c.center;
          return direction === "ArrowLeft"
            ? cx < x
            : direction === "ArrowRight"
              ? cx > x
              : direction === "ArrowUp"
                ? cy < y
                : cy > y;
        })
        .sort((a, b) => {
          const score = (c: AfricaCountry) => {
            const dx = Math.abs(c.center[0] - x),
              dy = Math.abs(c.center[1] - y);
            return direction === "ArrowLeft" || direction === "ArrowRight"
              ? dx + dy * 2
              : dy + dx * 2;
          };
          return score(a) - score(b);
        })[0];
    }
    if (next) {
      setFocusCode(next.code);
      paths.current.get(next.code)?.focus();
    }
  }

  const tabCountry =
    focusCode ??
    (visibleCountries.some(c => c.code === country.code)
      ? country.code
      : visibleCountries[0]?.code);

  const map = (
    <div
      className={`map-canvas relative min-w-0 ${hero ? "mx-auto w-full max-w-[600px]" : "w-full"}`}
    >
      <svg
        viewBox={AFRICA_VIEWBOX}
        xmlns="http://www.w3.org/2000/svg"
        className={`map-svg block h-auto w-full ${hero ? "max-h-[410px]" : "max-h-[480px]"}`}
        role={hero ? "img" : "group"}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-instructions`}
      >
        <title id={`${id}-title`}>
          Africa country map — demonstration view
        </title>
        <desc id={`${id}-instructions`}>
          Select a country with Enter or Space. Use arrow keys to move between
          countries. No activity data is shown.{" "}
          {hero
            ? "Dots and curves are decorative forecasting signals."
            : "The country dropdown below also includes small island countries."}
        </desc>
        <defs>
          <pattern
            id={`${id}-dots`}
            width="5.6"
            height="5.6"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="2.8" cy="2.8" r="1.05" fill="#00B8B0" />
          </pattern>
          <linearGradient id={`${id}-fade`} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="white" stopOpacity=".24" />
            <stop offset="55%" stopColor="white" stopOpacity=".9" />
            <stop offset="100%" stopColor="white" stopOpacity=".35" />
          </linearGradient>
          <mask id={`${id}-mask`}>
            <rect width="570" height="480" fill={`url(#${id}-fade)`} />
          </mask>
        </defs>
        {hero && (
          <g aria-hidden="true" pointerEvents="none">
            <path
              d={africaSilhouette}
              fill={`url(#${id}-dots)`}
              mask={`url(#${id}-mask)`}
            />
            <path
              d="M122 236C200 154 319 119 416 225M190 268C247 226 294 253 349 329M292 383C320 290 372 210 450 183"
              stroke="#00B8B0"
              strokeWidth="1"
              opacity=".26"
              fill="none"
            />
          </g>
        )}
        {africaCountries.map(c => {
          const active = c.code === country.code;
          const inRegion = region === "All Africa" || c.region === region;
          const focused = c.code === focusCode;
          const count = demoMarkets.filter(m => m.country === c.name).length;
          return (
            <path
              key={c.code}
              d={c.path}
              ref={el => {
                if (el) paths.current.set(c.code, el);
                else paths.current.delete(c.code);
              }}
              role={hero ? undefined : "button"}
              tabIndex={hero ? undefined : inRegion && tabCountry === c.code ? 0 : -1}
              aria-label={`${c.name}${c.code === "EH" ? ", disputed territory" : ""}. ${count} demonstration market${count === 1 ? "" : "s"}. Activity data not yet available.`}
              aria-pressed={active}
              onClick={() => {
                if (inRegion) select(c);
              }}
              onMouseEnter={() => {
                if (inRegion) setHovered(c);
              }}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setFocusCode(c.code)}
              onBlur={() => setFocusCode(null)}
              onKeyDown={event => moveFocus(event, c)}
              className={`map-country outline-none motion-safe:transition-[fill,opacity] motion-safe:duration-150 ${inRegion ? "cursor-pointer" : "pointer-events-none"} ${hero ? "" : active ? "fill-[#00B878]" : "fill-[#D5EAE3] hover:fill-[#B5DFD0] dark:fill-[#244F47] dark:hover:fill-[#32675A]"}`}
              fill={
                hero ? (active ? `url(#${id}-dots)` : "transparent") : undefined
              }
              fillRule="evenodd"
              opacity={inRegion ? 1 : 0.22}
              stroke={
                focused
                  ? "#FFD23F"
                  : hero
                    ? active
                      ? "#00B878"
                      : "transparent"
                    : c.code === "EH"
                      ? "#64748B"
                      : "#F7F9FC"
              }
              strokeWidth={focused ? 2.2 : hero ? 0.7 : 0.85}
              strokeDasharray={c.code === "EH" && !hero ? "3 2" : undefined}
              vectorEffect="non-scaling-stroke"
            >
              <title>{`${c.name} — activity data not yet available`}</title>
            </path>
          );
        })}
        {/* Selection marker only. It does not encode activity or user location. */}
        <g aria-hidden="true" pointerEvents="none">
          <circle
            cx={country.center[0]}
            cy={country.center[1]}
            r={hero ? 9 : 7}
            fill="none"
            stroke={hero ? "#FFD23F" : "#071426"}
            strokeWidth="1"
            opacity=".45"
          />
          <circle
            cx={country.center[0]}
            cy={country.center[1]}
            r={hero ? 3 : 2.5}
            fill="#FFD23F"
            stroke={hero ? "#071426" : "#FFFFFF"}
            strokeWidth="1"
          />
        </g>
      </svg>
      {tooltip && (
        <div
          className="map-tooltip pointer-events-none absolute z-10 max-w-[220px] rounded-md bg-[#071426] px-3 py-2 text-xs leading-relaxed text-white shadow-sm"
          role="tooltip"
          style={{
            left: `${Math.min(70, Math.max(4, (tooltip.center[0] / 570) * 100))}%`,
            top: `${Math.min(85, Math.max(4, (tooltip.center[1] / 480) * 100 - 12))}%`,
          }}
        >
          <span className="block font-semibold">{tooltip.name}</span>
          <span className="text-white/70">Activity data not yet available</span>
        </div>
      )}
    </div>
  );

  if (hero)
    return (
      <div className="map-hero relative isolate text-white">
        {map}
        <div className="map-hero-caption mx-auto flex max-w-[500px] items-center justify-between gap-3 px-4 pb-3 text-[10px] uppercase tracking-[.14em] text-white/50">
          <span>Geographic preview</span>
          <span>Demonstration view</span>
        </div>
      </div>
    );

  return (
    <div className="map-foundation w-full" aria-label="Africa intelligence map">
      <div
        className="map-region-tabs mb-5 flex flex-wrap gap-1.5"
        role={hero ? "img" : "group"}
        aria-label="Filter by region"
      >
        {(["All Africa", ...africaRegions] as const).map(r => (
          <button
            key={r}
            type="button"
            aria-pressed={region === r}
            onClick={() => chooseRegion(r)}
            className={`map-region-button min-h-10 rounded-md border px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B878] focus-visible:ring-offset-2 ${region === r ? "border-[#071426] bg-[#071426] text-white dark:border-white dark:bg-white dark:text-[#071426]" : "border-slate-200 bg-transparent text-slate-600 hover:border-[#00B878] hover:text-[#007D53] dark:border-white/15 dark:text-slate-300 dark:hover:text-white"}`}
          >
            {r}
          </button>
        ))}
      </div>
      <div className="map-layout grid items-center gap-6 md:grid-cols-[1.45fr_1fr] lg:gap-10">
        <div className="map-geography min-w-0">
          {map}
          <div className="map-legend mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#00B878]" />
              Selected country
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-[#D5EAE3] dark:bg-[#244F47]" />
              No activity data
            </span>
            <span className="font-medium">Demonstration view</span>
          </div>
          <label
            htmlFor={`${id}-country`}
            className="mt-5 block text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Select a country or territory
          </label>
          <select
            id={`${id}-country`}
            value={country.code}
            onChange={e => {
              const next = getAfricaCountry(e.target.value);
              if (next) {
                if (region !== "All Africa" && next.region !== region)
                  setRegion("All Africa");
                select(next);
              }
            }}
            className="map-country-select mt-2 min-h-11 w-full rounded-md border border-slate-200 bg-transparent px-3 text-sm text-[#071426] focus:border-[#00B878] focus:outline-none focus:ring-1 focus:ring-[#00B878] dark:border-white/15 dark:bg-[#0D2035] dark:text-white"
          >
            {africaCountries.map(c => (
              <option key={c.code} value={c.code}>
                {c.name}
                {c.code === "EH" ? " (disputed territory)" : ""}
              </option>
            ))}
          </select>
          <p className="mt-2 text-[10px] leading-relaxed text-slate-400">
            Arrow keys navigate the map; Enter selects. Island countries are
            also available in the dropdown.
          </p>
        </div>
        <aside
          className="map-country-panel border-l-2 border-[#00B878] pl-5 md:pl-7"
          aria-label="Selected country intelligence"
          aria-live="polite"
          aria-atomic="true"
        >
          <div className="mb-4 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.16em] text-[#007D53] dark:text-[#00B878]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FFD23F]" />
            {country.region}
          </div>
          <h3 className="font-[Manrope,sans-serif] text-3xl font-bold tracking-tight text-[#071426] dark:text-white">
            {country.name}
          </h3>
          <div className="mt-5 flex items-baseline gap-2">
            <span className="font-mono text-3xl font-medium text-[#071426] dark:text-white">
              {examples.length}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              demonstration market{examples.length === 1 ? "" : "s"}
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Fixed design examples — not active or published markets.
          </p>
          {examples.length > 0 && (
            <ul className="mt-5 divide-y divide-slate-100 border-y border-slate-100 dark:divide-white/10 dark:border-white/10">
              {examples.map(m => (
                <li key={m.id}>
                  <Link
                    href={`/markets/${m.id}`}
                    className="group flex min-h-12 items-start justify-between gap-4 py-3 text-sm leading-relaxed text-[#071426] hover:text-[#007D53] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B878] dark:text-slate-200 dark:hover:text-[#00B878]"
                  >
                    <span>{m.title}</span>
                    <ChevronRight
                      aria-hidden="true"
                      size={15}
                      className="mt-1 shrink-0 text-slate-400"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-5 rounded-md bg-slate-50 p-4 dark:bg-[#0D2035]">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Activity data not yet available
            </p>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Participation, economic outlook and leading forecasters will
              appear only when verified data and privacy thresholds are
              available.
            </p>
          </div>
          <Link
            href={`/countries/${country.slug}`}
            className="mt-5 inline-flex min-h-11 items-center gap-2 text-xs font-semibold text-[#007D53] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00B878] dark:text-[#00B878]"
          >
            Explore {country.name}
            <ArrowUpRight aria-hidden="true" size={15} />
          </Link>
        </aside>
      </div>
      <p className="map-disclosure mt-7 border-t border-slate-100 pt-4 text-[11px] leading-relaxed text-slate-500 dark:border-white/10 dark:text-slate-400">
        This geographic preview does not measure activity. Future platform
        participation will not represent a country's population. Boundaries are
        simplified from public-domain Natural Earth data; disputed boundaries do
        not imply endorsement.
      </p>
    </div>
  );
}

export { AfricaIntelligenceMap };
