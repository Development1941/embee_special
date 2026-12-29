import { authed, fail, ok, parseId, readForm } from "@/lib/api";
import { statuses } from "@/lib/case";
import { findCase, text } from "@/lib/cases";
import { db } from "@/lib/db";
import { rememberCase } from "@/lib/demoSession";

export function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return authed(req, ["admin"], async (user) => {
    const row = findCase(parseId((await params).id), user);
    if (!row) return fail("Case not found.", 404);
    const form = await readForm(req);
    const status = text(form, "status", "Status");
    if (!Object.hasOwn(statuses, status)) return fail("Choose a valid status.");
    const note = text(form, "review_note", "Note", { required: false, max: 2000 });
    if (status === "needs_info" && !note) return fail("Add a note saying what information is needed.");
    db()
      .prepare("UPDATE cases SET status = ?, review_note = ?, updated_at = datetime('now') WHERE id = ?")
      .run(status, note, row.id);
    await rememberCase(row.id);
    return ok();
  });
}
