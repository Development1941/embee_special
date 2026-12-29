import type { Metadata } from "next";
import CompanyForm from "@/components/forms/CompanyForm";
import PageHead from "@/components/PageHead";
import { redirectIfSignedIn } from "@/lib/auth";

export const metadata: Metadata = { title: "Register your company" };

export default async function CompanyPage({
  searchParams,
}: {
  searchParams: Promise<{ situation?: string | string[] }>;
}) {
  const { situation } = await searchParams;
  const initial = typeof situation === "string" ? situation : "";
  await redirectIfSignedIn(initial);
  return (
    <>
      <PageHead title="Register your company">
        Start with the figures you have. Funds see your case without your name.
      </PageHead>
      <section className="section">
        <div className="container">
          <CompanyForm key={initial} initialSituation={initial} />
        </div>
      </section>
    </>
  );
}
