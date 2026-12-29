import { formatDate, formatSize, securityOptions, situationName } from "@/lib/case";
import type { CaseRow, DocRow } from "@/lib/cases";
import { AddDocuments, RemoveDocument } from "./Actions";
import { Status } from "./CaseList";

export default function CaseDetail({
  row,
  docs,
  editable = false,
  children,
}: {
  row: CaseRow;
  docs: DocRow[];
  editable?: boolean;
  children: React.ReactNode;
}) {
  const facts: [string, string][] = [
    ["Situation", situationName(row.situation)],
    ["Amount needed", `₹${row.amount} crore`],
    ["Needed by", formatDate(row.deadline)],
    ["Yearly revenue", row.revenue == null ? "Not given" : `₹${row.revenue} crore`],
    ["Security", securityOptions[row.security] ?? "Not sure yet"],
    ["Promoter capital", row.promoter ? "Yes" : "No"],
    ["Submitted", formatDate(row.created_at)],
    ["Last updated", formatDate(row.updated_at)],
  ];

  return (
    <div className="detail">
      <div className="detail-main">
        <section className="card">
          <div className="card-head">
            <h2>Case details</h2>
            <Status status={row.status} />
          </div>
          <dl className="facts">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
            <div className="wide">
              <dt>Orders in hand</dt>
              <dd>{row.orders || "Not given"}</dd>
            </div>
            <div className="wide">
              <dt>Repayment plan</dt>
              <dd>{row.repayment || "Not given"}</dd>
            </div>
          </dl>
        </section>
        <section className="card">
          <div className="card-head">
            <h2>Documents</h2>
          </div>
          {docs.length ? (
            <ul className="doc-list">
              {docs.map((d) => (
                <li key={d.id}>
                  <a className="doc-name" href={`/api/documents/${d.id}`}>
                    {d.filename}
                  </a>
                  <span className="doc-size">{formatSize(d.size)}</span>
                  {editable && <RemoveDocument id={d.id} name={d.filename} />}
                </li>
              ))}
            </ul>
          ) : (
            <p className="fine">No documents uploaded yet.</p>
          )}
          {editable && <AddDocuments caseId={row.id} />}
        </section>
      </div>
      <aside className="detail-side">{children}</aside>
    </div>
  );
}
