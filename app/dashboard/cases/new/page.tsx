import type { Metadata } from "next";
import CaseForm from "@/components/forms/CaseForm";
import PageHead from "@/components/PageHead";
import { requireUser } from "@/lib/auth";
import { emptyCase, isSituation } from "@/lib/case";

export const metadata: Metadata = { title: "Upload a case" };

export default async function NewCase({ searchParams }: { searchParams: Promise<{ situation?: string }> }) {
  const user = await requireUser(["company", "firm"]);
  const { situation } = await searchParams;
  const firm = user.role === "firm";
  return (
    <>
      <PageHead title="Upload a case">Only you and Embee can see what you upload here.</PageHead>
      <section className="section section-tight">
        <div className="container">
          <CaseForm
            companyLabel={firm ? "Client company name" : "Company name"}
            initial={{
              ...emptyCase,
              company: firm ? "" : user.organisation,
              situation: typeof situation === "string" && isSituation(situation) ? situation : "",
            }}
          />
        </div>
      </section>
    </>
  );
}
