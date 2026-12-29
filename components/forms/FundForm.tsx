"use client";

import { useState, type FormEvent } from "react";
import { situations } from "@/lib/content";
import { Consent, ContactFields, Done, Field, Group, saveRegistration } from "./fields";

export default function FundForm() {
  const [done, setDone] = useState(false);
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [error, setError] = useState("");

  if (done)
    return (
      <Done
        title="Your fund is registered"
        next={[
          "Embee reviews and approves your fund.",
          "You sign an NDA.",
          "You are invited to checked cases that fit your size and situations.",
        ]}
      />
    );

  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (Number(max) < Number(min)) return setError("The largest ticket must be at least the smallest.");
    if (!picked.length) return setError("Choose at least one situation you fund.");
    setError("");
    saveRegistration("fund", e.currentTarget, { situations: picked });
    setDone(true);
  };

  return (
    <form className="form form-single" onSubmit={submit}>
      <ContactFields org="Fund name" />
      <Group title="What you fund">
        <Field
          label="Smallest ticket (₹ crore)"
          name="minTicket"
          type="number"
          inputMode="decimal"
          min="0.1"
          step="any"
          required
          value={min}
          onChange={(e) => setMin(e.target.value)}
        />
        <Field
          label="Largest ticket (₹ crore)"
          name="maxTicket"
          type="number"
          inputMode="decimal"
          min="0.1"
          step="any"
          required
          value={max}
          onChange={(e) => setMax(e.target.value)}
        />
        <div className="field wide" role="group" aria-labelledby="fund-situations">
          <span className="label" id="fund-situations">
            Situations you fund
          </span>
          <div className="chips">
            {situations.map((s) => (
              <button
                key={s.id}
                type="button"
                className="chip"
                aria-pressed={picked.includes(s.id)}
                onClick={() => toggle(s.id)}
              >
                {s.name}
              </button>
            ))}
          </div>
        </div>
      </Group>
      <Consent>I understand that access to cases requires approval and a signed NDA.</Consent>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="btn btn-primary" type="submit">
        Register your fund
      </button>
    </form>
  );
}
