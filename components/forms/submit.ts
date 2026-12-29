"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function useSubmit() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(url: string, body?: FormData, method = "POST") {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(url, { method, body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        return false;
      }
      if (data.next) router.push(data.next);
      router.refresh();
      return true;
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  return { send, busy, error, setError };
}
