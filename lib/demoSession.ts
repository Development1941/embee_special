import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { deflateRawSync, inflateRawSync } from "node:zlib";
import { cookies } from "next/headers";
import { db } from "./db";

// Vercel may serve each request from a different instance with its own temporary database.
// In demo mode the signed-in account and its recent cases travel in signed cookies and are
// restored into whichever instance handles the request.

export const demoMode = !!process.env.VERCEL;
export const SESSION = "embee_demo";
const CASES = "embee_demo_cases";
const LIMIT = 3600;
const key = `embee-demo:${process.env.VERCEL_GIT_COMMIT_SHA ?? "local"}`;

const options = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
};

type Account = {
  role: string;
  organisation: string;
  name: string;
  city: string;
  email: string;
  phone: string;
  profile: string;
  approved: number;
  exp: number;
};

type Snapshot = { id: number; owner: string; [k: string]: string | number | null };
type State = { cases: Snapshot[]; funds: Record<string, number> };

const sign = (body: string) => createHmac("sha256", key).update(body).digest("base64url");

function encode(value: unknown) {
  const body = deflateRawSync(JSON.stringify(value)).toString("base64url");
  return `${body}.${sign(body)}`;
}

function decode<T>(raw?: string): T | null {
  if (!raw) return null;
  const [body, mac] = raw.split(".");
  if (!body || !mac) return null;
  const a = Buffer.from(mac);
  const b = Buffer.from(sign(body));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(inflateRawSync(Buffer.from(body, "base64url")).toString()) as T;
  } catch {
    return null;
  }
}

const caseCols = [
  "company",
  "situation",
  "amount",
  "deadline",
  "revenue",
  "security",
  "promoter",
  "orders",
  "repayment",
  "score",
  "status",
  "review_note",
  "created_at",
  "updated_at",
];

const userId = (email: string) =>
  (db().prepare("SELECT id FROM users WHERE email = ?").get(email) as { id: number } | undefined)?.id;

function restore(state: State) {
  const conn = db();
  const upsert = conn.prepare(
    `INSERT INTO cases (id, owner_id, ${caseCols.join(", ")}) VALUES (?, ?, ${caseCols.map(() => "?").join(", ")})
     ON CONFLICT(id) DO UPDATE SET owner_id = excluded.owner_id, ${caseCols.map((c) => `${c} = excluded.${c}`).join(", ")}`,
  );
  for (const c of state.cases) {
    const owner = userId(c.owner);
    if (owner) upsert.run(c.id, owner, ...caseCols.map((k) => c[k] ?? null));
  }
  const fund = conn.prepare("UPDATE users SET approved = ? WHERE email = ? AND role = 'fund'");
  for (const [email, approved] of Object.entries(state.funds)) fund.run(approved, email);
}

export async function startDemoSession(id: number, caseId?: number) {
  const u = db().prepare("SELECT * FROM users WHERE id = ?").get(id) as Record<string, string | number>;
  const account: Account = {
    role: String(u.role),
    organisation: String(u.organisation),
    name: String(u.name),
    city: String(u.city),
    email: String(u.email),
    phone: String(u.phone),
    profile: String(u.profile),
    approved: Number(u.approved),
    exp: Date.now() + options.maxAge * 1000,
  };
  const store = await cookies();
  store.set(SESSION, encode(account), options);
  const first = caseId ? snapshot(caseId) : null;
  if (first) await save((s) => void s.cases.push(first), true);
  else store.delete(CASES);
}

export async function endDemoSession() {
  const store = await cookies();
  store.delete(SESSION);
  store.delete(CASES);
}

export async function demoUserId(): Promise<number | null> {
  const store = await cookies();
  const a = decode<Account>(store.get(SESSION)?.value);
  if (!a || a.exp < Date.now()) return null;
  let id = userId(a.email);
  if (!id) {
    const unusable = `${randomBytes(16).toString("hex")}:${randomBytes(64).toString("hex")}`;
    id = Number(
      db()
        .prepare(
          `INSERT INTO users (role, organisation, name, city, email, phone, password_hash, profile, approved)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(a.role, a.organisation, a.name, a.city, a.email, a.phone, unusable, a.profile, a.approved)
        .lastInsertRowid,
    );
  }
  const state = decode<State>(store.get(CASES)?.value);
  if (state) restore(state);
  return id;
}

async function save(update: (s: State) => void, fresh = false) {
  const store = await cookies();
  const state = (!fresh && decode<State>(store.get(CASES)?.value)) || { cases: [], funds: {} };
  update(state);
  let raw = encode(state);
  while (raw.length > LIMIT && state.cases.length > 1) {
    state.cases.pop();
    raw = encode(state);
  }
  if (raw.length > LIMIT && state.cases[0]) {
    for (const k of ["orders", "repayment", "review_note"]) state.cases[0][k] = String(state.cases[0][k]).slice(0, 300);
    raw = encode(state);
  }
  if (raw.length <= LIMIT) store.set(CASES, raw, options);
}

function snapshot(id: number) {
  const row = db()
    .prepare("SELECT c.*, u.email AS owner FROM cases c JOIN users u ON u.id = c.owner_id WHERE c.id = ?")
    .get(id) as Snapshot | undefined;
  if (!row) return null;
  const snap: Snapshot = { id, owner: row.owner };
  for (const k of caseCols) snap[k] = row[k];
  return snap;
}

export async function rememberCase(id: number) {
  if (!demoMode) return;
  const snap = snapshot(id);
  if (!snap) return;
  await save((s) => {
    s.cases = [snap, ...s.cases.filter((c) => c.id !== id)].slice(0, 8);
  });
}

export async function rememberFund(id: number) {
  if (!demoMode) return;
  const f = db().prepare("SELECT email, approved FROM users WHERE id = ?").get(id) as
    | { email: string; approved: number }
    | undefined;
  if (f) await save((s) => void (s.funds[f.email] = f.approved));
}

export const demoCaseId = () => randomInt(1000, 2 ** 40);
