import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { demoMode } from "@/lib/demoSession";
import PageHead from "@/components/PageHead";
import { ReviewForm } from "@/components/platform/Actions";
import CaseDetail from "@/components/platform/CaseDetail";
import { parseId } from "@/lib/api";
import { requireUser, userColumns, type User } from "@/lib/auth";
import { findCase, listDocs } from "@/lib/cases";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Review case" };

export default async function ReviewCase({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireUser(["admin"]);
  const row = findCase(parseId((await params).id), admin);
  if (!row) {
    if (demoMode) redirect("/admin");
    notFound();
  }
  const owner = db().prepare(`SELECT ${userColumns} FROM users WHERE id = ?`).get(row.owner_id) as User;
  return (
    <>
      <PageHead title={row.company}>Early score {row.score} / 100</PageHead>
      <section className="section section-tight">
        <div className="container">
          <Link href="/admin" className="back">
            ← All cases
          </Link>
          <CaseDetail row={row} docs={listDocs(row.id)}>
            <div className="card">
              <h2 className="side-title">Review</h2>
              <ReviewForm caseId={row.id} status={row.status} note={row.review_note} />
            </div>
            <div className="card contact">
              <p className="card-label">{owner.role === "firm" ? "Submitted by advisor" : "Submitted by"}</p>
              <p>
                <strong>{owner.name}</strong>
                <br />
                {owner.organisation}, {owner.city}
                <br />
                <a href={`mailto:${owner.email}`}>{owner.email}</a>
                <br />
                <a href={`tel:${owner.phone}`}>{owner.phone}</a>
              </p>
            </div>
          </CaseDetail>
        </div>
      </section>
    </>
  );
}
