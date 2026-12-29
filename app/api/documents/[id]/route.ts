import fs from "node:fs";
import { authed, fail, ok, parseId } from "@/lib/api";
import { currentUser } from "@/lib/auth";
import { canEdit, deleteDoc, docPath, findCase, findDoc } from "@/lib/cases";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  const user = await currentUser();
  if (!user) return fail("Please sign in.", 401);
  const doc = findDoc(parseId((await params).id));
  if (!doc || !findCase(doc.case_id, user)) return fail("Document not found.", 404);
  const file = docPath(doc.stored_name);
  if (!fs.existsSync(file)) return fail("Document not found.", 404);
  return new Response(new Uint8Array(fs.readFileSync(file)), {
    headers: {
      "Content-Type": doc.mime,
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(doc.filename)}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}

export function DELETE(req: Request, { params }: Ctx) {
  return authed(req, ["company", "firm"], async (user) => {
    const doc = findDoc(parseId((await params).id));
    const row = doc && findCase(doc.case_id, user);
    if (!doc || !row) return fail("Document not found.", 404);
    if (!canEdit(row)) return fail("This document can no longer be removed.", 409);
    deleteDoc(doc);
    return ok();
  });
}
