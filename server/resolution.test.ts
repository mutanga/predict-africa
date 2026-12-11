import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

vi.mock("./db", () => ({
  resolveMarket: vi.fn().mockResolvedValue(undefined),
  distributePayouts: vi.fn().mockResolvedValue(undefined),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@predict.africa",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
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

function createUserContext(): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "regular-user",
    email: "user@predict.africa",
    name: "Regular User",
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

describe("resolution", () => {
  it("should reject non-admin users from resolving markets", async () => {
    const { ctx } = createUserContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.resolution.resolve({
        marketId: 1,
        winningOutcomeId: 1,
        resolutionNotes: "Test resolution",
      })
    ).rejects.toThrow("Only admins can resolve markets");
  });

  it("should allow admin users to access resolution endpoint", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    expect(await caller.resolution.resolve({
      marketId: 999999,
      winningOutcomeId: 1,
      resolutionNotes: "Test resolution",
    })).toEqual({ success: true });
  });
});
