import type { Metadata } from "next";
import Roles from "@/components/Roles";

export const metadata: Metadata = { title: "Register" };

export default function Register() {
  return (
    <section className="band band-dark page-head register-pick">
      <div className="container">
        <h1>How would you like to join?</h1>
        <Roles />
      </div>
    </section>
  );
}
