"use client";

import { useState, type FormEvent } from "react";
import { emptyCase, isSituation, type CaseInput } from "@/lib/case";
import { CaseFields, LiveScore, ScoreStrip } from "./CaseFields";
import { Consent, ContactFields, FormError } from "./fields";
import FilePicker, { withUploads } from "./FilePicker";
import { useSubmit } from "./submit";

export default function CompanyForm({ initialSituation = "" }: { initialSituation?: string }) {
  const [c, setC] = useState<CaseInput>({
    ...emptyCase,
    situation: isSituation(initialSituation) ? initialSituation : "",
  });
  const [files, setFiles] = useState<File[]>([]);
  const { send, busy, error } = useSubmit();

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = withUploads(e.currentTarget, files);
    data.set("role", "company");
    send("/api/register", data);
  };

  return (
    <div className="form-layout">
      <ScoreStrip value={c} />
      <form className="form" onSubmit={submit}>
        <ContactFields org="Company name" />
        <CaseFields value={c} onChange={setC} />
        <fieldset className="group">
          <legend>Documents</legend>
          <p className="fine">Optional for now. You can add them later from your dashboard.</p>
          <FilePicker files={files} onChange={setFiles} />
        </fieldset>
        <Consent>
          I agree that Embee may prepare an unnamed summary of this case and share it with invited funds.
        </Consent>
        <p className="fine">You can fill in the optional details now, or go forward as you are.</p>
        <FormError message={error} />
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? "Submitting…" : "Register and submit case"}
        </button>
      </form>
      <LiveScore value={c} />
    </div>
  );
}
