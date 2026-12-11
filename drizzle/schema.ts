import { boolean, check, double, index, int, mysqlEnum, mysqlTable, text, timestamp, uniqueIndex, varchar } from "drizzle-orm/mysql-core";
import { sql } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Prediction Markets Schema

/**
 * Market categories
 */
export const markets = mysqlTable("markets", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  category: mysqlEnum("category", ["football", "elections", "sports", "politics", "music", "celebs", "other"]).notNull(),
  region: varchar("region", { length: 100 }),
  status: mysqlEnum("status", ["open", "closed", "resolved", "cancelled"]).default("open").notNull(),
  resolutionDate: timestamp("resolutionDate").notNull(),
  resolvedAt: timestamp("resolvedAt"),
  resolvedOutcome: varchar("resolvedOutcome", { length: 255 }),
  winningOutcomeId: int("winningOutcomeId"),
  resolvedBy: int("resolvedBy"),
  resolutionNotes: text("resolutionNotes"),
  creatorId: int("creatorId").notNull(),
  liquidity: int("liquidity").default(0).notNull(), // in cents
  totalVolume: int("totalVolume").default(0).notNull(), // in cents
  fee: int("fee").default(200).notNull(), // basis points (200 = 2%)
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Market = typeof markets.$inferSelect;
export type InsertMarket = typeof markets.$inferInsert;

/**
 * Market outcomes (for binary and multi-outcome markets)
 */
export const outcomes = mysqlTable("outcomes", {
  id: int("id").autoincrement().primaryKey(),
  marketId: int("marketId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  probability: int("probability").default(5000).notNull(), // basis points (5000 = 50%)
  totalShares: int("totalShares").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Outcome = typeof outcomes.$inferSelect;
export type InsertOutcome = typeof outcomes.$inferInsert;

/**
 * User positions in markets
 */
export const positions = mysqlTable("positions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  marketId: int("marketId").notNull(),
  outcomeId: int("outcomeId").notNull(),
  shares: int("shares").notNull(), // number of shares held
  averagePrice: int("averagePrice").notNull(), // average price paid per share in cents
  totalInvested: int("totalInvested").notNull(), // total amount invested in cents
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Position = typeof positions.$inferSelect;
export type InsertPosition = typeof positions.$inferInsert;

/**
 * Transaction history
 */
export const transactions = mysqlTable("transactions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: mysqlEnum("type", ["deposit", "withdraw", "buy", "sell", "payout", "fee"]).notNull(),
  amount: int("amount").notNull(), // in cents
  marketId: int("marketId"),
  outcomeId: int("outcomeId"),
  shares: int("shares"),
  price: int("price"), // price per share in cents
  balanceBefore: int("balanceBefore").notNull(), // in cents
  balanceAfter: int("balanceAfter").notNull(), // in cents
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = typeof transactions.$inferInsert;

/**
 * User balances
 */
export const balances = mysqlTable("balances", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  amount: int("amount").default(0).notNull(), // in cents
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Balance = typeof balances.$inferSelect;
export type InsertBalance = typeof balances.$inferInsert;

/**
 * Market comments/discussion
 */
export const comments = mysqlTable("comments", {
  id: int("id").autoincrement().primaryKey(),
  marketId: int("marketId").notNull(),
  userId: int("userId").notNull(),
  content: text("content").notNull(),
  upvotes: int("upvotes").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Comment = typeof comments.$inferSelect;
export type InsertComment = typeof comments.$inferInsert;

/**
 * User stats for leaderboard
 */
export const userStats = mysqlTable("userStats", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  totalProfitLoss: int("totalProfitLoss").default(0).notNull(), // in cents
  totalTrades: int("totalTrades").default(0).notNull(),
  marketsCreated: int("marketsCreated").default(0).notNull(),
  correctPredictions: int("correctPredictions").default(0).notNull(),
  totalPredictions: int("totalPredictions").default(0).notNull(),
  reputation: int("reputation").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserStats = typeof userStats.$inferSelect;
export type InsertUserStats = typeof userStats.$inferInsert;

/** Free, non-transferable, non-purchasable, non-redeemable points; never cents. */
export const predictPointWallets = mysqlTable("predictPointWallets", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "restrict" }),
  amount: int("amount").notNull().default(10000),
  currency: mysqlEnum("currency", ["PP"]).notNull().default("PP"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, table => [
  uniqueIndex("predictPointWallets_user_unique").on(table.userId),
  check("predictPointWallets_nonnegative", sql`${table.amount} >= 0`),
]);

/** Demo forecasts record personal estimates, not prices or market consensus. */
export const predictPointPredictions = mysqlTable("predictPointPredictions", {
  id: varchar("id", { length: 36 }).primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "restrict" }),
  marketId: varchar("marketId", { length: 100 }).notNull(),
  outcome: mysqlEnum("outcome", ["yes", "no"]).notNull(),
  stake: int("stake").notNull(),
  probability: double("probability"),
  probabilitySource: mysqlEnum("probabilitySource", ["user_estimate"]).notNull().default("user_estimate"),
  demonstration: boolean("demonstration").notNull().default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => [
  index("predictPointPredictions_user_created_idx").on(table.userId, table.createdAt),
  index("predictPointPredictions_market_idx").on(table.marketId),
  check("predictPointPredictions_stake_range", sql`${table.stake} BETWEEN 1 AND 1000`),
  check("predictPointPredictions_probability_range", sql`${table.probability} IS NULL OR ${table.probability} BETWEEN 0 AND 100`),
]);

/** Append-only through the API. Unique reference guarantees one welcome grant. */
export const predictPointLedger = mysqlTable("predictPointLedger", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => predictPointWallets.userId, { onDelete: "restrict" }),
  type: mysqlEnum("type", ["welcome_grant", "prediction"]).notNull(),
  amount: int("amount").notNull(),
  balanceBefore: int("balanceBefore").notNull(),
  balanceAfter: int("balanceAfter").notNull(),
  currency: mysqlEnum("currency", ["PP"]).notNull().default("PP"),
  reference: varchar("reference", { length: 100 }).notNull(),
  predictionId: varchar("predictionId", { length: 36 }).references(() => predictPointPredictions.id, { onDelete: "restrict" }),
  description: varchar("description", { length: 255 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => [
  uniqueIndex("predictPointLedger_reference_unique").on(table.reference),
  index("predictPointLedger_user_created_idx").on(table.userId, table.createdAt),
  index("predictPointLedger_prediction_idx").on(table.predictionId),
  check("predictPointLedger_balances_nonnegative", sql`${table.balanceBefore} >= 0 AND ${table.balanceAfter} >= 0`),
  check("predictPointLedger_balanced", sql`${table.balanceAfter} = ${table.balanceBefore} + ${table.amount}`),
  check("predictPointLedger_type_amount", sql`(${table.type} = 'welcome_grant' AND ${table.amount} = 10000 AND ${table.balanceBefore} = 0 AND ${table.balanceAfter} = 10000 AND ${table.predictionId} IS NULL) OR (${table.type} = 'prediction' AND ${table.amount} BETWEEN -1000 AND -1 AND ${table.predictionId} IS NOT NULL)`),
]);

/** Private enquiry data: write only via validated/rate-limited server endpoint. */
export const enterpriseEnquiries = mysqlTable("enterpriseEnquiries", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  organisation: varchar("organisation", { length: 180 }).notNull(),
  interest: varchar("interest", { length: 120 }).notNull(),
  message: text("message").notNull(),
  consent: boolean("consent").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => [
  index("enterpriseEnquiries_created_idx").on(table.createdAt),
  check("enterpriseEnquiries_consent_required", sql`${table.consent} = true`),
]);

/** Phase 1 cannot enable real-money products, even through configuration. */
export const foundationFeatureFlags = mysqlTable("foundationFeatureFlags", {
  id: int("id").autoincrement().primaryKey(),
  countryCode: varchar("countryCode", { length: 2 }).notNull().default("*"),
  product: varchar("product", { length: 64 }).notNull().default("*"),
  realMoney: boolean("realMoney").notNull().default(false),
  enabled: boolean("enabled").notNull().default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, table => [
  uniqueIndex("foundationFeatureFlags_scope_unique").on(table.countryCode, table.product),
  check("foundationFeatureFlags_real_money_disabled", sql`${table.realMoney} = false AND ${table.enabled} = false`),
]);
