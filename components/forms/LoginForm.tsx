"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { DEMO_PASSWORD, demoAccounts } from "@/lib/demo";
import { Field, FormError } from "./fields";
import { useSubmit } from "./submit";

export default function LoginForm() {
  const { send, busy, error, setError } = useSubmit();
  const [email, setEmail] = useState<string>(demoAccounts[0].email);
  const [password, setPassword] = useState(DEMO_PASSWORD);

  const pick = (value: string) => {
    setEmail(value);
    setPassword(DEMO_PASSWORD);
    setError("");
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    send("/api/login", new FormData(e.currentTarget));
  };

  return (
    <form className="form login" onSubmit={submit}>
      <div className="field" role="group" aria-labelledby="demo-label">
        <span className="label" id="demo-label">
          Demo account
        </span>
        <div className="chips">
          {demoAccounts.map((a) => (
            <button key={a.role} type="button" className="chip" aria-pressed={email === a.email} onClick={() => pick(a.email)}>
              {a.label}
            </button>
          ))}
        </div>
      </div>
      <Field
        label="Email"
        name="email"
        type="email"
        required
        autoComplete="off"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <Field
        label="Password"
        name="password"
        type="password"
        required
        autoComplete="off"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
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
