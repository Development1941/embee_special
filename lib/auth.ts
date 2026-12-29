import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";
import { demoMode, demoUserId, endDemoSession, startDemoSession } from "./demoSession";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
const COOKIE = "embee_session";
const MAX_AGE = 60 * 60 * 24 * 7;

export type Role = "company" | "firm" | "fund" | "admin";

export type User = {
  id: number;
  role: Role;
  organisation: string;
  name: string;
  city: string;
  email: string;
  phone: string;
  profile: string;
  approved: number;
  created_at: string;
};

export const userColumns = "id, role, organisation, name, city, email, phone, profile, approved, created_at";

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 64);
  return `${salt.toString("hex")}:${key.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [salt, key] = stored.split(":");
  const expected = Buffer.from(key, "hex");
  const actual = await scrypt(password, Buffer.from(salt, "hex"), expected.length);
  return timingSafeEqual(actual, expected);
}

const digest = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSession(userId: number, caseId?: number) {
  if (demoMode) return startDemoSession(userId, caseId);
  const token = randomBytes(32).toString("hex");
  const now = Date.now();
  db().prepare("DELETE FROM sessions WHERE expires_at < ?").run(now);
  db()
    .prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
    .run(digest(token), userId, now + MAX_AGE * 1000);
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  if (demoMode) return endDemoSession();
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) db().prepare("DELETE FROM sessions WHERE token_hash = ?").run(digest(token));
  store.delete(COOKIE);
}

export async function currentUser(): Promise<User | null> {
  if (demoMode) {
    const id = await demoUserId();
    const user = id && db().prepare(`SELECT ${userColumns} FROM users WHERE id = ?`).get(id);
    return user ? ({ ...user } as User) : null;
  }
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const row = db()
    .prepare(
      `SELECT ${userColumns.split(", ").map((c) => `u.${c}`).join(", ")}
       FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.expires_at > ?`,
    )
    .get(digest(token), Date.now());
  return row ? ({ ...row } as User) : null;
}

export async function requireUser(roles?: Role[]) {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (roles && !roles.includes(user.role)) redirect(homeFor(user));
  return user;
}

export async function redirectIfSignedIn(situation?: string) {
  const user = await currentUser();
  if (!user) return;
  if (situation !== undefined && (user.role === "company" || user.role === "firm"))
    redirect(`/dashboard/cases/new${situation ? `?situation=${encodeURIComponent(situation)}` : ""}`);
  redirect(homeFor(user));
}

export const homeFor = (user: Pick<User, "role">) => (user.role === "admin" ? "/admin" : "/dashboard");

const attempts = new Map<string, { count: number; until: number }>();

export function tooManyAttempts(key: string) {
  const a = attempts.get(key);
  return !!a && a.until > Date.now() && a.count >= 8;
}

export function recordFailure(key: string) {
  const now = Date.now();
  const a = attempts.get(key);
  if (!a || a.until < now) attempts.set(key, { count: 1, until: now + 15 * 60 * 1000 });
  else a.count++;
}

export const clearFailures = (key: string) => attempts.delete(key);
