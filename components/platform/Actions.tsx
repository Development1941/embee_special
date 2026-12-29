"use client";

import { useState, type FormEvent } from "react";
import { statuses } from "@/lib/case";
import { FormError, TextArea } from "../forms/fields";
import FilePicker, { withUploads } from "../forms/FilePicker";
import { useSubmit } from "../forms/submit";

export function SignOut() {
  const { send, busy } = useSubmit();
  return (
    <button type="button" className="nav-btn" disabled={busy} onClick={() => send("/api/logout")}>
      Sign out
    </button>
  );
}

export function AddDocuments({ caseId }: { caseId: number }) {
  const [files, setFiles] = useState<File[]>([]);
  const { send, busy, error } = useSubmit();
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (await send(`/api/cases/${caseId}/documents`, withUploads(e.currentTarget, files))) setFiles([]);
  };
  return (
    <form className="stack" onSubmit={submit}>
      <FilePicker files={files} onChange={setFiles} />
      <FormError message={error} />
      {files.length > 0 && (
        <button className="btn btn-primary" disabled={busy}>
          {busy ? "Uploading…" : "Upload documents"}
        </button>
      )}
    </form>
  );
}

export function RemoveDocument({ id, name }: { id: number; name: string }) {
  const { send, busy, error } = useSubmit();
  return (
    <>
      <button
        type="button"
        className="link-btn"
        disabled={busy}
        onClick={() => confirm(`Remove ${name}?`) && send(`/api/documents/${id}`, undefined, "DELETE")}
      >
        Remove
      </button>
      {error && <span className="inline-error">{error}</span>}
    </>
  );
}

export function ReviewForm({ caseId, status, note }: { caseId: number; status: string; note: string }) {
  const { send, busy, error } = useSubmit();
  const [saved, setSaved] = useState(false);
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaved(false);
    setSaved(await send(`/api/admin/cases/${caseId}`, new FormData(e.currentTarget)));
  };
  return (
    <form className="stack review" onSubmit={submit} onChange={() => setSaved(false)}>
      <div className="field">
        <label htmlFor="status">Status</label>
        <select id="status" name="status" defaultValue={status}>
          {Object.entries(statuses).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
      </div>
      <TextArea label="Note to the submitter" name="review_note" defaultValue={note} maxLength={2000} />
      <FormError message={error} />
      {saved && (
        <p className="success" role="status">
          Review saved.
        </p>
      )}
      <button className="btn btn-primary" disabled={busy}>
        {busy ? "Saving…" : "Save review"}
      </button>
    </form>
  );
}

export function FundApproval({ id, approved }: { id: number; approved: boolean }) {
  const { send, busy, error } = useSubmit();
  const toggle = () => {
    const data = new FormData();
    data.set("approved", approved ? "0" : "1");
    send(`/api/admin/funds/${id}`, data);
  };
  return (
    <>
      <button type="button" className={`btn btn-sm ${approved ? "btn-outline" : "btn-primary"}`} disabled={busy} onClick={toggle}>
        {approved ? "Revoke approval" : "Approve"}
      </button>
      {error && <span className="inline-error">{error}</span>}
    </>
  );
}
