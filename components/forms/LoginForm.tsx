"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { Field, FormError } from "./fields";
import { useSubmit } from "./submit";

export default function LoginForm() {
  const { send, busy, error } = useSubmit();
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    send("/api/login", new FormData(e.currentTarget));
  };
  return (
    <form className="form login" onSubmit={submit}>
      <Field label="Email" name="email" type="email" required autoComplete="email" />
      <Field label="Password" name="password" type="password" required autoComplete="current-password" />
      <FormError message={error} />
      <button className="btn btn-primary" disabled={busy}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
      <p className="fine">
        New here? <Link href="/register">Register</Link>
      </p>
    </form>
  );
}
