"use client";

import { useState } from "react";

const base = 58;
const fixes = [
  { label: "Offer more security", points: 6 },
  { label: "Add promoter capital", points: 3 },
  { label: "Give more details of orders in hand", points: 4 },
];

export default function ScoreDemo() {
  const [on, setOn] = useState<number[]>([]);
  const score = base + on.reduce((sum, i) => sum + fixes[i].points, 0);
  const toggle = (i: number) =>
    setOn((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));

  return (
    <div className="card score-card">
      <p className="card-label">Illustration. Tap an improvement to add it.</p>
      <p className="score" aria-live="polite">
        <span className="score-value">{score}</span>
        <span className="score-max">/ 100</span>
      </p>
      <ul className="fixes">
        {fixes.map((f, i) => (
          <li key={f.label}>
            <button type="button" className="fix" aria-pressed={on.includes(i)} onClick={() => toggle(i)}>
              <span className="fix-box" aria-hidden="true" />
              <span className="fix-label">{f.label}</span>
              <strong>+{f.points}</strong>
            </button>
          </li>
        ))}
      </ul>
      <p className="card-foot">With these three, the score becomes 71.</p>
    </div>
  );
}
