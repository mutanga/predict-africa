import { createHash } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { commodityCatalog } from "../shared/commodities";
import { footballLeagues } from "../shared/footballLeagues";
import { isFixtureForecastOpen, premierLeagueFixtures } from "../shared/premierLeagueFixtures";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { createPredictPointPrediction, getPredictPointBalance, getPredictPointHistory, getPredictPointPredictions, saveEnterpriseEnquiry } from "./phase1Db";

/** Coordinated demonstration identifiers, unrelated to legacy numeric market IDs. */
export const DEMO_MARKET_IDS = [
  "zimbabwe-inflation-2027", "nigeria-world-cup", "gold-production-2027",
  "bitcoin-150k-2027", "south-africa-renewables-2027", "kenya-growth-2027",
  "zimbabwe-rainfall-2027", "intra-african-trade-2030", "africa-renewables-2030",
  ...footballLeagues.map(league => league.marketId),
  ...commodityCatalog.filter(commodity => commodity.marketId !== "gold-production-2027").map(commodity => commodity.marketId),
  ...premierLeagueFixtures.map(fixture => fixture.marketId),
] as const;

export const pointPredictionSchema = z.strictObject({
  marketId: z.string().refine(value => (DEMO_MARKET_IDS as readonly string[]).includes(value), "Unknown demonstration market"),
  outcome: z.enum(["yes", "no"]),
  stake: z.number().int().positive().max(1000),
  probability: z.number().min(0).max(100).optional(),
});

export const pointsRouter = router({
  balance: protectedProcedure.query(({ ctx }) => getPredictPointBalance(ctx.user.id)),
  history: protectedProcedure.query(({ ctx }) => getPredictPointHistory(ctx.user.id)),
  predict: protectedProcedure.input(pointPredictionSchema)
    .mutation(({ ctx, input }) => {
      if (!isFixtureForecastOpen(input.marketId)) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "This fixture forecast is closed. Practice forecasts close at the stored kickoff time.",
        });
      }
      return createPredictPointPrediction(ctx.user.id, input);
    }),
  predictions: protectedProcedure.query(({ ctx }) => getPredictPointPredictions(ctx.user.id)),
});

export const enterpriseEnquirySchema = z.strictObject({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(320).transform(value => value.toLowerCase()),
  organisation: z.string().trim().min(2).max(180),
  interest: z.string().trim().min(2).max(120),
  message: z.string().trim().min(10).max(4000),
  consent: z.literal(true),
  honeypot: z.string().max(200).optional(),
  website: z.string().max(200).optional(), // Backwards-compatible honeypot alias.
});

// Bounded, process-local abuse prevention, not a distributed production limiter.
const enquiryAttempts = new Map<string, { count: number; expiresAt: number }>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_KEYS = 10_000;
function consumeEnquiryLimit(value: string, limit: number) {
  const now = Date.now();
  for (const [key, bucket] of Array.from(enquiryAttempts.entries())) {
    if (bucket.expiresAt <= now) enquiryAttempts.delete(key);
  }
  const key = createHash("sha256").update(value).digest("hex");
  const bucket = enquiryAttempts.get(key);
  if ((bucket?.count ?? 0) >= limit || (!bucket && enquiryAttempts.size >= MAX_KEYS)) {
    throw new TRPCError({ code: "TOO_MANY_REQUESTS", message: "Too many enquiries. Please try again in 15 minutes." });
  }
  enquiryAttempts.set(key, { count: (bucket?.count ?? 0) + 1, expiresAt: bucket?.expiresAt ?? now + WINDOW_MS });
}

export const enterpriseRouter = router({
  enquire: publicProcedure.input(enterpriseEnquirySchema).mutation(async ({ ctx, input }) => {
    if (input.honeypot?.trim() || input.website?.trim()) throw new TRPCError({ code: "BAD_REQUEST", message: "Unable to accept this enquiry." });
    // Use Express's resolved IP; never trust arbitrary client forwarding headers here.
    consumeEnquiryLimit(`ip:${ctx.req.ip || ctx.req.socket?.remoteAddress || "unknown"}`, 5);
    consumeEnquiryLimit(`email:${input.email}`, 3);
    const { honeypot: _honeypot, website: _website, ...enquiry } = input;
    return saveEnterpriseEnquiry(enquiry);
  }),
});

/** Build-time safety invariant: env vars and stored country flags cannot enable cash. */
export const PHASE1_FEATURE_FLAGS = Object.freeze({
  phase: 1 as const, practiceMode: true as const, currency: "PP" as const,
  realMoney: false as const, deposits: false as const, withdrawals: false as const,
  purchases: false as const, transfers: false as const, redemptions: false as const,
  cashPrizes: false as const, aiEnabled: false as const,
  countryEnabled: false as const, productEnabled: false as const,
  countries: { default: { realMoney: false as const, enabled: false as const } },
  products: { default: { realMoney: false as const, enabled: false as const } },
});

export const foundationRouter = router({
  flags: publicProcedure.input(z.object({
    countryCode: z.string().regex(/^[A-Z]{2}$/).optional(),
    product: z.string().trim().min(1).max(64).optional(),
  }).optional()).query(({ input }) => ({
    ...PHASE1_FEATURE_FLAGS,
    scope: { countryCode: input?.countryCode ?? "*", product: input?.product ?? "*", enabled: false as const, realMoney: false as const },
  })),
  // Notifications are not implemented; do not fabricate unread messages.
  notifications: protectedProcedure.query(() => [] as { id: string; title: string; read: boolean }[]),
});
