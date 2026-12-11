import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

vi.mock("./db", () => ({
  getMarketAnalytics: vi.fn().mockResolvedValue({ volumeData: [], priceHistory: [], currentOutcomes: [], participants: [], positionDistribution: [] }),
  getPlatformAnalytics: vi.fn().mockResolvedValue({ platformVolume: [], marketsByCategory: [{ category: "other", count: 1, totalVolume: 0 }], topMarkets: [], userGrowth: [] }),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createTestContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@predict.africa",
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

describe("analytics", () => {
  it("should return market analytics data structure", async () => {
    const { ctx } = createTestContext();
    const caller = appRouter.createCaller(ctx);

    // Test with market ID 1 (from seed data)
    const analytics = await caller.analytics.market({ marketId: 1 });

    expect(analytics).toBeDefined();
    expect(analytics).toHaveProperty("volumeData");
    expect(analytics).toHaveProperty("priceHistory");
    expect(analytics).toHaveProperty("currentOutcomes");
    expect(analytics).toHaveProperty("participants");
    expect(analytics).toHaveProperty("positionDistribution");
    
    expect(Array.isArray(analytics.volumeData)).toBe(true);
    expect(Array.isArray(analytics.priceHistory)).toBe(true);
    expect(Array.isArray(analytics.currentOutcomes)).toBe(true);
    expect(Array.isArray(analytics.participants)).toBe(true);
    expect(Array.isArray(analytics.positionDistribution)).toBe(true);
  });

  it("should return platform analytics data structure", async () => {
    const { ctx } = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const analytics = await caller.analytics.platform();

    expect(analytics).toBeDefined();
    expect(analytics).toHaveProperty("platformVolume");
    expect(analytics).toHaveProperty("marketsByCategory");
    expect(analytics).toHaveProperty("topMarkets");
    expect(analytics).toHaveProperty("userGrowth");
    
    expect(Array.isArray(analytics.platformVolume)).toBe(true);
    expect(Array.isArray(analytics.marketsByCategory)).toBe(true);
    expect(Array.isArray(analytics.topMarkets)).toBe(true);
    expect(Array.isArray(analytics.userGrowth)).toBe(true);
  });

  it("should return markets grouped by category", async () => {
    const { ctx } = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const analytics = await caller.analytics.platform();

    expect(analytics.marketsByCategory.length).toBeGreaterThan(0);
    
    analytics.marketsByCategory.forEach((category) => {
      expect(category).toHaveProperty("category");
      expect(category).toHaveProperty("count");
      expect(category).toHaveProperty("totalVolume");
      // SQL aggregations may return strings or numbers depending on driver
      expect(["number", "string"]).toContain(typeof category.count);
      expect(["number", "string"]).toContain(typeof category.totalVolume);
    });
  });
});


describe("analytics participation privacy", () => {
  async function withParticipants(count: number, role: 'admin'|'user'|null) {
    const {getMarketAnalytics}=await import('./db');
    vi.mocked(getMarketAnalytics).mockResolvedValueOnce({volumeData:[],priceHistory:[],currentOutcomes:[],positionDistribution:[],participants:Array.from({length:count},(_,i)=>({userId:i+1,totalVolume:100,positionCount:1}))} as any);
    const {ctx}=createTestContext();
    if(role===null)ctx.user=null;else ctx.user!.role=role;
    return appRouter.createCaller(ctx).analytics.market({marketId:1});
  }
  it('withholds participant identifiers and small public samples',async()=>{const result=await withParticipants(3,null);expect(result.participants).toEqual([]);expect(result.participantCount).toBeNull();expect(result.participationRestricted).toBe(true);});
  it('publishes only thresholded aggregate counts to members',async()=>{const result=await withParticipants(5,'user');expect(result.participants).toEqual([]);expect(result.participantCount).toBe(5);});
  it('preserves participation administration for admins',async()=>{const result=await withParticipants(3,'admin');expect(result.participants).toHaveLength(3);expect(result.participationRestricted).toBe(false);});
});
