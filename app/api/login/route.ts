import { fail, handle, ok, readForm } from "@/lib/api";
import { clearFailures, createSession, homeFor, recordFailure, tooManyAttempts, verifyPassword, type Role } from "@/lib/auth";
import { db } from "@/lib/db";

export function POST(req: Request) {
  return handle(req, async () => {
    const form = await readForm(req);
    const email = String(form.get("email") ?? "").trim().toLowerCase().slice(0, 200);
    const password = String(form.get("password") ?? "").slice(0, 128);
    if (tooManyAttempts(email)) return fail("Too many attempts. Try again in 15 minutes.", 429);
    const user = db().prepare("SELECT id, role, password_hash FROM users WHERE email = ?").get(email) as
      | { id: number; role: Role; password_hash: string }
      | undefined;
    if (!user || !(await verifyPassword(password, user.password_hash))) {
      recordFailure(email);
      return fail("That email and password do not match.", 401);
    }
    clearFailures(email);
    await createSession(user.id);
    return ok({ next: homeFor(user) });
  });
}
