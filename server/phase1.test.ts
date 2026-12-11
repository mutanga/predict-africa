import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

const dbMocks = vi.hoisted(() => ({
  getDb: vi.fn(), getMarketComments: vi.fn(), getLeaderboard: vi.fn(),
  getUserBalance: vi.fn(), createOrUpdateBalance: vi.fn(), createTransaction: vi.fn(),
}));
vi.mock("./db", () => dbMocks);
const pointMocks = vi.hoisted(() => ({
  getPredictPointBalance: vi.fn(), getPredictPointHistory: vi.fn(),
  createPredictPointPrediction: vi.fn(), getPredictPointPredictions: vi.fn(), saveEnterpriseEnquiry: vi.fn(),
}));
vi.mock("./phase1Db", () => pointMocks);
import { appRouter } from "./routers";
import { DEMO_MARKET_IDS } from "./phase1";

function context(userId: number | null = 7, ip = "192.0.2.7"): TrpcContext {
  return {
    user: userId === null ? null : {
      id: userId, openId: `private-${userId}`, email: "private@example.com", name: "Forecaster",
      loginMethod: "manus", role: "user", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date(),
    },
    req: { ip, protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}
const enquiry = {
  name: "Ada Forecaster", email: "ada@example.com", organisation: "Research University",
  interest: "Private workspaces", message: "Please tell us more about institutional forecasting.", consent: true as const,
};
beforeEach(() => vi.clearAllMocks());

describe("Phase 1 private points API", () => {
  it.each(["balance", "history", "predictions"] as const)("rejects anonymous %s", async method => {
    await expect(appRouter.createCaller(context(null)).points[method]()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(pointMocks.getPredictPointBalance).not.toHaveBeenCalled();
    expect(pointMocks.getPredictPointHistory).not.toHaveBeenCalled();
    expect(pointMocks.getPredictPointPredictions).not.toHaveBeenCalled();
  });
  it("rejects anonymous forecasts", async () => {
    await expect(appRouter.createCaller(context(null)).points.predict({
      marketId: DEMO_MARKET_IDS[0], outcome: "yes", stake: 100,
    })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(pointMocks.createPredictPointPrediction).not.toHaveBeenCalled();
  });
  it("scopes balance, history, predictions and stake to the session user only", async () => {
    pointMocks.getPredictPointBalance.mockResolvedValue({ amount: 10000, currency: "PP" });
    pointMocks.getPredictPointHistory.mockResolvedValue([]);
    pointMocks.getPredictPointPredictions.mockResolvedValue([]);
    pointMocks.createPredictPointPrediction.mockResolvedValue({ success: true, amount: 9900, currency: "PP", demonstration: true });
    const caller = appRouter.createCaller(context(42));
    expect(await caller.points.balance()).toEqual({ amount: 10000, currency: "PP" });
    expect(await caller.points.history()).toEqual([]);
    expect(await caller.points.predictions()).toEqual([]);
    const input = { marketId: DEMO_MARKET_IDS[0], outcome: "yes" as const, stake: 100, probability: 62.5 };
    await caller.points.predict(input);
    expect(pointMocks.getPredictPointBalance).toHaveBeenCalledWith(42);
    expect(pointMocks.getPredictPointHistory).toHaveBeenCalledWith(42);
    expect(pointMocks.getPredictPointPredictions).toHaveBeenCalledWith(42);
    expect(pointMocks.createPredictPointPrediction).toHaveBeenCalledWith(42, input);
  });
  it.each(DEMO_MARKET_IDS)("accepts coordinated demonstration ID %s", async marketId => {
    const clock = vi.spyOn(Date, "now").mockReturnValue(Date.parse("2026-12-10T12:00:00Z"));
    try {
      await appRouter.createCaller(context()).points.predict({ marketId, outcome: "no", stake: 1 });
      expect(pointMocks.createPredictPointPrediction).toHaveBeenCalledWith(7, { marketId, outcome: "no", stake: 1 });
    } finally {
      clock.mockRestore();
    }
  });
  it.each([
    { stake: 0 }, { stake: -1 }, { stake: 1001 }, { stake: 1.1 },
    { marketId: "arbitrary-market" }, { marketId: 1 }, { outcome: "maybe" },
    { probability: -1 }, { probability: 101 }, { probability: Number.NaN },
    { price: 0.01 }, { userId: 999 }, { shares: 100 },
  ])("rejects unsafe input %j before reaching storage", async extra => {
    await expect(appRouter.createCaller(context()).points.predict({
      marketId: DEMO_MARKET_IDS[0], outcome: "yes", stake: 10, ...extra,
    } as never)).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(pointMocks.createPredictPointPrediction).not.toHaveBeenCalled();
  });
  it.each([0, 100])("accepts probability boundary %s as a personal estimate", async probability => {
    await appRouter.createCaller(context()).points.predict({ marketId: DEMO_MARKET_IDS[0], outcome: "yes", stake: 1000, probability });
    expect(pointMocks.createPredictPointPrediction).toHaveBeenCalledWith(7, expect.objectContaining({ probability }));
  });
});

describe("Phase 1 cash safety and honest foundations", () => {
  it("retains wallet.deposit but forbids it without reading or writing legacy storage", async () => {
    await expect(appRouter.createCaller(context()).wallet.deposit({ amount: 100 })).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(dbMocks.getDb).not.toHaveBeenCalled();
    expect(dbMocks.getUserBalance).not.toHaveBeenCalled();
    expect(dbMocks.createOrUpdateBalance).not.toHaveBeenCalled();
    expect(dbMocks.createTransaction).not.toHaveBeenCalled();
  });
  it("keeps cash disabled for every country and product even if env requests it", async () => {
    vi.stubEnv("REAL_MONEY_ENABLED", "true");
    try {
      const caller = appRouter.createCaller(context(null));
      for (const scope of [undefined, { countryCode: "ZW", product: "mpesa" }, { countryCode: "NG", product: "crypto" }]) {
        expect(await caller.foundation.flags(scope)).toMatchObject({
          realMoney: false, deposits: false, withdrawals: false, purchases: false, transfers: false,
          redemptions: false, cashPrizes: false, aiEnabled: false, countryEnabled: false, productEnabled: false,
          currency: "PP", scope: { realMoney: false, enabled: false },
        });
      }
    } finally { vi.unstubAllEnvs(); }
  });
  it("returns honest empty notifications only to authenticated users", async () => {
    expect(await appRouter.createCaller(context()).foundation.notifications()).toEqual([]);
    await expect(appRouter.createCaller(context(null)).foundation.notifications()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
});

describe("enterprise enquiry", () => {
  it("normalizes validated contact details, omits honeypot, and waits for storage", async () => {
    pointMocks.saveEnterpriseEnquiry.mockResolvedValue({ success: true });
    expect(await appRouter.createCaller(context(null, "192.0.2.20")).enterprise.enquire({
      ...enquiry, email: "  ADA@EXAMPLE.COM ", name: "  Ada Forecaster  ", honeypot: "",
    })).toEqual({ success: true });
    expect(pointMocks.saveEnterpriseEnquiry).toHaveBeenCalledWith(enquiry);
  });
  it.each([
    { name: " " }, { email: "not-email" }, { organisation: " " }, { interest: " " },
    { message: "short" }, { consent: false }, { consent: undefined }, { message: "x".repeat(4001) },
  ])("rejects invalid or unconsented enquiries %j", async extra => {
    await expect(appRouter.createCaller(context(null, "192.0.2.21")).enterprise.enquire({ ...enquiry, ...extra } as never))
      .rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(pointMocks.saveEnterpriseEnquiry).not.toHaveBeenCalled();
  });
  it("rejects a filled honeypot without claiming success", async () => {
    await expect(appRouter.createCaller(context(null, "192.0.2.22")).enterprise.enquire({ ...enquiry, honeypot: "bot" }))
      .rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(pointMocks.saveEnterpriseEnquiry).not.toHaveBeenCalled();
  });
  it("does not fabricate success when the database is unavailable", async () => {
    pointMocks.saveEnterpriseEnquiry.mockRejectedValueOnce(new Error("Storage unavailable"));
    await expect(appRouter.createCaller(context(null, "192.0.2.23")).enterprise.enquire({ ...enquiry, email: "failure@example.com" }))
      .rejects.toThrow("Storage unavailable");
  });
  it("limits repeated enquiries by email even across different IPs", async () => {
    pointMocks.saveEnterpriseEnquiry.mockResolvedValue({ success: true });
    for (let index = 0; index < 3; index++) {
      await appRouter.createCaller(context(null, `192.0.2.${30 + index}`)).enterprise.enquire({ ...enquiry, email: "limit@example.com" });
    }
    await expect(appRouter.createCaller(context(null, "192.0.2.33")).enterprise.enquire({ ...enquiry, email: "limit@example.com" }))
      .rejects.toMatchObject({ code: "TOO_MANY_REQUESTS" });
    expect(pointMocks.saveEnterpriseEnquiry).toHaveBeenCalledTimes(3);
  });
  it("limits repeated enquiries by IP even with different emails", async () => {
    pointMocks.saveEnterpriseEnquiry.mockResolvedValue({ success: true });
    const caller = appRouter.createCaller(context(null, "192.0.2.40"));
    for (let index = 0; index < 5; index++) await caller.enterprise.enquire({ ...enquiry, email: `ip-${index}@example.com` });
    await expect(caller.enterprise.enquire({ ...enquiry, email: "ip-6@example.com" })).rejects.toMatchObject({ code: "TOO_MANY_REQUESTS" });
    expect(pointMocks.saveEnterpriseEnquiry).toHaveBeenCalledTimes(5);
  });
});

describe("public identity projection", () => {
  it.each(["comments", "leaderboard"] as const)("never includes private fields in %s", async endpoint => {
    const privateUser = { id: 7, name: "Public name", email: "secret@example.com", openId: "secret-oauth", role: "admin", loginMethod: "manus" };
    const limit = vi.fn().mockResolvedValue([privateUser]);
    const select = vi.fn(() => ({ from: () => ({ where: () => ({ limit }) }) }));
    dbMocks.getDb.mockResolvedValue({ select });
    dbMocks.getMarketComments.mockResolvedValue([{ id: 1, marketId: 1, userId: 7, content: "Reasoned forecast" }]);
    dbMocks.getLeaderboard.mockResolvedValue([{ id: 1, userId: 7, totalPredictions: 10 }]);
    const caller = appRouter.createCaller(context(null));
    const result = endpoint === "comments" ? await caller.markets.getComments({ marketId: 1 }) : await caller.leaderboard.top();
    expect(result[0]?.user).toEqual({ id: 7, name: "Public name" });
    expect(Object.keys(select.mock.calls[0][0])).toEqual(["id", "name"]);
    expect(JSON.stringify(result)).not.toContain("secret");
    expect(JSON.stringify(result)).not.toContain("loginMethod");
  });
  it("bounds public leaderboard queries", async () => {
    await expect(appRouter.createCaller(context(null)).leaderboard.top({ limit: 10001 })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(dbMocks.getLeaderboard).not.toHaveBeenCalled();
  });
});
