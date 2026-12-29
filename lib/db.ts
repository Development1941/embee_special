import { randomBytes, scryptSync } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { DEMO_PASSWORD, demoAccounts } from "./demo";
import { schema } from "./schema.mjs";

// Vercel's deployment filesystem is read-only, so fall back to the temp directory there.
const fallbackDir = process.env.VERCEL ? path.join(/*turbopackIgnore: true*/ os.tmpdir(), "embee") : "data";
export const dataDir = path.resolve(/*turbopackIgnore: true*/ fallbackDir);
export const uploadDir = path.join(/*turbopackIgnore: true*/ dataDir, "uploads");

const g = globalThis as unknown as { embeeDb?: DatabaseSync };

function seedDemo(conn: DatabaseSync) {
  const profiles: Record<string, object> = {
    firm: { practice: "Investment bank or debt advisor", volume: "5" },
    fund: { minTicket: 10, maxTicket: 100, situations: ["one-time-settlement", "lender-takeover"] },
  };
  let hash = "";
  for (const a of demoAccounts) {
    if (conn.prepare("SELECT 1 FROM users WHERE email = ?").get(a.email)) continue;
    if (!hash) {
      const salt = randomBytes(16);
      hash = `${salt.toString("hex")}:${scryptSync(DEMO_PASSWORD, salt, 64).toString("hex")}`;
    }
    const { lastInsertRowid } = conn
      .prepare(
        `INSERT INTO users (role, organisation, name, city, email, phone, password_hash, profile, approved)
         VALUES (?, ?, ?, 'Chandigarh', ?, '9876543210', ?, ?, ?)`,
      )
      .run(a.role, a.organisation, a.name, a.email, hash, JSON.stringify(profiles[a.role] ?? {}), a.role === "admin" ? 1 : 0);
    if (a.role === "company") {
      const deadline = new Date(Date.now() + 45 * 86400000).toISOString().slice(0, 10);
      conn
        .prepare(
          `INSERT INTO cases (owner_id, company, situation, amount, deadline, revenue, security, score)
           VALUES (?, ?, 'one-time-settlement', 25, ?, 80, 'partial', 70)`,
        )
        .run(lastInsertRowid, a.organisation, deadline);
    }
  }
}

export function db() {
  if (!g.embeeDb) {
    fs.mkdirSync(uploadDir, { recursive: true });
    const conn = new DatabaseSync(path.join(/*turbopackIgnore: true*/ dataDir, "embee.db"));
    conn.exec(schema);
    seedDemo(conn);
    g.embeeDb = conn;
  }
  return g.embeeDb;
}

export function transaction<T>(fn: () => T): T {
  const conn = db();
  conn.exec("BEGIN");
  try {
    const result = fn();
    conn.exec("COMMIT");
    return result;
  } catch (e) {
    conn.exec("ROLLBACK");
    throw e;
  }
}
