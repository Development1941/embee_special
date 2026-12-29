import Link from "next/link";
import Cta from "@/components/Cta";
import OfferDemo from "@/components/OfferDemo";
import Roles from "@/components/Roles";
import ScoreDemo from "@/components/ScoreDemo";
import SituationPicker from "@/components/SituationPicker";
import { stages, stats } from "@/lib/content";

export default function Home() {
  return (
    <>
      <section className="band band-dark hero">
        <div className="container">
          <p className="eyebrow">Private, time-bound funding</p>
          <h1>Funding for situations that can’t wait.</h1>
          <p className="hero-lede">
            Bring your case to funds that understand it. Compare offers on cost and speed, and keep
            your name private until you choose.
          </p>
          <Roles />
        </div>
      </section>

      <section className="section" id="process">
        <div className="container">
          <div className="intro">
            <h2>A yes or no in two days</h2>
            <p>
              Funds first see two pages with no name on them. The ones that say yes then ask
              questions and bid.
            </p>
          </div>
          <ol className="timeline">
            {stages.map((s, i) => (
              <li key={s.name} className={`stage stage-${i + 1}`}>
                <strong className="stage-days">
                  {s.days} {s.days === 1 ? "day" : "days"}
                </strong>
                <span className="stage-name">{s.name}</span>
                <span className="stage-detail">{s.detail}</span>
              </li>
            ))}
          </ol>
          <p className="timeline-note">
            <strong>23 days from start to finished checks.</strong> Money can follow in about two
            more. This is our plan when documents are ready at the start, not a guarantee.
          </p>
        </div>
      </section>

      <section className="band band-blush section">
        <div className="container split">
          <div className="intro">
            <h2>The best offer depends on your deadline</h2>
            <p>
              Rate, fees and timing are turned into one true yearly cost. Next to it you see how
              soon each fund pays.
            </p>
            <p>You decide which matters most.</p>
          </div>
          <OfferDemo />
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <div className="intro">
            <h2>Know where you stand before funds do</h2>
            <p>
              As you fill in the form, you see how doable your case looks and what would improve
              it. You can fix the gaps, or go forward as you are.
            </p>
            <p>It is Embee’s early view, not a sanction or a rating. Only you and Embee see it.</p>
          </div>
          <ScoreDemo />
        </div>
      </section>

      <section className="band band-blush section" id="situations">
        <div className="container">
          <div className="intro">
            <h2>Which one is yours?</h2>
            <p>
              Choose a situation to see what funds ask first and how such loans are usually repaid.
            </p>
          </div>
          <SituationPicker />
        </div>
      </section>

      <section className="band band-dark section">
        <div className="container split">
          <div className="intro">
            <h2>Your case is never on public view</h2>
            <p>
              There is no list to browse. A company sees its own case. A fund sees only the cases
              it is invited to, after approval and a signed NDA.
            </p>
            <Link href="/who-sees-what" className="btn btn-outline-light">
              See who sees what
            </Link>
          </div>
          <ol className="reveal">
            <li>
              <strong>Invited funds</strong>
              <span>Two pages, no name</span>
            </li>
            <li>
              <strong>Interested funds</strong>
              <span>Full figures, still no name</span>
            </li>
            <li>
              <strong>The fund you choose</strong>
              <span>Your name and your files</span>
            </li>
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2>A team that stays until the money arrives</h2>
          <dl className="stats">
            {stats.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
          <p className="fine">
            Embee Group figures, as stated on{" "}
            <a href="https://embeegroup.in" target="_blank" rel="noreferrer">
              embeegroup.in
            </a>
            .
          </p>
        </div>
      </section>

      <Cta />
    </>
  );
}
