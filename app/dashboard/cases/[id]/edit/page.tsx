import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import CaseForm from "@/components/forms/CaseForm";
import PageHead from "@/components/PageHead";
import { parseId } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { canEdit, findCase, toInput } from "@/lib/cases";

export const metadata: Metadata = { title: "Edit case" };

export default async function EditCase({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(["company", "firm"]);
  const row = findCase(parseId((await params).id), user);
  if (!row) notFound();
  if (!canEdit(row)) redirect(`/dashboard/cases/${row.id}`);
  return (
    <>
      <PageHead title="Edit case">{row.company}</PageHead>
      <section className="section section-tight">
        <div className="container">
          <Link href={`/dashboard/cases/${row.id}`} className="back">
            ← Back to case
          </Link>
          {row.review_note && (
            <div className="card note spaced-below">
              <p className="card-label">Note from Embee</p>
              <p>{row.review_note}</p>
            </div>
          )}
          <CaseForm
            caseId={row.id}
            initial={toInput(row)}
            companyLabel={user.role === "firm" ? "Client company name" : "Company name"}
          />
        </div>
      </section>
    </>
  );
}
