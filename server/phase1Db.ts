import { randomUUID } from "node:crypto";
import { TRPCError } from "@trpc/server";
import { desc, eq } from "drizzle-orm";
import { enterpriseEnquiries, predictPointLedger, predictPointPredictions, predictPointWallets } from "../drizzle/schema";
import { getDb } from "./db";

export const INITIAL_PREDICT_POINTS = 10_000;
type Phase1Db = NonNullable<Awaited<ReturnType<typeof getDb>>>;
type Phase1Transaction = Parameters<Parameters<Phase1Db["transaction"]>[0]>[0];

/** No fake balances or successful submissions when storage is unavailable. */
async function withDatabase<T>(operation: (db: Phase1Db) => Promise<T>): Promise<T> {
  try {
    const db = await getDb();
    if (!db) throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Storage is unavailable. Please try again later." });
    return await operation(db);
  } catch (error) {
    if (error instanceof TRPCError) throw error;
    // Do not return SQL, credentials, enquiry content or driver errors to clients.
    throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Storage is unavailable. Please try again later." });
  }
}

/** Unique user + duplicate-key no-op + row lock serialize concurrent first visits.
 * Wallet creation and its unique welcome ledger entry commit (or roll back) together.
 * A duplicate visit must never overwrite the remaining amount with 10,000.
 */
async function initializeAndLockWallet(tx: Phase1Transaction, userId: number) {
  await tx.insert(predictPointWallets).values({ userId, amount: INITIAL_PREDICT_POINTS })
    .onDuplicateKeyUpdate({ set: { userId } });
  const [wallet] = await tx.select().from(predictPointWallets)
    .where(eq(predictPointWallets.userId, userId)).limit(1).for("update");
  if (!wallet) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Points wallet could not be initialized." });
  const reference = `welcome:${userId}`;
  await tx.insert(predictPointLedger).values({
    userId, type: "welcome_grant", amount: INITIAL_PREDICT_POINTS,
    balanceBefore: 0, balanceAfter: INITIAL_PREDICT_POINTS, reference,
    description: "Free welcome allocation. PP have no monetary value.",
  }).onDuplicateKeyUpdate({ set: { reference } });
  return wallet;
}

export async function getPredictPointBalance(userId: number) {
  return withDatabase(db => db.transaction(async tx => {
    const wallet = await initializeAndLockWallet(tx, userId);
    return { amount: wallet.amount, currency: "PP" as const };
  }));
}

export async function getPredictPointHistory(userId: number) {
  return withDatabase(db => db.select({
    id: predictPointLedger.id, type: predictPointLedger.type,
    amount: predictPointLedger.amount, balanceBefore: predictPointLedger.balanceBefore,
    balanceAfter: predictPointLedger.balanceAfter, currency: predictPointLedger.currency,
    predictionId: predictPointLedger.predictionId, description: predictPointLedger.description,
    createdAt: predictPointLedger.createdAt,
  }).from(predictPointLedger).where(eq(predictPointLedger.userId, userId))
    .orderBy(desc(predictPointLedger.createdAt), desc(predictPointLedger.id)).limit(100));
}

export type PointPredictionInput = {
  marketId: string; outcome: "yes" | "no"; stake: number; probability?: number;
};

export async function createPredictPointPrediction(userId: number, input: PointPredictionInput) {
  return withDatabase(db => db.transaction(async tx => {
    const wallet = await initializeAndLockWallet(tx, userId);
    if (wallet.amount < input.stake) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "Insufficient Predict Points." });
    }
    const predictionId = randomUUID();
    const amount = wallet.amount - input.stake;
    // Stake is the entire PP debit. A personal estimate is NOT a tradable price.
    await tx.update(predictPointWallets).set({ amount })
      .where(eq(predictPointWallets.userId, userId));
    await tx.insert(predictPointPredictions).values({
      id: predictionId, userId, marketId: input.marketId, outcome: input.outcome,
      stake: input.stake, probability: input.probability ?? null,
      probabilitySource: "user_estimate", demonstration: true,
    });
    await tx.insert(predictPointLedger).values({
      userId, type: "prediction", amount: -input.stake,
      balanceBefore: wallet.amount, balanceAfter: amount,
      predictionId, reference: `prediction:${predictionId}`,
      description: "Demonstration forecast using non-redeemable PP.",
    });
    return { success: true as const, predictionId, amount, currency: "PP" as const, demonstration: true as const };
  }));
}

export async function getPredictPointPredictions(userId: number) {
  return withDatabase(db => db.select({
    id: predictPointPredictions.id, marketId: predictPointPredictions.marketId,
    outcome: predictPointPredictions.outcome, stake: predictPointPredictions.stake,
    probability: predictPointPredictions.probability,
    probabilitySource: predictPointPredictions.probabilitySource,
    demonstration: predictPointPredictions.demonstration, createdAt: predictPointPredictions.createdAt,
  }).from(predictPointPredictions).where(eq(predictPointPredictions.userId, userId))
    .orderBy(desc(predictPointPredictions.createdAt), desc(predictPointPredictions.id)).limit(100));
}

export type EnterpriseEnquiryInput = {
  name: string; email: string; organisation: string; interest: string; message: string; consent: true;
};

export async function saveEnterpriseEnquiry(input: EnterpriseEnquiryInput) {
  return withDatabase(async db => {
    await db.insert(enterpriseEnquiries).values(input);
    return { success: true as const };
  });
}
