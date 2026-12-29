"use client";

import { useState, type FormEvent } from "react";
import { Consent, ContactFields, Done, Field, Group, TextArea, saveRegistration } from "./fields";

export default function FirmForm() {
  const [done, setDone] = useState(false);
  if (done)
    return (
      <Done
        title="Your firm is registered"
        next={[
          "Embee checks your firm’s details.",
          "You add your first client’s case.",
          "You follow each case from the two-pager to disbursal.",
        ]}
      />
    );

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    saveRegistration("firm", e.currentTarget);
    setDone(true);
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
        <TextArea label="Tell us about a case you have now" name="case" />
      </Group>
      <Consent>I will only share a client’s case with that client’s permission.</Consent>
      <button className="btn btn-primary" type="submit">
        Register your firm
      </button>
    </form>
  );
}
