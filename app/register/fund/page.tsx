import { redirectIfSignedIn } from "@/lib/auth";
import type { Metadata } from "next";
import FundForm from "@/components/forms/FundForm";
import PageHead from "@/components/PageHead";

export const metadata: Metadata = { title: "Register your fund" };

export default async function FundPage() {
  await redirectIfSignedIn();
  return (
    <>
      <PageHead title="Register your fund">
        Get checked cases that fit your size and your situations.
      </PageHead>
      <section className="section">
        <div className="container">
          <FundForm />
        </div>
      </section>
    </>
  );
}
