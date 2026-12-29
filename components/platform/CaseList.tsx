import Link from "next/link";
import { formatDate, situationName, statuses } from "@/lib/case";
import type { listCases } from "@/lib/cases";

export function Status({ status }: { status: string }) {
  return <span className={`status status-${status}`}>{statuses[status] ?? status}</span>;
}

export default function CaseList({
  cases,
  base,
  admin = false,
}: {
  cases: ReturnType<typeof listCases>;
  base: string;
  admin?: boolean;
}) {
  return (
    <ul className="case-list">
      {cases.map((c) => (
        <li key={c.id}>
          <Link href={`${base}/${c.id}`} className="case-row">
            <span className="case-main">
              <strong>{c.company}</strong>
              <span>
                {situationName(c.situation)}
                {admin && ` · ${c.owner_role === "firm" ? `via ${c.owner_org}` : "Company"}`}
              </span>
            </span>
            <span className="case-meta">
              <small>Amount</small>₹{c.amount} cr
            </span>
            <span className="case-meta">
              <small>Needed by</small>
              {formatDate(c.deadline)}
            </span>
            <span className="case-meta">
              <small>Documents</small>
              {c.doc_count}
            </span>
            <span className="case-meta">
              <small>Score</small>
              {c.score}
            </span>
            <Status status={c.status} />
          </Link>
        </li>
      ))}
    </ul>
  );
}
