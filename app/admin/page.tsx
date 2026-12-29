import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import { FundApproval } from "@/components/platform/Actions";
import CaseList from "@/components/platform/CaseList";
import { requireUser, userColumns, type User } from "@/lib/auth";
import { situationName, statuses } from "@/lib/case";
import { listCases } from "@/lib/cases";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Admin" };

export default async function Admin({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireUser(["admin"]);
  const { status } = await searchParams;
  const all = listCases();
  const filter = typeof status === "string" && Object.hasOwn(statuses, status) ? status : "";
  const shown = filter ? all.filter((c) => c.status === filter) : all;
  const funds = db()
    .prepare(`SELECT ${userColumns} FROM users WHERE role = 'fund' ORDER BY approved, id DESC`)
    .all()
    .map((u) => ({ ...u }) as User);

  return (
    <>
      <PageHead title="Case review">Review submitted cases and approve funds.</PageHead>
      <section className="section section-tight">
        <div className="container">
          <nav className="chips filters" aria-label="Filter cases by status">
            <Link href="/admin" className="chip" aria-current={!filter ? "page" : undefined}>
              All ({all.length})
            </Link>
            {Object.entries(statuses).map(([k, v]) => (
              <Link key={k} href={`/admin?status=${k}`} className="chip" aria-current={filter === k ? "page" : undefined}>
                {v} ({all.filter((c) => c.status === k).length})
              </Link>
            ))}
          </nav>
          {shown.length ? (
            <CaseList cases={shown} base="/admin/cases" admin />
          ) : (
            <div className="card empty">
              <p>No cases here yet.</p>
            </div>
          )}

          <h2 className="subhead">Funds</h2>
          {funds.length ? (
            <ul className="case-list">
              {funds.map((f) => {
                const p = JSON.parse(f.profile) as { minTicket: number; maxTicket: number; situations: string[] };
                return (
                  <li key={f.id} className="fund-row">
                    <span className="case-main">
                      <strong>{f.organisation}</strong>
                      <span>
                        {f.name} · {f.email} · {f.phone}
                      </span>
                      <span>
                        ₹{p.minTicket} – ₹{p.maxTicket} cr · {p.situations.map(situationName).join(", ")}
                      </span>
                    </span>
                    <span className={`status ${f.approved ? "status-accepted" : "status-submitted"}`}>
                      {f.approved ? "Approved" : "Pending"}
                    </span>
                    <FundApproval id={f.id} approved={!!f.approved} />
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="card empty">
              <p>No funds have registered yet.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
