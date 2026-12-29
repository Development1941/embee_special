"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

const authRoutes = ["/api/login", "/api/logout", "/api/register"];

export function useSubmit() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(url: string, body?: FormData, method = "POST") {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(url, { method, body, signal: AbortSignal.timeout(60000) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setBusy(false);
        return false;
      }
      if (data.next && authRoutes.includes(url)) {
        // A full load makes sure the header and the next page both see the new session.
        window.location.assign(data.next);
        return true;
      }
      if (data.next) router.push(data.next);
      else router.refresh();
      setBusy(false);
      return true;
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setBusy(false);
      return false;
    }
  }

  return { send, busy, error, setError };
}
