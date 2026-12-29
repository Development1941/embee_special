import { authed, fail, ok, parseId, readForm } from "@/lib/api";
import { db } from "@/lib/db";
import { rememberFund } from "@/lib/demoSession";

export function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return authed(req, ["admin"], async () => {
    const form = await readForm(req);
    const approved = form.get("approved") === "1" ? 1 : 0;
    const id = parseId((await params).id);
    const r = db().prepare("UPDATE users SET approved = ? WHERE id = ? AND role = 'fund'").run(approved, id);
    if (!r.changes) return fail("Fund not found.", 404);
    await rememberFund(id);
    return ok();
  });
}
