import Link from "next/link";

export default function Cta({ showQuestions = true }: { showQuestions?: boolean }) {
  return (
    <section className="band band-red cta">
      <div className="container cta-inner">
        <div>
          <h2>Is a date getting close?</h2>
          <p>Register and start with the figures you have. Documents can follow.</p>
        </div>
        <div className="actions">
          <Link href="/register/company" className="btn btn-light">
            Register your company
          </Link>
          {showQuestions && (
            <Link href="/questions" className="btn btn-outline-light">
              Common questions
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
