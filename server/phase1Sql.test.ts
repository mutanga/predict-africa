import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
const mysql = readFileSync(new URL("../drizzle/0003_lame_shriek.sql", import.meta.url), "utf8");
const postgres = readFileSync(new URL("../supabase/migrations/202612100001_phase1_foundation.sql", import.meta.url), "utf8");

describe("unapplied additive Phase 1 migrations", () => {
  it("never alters or deletes legacy MySQL tables and is rerunnable", () => {
    expect(mysql).not.toMatch(/\b(DROP|ALTER|TRUNCATE|DELETE)\s+(TABLE|FROM)/i);
    expect(mysql.match(/CREATE TABLE IF NOT EXISTS/g)).toHaveLength(5);
    for (const table of ["predictPointWallets", "predictPointLedger", "predictPointPredictions", "enterpriseEnquiries", "foundationFeatureFlags"]) {
      expect(mysql).toContain(`CREATE TABLE IF NOT EXISTS \`${table}\``);
    }
    expect(mysql).toContain("ENGINE=InnoDB");
    expect(mysql).toContain("FOREIGN KEY (`userId`) REFERENCES `users` (`id`)");
    expect(mysql).toContain("UNIQUE (`userId`)");
    expect(mysql).toContain("UNIQUE (`reference`)");
    expect(mysql).toContain("CHECK (`realMoney` = false AND `enabled` = false)");
  });
  it("establishes every requested PostgreSQL table with RLS and no legacy replacements", () => {
    for (const table of ["profiles", "countries", "categories", "markets", "outcomes", "probability_history", "wallets", "ledger", "predictions", "resolutions", "bookmarks", "notifications", "audit_logs", "feature_flags", "enquiries"]) {
      expect(postgres).toContain(`CREATE TABLE IF NOT EXISTS predict_foundation.${table}`);
      expect(postgres).toContain(`'${table}'`);
    }
    expect(postgres).toContain("ENABLE ROW LEVEL SECURITY");
    expect(postgres).toContain("REFERENCES auth.users(id)");
    expect(postgres).toContain("CREATE INDEX IF NOT EXISTS");
    expect(postgres).not.toMatch(/\b(DROP|TRUNCATE)\s+TABLE/i);
  });
  it("allows only self reads of virtual accounts with no direct client accounting writes", () => {
    for (const table of ["wallets", "ledger", "predictions"]) {
      expect(postgres).toMatch(new RegExp(`ON predict_foundation\\.${table} FOR SELECT TO authenticated USING\\(user_id=\\(SELECT auth\\.uid\\(\\)\\)\\)`));
      expect(postgres).not.toMatch(new RegExp(`ON predict_foundation\\.${table} FOR (INSERT|UPDATE|DELETE|ALL) TO (anon|authenticated)`));
    }
    expect(postgres).toContain("ledger_one_welcome_per_user");
    expect(postgres).toContain("FOR UPDATE");
    expect(postgres).toContain("CHECK (currency = 'PP')");
    expect(postgres).toContain("CHECK (NOT real_money)");
    expect(postgres).not.toMatch(/GRANT (INSERT|UPDATE|DELETE|ALL) ON predict_foundation\.(wallets|ledger|predictions|enquiries) TO (anon|authenticated)/);
  });
  it("keeps enquiry, role and audit access server-only and public profiles projected with opt-in", () => {
    expect(postgres).not.toMatch(/CREATE POLICY[^;]+ON predict_foundation\.(enquiries|audit_logs) /);
    expect(postgres).not.toMatch(/ON predict_foundation\.profile_roles FOR (INSERT|UPDATE|DELETE|ALL)/);
    expect(postgres).toContain("RETURNS TABLE(id uuid, name text)");
    expect(postgres).toContain("WHERE p.is_public");
    expect(postgres).toContain("REVOKE ALL ON ALL FUNCTIONS IN SCHEMA predict_foundation FROM PUBLIC,anon,authenticated");
    expect(postgres).toContain("SET search_path = pg_catalog,predict_foundation");
    expect(postgres).toContain("NOT APPLIED");
  });
});
