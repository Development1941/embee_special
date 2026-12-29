"use client";

import { useState } from "react";
import { deadlines, offers } from "@/lib/content";

export default function OfferDemo() {
  const [deadline, setDeadline] = useState(deadlines[0]);
  const best = offers
    .filter((o) => o.days <= deadline)
    .reduce((a, b) => (b.cost < a.cost ? b : a));

  return (
    <div className="card offer-card">
      <p className="card-label">Illustration. Tap to see how the best choice changes.</p>
      <div className="deadline" role="group" aria-labelledby="deadline-label">
        <span id="deadline-label">I need the money within</span>
        <div className="chips">
          {deadlines.map((d) => (
            <button
              key={d}
              type="button"
              className="chip"
              aria-pressed={d === deadline}
              onClick={() => setDeadline(d)}
            >
              {d} days
            </button>
          ))}
        </div>
      </div>
      <ul className="offers">
        {offers.map((o) => {
          const isBest = o.fund === best.fund;
          const late = o.days > deadline;
          return (
            <li key={o.fund} className={`offer ${isBest ? "is-best" : ""} ${late ? "is-late" : ""}`}>
              <strong className="offer-fund">{o.fund}</strong>
              <span className="offer-metric">
                <strong>{o.days} days</strong>
                <small>to disburse</small>
              </span>
              <span className="offer-metric">
                <strong>{o.cost.toFixed(1)}%</strong>
                <small>true yearly cost</small>
              </span>
              <span className="offer-tag">{isBest ? "Best choice" : late ? "Too late" : ""}</span>
            </li>
          );
        })}
      </ul>
      <p className="card-foot" aria-live="polite">
        {best.fund} is the lowest-cost offer that pays within {deadline} days.
      </p>
    </div>
  );
}
