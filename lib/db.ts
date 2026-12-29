import { randomBytes, scryptSync } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { schema } from "./schema.mjs";

// Vercel's deployment filesystem is read-only, so fall back to the temp directory there.
const fallbackDir = process.env.VERCEL ? path.join(/*turbopackIgnore: true*/ os.tmpdir(), "embee") : "data";
export const dataDir = path.resolve(/*turbopackIgnore: true*/ process.env.DATA_DIR || fallbackDir);
export const uploadDir = path.join(/*turbopackIgnore: true*/ dataDir, "uploads");

const g = globalThis as unknown as { embeeDb?: DatabaseSync };

function seedAdmin(conn: DatabaseSync) {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 8 || password.length > 128) return;
  if (conn.prepare("SELECT 1 FROM users WHERE email = ?").get(email)) return;
  const salt = randomBytes(16);
  const hash = `${salt.toString("hex")}:${scryptSync(password, salt, 64).toString("hex")}`;
  conn
    .prepare(
      "INSERT INTO users (role, organisation, name, email, password_hash, approved) VALUES ('admin', 'Embee', 'Embee admin', ?, ?, 1)",
    )
    .run(email, hash);
}

export function db() {
  if (!g.embeeDb) {
    fs.mkdirSync(uploadDir, { recursive: true });
    const conn = new DatabaseSync(path.join(/*turbopackIgnore: true*/ dataDir, "embee.db"));
    conn.exec(schema);
    seedAdmin(conn);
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
