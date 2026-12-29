import Link from "next/link";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <p className="brand-name">Embee</p>
          <p className="footer-note">Special Situations by Embee Group, Chandigarh.</p>
        </div>
        <nav className="footer-links" aria-label="Footer">
          <Link href="/register/company">For companies</Link>
          <Link href="/register/firm">For advisors</Link>
          <Link href="/register/fund">For funds</Link>
          <Link href="/who-sees-what">Who sees what</Link>
          <Link href="/questions">Common questions</Link>
          <a href="https://embeegroup.in" target="_blank" rel="noreferrer">
            embeegroup.in
          </a>
        </nav>
      </div>
    </footer>
  );
}
