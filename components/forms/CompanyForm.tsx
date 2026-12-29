"use client";

import { useEffect, useState, type FormEvent } from "react";
import { situations } from "@/lib/content";
import { Consent, ContactFields, Done, Field, Group, TextArea, saveRegistration } from "./fields";

type Case = {
  situation: string;
  amount: string;
  revenue: string;
  deadline: string;
  security: string;
  promoter: boolean;
  orders: string;
  repayment: string;
};

function assess(c: Case) {
  const checks = [
    { ok: !!c.situation, points: 8, fix: "Choose your situation" },
    { ok: Number(c.amount) > 0, points: 8, fix: "Enter the amount you need" },
    { ok: Number(c.revenue) > 0, points: 8, fix: "Add your yearly revenue" },
    { ok: !!c.deadline, points: 6, fix: "Set the date you need funds by" },
    {
      ok: c.security === "full",
      points: c.security === "partial" ? 10 : 20,
      fix: "Offer more security",
    },
    { ok: c.promoter, points: 8, fix: "Add promoter capital" },
    { ok: c.orders.trim().length > 0, points: 6, fix: "Give more details of orders in hand" },
    { ok: c.repayment.trim().length > 0, points: 6, fix: "Describe how you will repay" },
  ];
  const score =
    30 + checks.reduce((s, k) => s + (k.ok ? k.points : 0), 0) + (c.security === "partial" ? 10 : 0);
  return { score, gaps: checks.filter((k) => !k.ok) };
}

function outlook(score: number) {
  if (score >= 80) return "Looks strong for funds";
  if (score >= 60) return "Looks doable, with a few gaps";
  return "Needs more detail";
}

export default function CompanyForm({ initialSituation = "" }: { initialSituation?: string }) {
  const [c, setC] = useState<Case>({
    situation: situations.some((s) => s.id === initialSituation) ? initialSituation : "",
    amount: "",
    revenue: "",
    deadline: "",
    security: "",
    promoter: false,
    orders: "",
    repayment: "",
  });
  const [done, setDone] = useState(false);
  const [today, setToday] = useState<string>();
  useEffect(() => {
    const d = new Date();
    setToday(new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10));
  }, []);
  const { score, gaps } = assess(c);
  const set = <K extends keyof Case>(key: K, value: Case[K]) => setC((p) => ({ ...p, [key]: value }));

  if (done)
    return (
      <Done
        title="Your company is registered"
        next={[
          "Embee reviews your figures and asks for any documents that are missing.",
          "A two-pager without your name is prepared and checked.",
          "Invited funds say yes or no within two days.",
        ]}
      />
    );

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    saveRegistration("company", e.currentTarget, { score });
    setDone(true);
  };

  return (
    <div className="form-layout">
      <a href="#live-score" className="score-strip">
        <span>Early view of your case</span>
        <strong>{score} / 100</strong>
      </a>
      <form className="form" onSubmit={submit}>
        <ContactFields org="Company name" />
        <Group title="Your case">
          <div className="field wide">
            <label htmlFor="situation">Situation</label>
            <select
              id="situation"
              name="situation"
              required
              value={c.situation}
              onChange={(e) => set("situation", e.target.value)}
            >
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
            min={today}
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
            <select
              id="security"
              name="security"
              value={c.security}
              onChange={(e) => set("security", e.target.value)}
            >
              <option value="">Not sure yet</option>
              <option value="none">None</option>
              <option value="partial">Covers part of the loan</option>
              <option value="full">Covers the full loan or more</option>
            </select>
          </div>
          <label className="check wide">
            <input
              type="checkbox"
              name="promoter"
              checked={c.promoter}
              onChange={(e) => set("promoter", e.target.checked)}
            />
            <span>Promoters will put in some of their own capital</span>
          </label>
          <TextArea
            label="Orders in hand"
            name="orders"
            value={c.orders}
            onChange={(e) => set("orders", e.target.value)}
          />
          <TextArea
            label="How you plan to repay"
            name="repayment"
            value={c.repayment}
            onChange={(e) => set("repayment", e.target.value)}
          />
        </Group>
        <Consent>
          I agree that Embee may prepare an unnamed summary of this case and share it with invited
          funds.
        </Consent>
        <p className="fine">
          You can fill in the optional details now, or go forward as you are. Documents can follow.
        </p>
        <button className="btn btn-primary" type="submit">
          Register your company
        </button>
      </form>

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
        <p className="card-foot">
          An early view, not a sanction or a rating. Only you and Embee see it.
        </p>
      </aside>
    </div>
  );
}
