import type { Metadata } from "next";
import Cta from "@/components/Cta";
import PageHead from "@/components/PageHead";

export const metadata: Metadata = { title: "Who sees what" };

const viewers = ["You", "Embee", "Invited funds", "Interested funds", "The fund you choose"];

const rows: { item: string; seen: boolean[] }[] = [
  { item: "Two-page summary", seen: [true, true, true, true, true] },
  { item: "Full figures", seen: [true, true, false, true, true] },
  { item: "Company name", seen: [true, true, false, false, true] },
  { item: "Your files", seen: [true, true, false, false, true] },
  { item: "Early score", seen: [true, true, false, false, false] },
];

export default function WhoSeesWhat() {
  return (
    <>
      <PageHead title="Who sees what">
        There is no list to browse. Each fund sees only the cases it is invited to, after approval
        and a signed NDA.
      </PageHead>
      <section className="section">
        <div className="container">
          <table className="matrix">
            <caption className="sr-only">What each party can see of a case</caption>
            <thead>
              <tr>
                <th scope="col">Information</th>
                {viewers.map((v) => (
                  <th scope="col" key={v}>
                    {v}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.item}>
                  <th scope="row">{r.item}</th>
                  {r.seen.map((yes, i) => (
                    <td key={viewers[i]} data-label={viewers[i]} className={yes ? "yes" : "no"}>
                      {yes ? "Sees it" : "Hidden"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="fine">
            If an advisor registers your case, that advisor can follow its progress. Other
            companies and funds that were not invited see nothing.
          </p>
        </div>
      </section>
      <Cta />
    </>
  );
}
