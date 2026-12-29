import { fail, handle, ok, readForm } from "@/lib/api";
import { createSession, hashPassword } from "@/lib/auth";
import { insertCase, InputError, number, parseCase, readFiles, text, withFiles } from "@/lib/cases";
import { situations } from "@/lib/content";
import { db, transaction } from "@/lib/db";

export function POST(req: Request) {
  return handle(req, async () => {
    const form = await readForm(req);
    const role = form.get("role");
    if (role !== "company" && role !== "firm" && role !== "fund") return fail("Unknown account type.");
    if (form.get("consent") !== "on") throw new InputError("Please confirm the declaration.");

    const organisation = text(form, "organisation", "Organisation name");
    const name = text(form, "name", "Your name");
    const city = text(form, "city", "City", { max: 100 });
    const email = text(form, "email", "Email").toLowerCase();
    const phone = text(form, "phone", "Phone", { max: 20 });
    const password = form.get("password");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new InputError("Enter a valid email address.");
    if (!/^[0-9+\-\s()]{8,18}$/.test(phone)) throw new InputError("Enter a valid phone number.");
    if (typeof password !== "string" || password.length < 8 || password.length > 128)
      throw new InputError("Use a password of 8 to 128 characters.");

    let profile: object = {};
    if (role === "firm") {
      profile = {
        practice: text(form, "practice", "Type of practice"),
        volume: number(form, "volume", "Expected cases", false),
      };
    }
    if (role === "fund") {
      const minTicket = Number(number(form, "minTicket", "Smallest ticket"));
      const maxTicket = Number(number(form, "maxTicket", "Largest ticket"));
      if (maxTicket < minTicket) throw new InputError("The largest ticket must be at least the smallest.");
      const picked = form.getAll("situations").filter((s) => situations.some((x) => x.id === s));
      if (!picked.length) throw new InputError("Choose at least one situation you fund.");
      profile = { minTicket, maxTicket, situations: [...new Set(picked)] };
    }

    const firstCase = role === "company" ? parseCase(form, organisation) : null;
    const files = firstCase ? await readFiles(form) : [];

    if (db().prepare("SELECT 1 FROM users WHERE email = ?").get(email))
      return fail("An account with this email already exists. Please sign in.", 409);

    const hash = await hashPassword(password);
    const insertUser = () =>
      Number(
        db()
          .prepare(
            `INSERT INTO users (role, organisation, name, city, email, phone, password_hash, profile)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          )
          .run(role, organisation, name, city, email, phone, hash, JSON.stringify(profile)).lastInsertRowid,
      );

    let userId: number;
    let next = "/dashboard";
    if (firstCase) {
      const r = withFiles(transaction, files, () => {
        const id = insertUser();
        const caseId = insertCase(id, firstCase);
        return { caseId, result: { id, caseId } };
      });
      userId = r.id;
      next = `/dashboard/cases/${r.caseId}`;
    } else {
      userId = insertUser();
    }
    await createSession(userId);
    return ok({ next });
  });
}
