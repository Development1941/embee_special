"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import { situations } from "@/lib/content";

export default function SituationPicker() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const s = situations[active];

  const onKey = (e: KeyboardEvent) => {
    const last = situations.length - 1;
    let next = active;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = active === last ? 0 : active + 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = active === 0 ? last : active - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    else return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="picker">
      <div className="picker-tabs" role="tablist" aria-label="Situations" onKeyDown={onKey}>
        {situations.map((item, i) => (
          <button
            key={item.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${item.id}`}
            aria-selected={i === active}
            aria-controls="situation-panel"
            tabIndex={i === active ? 0 : -1}
            className="picker-tab"
            onClick={() => setActive(i)}
          >
            {item.name}
          </button>
        ))}
      </div>
      <div className="situation" id="situation-panel" role="tabpanel" aria-labelledby={`tab-${s.id}`}>
        <p className="situation-name">{s.name}</p>
        <h3 className="situation-summary">{s.summary}</h3>
        <h4>What funds ask first</h4>
        <ul>
          {s.asks.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
        <h4>How it is usually repaid</h4>
        <p>{s.repaid}</p>
        <Link href={`/register/company?situation=${s.id}`} className="btn btn-primary">
          Register this case
        </Link>
      </div>
    </div>
  );
}
