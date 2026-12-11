import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Market queries
export async function getAllMarkets(filters?: {
  category?: string;
  region?: string;
  status?: string;
}) {
  const db = await getDb();
  if (!db) return [];

  const { markets } = await import("../drizzle/schema");
  const { eq, and, desc } = await import("drizzle-orm");

  let query = db.select().from(markets);

  const conditions = [];
  if (filters?.category) conditions.push(eq(markets.category, filters.category as any));
  if (filters?.region) conditions.push(eq(markets.region, filters.region));
  if (filters?.status) conditions.push(eq(markets.status, filters.status as any));

  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }

  return query.orderBy(desc(markets.createdAt));
}

export async function getMarketById(marketId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const { markets } = await import("../drizzle/schema");
  const { eq } = await import("drizzle-orm");

  const result = await db.select().from(markets).where(eq(markets.id, marketId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createMarket(market: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { markets } = await import("../drizzle/schema");
  const result = await db.insert(markets).values(market);
  return result;
}

export async function getMarketOutcomes(marketId: number) {
  const db = await getDb();
  if (!db) return [];

  const { outcomes } = await import("../drizzle/schema");
  const { eq } = await import("drizzle-orm");

  return db.select().from(outcomes).where(eq(outcomes.marketId, marketId));
}

export async function createOutcome(outcome: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { outcomes } = await import("../drizzle/schema");
  const result = await db.insert(outcomes).values(outcome);
  return result;
}

// Position queries
export async function getUserPositions(userId: number) {
  const db = await getDb();
  if (!db) return [];

  const { positions } = await import("../drizzle/schema");
  const { eq } = await import("drizzle-orm");

  return db.select().from(positions).where(eq(positions.userId, userId));
}

export async function getUserPositionInMarket(userId: number, marketId: number, outcomeId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const { positions } = await import("../drizzle/schema");
  const { eq, and } = await import("drizzle-orm");

  const result = await db
    .select()
    .from(positions)
    .where(and(eq(positions.userId, userId), eq(positions.marketId, marketId), eq(positions.outcomeId, outcomeId)))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createOrUpdatePosition(position: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { positions } = await import("../drizzle/schema");
  const existing = await getUserPositionInMarket(position.userId, position.marketId, position.outcomeId);

  if (existing) {
    const { eq, and } = await import("drizzle-orm");
    return db
      .update(positions)
      .set(position)
      .where(
        and(
          eq(positions.userId, position.userId),
          eq(positions.marketId, position.marketId),
          eq(positions.outcomeId, position.outcomeId)
        )
      );
  } else {
    return db.insert(positions).values(position);
  }
}

// Balance queries
export async function getUserBalance(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const { balances } = await import("../drizzle/schema");
  const { eq } = await import("drizzle-orm");

  const result = await db.select().from(balances).where(eq(balances.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createOrUpdateBalance(userId: number, amount: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { balances } = await import("../drizzle/schema");
  const existing = await getUserBalance(userId);

  if (existing) {
    const { eq } = await import("drizzle-orm");
    return db.update(balances).set({ amount }).where(eq(balances.userId, userId));
  } else {
    return db.insert(balances).values({ userId, amount });
  }
}

// Transaction queries
export async function createTransaction(transaction: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { transactions } = await import("../drizzle/schema");
  return db.insert(transactions).values(transaction);
}

export async function getUserTransactions(userId: number) {
  const db = await getDb();
  if (!db) return [];

  const { transactions } = await import("../drizzle/schema");
  const { eq, desc } = await import("drizzle-orm");

  return db.select().from(transactions).where(eq(transactions.userId, userId)).orderBy(desc(transactions.createdAt));
}

// Comment queries
export async function getMarketComments(marketId: number) {
  const db = await getDb();
  if (!db) return [];

  const { comments } = await import("../drizzle/schema");
  const { eq, desc } = await import("drizzle-orm");

  return db.select().from(comments).where(eq(comments.marketId, marketId)).orderBy(desc(comments.createdAt));
}

export async function createComment(comment: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { comments } = await import("../drizzle/schema");
  return db.insert(comments).values(comment);
}

// User stats queries
export async function getUserStats(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const { userStats } = await import("../drizzle/schema");
  const { eq } = await import("drizzle-orm");

  const result = await db.select().from(userStats).where(eq(userStats.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getLeaderboard(limit: number = 10) {
  const db = await getDb();
  if (!db) return [];

  const { userStats } = await import("../drizzle/schema");
  const { desc } = await import("drizzle-orm");

  return db.select().from(userStats).orderBy(desc(userStats.totalProfitLoss)).limit(limit);
}

export async function createOrUpdateUserStats(userId: number, stats: any) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { userStats } = await import("../drizzle/schema");
  const existing = await getUserStats(userId);

  if (existing) {
    const { eq } = await import("drizzle-orm");
    return db.update(userStats).set(stats).where(eq(userStats.userId, userId));
  } else {
    return db.insert(userStats).values({ userId, ...stats });
  }
}

// Market resolution functions
export async function resolveMarket(params: {
  marketId: number;
  winningOutcomeId: number;
  resolvedBy: number;
  resolutionNotes?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { markets } = await import("../drizzle/schema");
  const { eq } = await import("drizzle-orm");

  return db
    .update(markets)
    .set({
      status: "resolved",
      resolvedAt: new Date(),
      winningOutcomeId: params.winningOutcomeId,
      resolvedBy: params.resolvedBy,
      resolutionNotes: params.resolutionNotes || null,
    })
    .where(eq(markets.id, params.marketId));
}

export async function distributePayouts(marketId: number, winningOutcomeId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { positions, transactions } = await import("../drizzle/schema");
  const { eq, and } = await import("drizzle-orm");

  // Get all winning positions
  const winningPositions = await db
    .select()
    .from(positions)
    .where(and(eq(positions.marketId, marketId), eq(positions.outcomeId, winningOutcomeId)));

  // Distribute payouts to winners
  for (const position of winningPositions) {
    // Calculate payout (shares * $1 per share = shares * 100 cents)
    const payout = position.shares * 100;
    const profit = payout - position.totalInvested;

    // Update user balance
    const currentBalance = await getUserBalance(position.userId);
    const newBalance = (currentBalance?.amount || 0) + payout;
    await createOrUpdateBalance(position.userId, newBalance);

    // Create payout transaction
    await db.insert(transactions).values({
      userId: position.userId,
      type: "payout",
      amount: payout,
      balanceBefore: currentBalance?.amount || 0,
      balanceAfter: newBalance,
      marketId: marketId,
      outcomeId: winningOutcomeId,
      shares: position.shares,
      price: 100, // $1 per share
      description: `Market #${marketId} payout`,
    });

    // Update user stats
    const stats = await getUserStats(position.userId);
    if (stats) {
      await createOrUpdateUserStats(position.userId, {
        totalProfitLoss: stats.totalProfitLoss + profit,
        correctPredictions: stats.correctPredictions + 1,
      });
    }
  }

  // Update stats for losing positions
  const allPositions = await db.select().from(positions).where(eq(positions.marketId, marketId));
  const losingPositions = allPositions.filter((p) => p.outcomeId !== winningOutcomeId);

  for (const position of losingPositions) {
    const stats = await getUserStats(position.userId);
    if (stats) {
      await createOrUpdateUserStats(position.userId, {
        totalProfitLoss: stats.totalProfitLoss - position.totalInvested,
      });
    }
  }
}

// Analytics functions
export async function getMarketAnalytics(marketId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { transactions, positions, outcomes } = await import("../drizzle/schema");
  const { eq, sql } = await import("drizzle-orm");

  // Get trading volume over time (grouped by day)
  const volumeData = await db
    .select({
      date: sql<string>`DATE(${transactions.createdAt}) as date`,
      volume: sql<number>`SUM(${transactions.amount})`,
      tradeCount: sql<number>`COUNT(*)`,
    })
    .from(transactions)
    .where(eq(transactions.marketId, marketId))
    .groupBy(sql`date`)
    .orderBy(sql`date`);

  // Get price history for each outcome
  const priceHistory = await db
    .select({
      outcomeId: transactions.outcomeId,
      timestamp: transactions.createdAt,
      price: transactions.price,
    })
    .from(transactions)
    .where(eq(transactions.marketId, marketId))
    .orderBy(transactions.createdAt);

  // Get current outcome probabilities
  const currentOutcomes = await db
    .select()
    .from(outcomes)
    .where(eq(outcomes.marketId, marketId));

  // Get unique participants
  const participants = await db
    .select({
      userId: transactions.userId,
      totalVolume: sql<number>`SUM(${transactions.amount})`,
      tradeCount: sql<number>`COUNT(*)`,
    })
    .from(transactions)
    .where(eq(transactions.marketId, marketId))
    .groupBy(transactions.userId);

  // Get position distribution
  const positionDistribution = await db
    .select({
      outcomeId: positions.outcomeId,
      totalShares: sql<number>`SUM(${positions.shares})`,
      holderCount: sql<number>`COUNT(DISTINCT ${positions.userId})`,
    })
    .from(positions)
    .where(eq(positions.marketId, marketId))
    .groupBy(positions.outcomeId);

  return {
    volumeData,
    priceHistory,
    currentOutcomes,
    participants,
    positionDistribution,
  };
}

export async function getPlatformAnalytics() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { transactions, markets, users } = await import("../drizzle/schema");
  const { sql } = await import("drizzle-orm");

  // Total platform volume over time
  const platformVolume = await db
    .select({
      date: sql<string>`DATE(${transactions.createdAt}) as date`,
      volume: sql<number>`SUM(${transactions.amount})`,
      tradeCount: sql<number>`COUNT(*)`,
      uniqueUsers: sql<number>`COUNT(DISTINCT ${transactions.userId})`,
    })
    .from(transactions)
    .groupBy(sql`date`)
    .orderBy(sql`date`);

  // Markets by category
  const marketsByCategory = await db
    .select({
      category: markets.category,
      count: sql<number>`COUNT(*)`,
      totalVolume: sql<number>`COALESCE(SUM(${markets.totalVolume}), 0)`,
    })
    .from(markets)
    .groupBy(markets.category);

  // Top markets by volume
  const topMarkets = await db
    .select()
    .from(markets)
    .orderBy(sql`${markets.totalVolume} DESC`)
    .limit(10);

  // User growth over time
  const userGrowth = await db
    .select({
      date: sql<string>`DATE(${users.createdAt}) as date`,
      newUsers: sql<number>`COUNT(*)`,
    })
    .from(users)
    .groupBy(sql`date`)
    .orderBy(sql`date`);

  return {
    platformVolume,
    marketsByCategory,
    topMarkets,
    userGrowth,
  };
}


export async function getCountryAnalytics() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const { markets, transactions } = await import("../drizzle/schema");
  const { sql } = await import("drizzle-orm");

  // Markets by country
  const marketsByCountry = await db
    .select({
      country: markets.region,
      marketCount: sql<number>`COUNT(DISTINCT ${markets.id})`,
      totalVolume: sql<number>`COALESCE(SUM(${markets.totalVolume}), 0)`,
    })
    .from(markets)
    .where(sql`${markets.region} IS NOT NULL`)
    .groupBy(markets.region);

  // Trading volume by country (from transactions)
  const volumeByCountry = await db
    .select({
      country: markets.region,
      volume: sql<number>`COALESCE(SUM(${transactions.amount}), 0)`,
      tradeCount: sql<number>`COUNT(${transactions.id})`,
    })
    .from(transactions)
    .innerJoin(markets, sql`${transactions.marketId} = ${markets.id}`)
    .where(sql`${markets.region} IS NOT NULL`)
    .groupBy(markets.region);

  // Merge the data
  const countryData = marketsByCountry.map((market) => {
    const volume = volumeByCountry.find((v) => v.country === market.country);
    return {
      country: market.country || "Unknown",
      marketCount: typeof market.marketCount === "string" ? parseInt(market.marketCount) : market.marketCount,
      totalVolume: typeof market.totalVolume === "string" ? parseFloat(market.totalVolume) : market.totalVolume,
      tradeVolume: volume ? (typeof volume.volume === "string" ? parseFloat(volume.volume) : volume.volume) : 0,
      tradeCount: volume ? (typeof volume.tradeCount === "string" ? parseInt(volume.tradeCount) : volume.tradeCount) : 0,
    };
  });

  return countryData;
}
