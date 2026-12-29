"use client";

import { useEffect, useState } from "react";
import { assess, outlook, securityOptions, type CaseInput } from "@/lib/case";
import { situations } from "@/lib/content";
import { Field, Group, TextArea } from "./fields";

export function CaseFields({
  value: c,
  onChange,
  companyLabel,
  allowPast = false,
}: {
  value: CaseInput;
  onChange: (c: CaseInput) => void;
  companyLabel?: string;
  allowPast?: boolean;
}) {
  const [today, setToday] = useState<string>();
  useEffect(() => {
    const d = new Date();
    setToday(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10));
  }, []);
  const set = <K extends keyof CaseInput>(key: K, value: CaseInput[K]) => onChange({ ...c, [key]: value });

  return (
    <Group title="The case">
      {companyLabel && (
        <Field
          label={companyLabel}
          name="company"
          required
          maxLength={200}
          wide
          value={c.company}
          onChange={(e) => set("company", e.target.value)}
        />
      )}
      <div className="field wide">
        <label htmlFor="situation">Situation</label>
        <select id="situation" name="situation" required value={c.situation} onChange={(e) => set("situation", e.target.value)}>
          <option value="">Choose a situation</option>
          {situations.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
          <option value="other">Something else</option>
        </select>
      </div>
      <Field
        label="Amount needed (₹ crore)"
        name="amount"
        type="number"
        inputMode="decimal"
        min="0.1"
        step="any"
        required
        value={c.amount}
        onChange={(e) => set("amount", e.target.value)}
      />
      <Field
        label="Needed by"
        name="deadline"
        type="date"
        required
        min={allowPast ? undefined : today}
        value={c.deadline}
        onChange={(e) => set("deadline", e.target.value)}
      />
      <Field
        label="Yearly revenue (₹ crore)"
        name="revenue"
        type="number"
        inputMode="decimal"
        min="0"
        step="any"
        value={c.revenue}
        onChange={(e) => set("revenue", e.target.value)}
      />
      <div className="field">
        <label htmlFor="security">
          Security you can offer<span className="optional"> (optional)</span>
        </label>
        <select id="security" name="security" value={c.security} onChange={(e) => set("security", e.target.value)}>
          <option value="">Not sure yet</option>
          {Object.entries(securityOptions).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </div>
      <label className="check wide">
        <input type="checkbox" name="promoter" checked={c.promoter} onChange={(e) => set("promoter", e.target.checked)} />
        <span>Promoters will put in some of their own capital</span>
      </label>
      <TextArea label="Orders in hand" name="orders" maxLength={3000} value={c.orders} onChange={(e) => set("orders", e.target.value)} />
      <TextArea
        label="How you plan to repay"
        name="repayment"
        maxLength={3000}
        value={c.repayment}
        onChange={(e) => set("repayment", e.target.value)}
      />
    </Group>
  );
}

export function ScoreStrip({ value }: { value: CaseInput }) {
  return (
    <a href="#live-score" className="score-strip">
      <span>Early view of your case</span>
      <strong>{assess(value).score} / 100</strong>
    </a>
  );
}

export function LiveScore({ value }: { value: CaseInput }) {
  const { score, gaps } = assess(value);
  return (
    <aside id="live-score" className="card score-card live-score" aria-label="Early view of your case">
      <p className="card-label">Early view of your case</p>
      <p className="score">
        <span className="score-value">{score}</span>
        <span className="score-max">/ 100</span>
      </p>
      <div className="meter" aria-hidden="true">
        <span style={{ width: `${score}%` }} />
      </div>
      <p className="outlook" aria-live="polite">
        {outlook(score)}
      </p>
      {gaps.length > 0 && (
        <ul className="fixes">
          {gaps.slice(0, 4).map((g) => (
            <li key={g.fix} className="fix">
              <span className="fix-label">{g.fix}</span>
              <strong>+{g.points}</strong>
            </li>
          ))}
        </ul>
      )}
      <p className="card-foot">An early view, not a sanction or a rating. Only you and Embee see it.</p>
    </aside>
  );
}
