import type { Metadata } from "next";
import FundForm from "@/components/forms/FundForm";
import PageHead from "@/components/PageHead";

export const metadata: Metadata = { title: "Register your fund" };

export default function FundPage() {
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
