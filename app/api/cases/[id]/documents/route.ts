import { authed, fail, ok, parseId, readForm } from "@/lib/api";
import { canEdit, findCase, listDocs, readFiles, withFiles } from "@/lib/cases";
import { db, transaction } from "@/lib/db";
import { rememberCase } from "@/lib/demoSession";

export function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return authed(req, ["company", "firm"], async (user) => {
    const row = findCase(parseId((await params).id), user);
    if (!row) return fail("Case not found.", 404);
    if (!canEdit(row)) return fail("Documents can no longer be added to this case.", 409);
    const files = await readFiles(await readForm(req), listDocs(row.id).length);
    if (!files.length) return fail("Choose at least one file.");
    withFiles(transaction, files, () => {
      db().prepare("UPDATE cases SET status = 'submitted', updated_at = datetime('now') WHERE id = ?").run(row.id);
      return { caseId: row.id, result: row.id };
    });
    await rememberCase(row.id);
    return ok();
  });
}
