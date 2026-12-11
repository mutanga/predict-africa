import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

vi.mock("./db", () => ({
  getCountryAnalytics: vi.fn().mockResolvedValue([{ country: "Zimbabwe", marketCount: 1, totalVolume: 0, tradeVolume: 0, tradeCount: 0 }]),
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

describe("countries analytics", () => {
  it("should return country analytics data structure", async () => {
    const { ctx } = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const countries = await caller.analytics.countries();

    expect(Array.isArray(countries)).toBe(true);
    
    if (countries.length > 0) {
      const country = countries[0];
      expect(country).toHaveProperty("country");
      expect(country).toHaveProperty("marketCount");
      expect(country).toHaveProperty("totalVolume");
      expect(country).toHaveProperty("tradeVolume");
      expect(country).toHaveProperty("tradeCount");
      
      expect(typeof country.country).toBe("string");
      expect(typeof country.marketCount).toBe("number");
      expect(typeof country.totalVolume).toBe("number");
      expect(typeof country.tradeVolume).toBe("number");
      expect(typeof country.tradeCount).toBe("number");
    }
  });

  it("should aggregate data correctly by country", async () => {
    const { ctx } = createTestContext();
    const caller = appRouter.createCaller(ctx);

    const countries = await caller.analytics.countries();

    // Each country should have unique name
    const countryNames = countries.map(c => c.country);
    const uniqueNames = new Set(countryNames);
    expect(countryNames.length).toBe(uniqueNames.size);

    // All numeric values should be non-negative
    countries.forEach(country => {
      expect(country.marketCount).toBeGreaterThanOrEqual(0);
      expect(country.totalVolume).toBeGreaterThanOrEqual(0);
      expect(country.tradeVolume).toBeGreaterThanOrEqual(0);
      expect(country.tradeCount).toBeGreaterThanOrEqual(0);
    });
  });
});
