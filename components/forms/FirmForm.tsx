"use client";

import type { FormEvent } from "react";
import { Consent, ContactFields, Field, FormError, Group } from "./fields";
import { useSubmit } from "./submit";

export default function FirmForm() {
  const { send, busy, error } = useSubmit();

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    data.set("role", "firm");
    send("/api/register", data);
  };

  return (
    <form className="form form-single" onSubmit={submit}>
      <ContactFields org="Firm name" />
      <Group title="Your practice">
        <div className="field">
          <label htmlFor="practice">Type of practice</label>
          <select id="practice" name="practice" required defaultValue="">
            <option value="">Choose one</option>
            <option>Chartered accountants</option>
            <option>Investment bank or debt advisor</option>
            <option>Law firm</option>
            <option>Restructuring advisor</option>
            <option>Other</option>
          </select>
        </div>
        <Field label="Cases you expect this year" name="volume" type="number" min="1" />
      </Group>
      <Consent>I will only share a client’s case with that client’s permission.</Consent>
      <FormError message={error} />
      <button className="btn btn-primary" type="submit" disabled={busy}>
        {busy ? "Registering…" : "Register your firm"}
      </button>
    </form>
  );
}
