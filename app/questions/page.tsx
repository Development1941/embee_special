import type { Metadata } from "next";
import Cta from "@/components/Cta";
import PageHead from "@/components/PageHead";
import { faqs } from "@/lib/content";

export const metadata: Metadata = { title: "Common questions" };

export default function Questions() {
  return (
    <>
      <PageHead title="Common questions">Short answers on privacy, timing and offers.</PageHead>
      <section className="section">
        <div className="container narrow faq">
          {faqs.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      <Cta showQuestions={false} />
    </>
  );
}
