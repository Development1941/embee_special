"use client";

import { useState, type FormEvent } from "react";
import type { CaseInput } from "@/lib/case";
import { CaseFields, LiveScore, ScoreStrip } from "./CaseFields";
import { FormError } from "./fields";
import FilePicker, { withUploads } from "./FilePicker";
import { useSubmit } from "./submit";

export default function CaseForm({
  initial,
  companyLabel,
  caseId,
}: {
  initial: CaseInput;
  companyLabel: string;
  caseId?: number;
}) {
  const [c, setC] = useState(initial);
  const [files, setFiles] = useState<File[]>([]);
  const { send, busy, error } = useSubmit();

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = withUploads(e.currentTarget, files);
    if (caseId) send(`/api/cases/${caseId}`, data, "PUT");
    else send("/api/cases", data);
  };

  return (
    <div className="form-layout">
      <ScoreStrip value={c} />
      <form className="form" onSubmit={submit}>
        <CaseFields value={c} onChange={setC} companyLabel={companyLabel} allowPast={!!caseId} />
        <fieldset className="group">
          <legend>{caseId ? "Add more documents" : "Documents"}</legend>
          <p className="fine">Financial statements, sanction letters, settlement letters or anything else that supports the case.</p>
          <FilePicker files={files} onChange={setFiles} />
        </fieldset>
        <FormError message={error} />
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? "Saving…" : caseId ? "Save changes" : "Submit case"}
        </button>
      </form>
      <LiveScore value={c} />
    </div>
  );
}
