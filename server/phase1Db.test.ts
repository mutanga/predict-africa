import { beforeEach, describe, expect, it, vi } from "vitest";
import { getTableName } from "drizzle-orm";
import { MySqlDialect } from "drizzle-orm/mysql-core";
const mocks = vi.hoisted(() => ({ getDb: vi.fn() }));
vi.mock("./db", () => mocks);
import { createPredictPointPrediction, getPredictPointBalance, getPredictPointHistory, getPredictPointPredictions, saveEnterpriseEnquiry } from "./phase1Db";

type Row = Record<string, any>;
type State = Record<string, Row[]>;
/** Deliberately fake storage; never creates a MySQL connection. It models atomic
 * transactions and unique keys, while recording row-lock order and query scopes.
 */
function createMemoryDatabase() {
  let state: State = { predictPointWallets: [], predictPointLedger: [], predictPointPredictions: [], enterpriseEnquiries: [] };
  let queue = Promise.resolve();
  const events: string[] = [];
  const scopes: number[] = [];
  const failures = { prediction: false, predictionLedger: false, welcomeLedger: false, enquiry: false };
  const dialect = new MySqlDialect();
  function operations(snapshot: State) {
    const lockedUsers = new Set<number>();
    return {
      insert(table: any) {
        const tableName = getTableName(table);
        return { values(value: Row) {
          const apply = (duplicate: boolean) => {
            if (tableName === "predictPointPredictions" && failures.prediction) throw new Error("private SQL driver failure");
            if (tableName === "enterpriseEnquiries" && failures.enquiry) throw new Error("private enquiry insert failure");
            if (tableName === "predictPointLedger" && ((failures.predictionLedger && value.type === "prediction") || (failures.welcomeLedger && value.type === "welcome_grant"))) throw new Error("private ledger insert failure");
            const rows = snapshot[tableName];
            const existing = rows.find(row => tableName === "predictPointWallets" ? row.userId === value.userId
              : tableName === "predictPointLedger" ? row.reference === value.reference : false);
            if (existing) {
              if (!duplicate) throw new Error("duplicate unique key");
              events.push(`duplicate:${tableName}`);
              return;
            }
            events.push(`insert:${tableName}:${value.type ?? ""}`);
            rows.push({ id: rows.length + 1, createdAt: new Date(), currency: "PP", ...value });
          };
          return {
            onDuplicateKeyUpdate() { return Promise.resolve().then(() => apply(true)); },
            then(resolve: (value?: unknown) => unknown, reject: (error: unknown) => unknown) { return Promise.resolve().then(() => apply(false)).then(resolve, reject); },
          };
        } };
      },
      select(projection?: Record<string, any>) {
        let tableName = ""; let userId: number | undefined; let maximum = 100;
        const result = () => snapshot[tableName].filter(row => userId === undefined || row.userId === userId).slice(0, maximum)
          .map(row => projection ? Object.fromEntries(Object.keys(projection).map(key => [key, row[key]])) : { ...row });
        const builder = {
          from(table: any) { tableName = getTableName(table); return builder; },
          where(condition: any) { userId = dialect.sqlToQuery(condition).params[0] as number; scopes.push(userId); return builder; },
          limit(value: number) { maximum = value; return builder; },
          orderBy() { return builder; },
          for(mode: string) { expect(mode).toBe("update"); lockedUsers.add(userId!); events.push(`lock:${userId}`); return Promise.resolve(result()); },
          then(resolve: (value: Row[]) => unknown, reject: (error: unknown) => unknown) { return Promise.resolve(result()).then(resolve, reject); },
        };
        return builder;
      },
      update(table: any) {
        return { set(value: Row) { return { async where(condition: any) {
          const userId = dialect.sqlToQuery(condition).params[0] as number;
          expect(lockedUsers.has(userId)).toBe(true);
          events.push(`debit:${userId}`);
          const row = snapshot[getTableName(table)].find(row => row.userId === userId)!;
          Object.assign(row, value);
        } }; } };
      },
    };
  }
  const db = {
    ...operations(state),
    transaction(callback: (tx: ReturnType<typeof operations>) => Promise<any>) {
      const result = queue.then(async () => {
        const snapshot = structuredClone(state);
        events.push("begin");
        try {
          const value = await callback(operations(snapshot));
          state = snapshot;
          Object.assign(db, operations(state));
          events.push("commit");
          return value;
        } catch (error) { events.push("rollback"); throw error; }
      });
      queue = result.then(() => undefined, () => undefined);
      return result;
    },
  };
  return { db, events, scopes, failures, get state() { return state; } };
}
let memory: ReturnType<typeof createMemoryDatabase>;
beforeEach(() => { vi.clearAllMocks(); memory = createMemoryDatabase(); mocks.getDb.mockResolvedValue(memory.db); });

