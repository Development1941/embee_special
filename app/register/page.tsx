import { redirectIfSignedIn } from "@/lib/auth";
import type { Metadata } from "next";
import Roles from "@/components/Roles";

export const metadata: Metadata = { title: "Register" };

export default async function Register() {
  await redirectIfSignedIn();
  return (
    <section className="band band-dark page-head register-pick">
      <div className="container">
        <h1>How would you like to join?</h1>
        <Roles />
      </div>
    </section>
  );
}
