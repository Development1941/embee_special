"use client";

import { useState, type FormEvent } from "react";
import { situations } from "@/lib/content";
import { Consent, ContactFields, Field, FormError, Group } from "./fields";
import { useSubmit } from "./submit";

export default function FundForm() {
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const { send, busy, error, setError } = useSubmit();

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (Number(max) < Number(min)) return setError("The largest ticket must be at least the smallest.");
    if (!picked.length) return setError("Choose at least one situation you fund.");
    const data = new FormData(e.currentTarget);
    data.set("role", "fund");
    for (const id of picked) data.append("situations", id);
    send("/api/register", data);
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
              <button key={s.id} type="button" className="chip" aria-pressed={picked.includes(s.id)} onClick={() => toggle(s.id)}>
                {s.name}
              </button>
            ))}
          </div>
        </div>
      </Group>
      <Consent>I understand that access to cases requires approval and a signed NDA.</Consent>
      <FormError message={error} />
      <button className="btn btn-primary" type="submit" disabled={busy}>
        {busy ? "Registering…" : "Register your fund"}
      </button>
    </form>
  );
}
