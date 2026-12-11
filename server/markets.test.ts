import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Unit-test fixtures, not live activity: no test may mutate the real database.
vi.mock("./db", () => ({
  getDb: vi.fn().mockResolvedValue(null),
  getAllMarkets: vi.fn(async (filters?: { category?: string }) => [{ id: 1, title: "Test Market", category: filters?.category ?? "other" }]),
  getMarketById: vi.fn(async (id: number) => ({ id, title: "Test Market" })),
  getMarketOutcomes: vi.fn(async () => [{ id: 1, name: "Yes" }, { id: 2, name: "No" }]),
  createMarket: vi.fn().mockResolvedValue([{ insertId: 2 }]),
  createOutcome: vi.fn().mockResolvedValue(undefined),
  getUserStats: vi.fn().mockResolvedValue({ userId: 1, totalProfitLoss: 0, totalTrades: 0, marketsCreated: 0 }),
  createOrUpdateUserStats: vi.fn().mockResolvedValue(undefined),
  getUserBalance: vi.fn().mockResolvedValue({ userId: 1, amount: 0 }),
  getUserTransactions: vi.fn().mockResolvedValue([]),
  getLeaderboard: vi.fn().mockResolvedValue([]),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return { ctx };
}

describe("markets", () => {
  it("should list all markets", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const markets = await caller.markets.list();

    expect(Array.isArray(markets)).toBe(true);
    expect(markets.length).toBeGreaterThan(0);
  });

  it("should filter markets by category", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const markets = await caller.markets.list({ category: "football" });

    expect(Array.isArray(markets)).toBe(true);
    markets.forEach((market) => {
      expect(market.category).toBe("football");
    });
  });

  it("should get market by id", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const market = await caller.markets.getById({ id: 1 });

    expect(market).toBeDefined();
    expect(market?.id).toBe(1);
    expect(market?.title).toBeDefined();
  });

  it("should get market outcomes", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const outcomes = await caller.markets.getOutcomes({ marketId: 1 });

    expect(Array.isArray(outcomes)).toBe(true);
    expect(outcomes.length).toBeGreaterThanOrEqual(2);
    expect(outcomes[0]?.name).toBeDefined();
  });

  it("should create a new market", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.markets.create({
      title: "Test Market",
      description: "This is a test market for predictions",
      category: "other",
      resolutionDate: new Date("2025-12-31"),
      outcomes: ["Option A", "Option B"],
    });

    expect(result).toBeDefined();
    expect(result.marketId).toBeGreaterThan(0);
  });
});

describe("wallet", () => {
  it("should get user balance", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const balance = await caller.wallet.balance();

    expect(balance).toBeDefined();
    expect(balance.userId).toBe(1);
    expect(typeof balance.amount).toBe("number");
  });

  it("should forbid deposits during Phase 1", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.wallet.deposit({ amount: 10000 })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("should get transaction history", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const transactions = await caller.wallet.transactions();

    expect(Array.isArray(transactions)).toBe(true);
  });
});

describe("profile", () => {
  it("should get user stats", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const stats = await caller.profile.stats();

    expect(stats).toBeDefined();
    expect(stats.userId).toBe(1);
    expect(typeof stats.totalProfitLoss).toBe("number");
    expect(typeof stats.totalTrades).toBe("number");
  });
});

describe("leaderboard", () => {
  it("should get top predictors", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const leaderboard = await caller.leaderboard.top({ limit: 10 });

    expect(Array.isArray(leaderboard)).toBe(true);
  });
});
