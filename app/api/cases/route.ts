import { authed, ok, readForm } from "@/lib/api";
import { insertCase, parseCase, readFiles, withFiles } from "@/lib/cases";
import { transaction } from "@/lib/db";
import { rememberCase } from "@/lib/demoSession";

export function POST(req: Request) {
  return authed(req, ["company", "firm"], async (user) => {
    const form = await readForm(req);
    const input = parseCase(form);
    const files = await readFiles(form);
    const id = withFiles(transaction, files, () => {
      const caseId = insertCase(user.id, input);
      return { caseId, result: caseId };
    });
    await rememberCase(id);
    return ok({ next: `/dashboard/cases/${id}` });
  });
}
