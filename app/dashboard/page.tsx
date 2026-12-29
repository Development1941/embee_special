import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import CaseList from "@/components/platform/CaseList";
import { requireUser } from "@/lib/auth";
import { situationName } from "@/lib/case";
import { listCases } from "@/lib/cases";

export const metadata: Metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const user = await requireUser(["company", "firm", "fund"]);

  if (user.role === "fund") {
    const p = JSON.parse(user.profile) as { minTicket: number; maxTicket: number; situations: string[] };
    return (
      <>
        <PageHead title={user.organisation}>Fund account</PageHead>
        <section className="section section-tight">
          <div className="container">
            <div className="card done">
              <span className={`status ${user.approved ? "status-accepted" : "status-submitted"}`}>
                {user.approved ? "Approved" : "Awaiting approval"}
              </span>
              <p className="spaced">
                {user.approved
                  ? "Your fund is approved. Cases you are invited to will appear here."
                  : "Embee is reviewing your fund. Once approved and after an NDA is signed, you can be invited to cases."}
              </p>
              <dl className="facts">
                <div className="wide">
                  <dt>Ticket size</dt>
                  <dd>
                    ₹{p.minTicket} – ₹{p.maxTicket} crore
                  </dd>
                </div>
                <div className="wide">
                  <dt>Situations</dt>
                  <dd>{p.situations.map(situationName).join(", ")}</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>
      </>
    );
  }

  const cases = listCases(user.id);
  return (
    <>
      <PageHead title={user.organisation}>
        {user.role === "firm" ? "Your clients’ cases" : "Your cases"}
      </PageHead>
      <section className="section section-tight">
        <div className="container">
          <div className="toolbar">
            <h2>
              {cases.length} {cases.length === 1 ? "case" : "cases"}
            </h2>
            <Link href="/dashboard/cases/new" className="btn btn-primary">
              Upload a case
            </Link>
          </div>
          {cases.length ? (
            <CaseList cases={cases} base="/dashboard/cases" />
          ) : (
            <div className="card empty">
              <p>You have not uploaded a case yet. Start with the figures you have; documents can follow.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
