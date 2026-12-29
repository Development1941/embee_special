import { authed, fail, ok, parseId, readForm } from "@/lib/api";
import { canEdit, findCase, listDocs, parseCase, readFiles, updateCase, withFiles } from "@/lib/cases";
import { transaction } from "@/lib/db";
import { rememberCase } from "@/lib/demoSession";

export function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  return authed(req, ["company", "firm"], async (user) => {
    const row = findCase(parseId((await params).id), user);
    if (!row) return fail("Case not found.", 404);
    if (!canEdit(row)) return fail("This case can no longer be edited.", 409);
    const form = await readForm(req);
    const input = parseCase(form);
    const files = await readFiles(form, listDocs(row.id).length);
    withFiles(transaction, files, () => {
      updateCase(row, input);
      return { caseId: row.id, result: row.id };
    });
    await rememberCase(row.id);
    return ok({ next: `/dashboard/cases/${row.id}` });
  });
}
