import { Link } from "wouter";
import { ArrowUpRight, Layers3 } from "lucide-react";
import { commodityCatalog, commodityGroups, getCommodity } from "@shared/commodities";

export function CommodityBrowser({ commodity, group, search }: {
  commodity: string;
  group: string;
  search: string;
}) {
  const selected = getCommodity(commodity);
  const hrefFor = (groupId = "", commodityId = "") => {
    const query = new URLSearchParams(search);
    query.set("category", "commodities");
    for (const key of ["country", "region", "league", "continent", "footballView", "commodity", "commodityGroup"]) query.delete(key);
    if (groupId) query.set("commodityGroup", groupId);
    if (commodityId) query.set("commodity", commodityId);
    return `/markets?${query.toString()}`;
  };
  return (
    <section aria-labelledby="commodity-browser-title" className="mb-6 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-[#0D2035]">
      <h2 id="commodity-browser-title" className="flex items-center gap-2 text-lg font-semibold"><Layers3 size={19} className="text-[#007A50] dark:text-emerald-300" />From harvests to hard assets.</h2>
      <p className="muted mt-2 text-sm">Explore metals, energy and agricultural commodities. Every question is free forecasting practice.</p>
      <nav aria-label="Commodity group filters" className="my-5 flex flex-wrap gap-2">
        <Link href={hrefFor()} aria-current={!group && !commodity ? "true" : undefined} className={!group && !commodity ? "btn-primary" : "btn-outline"}>All commodities</Link>
        {commodityGroups.map(item => <Link key={item.id} href={hrefFor(item.id)} aria-current={group === item.id && !commodity ? "true" : undefined} className={group === item.id && !commodity ? "btn-primary" : "btn-outline"}>{item.name}</Link>)}
      </nav>
      <div className={`grid gap-5 ${group ? "" : "md:grid-cols-2"}`}>
        {commodityGroups.filter(item => !group || item.id === group).map(item => <div key={item.id}>
          <h3 className="eyebrow mb-3">{item.name}</h3>
          <nav aria-label={`${item.name} products`} className={`grid grid-cols-2 gap-2 ${group ? "lg:grid-cols-4" : ""}`}>
            {commodityCatalog.filter(product => product.group === item.id).map(product => <Link key={product.id} href={hrefFor(item.id, product.id)} aria-current={commodity === product.id ? "true" : undefined} className={`flex min-h-11 items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${commodity === product.id ? "border-emerald-600 bg-emerald-50 text-[#075E43] dark:border-emerald-500 dark:bg-emerald-950 dark:text-emerald-200" : "border-slate-200 hover:border-emerald-600 dark:border-slate-700 dark:hover:border-emerald-500"}`}><span>{product.name}</span><ArrowUpRight size={14} className="shrink-0" /></Link>)}
          </nav>
        </div>)}
      </div>
      <p className="muted mt-5 text-xs leading-relaxed" role="status">{selected ? `${selected.name} · ${selected.measure === "production" ? "Production outlook" : "Price benchmark outlook"}. ` : ""}Prices and production are different measures. Probabilities and dates are illustrative; live prices, production data and market activity are not connected. Beans means dry edible beans, separate from cocoa and soybeans.</p>
    </section>
  );
}
