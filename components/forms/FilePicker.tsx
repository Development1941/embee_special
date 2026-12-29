"use client";

import { useRef, useState } from "react";
import { checkFiles, demoStorage, fileTypes, formatSize, MAX_FILE_MB, MAX_FILES, MAX_UPLOAD_MB } from "@/lib/case";

export default function FilePicker({
  files,
  onChange,
}: {
  files: File[];
  onChange: (files: File[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);

  const add = (list: FileList | null) => {
    if (!list) return;
    const next = [...files, ...Array.from(list)];
    const problem = checkFiles(next);
    setError(problem);
    if (!problem) onChange(next);
    if (input.current) input.current.value = "";
  };

  return (
    <div className="files">
      <label
        className={`dropzone ${over ? "is-over" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          add(e.dataTransfer.files);
        }}
      >
        <input
          ref={input}
          type="file"
          multiple
          className="sr-only"
          accept={Object.keys(fileTypes).map((e) => `.${e}`).join(",")}
          onChange={(e) => add(e.target.files)}
        />
        <strong>Choose files or drop them here</strong>
        <span>
          PDF, Word, Excel, CSV, JPG or PNG.{" "}
          {demoStorage
            ? `Up to ${MAX_UPLOAD_MB} MB in total per upload.`
            : `Up to ${MAX_FILES} files, ${MAX_FILE_MB} MB each.`}
        </span>
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {files.length > 0 && (
        <ul className="doc-list">
          {files.map((f, i) => (
            <li key={`${f.name}-${i}`}>
              <span className="doc-name">{f.name}</span>
              <span className="doc-size">{formatSize(f.size)}</span>
              <button type="button" className="link-btn" onClick={() => onChange(files.filter((_, j) => j !== i))}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function withUploads(form: HTMLFormElement, files: File[]) {
  const data = new FormData(form);
  for (const f of files) data.append("files", f);
  return data;
}
