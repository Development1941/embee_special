import { authed, fail, ok, parseId, readForm } from "@/lib/api";
import { db } from "@/lib/db";

export function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return authed(req, ["admin"], async () => {
    const form = await readForm(req);
    const approved = form.get("approved") === "1" ? 1 : 0;
    const r = db()
      .prepare("UPDATE users SET approved = ? WHERE id = ? AND role = 'fund'")
      .run(approved, parseId((await params).id));
    return r.changes ? ok() : fail("Fund not found.", 404);
  });
}
