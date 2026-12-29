import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LoginForm from "@/components/forms/LoginForm";
import PageHead from "@/components/PageHead";
import { currentUser, homeFor } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in" };

export default async function Login() {
  const user = await currentUser();
  if (user) redirect(homeFor(user));
  return (
    <>
      <PageHead title="Sign in">See your cases and follow their progress.</PageHead>
      <section className="section">
        <div className="container">
          <LoginForm />
        </div>
      </section>
    </>
  );
}
