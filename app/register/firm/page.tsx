import { redirectIfSignedIn } from "@/lib/auth";
import type { Metadata } from "next";
import FirmForm from "@/components/forms/FirmForm";
import PageHead from "@/components/PageHead";

export const metadata: Metadata = { title: "Register your firm" };

export default async function FirmPage() {
  await redirectIfSignedIn();
  return (
    <>
      <PageHead title="Register your firm">
        Put a client’s case in front of funds and follow it to the end.
      </PageHead>
      <section className="section">
        <div className="container">
          <FirmForm />
        </div>
      </section>
    </>
  );
}
