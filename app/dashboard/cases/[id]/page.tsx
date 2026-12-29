import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { demoMode } from "@/lib/demoSession";
import PageHead from "@/components/PageHead";
import CaseDetail from "@/components/platform/CaseDetail";
import { parseId } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { outlook } from "@/lib/case";
import { canEdit, findCase, listDocs } from "@/lib/cases";

export const metadata: Metadata = { title: "Case" };

const messages: Record<string, string> = {
  submitted: "Embee has your case and will review it shortly.",
  in_review: "Embee is reviewing your case.",
  needs_info: "Embee needs a little more from you. Edit the case or upload documents to send it back.",
  accepted: "Your case has been accepted. Embee will be in touch about the next steps.",
  declined: "Embee is not taking this case forward.",
};

export default async function CasePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(["company", "firm"]);
  const row = findCase(parseId((await params).id), user);
  if (!row) {
    if (demoMode) redirect("/dashboard");
    notFound();
  }
  const editable = canEdit(row);
  return (
    <>
      <PageHead title={row.company}>{messages[row.status]}</PageHead>
      <section className="section section-tight">
        <div className="container">
          <Link href="/dashboard" className="back">
            ← All cases
          </Link>
          <CaseDetail row={row} docs={listDocs(row.id)} editable={editable}>
            {row.review_note && (
              <div className="card note">
                <p className="card-label">Note from Embee</p>
                <p>{row.review_note}</p>
              </div>
            )}
            <div className="card">
              <p className="card-label">Early view</p>
              <p className="score">
                <span className="score-value">{row.score}</span>
                <span className="score-max">/ 100</span>
              </p>
              <p>{outlook(row.score)}</p>
              {editable && (
                <Link href={`/dashboard/cases/${row.id}/edit`} className="btn btn-primary">
                  Edit case
                </Link>
              )}
            </div>
          </CaseDetail>
        </div>
      </section>
    </>
  );
}
