"use client";

import Link from "next/link";
import { useEffect, useRef, type InputHTMLAttributes, type ReactNode } from "react";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
  hint?: string;
  wide?: boolean;
};

export function Field({ label, name, hint, wide, required, ...rest }: FieldProps) {
  return (
    <div className={`field ${wide ? "wide" : ""}`}>
      <label htmlFor={name}>
        {label}
        {!required && <span className="optional"> (optional)</span>}
      </label>
      <input
        id={name}
        name={name}
        required={required}
        aria-describedby={hint ? `${name}-hint` : undefined}
        {...rest}
      />
      {hint && (
        <small id={`${name}-hint`} className="hint">
          {hint}
        </small>
      )}
    </div>
  );
}

export function TextArea({
  label,
  name,
  ...rest
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; name: string }) {
  return (
    <div className="field wide">
      <label htmlFor={name}>
        {label}
        {!rest.required && <span className="optional"> (optional)</span>}
      </label>
      <textarea id={name} name={name} rows={4} {...rest} />
    </div>
  );
}

export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="group">
      <legend>{title}</legend>
      <div className="fields">{children}</div>
    </fieldset>
  );
}

export function ContactFields({ org }: { org: string }) {
  return (
    <Group title="About you">
      <Field label={org} name="organisation" required autoComplete="organization" wide />
      <Field label="Your name" name="name" required autoComplete="name" />
      <Field label="City" name="city" required autoComplete="address-level2" />
      <Field label="Email" name="email" type="email" required autoComplete="email" />
      <Field
        label="Phone"
        name="phone"
        type="tel"
        required
        autoComplete="tel"
        pattern="[0-9+\-\s\(\)]{8,18}"
        title="Enter a phone number, for example +91 98765 43210"
      />
    </Group>
  );
}

export function Consent({ children }: { children: ReactNode }) {
  return (
    <label className="check">
      <input type="checkbox" name="consent" required />
      <span>{children}</span>
    </label>
  );
}

export function saveRegistration(kind: string, form: HTMLFormElement, extra: object = {}) {
  const data = new FormData(form);
  const record: Record<string, unknown> = { ...extra, savedAt: new Date().toISOString() };
  for (const key of new Set(data.keys())) {
    const values = data.getAll(key);
    record[key] = values.length > 1 ? values : values[0];
  }
  try {
    localStorage.setItem(`embee-registration-${kind}`, JSON.stringify(record));
    return true;
  } catch {
    return false;
  }
}

export function Done({ title, next }: { title: string; next: string[] }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div className="card done">
      <h2 ref={ref} tabIndex={-1}>
        {title}
      </h2>
      <p>What happens next:</p>
      <ol>
        {next.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ol>
      <p className="fine">
        Preview only: your details are kept in this browser and have not been sent to Embee.
      </p>
      <Link href="/" className="btn btn-primary">
        Back to home
      </Link>
    </div>
  );
}
