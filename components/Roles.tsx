import Link from "next/link";

export const roles = [
  {
    href: "/register/company",
    title: "I run a company",
    text: "Get funds to respond in two days, without showing your name.",
    cta: "Register your company",
  },
  {
    href: "/register/firm",
    title: "I advise companies",
    text: "Put a client’s case in front of funds and follow it to the end.",
    cta: "Register your firm",
  },
  {
    href: "/register/fund",
    title: "I represent a fund",
    text: "Get checked cases that fit your size and your situations.",
    cta: "Register your fund",
  },
];

export default function Roles() {
  return (
    <div className="roles">
      {roles.map((r) => (
        <div className="role" key={r.href}>
          <h2 className="role-title">{r.title}</h2>
          <p>{r.text}</p>
          <Link href={r.href} className="role-link">
            {r.cta}
          </Link>
        </div>
      ))}
    </div>
  );
}
