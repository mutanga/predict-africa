import { Link } from "wouter";
import {
  ArrowRight,
  History,
  ShieldCheck,
  Wallet as WalletIcon,
} from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function Wallet() {
  const auth = trpc.auth.me.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });
  const balance = trpc.points.balance.useQuery(undefined, {
    enabled: !!auth.data,
    retry: false,
    refetchOnWindowFocus: false,
  });
  // Initialise the wallet first so the welcome grant is present in the ledger.
  const history = trpc.points.history.useQuery(undefined, {
    enabled: !!auth.data && !!balance.data,
    retry: false,
    refetchOnWindowFocus: false,
  });
  const panel =
    "rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-[#0D2035]";
  const errorBox = (message: string, retry: () => void) => (
    <div
      role="alert"
      className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-[#AD3643] dark:border-rose-900 dark:bg-rose-950 dark:text-rose-200"
    >
      <p>{message}</p>
      <button
        type="button"
        onClick={retry}
        className="mt-3 font-semibold underline underline-offset-4"
      >
        Try again
      </button>
    </div>
  );
  return (
    <div className="phase-container py-10 md:py-14">
      <header className="mb-8 max-w-3xl">
        <p className="eyebrow mb-3">Practice without risking your money</p>
        <h1 className="section-title mb-4">Your Predict Points wallet.</h1>
        <p className="muted leading-relaxed">
          Free points for exploring questions and developing your forecasting
          judgement. This wallet is separate from all legacy catalog balances.
        </p>
      </header>
      <div className="mb-8 flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm leading-relaxed text-[#075E43] dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
        <ShieldCheck size={20} className="mt-0.5 shrink-0" />
        <p>
          <strong>Practice mode · PP only.</strong> Predict Points are free,
          non-purchasable, non-transferable and non-redeemable. They have no
          monetary value. Deposits, withdrawals, cash prizes and money
          conversion are not available.
        </p>
      </div>
      {auth.isLoading ? (
        <p className={`${panel} muted`} role="status">
          Checking your session…
        </p>
      ) : auth.error ? (
        errorBox("Your session could not be checked.", () => {
          void auth.refetch();
        })
      ) : !auth.data ? (
        <section className={`${panel} py-12 text-center`}>
          <WalletIcon
            size={28}
            className="mx-auto mb-4 text-[#007A50] dark:text-emerald-300"
          />
          <h2 className="mb-3 text-xl font-semibold">
            Sign in to view your practice wallet
          </h2>
          <p className="muted mx-auto max-w-lg text-sm leading-relaxed">
            Registered users receive an initial server-issued allocation of
            10,000 PP. We do not display a made-up balance for visitors.
          </p>
          <Link href="/login" className="btn-primary mt-6 inline-flex">
            Sign in or get started <ArrowRight size={16} />
          </Link>
        </section>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_2fr]">
          <section className={panel}>
            <h2 className="mb-6 flex items-center gap-2 font-semibold">
              <WalletIcon size={19} />
              Available Predict Points
            </h2>
            {balance.isLoading ? (
              <p role="status" className="muted">
                Loading your PP balance…
              </p>
            ) : balance.error ? (
              errorBox(
                balance.error.message || "Your PP balance could not be loaded.",
                () => {
                  void balance.refetch();
                }
              )
            ) : balance.data ? (
              <>
                <p className="font-mono text-4xl font-semibold tabular-nums text-[#007A50] dark:text-emerald-300">
                  {balance.data.amount.toLocaleString("en-GB")}{" "}
                  <span className="text-xl">{balance.data.currency}</span>
                </p>
                <p className="muted mt-4 text-sm leading-relaxed">
                  Your actual practice balance from the server. A forecast stake
                  is deducted when the server accepts it.
                </p>
                <Link href="/markets" className="btn-primary mt-6 inline-flex">
                  Explore demonstration markets <ArrowRight size={16} />
                </Link>
                <Link
                  href="/portfolio"
                  className="mt-4 block text-sm font-semibold text-[#007A50] underline underline-offset-4 dark:text-emerald-300"
                >
                  View your practice forecasts
                </Link>
              </>
            ) : (
              <p className="muted">No balance is available.</p>
            )}
            <p className="muted mt-7 border-t border-slate-200 pt-4 text-xs leading-relaxed dark:border-slate-700">
              Initial registration allocation: 10,000 PP. PP do not earn
              interest or promise a financial return. No real-event settlement
              is promised for draft demonstrations.
            </p>
          </section>
          <section className={panel}>
            <h2 className="mb-6 flex items-center gap-2 text-xl font-semibold">
              <History size={19} />
              Points ledger
            </h2>
            {balance.isLoading ? (
              <p className="muted" role="status">
                Waiting for your wallet…
              </p>
            ) : balance.error ? (
              <p className="muted text-sm">
                The ledger will load once your wallet is available.
              </p>
            ) : history.isLoading ? (
              <p className="muted" role="status">
                Loading points history…
              </p>
            ) : history.error ? (
              errorBox(
                history.error.message ||
                  "Your points ledger could not be loaded.",
                () => {
                  void history.refetch();
                }
              )
            ) : history.data?.length ? (
              <>
                <p className="muted mb-5 text-xs">
                  Most recent {history.data.length} ledger entries · PP only
                </p>
                <div className="divide-y divide-slate-100 dark:divide-slate-700">
                  {history.data.map(entry => (
                    <article
                      key={entry.id}
                      className="flex flex-wrap items-start justify-between gap-4 py-5 first:pt-0"
                    >
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold">
                          {entry.type === "welcome_grant"
                            ? "Welcome allocation"
                            : "Practice forecast"}
                        </h3>
                        <p className="muted mt-1 text-xs">
                          {new Date(entry.createdAt).toLocaleString("en-GB")}
                        </p>
                        {entry.description && (
                          <p className="muted mt-2 max-w-md text-sm leading-relaxed">
                            {entry.description}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <p
                          className={`font-mono text-base font-semibold tabular-nums ${entry.amount >= 0 ? "text-[#007A50] dark:text-emerald-300" : "text-[#AD3643] dark:text-rose-300"}`}
                        >
                          {entry.amount > 0 ? "+" : ""}
                          {entry.amount.toLocaleString("en-GB")} PP
                        </p>
                        <p className="muted mt-2 text-xs">
                          Balance after:{" "}
                          {entry.balanceAfter.toLocaleString("en-GB")} PP
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            ) : (
              <div className="py-8 text-center">
                <h3 className="font-semibold">No points entries to show</h3>
                <p className="muted mt-3 text-sm">
                  No ledger activity was returned. Your entries will appear here
                  when available.
                </p>
              </div>
            )}
          </section>
        </div>
      )}
      <p className="muted mt-8 text-sm">
        Questions about practice mode?{" "}
        <Link
          href="/help"
          className="font-semibold underline underline-offset-4"
        >
          Visit the help centre.
        </Link>
      </p>
    </div>
  );
}
