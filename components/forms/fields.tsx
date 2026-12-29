"use client";

import type { InputHTMLAttributes, ReactNode } from "react";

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
      <Field label={org} name="organisation" required autoComplete="organization" maxLength={200} wide />
      <Field label="Your name" name="name" required autoComplete="name" maxLength={200} />
      <Field label="City" name="city" required autoComplete="address-level2" maxLength={100} />
      <Field label="Email" name="email" type="email" required autoComplete="email" maxLength={200} />
      <Field
        label="Phone"
        name="phone"
        type="tel"
        required
        autoComplete="tel"
        pattern="[0-9+\-\s\(\)]{8,18}"
        title="Enter a phone number, for example +91 98765 43210"
      />
      <Field
        label="Create a password"
        name="password"
        type="password"
        required
        minLength={8}
        maxLength={128}
        autoComplete="new-password"
        hint="At least 8 characters. You will use this to sign in."
        wide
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

export function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p className="error" role="alert">
      {message}
    </p>
  );
}
