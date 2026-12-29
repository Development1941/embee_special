import { randomBytes, scryptSync } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { DatabaseSync } from "node:sqlite";
import { schema } from "../lib/schema.mjs";

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const email = (process.argv[2] || (await rl.question("Admin email: "))).trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD || (await rl.question("Admin password (8+ characters): "));
rl.close();

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 128) {
  console.error("Provide a valid email and a password of 8 to 128 characters.");
  process.exit(1);
}

const dir = path.resolve(process.env.DATA_DIR || path.join(process.cwd(), "data"));
fs.mkdirSync(path.join(dir, "uploads"), { recursive: true });
const db = new DatabaseSync(path.join(dir, "embee.db"));
db.exec(schema);

const salt = randomBytes(16);
const hash = `${salt.toString("hex")}:${scryptSync(password, salt, 64).toString("hex")}`;
const existing = db.prepare("SELECT id, role FROM users WHERE email = ?").get(email);

if (existing && existing.role !== "admin") {
  console.error("That email belongs to a non-admin account.");
  process.exit(1);
}
if (existing) {
  db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hash, existing.id);
  db.prepare("DELETE FROM sessions WHERE user_id = ?").run(existing.id);
  console.log(`Updated the password for ${email}.`);
} else {
  db.prepare(
    "INSERT INTO users (role, organisation, name, email, password_hash, approved) VALUES ('admin', 'Embee', 'Embee admin', ?, ?, 1)",
  ).run(email, hash);
  console.log(`Created admin ${email}.`);
}
db.close();