const forecast = { marketId: "zimbabwe-inflation-2027", outcome: "yes" as const, stake: 1000, probability: 62.5 };
describe("virtual PP transactional accounting", () => {
  it("grants exactly once even with 20 concurrent first balance requests", async () => {
    const balances = await Promise.all(Array.from({ length: 20 }, () => getPredictPointBalance(7)));
    expect(balances.every(balance => balance.amount === 10000 && balance.currency === "PP")).toBe(true);
    expect(memory.state.predictPointWallets).toHaveLength(1);
    expect(memory.state.predictPointLedger).toHaveLength(1);
    expect(memory.state.predictPointLedger[0]).toMatchObject({ type: "welcome_grant", amount: 10000, balanceBefore: 0, balanceAfter: 10000, reference: "welcome:7" });
  });
  it("never resets a spent balance when revisiting balance", async () => {
    await getPredictPointBalance(7);
    expect(await createPredictPointPrediction(7, forecast)).toMatchObject({ success: true, amount: 9000, currency: "PP", demonstration: true });
    expect(await getPredictPointBalance(7)).toEqual({ amount: 9000, currency: "PP" });
    expect(memory.state.predictPointLedger.filter(row => row.type === "welcome_grant")).toHaveLength(1);
    const debitIndex = memory.events.indexOf("debit:7");
    expect(memory.events.slice(0, debitIndex)).toContain("lock:7");
  });
  it("charges the stake only and stores probability as a personal estimate", async () => {
    await createPredictPointPrediction(7, { ...forecast, probability: 1, stake: 200 });
    expect(memory.state.predictPointWallets[0].amount).toBe(9800);
    expect(memory.state.predictPointPredictions[0]).toMatchObject({ stake: 200, probability: 1, probabilitySource: "user_estimate", demonstration: true });
    expect(memory.state.predictPointLedger[1]).toMatchObject({ amount: -200, balanceBefore: 10000, balanceAfter: 9800, predictionId: memory.state.predictPointPredictions[0].id });
    expect(Object.keys(memory.state)).not.toContain("balances");
    expect(Object.keys(memory.state)).not.toContain("transactions");
  });
  it("prevents concurrent overspending and commits only affordable forecasts", async () => {
    const results = await Promise.allSettled(Array.from({ length: 12 }, () => createPredictPointPrediction(7, forecast)));
    expect(results.filter(result => result.status === "fulfilled")).toHaveLength(10);
    expect(results.filter(result => result.status === "rejected")).toHaveLength(2);
    expect(memory.state.predictPointWallets[0].amount).toBe(0);
    expect(memory.state.predictPointPredictions).toHaveLength(10);
    expect(memory.state.predictPointLedger).toHaveLength(11);
    expect(memory.state.predictPointLedger.reduce((sum, row) => sum + row.amount, 0)).toBe(0);
  });
  it.each(["prediction", "predictionLedger"] as const)("rolls back wallet debit and forecast when %s fails", async failure => {
    await getPredictPointBalance(7);
    memory.failures[failure] = true;
    await expect(createPredictPointPrediction(7, forecast)).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    expect(memory.state.predictPointWallets[0].amount).toBe(10000);
    expect(memory.state.predictPointPredictions).toHaveLength(0);
    expect(memory.state.predictPointLedger).toHaveLength(1);
    expect(memory.events.at(-1)).toBe("rollback");
  });
  it("rolls back a first wallet if welcome ledger insertion fails", async () => {
    memory.failures.welcomeLedger = true;
    await expect(getPredictPointBalance(7)).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    expect(memory.state.predictPointWallets).toHaveLength(0);
    expect(memory.state.predictPointLedger).toHaveLength(0);
  });
  it("isolates every user's wallet, history and forecasts", async () => {
    await createPredictPointPrediction(7, forecast);
    await createPredictPointPrediction(8, { ...forecast, stake: 300, probability: undefined });
    expect(await getPredictPointBalance(7)).toEqual({ amount: 9000, currency: "PP" });
    expect(await getPredictPointBalance(8)).toEqual({ amount: 9700, currency: "PP" });
    const history = await getPredictPointHistory(8);
    expect(history).toHaveLength(2);
    expect(history[1]).toMatchObject({ amount: -300, balanceAfter: 9700 });
    const predictions = await getPredictPointPredictions(8);
    expect(predictions).toHaveLength(1);
    expect(predictions[0]).toMatchObject({ stake: 300, probability: null, probabilitySource: "user_estimate" });
    expect(predictions[0]).not.toHaveProperty("userId");
    expect(memory.scopes.at(-1)).toBe(8);
  });
  it.each([getPredictPointBalance, getPredictPointHistory, getPredictPointPredictions])("returns a service error, never a fake result, when database is absent", async operation => {
    mocks.getDb.mockResolvedValue(null);
    await expect(operation(7)).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
  });
  it("does not leak private SQL driver errors", async () => {
    memory.failures.prediction = true;
    await expect(createPredictPointPrediction(7, forecast)).rejects.toThrow("Storage is unavailable");
    expect(memory.state.predictPointWallets).toHaveLength(0);
  });
});

describe("enterprise storage", () => {
  const enquiry = { name: "Ada Forecaster", email: "ada@example.com", organisation: "University", interest: "Research", message: "Please send further information.", consent: true as const };
  it("reports success only after the insert completes", async () => {
    expect(await saveEnterpriseEnquiry(enquiry)).toEqual({ success: true });
    expect(memory.state.enterpriseEnquiries[0]).toMatchObject(enquiry);
  });
  it("fails honestly if database is absent", async () => {
    mocks.getDb.mockResolvedValue(null);
    await expect(saveEnterpriseEnquiry(enquiry)).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
  });
  it("fails honestly if insertion fails, with no private driver details", async () => {
    memory.failures.enquiry = true;
    await expect(saveEnterpriseEnquiry(enquiry)).rejects.toThrow("Storage is unavailable");
    expect(memory.state.enterpriseEnquiries).toHaveLength(0);
  });
});
